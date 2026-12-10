/**
 * 风格变换实验室 —— Host 服务层。
 *
 * 职责：
 *   1. 保存项目状态（原图、版本条、当前风格、模型选择）到磁盘；
 *   2. 调用「OpenAI 兼容图像接口」执行图生图，并把结果落成文件；
 *   3. 通过 HTTP 路由把图片二进制交给浏览器。
 *
 * 设计要点：
 *   - 状态按 project 分目录保存，图片单独存文件，状态 JSON 只留 id；
 *   - 生图走了三条路径：images/edits（图生图）、chat/completions 图像、
 *     Gemini generateContent。哪条能用由 provider.kind 决定；
 *   - 所有外部请求都带超时和 AbortSignal，失败透传上游错误原文。
 */
import { randomUUID } from 'node:crypto';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { mkdir, readFile, rm, writeFile } from 'node:fs/promises';
import { homedir } from 'node:os';
import { extname, join } from 'node:path';

export const STYLE_PRESETS = [
  {
    id: 'oil-painting',
    label: { zh: '经典油画', en: 'Classic oil' },
    tag: { zh: 'Oil', en: 'Oil' },
    prompt:
      'Transform into a rich classical oil painting with visible expressive impasto brushstrokes, warm museum lighting, deep chiaroscuro shadows, and textured canvas grain while preserving the exact composition and subject.',
  },
  {
    id: 'anime',
    label: { zh: '日系动漫', en: 'Anime' },
    tag: { zh: 'Anime', en: 'Anime' },
    prompt:
      'Transform into a vibrant high-budget Japanese anime illustration with clean cel-shaded linework, luminous atmospheric lighting, rich saturated colors, and cinematic sky and details while preserving the exact subject and composition.',
  },
  {
    id: 'watercolor',
    label: { zh: '水彩晕染', en: 'Watercolor' },
    tag: { zh: 'Watercolor', en: 'Watercolor' },
    prompt:
      'Transform into a delicate hand-painted watercolor artwork on cold-press cotton paper, featuring soft pigment bleeds, translucent washes, gentle wet-on-wet edges, and subtle pencil underdrawing.',
  },
  {
    id: 'cyberpunk',
    label: { zh: '赛博朋克', en: 'Cyberpunk' },
    tag: { zh: 'Cyber', en: 'Cyber' },
    prompt:
      'Transform into a futuristic cyberpunk neon aesthetic with electric cyan and magenta rim lighting, rainy nocturnal reflections, holographic accents, and high-contrast cinematic sci-fi atmosphere.',
  },
  {
    id: 'ukiyo-e',
    label: { zh: '浮世绘版画', en: 'Ukiyo-e' },
    tag: { zh: 'Ukiyo-e', en: 'Ukiyo-e' },
    prompt:
      'Transform into a traditional Japanese Ukiyo-e woodblock print with bold sumi-ink outlines, flat mineral pigment fills, stylized wave and cloud motifs, and aged washi paper texture.',
  },
  {
    id: 'pixel-art',
    label: { zh: '像素艺术', en: 'Pixel art' },
    tag: { zh: 'Pixel', en: 'Pixel' },
    prompt:
      'Transform into crisp 16-bit retro pixel art with deliberate dithering, a curated vibrant arcade color palette, and clean blocky pixel edges.',
  },
  {
    id: '3d-figurine',
    label: { zh: '3D 盲盒手办', en: '3D figurine' },
    tag: { zh: '3D Toy', en: '3D toy' },
    prompt:
      'Transform into an adorable matte-vinyl 3D designer toy figurine with soft studio rim lighting, smooth sculpted surfaces, subtle subsurface scattering, and miniature diorama depth of field.',
  },
  {
    id: 'pencil-sketch',
    label: { zh: '素描手绘', en: 'Pencil sketch' },
    tag: { zh: 'Sketch', en: 'Sketch' },
    prompt:
      'Transform into a detailed graphite and charcoal pencil sketch on textured cream sketchbook paper, with expressive cross-hatching, fine shading, and artistic hand-drawn linework.',
  },
];

export const ASPECT_RATIOS = ['1:1', '16:9', '9:16', '4:3', '3:4'];
export const MAX_VERSIONS = 50;
const MAX_UPLOAD_BYTES = 24 * 1024 * 1024;
const IMAGE_REQUEST_TIMEOUT_MS = 240_000;

/** 支持的生图供应商预设：切换模型就是换这里的 profile + 模型名。 */
export const PROVIDER_KINDS = ['magpie', 'openai-image', 'openai-chat', 'gemini'];

const MIME_EXT = {
  'image/png': 'png',
  'image/jpeg': 'jpg',
  'image/webp': 'webp',
  'image/gif': 'gif',
};

export class StyleLabError extends Error {
  constructor(code, message, status = 400) {
    super(message);
    this.name = 'StyleLabError';
    this.code = code;
    this.status = status;
  }
}

export function errorEnvelope(error) {
  if (error instanceof StyleLabError) {
    return { ok: false, error: { code: error.code, message: error.message } };
  }
  return {
    ok: false,
    error: {
      code: 'INTERNAL_ERROR',
      message: error instanceof Error ? error.message : String(error),
    },
  };
}

function dataRoot() {
  return process.env.STYLE_LAB_HOME || join(homedir(), '.dsh', 'style-lab');
}

function projectDir(projectId) {
  if (!/^[a-zA-Z0-9_-]{1,64}$/.test(projectId)) {
    throw new StyleLabError('INVALID_PROJECT', '项目标识不合法。');
  }
  return join(dataRoot(), 'projects', projectId);
}

function statePath(projectId) {
  return join(projectDir(projectId), 'state.json');
}

function imageDir(projectId) {
  return join(projectDir(projectId), 'images');
}

function imagePath(projectId, imageId) {
  // 图片文件名形如 `lz1a2b3c-9f8e7d6c.png`：只允许单点扩展名，禁止路径分隔符与 `..`
  const safe = /^[a-zA-Z0-9_-]{1,80}\.[a-z0-9]{1,5}$/.test(imageId) && !imageId.includes('..');
  if (!safe) throw new StyleLabError('INVALID_IMAGE', '图片标识不合法。');
  return join(imageDir(projectId), imageId);
}

function guessExt(mimeType) {
  return MIME_EXT[String(mimeType || '').toLowerCase()] || 'png';
}

/** 解出 data URL 或裸 base64 的字节与 MIME。 */
export function decodeImagePayload(payload) {
  if (typeof payload !== 'string' || !payload) {
    throw new StyleLabError('INVALID_IMAGE', '图片内容为空。');
  }
  const match = /^data:([^;,]+)?(;base64)?,(.*)$/s.exec(payload);
  if (match) {
    const mimeType = (match[1] || 'image/png').toLowerCase();
    const body = match[2] ? match[3] : Buffer.from(decodeURIComponent(match[3]), 'binary').toString('base64');
    const bytes = Buffer.from(body, 'base64');
    return { bytes, mimeType };
  }
  return { bytes: Buffer.from(payload, 'base64'), mimeType: 'image/png' };
}

function emptyState(projectId) {
  const now = Date.now();
  return {
    projectId,
    title: '',
    source: null,
    versions: [],
    activeVersionId: null,
    selectedStyleId: 'oil-painting',
    customPrompt: '',
    aspectRatio: '1:1',
    modelKey: null,
    createdAt: now,
    updatedAt: now,
  };
}

function sanitizeState(raw, projectId) {
  const base = emptyState(projectId);
  if (!raw || typeof raw !== 'object') return base;
  const versions = Array.isArray(raw.versions)
    ? raw.versions
        .filter((v) => v && typeof v.id === 'string' && typeof v.imageId === 'string')
        .slice(0, MAX_VERSIONS)
        .map((v) => ({
          id: v.id,
          imageId: v.imageId,
          sourceImageId: typeof v.sourceImageId === 'string' ? v.sourceImageId : null,
          styleId: typeof v.styleId === 'string' ? v.styleId : 'custom',
          styleLabel: typeof v.styleLabel === 'string' ? v.styleLabel : '',
          customPrompt: typeof v.customPrompt === 'string' ? v.customPrompt : '',
          prompt: typeof v.prompt === 'string' ? v.prompt : '',
          aspectRatio: typeof v.aspectRatio === 'string' ? v.aspectRatio : '1:1',
          modelLabel: typeof v.modelLabel === 'string' ? v.modelLabel : '',
          mimeType: typeof v.mimeType === 'string' ? v.mimeType : 'image/png',
          createdAt: Number(v.createdAt) || Date.now(),
        }))
    : [];
  const source =
    raw.source && typeof raw.source === 'object' && typeof raw.source.imageId === 'string'
      ? {
          imageId: raw.source.imageId,
          name: typeof raw.source.name === 'string' ? raw.source.name : 'source',
          mimeType: typeof raw.source.mimeType === 'string' ? raw.source.mimeType : 'image/png',
        }
      : null;
  return {
    ...base,
    title: typeof raw.title === 'string' ? raw.title : '',
    source,
    versions,
    activeVersionId:
      typeof raw.activeVersionId === 'string' && versions.some((v) => v.id === raw.activeVersionId)
        ? raw.activeVersionId
        : (versions[0]?.id ?? null),
    selectedStyleId: typeof raw.selectedStyleId === 'string' ? raw.selectedStyleId : 'oil-painting',
    customPrompt: typeof raw.customPrompt === 'string' ? raw.customPrompt : '',
    aspectRatio: ASPECT_RATIOS.includes(raw.aspectRatio) ? raw.aspectRatio : '1:1',
    modelKey: typeof raw.modelKey === 'string' ? raw.modelKey : null,
    createdAt: Number(raw.createdAt) || base.createdAt,
    updatedAt: Number(raw.updatedAt) || base.updatedAt,
  };
}

/** 模型 profile 合并：默认值 + 用户在面板里保存的覆盖项。 */
function readProviders() {
  const file = join(dataRoot(), 'providers.json');
  try {
    const parsed = JSON.parse(readFileSync(file, 'utf8'));
    return Array.isArray(parsed.providers) ? parsed.providers : [];
  } catch {
    return [];
  }
}

function writeProviders(providers) {
  mkdirSync(dataRoot(), { recursive: true });
  writeFileSync(join(dataRoot(), 'providers.json'), `${JSON.stringify({ providers }, null, 2)}\n`, { mode: 0o600 });
}

function sanitizeProvider(raw) {
  const kind = PROVIDER_KINDS.includes(raw?.kind) ? raw.kind : 'openai-image';
  const key = String(raw?.key || '').trim();
  if (!/^[a-z0-9][a-z0-9_-]{0,47}$/i.test(key)) {
    throw new StyleLabError('INVALID_PROVIDER_KEY', '模型标识只能包含字母、数字、下划线和连字符。');
  }
  const baseURL = String(raw?.baseURL || '').trim();
  if (!/^https?:\/\//i.test(baseURL)) {
    throw new StyleLabError('INVALID_BASE_URL', '接口地址需要以 http:// 或 https:// 开头。');
  }
  // Magpie 通道用 Magpie 自己设置里选的图模型，模型名可以留空
  const model = String(raw?.model || '').trim();
  if (!model && kind !== 'magpie') throw new StyleLabError('INVALID_MODEL', '请填写模型名。');
  return {
    key,
    kind,
    label: String(raw?.label || model).trim().slice(0, 80),
    baseURL: baseURL.replace(/\/+$/, ''),
    model,
    apiKeyEnv: String(raw?.apiKeyEnv || '').trim(),
    apiKey: typeof raw?.apiKey === 'string' ? raw.apiKey.trim() : '',
    aspectRatioField: String(raw?.aspectRatioField || 'size').trim() === 'aspect_ratio' ? 'aspect_ratio' : 'size',
    extraHeaders: typeof raw?.extraHeaders === 'object' && raw.extraHeaders ? raw.extraHeaders : {},
    timeoutMs: Math.min(600_000, Math.max(5_000, Number(raw?.timeoutMs) || IMAGE_REQUEST_TIMEOUT_MS)),
    builtin: raw?.builtin === true,
  };
}

function aspectToSize(aspectRatio) {
  switch (aspectRatio) {
    case '16:9':
      return '1536x1024';
    case '9:16':
      return '1024x1536';
    case '4:3':
      return '1408x1056';
    case '3:4':
      return '1056x1408';
    default:
      return '1024x1024';
  }
}

/** 从各种响应里挖出图片：OpenAI images、chat completions、Gemini 都能吃。 */
export function extractImages(payload) {
  const found = [];
  const pushBase64 = (value, mimeType) => {
    if (typeof value !== 'string' || value.length < 64) return;
    if (/^https?:\/\//i.test(value)) {
      found.push({ url: value });
      return;
    }
    found.push({ base64: value, mimeType: mimeType || 'image/png' });
  };

  const data = payload?.data;
  if (Array.isArray(data)) {
    for (const item of data) {
      if (item?.b64_json) pushBase64(item.b64_json, 'image/png');
      else if (item?.url) pushBase64(item.url);
      else if (item?.base64) pushBase64(item.base64, item.mime_type);
    }
  }
  const candidates = payload?.candidates;
  if (Array.isArray(candidates)) {
    for (const candidate of candidates) {
      for (const part of candidate?.content?.parts || []) {
        const inline = part?.inlineData || part?.inline_data;
        if (inline?.data) pushBase64(inline.data, inline.mimeType || inline.mime_type);
        if (typeof part?.text === 'string') {
          const markdown = /!\[[^\]]*\]\((data:[^)]+|https?:\/\/[^)]+)\)/.exec(part.text);
          if (markdown) pushBase64(markdown[1]);
        }
      }
    }
  }
  const choices = payload?.choices;
  if (Array.isArray(choices)) {
    for (const choice of choices) {
      const content = choice?.message?.content;
      if (Array.isArray(content)) {
        for (const part of content) {
          const inline = part?.image_url?.url || part?.inline_data?.data || part?.inlineData?.data;
          if (inline) pushBase64(inline, part?.inline_data?.mime_type || part?.inlineData?.mimeType);
        }
      } else if (typeof content === 'string') {
        const markdown = /!\[[^\]]*\]\((data:[^)]+|https?:\/\/[^)]+)\)/.exec(content);
        if (markdown) pushBase64(markdown[1]);
      }
      const image = choice?.message?.images?.[0];
      const imageUrl = image?.image_url?.url || image?.url;
      if (imageUrl) pushBase64(imageUrl);
    }
  }
  return found;
}

async function readLimitedJson(request, limit) {
  const text = await new Response(request.body).text();
  if (text.length > limit) throw new StyleLabError('REQUEST_TOO_LARGE', '请求内容过大。', 413);
  if (!text) return {};
  try {
    return JSON.parse(text);
  } catch {
    throw new StyleLabError('INVALID_JSON', '请求体不是合法 JSON。');
  }
}

export class StyleLabService {
  constructor({ getApiKey, logger } = {}) {
    this.getApiKey = getApiKey || (async (envName) => (envName ? process.env[envName] : undefined));
    this.logger = logger;
    this.cache = new Map();
  }

  // ---------- 状态读写 ----------

  async loadState(projectId = 'default') {
    const dir = projectDir(projectId);
    try {
      const raw = JSON.parse(await readFile(statePath(projectId), 'utf8'));
      return sanitizeState(raw, projectId);
    } catch (error) {
      if (error?.code !== 'ENOENT') {
        this.logger?.warn?.(`style-lab: 读取状态失败 ${error.message}`);
      }
      const fresh = emptyState(projectId);
      await this.saveState(fresh);
      return fresh;
    }
  }

  async saveState(state) {
    const projectId = state.projectId || 'default';
    const dir = projectDir(projectId);
    await mkdir(dir, { recursive: true });
    const next = { ...state, updatedAt: Date.now() };
    await writeFile(statePath(projectId), `${JSON.stringify(next, null, 2)}\n`, { mode: 0o600 });
    return next;
  }

  async listProjects() {
    const root = join(dataRoot(), 'projects');
    const { readdir } = await import('node:fs/promises');
    let entries = [];
    try {
      entries = await readdir(root, { withFileTypes: true });
    } catch {
      return [];
    }
    const projects = [];
    for (const entry of entries) {
      if (!entry.isDirectory()) continue;
      try {
        const state = await this.loadState(entry.name);
        const active = state.versions.find((v) => v.id === state.activeVersionId);
        projects.push({
          projectId: state.projectId,
          title: state.title || '',
          versionCount: state.versions.length,
          hasSource: Boolean(state.source),
          thumbnailImageId: active?.imageId || state.source?.imageId || null,
          updatedAt: state.updatedAt,
        });
      } catch {
        // 单个项目损坏不影响列表
      }
    }
    projects.sort((a, b) => b.updatedAt - a.updatedAt);
    return projects;
  }

  async deleteProject(projectId) {
    if (projectId === 'default') {
      throw new StyleLabError('PROTECTED_PROJECT', '默认项目不能删除。');
    }
    await rm(projectDir(projectId), { recursive: true, force: true });
    return { deleted: projectId };
  }

  async renameProject(projectId, title) {
    const state = await this.loadState(projectId);
    return this.saveState({ ...state, title: String(title || '').slice(0, 120) });
  }

  // ---------- 图片存取 ----------

  async putImage(projectId, payload, name = 'image') {
    const { bytes, mimeType } = decodeImagePayload(payload);
    if (!bytes.length) throw new StyleLabError('INVALID_IMAGE', '图片内容为空。');
    if (bytes.length > MAX_UPLOAD_BYTES) {
      throw new StyleLabError('IMAGE_TOO_LARGE', '图片超过 24 MB 上限。', 413);
    }
    if (!MIME_EXT[mimeType]) {
      throw new StyleLabError('UNSUPPORTED_IMAGE', `不支持的图片格式：${mimeType}`);
    }
    const imageId = `${Date.now().toString(36)}-${randomUUID().slice(0, 8)}.${guessExt(mimeType)}`;
    await mkdir(imageDir(projectId), { recursive: true });
    await writeFile(imagePath(projectId, imageId), bytes);
    return { imageId, mimeType, name: String(name).slice(0, 160), bytes: bytes.length };
  }

  async readImage(projectId, imageId) {
    const target = imagePath(projectId, imageId);
    if (!existsSync(target)) throw new StyleLabError('IMAGE_NOT_FOUND', '图片不存在。', 404);
    const bytes = await readFile(target);
    const ext = extname(target).slice(1);
    const mimeType =
      Object.entries(MIME_EXT).find(([, suffix]) => suffix === ext)?.[0] || 'application/octet-stream';
    return { bytes, mimeType };
  }

  async imageAsBase64(projectId, imageId) {
    const { bytes, mimeType } = await this.readImage(projectId, imageId);
    return { base64: bytes.toString('base64'), mimeType };
  }

  // ---------- 模型 profile ----------

  listProviders() {
    return readProviders().map((p) => {
      const { apiKey, ...rest } = p;
      return { ...rest, hasInlineKey: Boolean(apiKey) };
    });
  }

  async saveProvider(raw) {
    const provider = sanitizeProvider(raw);
    const providers = readProviders();
    const index = providers.findIndex((p) => p.key === provider.key);
    const stored = { ...provider };
    if (index >= 0) {
      // 未填新 key 时沿用旧值，避免「改个模型名就丢 key」
      if (!stored.apiKey) stored.apiKey = providers[index].apiKey || '';
      stored.builtin = providers[index].builtin === true;
      providers[index] = stored;
    } else {
      providers.push(stored);
    }
    writeProviders(providers);
    const { apiKey, ...rest } = stored;
    return { ...rest, hasInlineKey: Boolean(apiKey) };
  }

  deleteProvider(key) {
    const providers = readProviders().filter((p) => p.key !== key);
    writeProviders(providers);
    return { deleted: key };
  }

  resolveProvider(modelKey) {
    const providers = readProviders();
    if (!providers.length) {
      throw new StyleLabError(
        'NO_PROVIDER',
        '还没有配置生图模型。请在右侧「生图模型」里添加一个（例如 OpenAI 兼容接口的 baseURL + 模型名 + API Key）。',
      );
    }
    const chosen = modelKey ? providers.find((p) => p.key === modelKey) : providers[0];
    if (!chosen) throw new StyleLabError('MODEL_NOT_FOUND', `找不到模型：${modelKey}`);
    return chosen;
  }

  async apiKeyFor(provider) {
    if (provider.apiKey) return provider.apiKey;
    if (provider.apiKeyEnv) {
      const value = await this.getApiKey(provider.apiKeyEnv);
      if (value) return value;
    }
    throw new StyleLabError(
      'NO_API_KEY',
      `模型「${provider.label || provider.model}」没有可用的 API Key：请在面板里填写，或把 Key 放到环境变量 ${provider.apiKeyEnv || '（未指定）'}。`,
    );
  }

  // ---------- 生图 ----------

  buildPrompt(styleId, customPrompt) {
    const preset = STYLE_PRESETS.find((s) => s.id === styleId) || STYLE_PRESETS[0];
    const trimmed = String(customPrompt || '').trim();
    return trimmed ? `${preset.prompt} Additional direction: ${trimmed}` : preset.prompt;
  }

  async requestImage(provider, { prompt, sourceBase64, sourceMimeType, aspectRatio, signal }) {
    const apiKey = await this.apiKeyFor(provider);
    const timeout = AbortSignal.timeout(provider.timeoutMs || IMAGE_REQUEST_TIMEOUT_MS);
    const combined = signal ? AbortSignal.any([signal, timeout]) : timeout;
    const headers = {
      'content-type': 'application/json',
      ...(provider.extraHeaders || {}),
    };

    if (provider.kind === 'magpie') {
      return this.requestMagpieImage(provider, {
        prompt,
        sourceBase64,
        sourceMimeType,
        aspectRatio,
        signal: combined,
        apiKey,
      });
    }

    if (provider.kind === 'gemini') {
      const url = `${provider.baseURL}/models/${encodeURIComponent(provider.model)}:generateContent`;
      const body = {
        contents: [
          {
            role: 'user',
            parts: [
              { text: prompt },
              { inline_data: { mime_type: sourceMimeType, data: sourceBase64 } },
            ],
          },
        ],
        generationConfig: { responseModalities: ['TEXT', 'IMAGE'] },
      };
      const response = await fetch(url, {
        method: 'POST',
        headers: { ...headers, 'x-goog-api-key': apiKey },
        body: JSON.stringify(body),
        signal: combined,
      });
      return this.parseResponse(response, 'gemini');
    }

    if (provider.kind === 'openai-chat') {
      const body = {
        model: provider.model,
        messages: [
          {
            role: 'user',
            content: [
              { type: 'text', text: prompt },
              { type: 'image_url', image_url: { url: `data:${sourceMimeType};base64,${sourceBase64}` } },
            ],
          },
        ],
        modalities: ['image', 'text'],
      };
      const response = await fetch(`${provider.baseURL}/chat/completions`, {
        method: 'POST',
        headers: { ...headers, authorization: `Bearer ${apiKey}` },
        body: JSON.stringify(body),
        signal: combined,
      });
      return this.parseResponse(response, 'openai-chat');
    }

    // openai-image：优先 images/edits（multipart），失败回落到 JSON 的 /images/generations 带参考图
    const form = new FormData();
    form.append('model', provider.model);
    form.append('prompt', prompt);
    form.append('image', new Blob([Buffer.from(sourceBase64, 'base64')], { type: sourceMimeType }), 'source.png');
    form.append('n', '1');
    if (provider.aspectRatioField === 'size') form.append('size', aspectToSize(aspectRatio));
    else form.append('aspect_ratio', aspectRatio);
    const editResponse = await fetch(`${provider.baseURL}/images/edits`, {
      method: 'POST',
      headers: { authorization: `Bearer ${apiKey}`, ...(provider.extraHeaders || {}) },
      body: form,
      signal: combined,
    });
    if (editResponse.ok) return this.parseResponse(editResponse, 'openai-image');

    const editError = await editResponse.text().catch(() => '');
    const fallback = await fetch(`${provider.baseURL}/images/generations`, {
      method: 'POST',
      headers: { ...headers, authorization: `Bearer ${apiKey}` },
      body: JSON.stringify({
        model: provider.model,
        prompt,
        n: 1,
        ...(provider.aspectRatioField === 'size'
          ? { size: aspectToSize(aspectRatio) }
          : { aspect_ratio: aspectRatio }),
      }),
      signal: combined,
    });
    if (fallback.ok) return this.parseResponse(fallback, 'openai-image');
    const generationError = await fallback.text().catch(() => '');
    throw new StyleLabError(
      'UPSTREAM_ERROR',
      `上游拒绝了图生图请求。images/edits: ${editResponse.status} ${editError.slice(0, 400)}；images/generations: ${fallback.status} ${generationError.slice(0, 400)}`,
      502,
    );
  }

  /**
   * 走 Magpie 自己的图像服务（/mcp/magpie/image）。
   * 它的 generate_image 原生支持 reference_images，是唯一真正「图生图」的本地通道，
   * 图片模型在 Magpie 的设置里选，这里只需要把 prompt、参考图和画幅传过去。
   */
  async requestMagpieImage(provider, { prompt, sourceBase64, sourceMimeType, aspectRatio, signal, apiKey }) {
    const base = String(provider.baseURL || '').replace(/\/+$/, '');
    const endpoint = base.endsWith('/mcp/magpie/image') ? base : `${base}/mcp/magpie/image`;
    const headers = { 'content-type': 'application/json', ...(provider.extraHeaders || {}) };
    if (apiKey) headers.authorization = `Bearer ${apiKey}`;
    let rpcId = 0;

    const callTool = async (name, args) => {
      const response = await fetch(endpoint, {
        method: 'POST',
        headers,
        body: JSON.stringify({ jsonrpc: '2.0', id: ++rpcId, method: 'tools/call', params: { name, arguments: args } }),
        signal,
      });
      const text = await response.text();
      if (!response.ok) {
        throw new StyleLabError('UPSTREAM_ERROR', `Magpie 图像服务返回 ${response.status}：${text.slice(0, 400)}`, 502);
      }
      let payload;
      try {
        payload = JSON.parse(text);
      } catch {
        throw new StyleLabError('UPSTREAM_NOT_JSON', `Magpie 图像服务返回的不是 JSON：${text.slice(0, 300)}`, 502);
      }
      if (payload.error) {
        throw new StyleLabError('UPSTREAM_ERROR', `Magpie 图像服务报错：${payload.error.message || ''}`, 502);
      }
      return payload.result || {};
    };

    const textOf = (result) =>
      (result.content || [])
        .filter((part) => part?.type === 'text' && typeof part.text === 'string')
        .map((part) => part.text)
        .join('\n')
        .trim();

    const imageOf = (result) => {
      for (const part of result.content || []) {
        if (part?.type === 'image' && part.data) {
          return { base64: part.data, mimeType: part.mimeType || 'image/png' };
        }
        if (part?.type === 'resource' && part.resource?.blob) {
          return { base64: part.resource.blob, mimeType: part.resource.mimeType || 'image/png' };
        }
        // 有些实现把图片塞在 text 的 markdown 里
        if (part?.type === 'text' && typeof part.text === 'string') {
          const md = /!\[[^\]]*\]\((data:image\/[^)]+|https?:\/\/[^)]+)\)/.exec(part.text);
          if (md) {
            if (md[1].startsWith('data:')) {
              const match = /^data:([^;,]+);base64,(.*)$/s.exec(md[1]);
              if (match) return { base64: match[2], mimeType: match[1] };
            }
            return { url: md[1] };
          }
        }
      }
      return null;
    };

    // 注意：Magpie 的 size 文档说可以传比例，但混元等模型只认 WxH，传 "1:1" 会被上游拒绝
    const args = {
      prompt,
      reference_images: [`data:${sourceMimeType};base64,${sourceBase64}`],
      size: aspectToSize(aspectRatio),
      n: 1,
    };
    if (provider.model) args.model = provider.model;

    let result = await callTool('generate_image', args);
    let text = textOf(result);
    let image = imageOf(result);

    // 出图没在 20 秒内完成时，Magpie 会给一个任务 id，需要用 generation_result 继续等。
    // id 同时出现在 _meta 和那句「call generation_result with id "img_xxx"」里，两处都认。
    const pendingId = (res, txt) =>
      res?._meta?.['usemagpie.ai/pending'] ||
      /id\s+"([^"]+)"\s+to wait/i.exec(txt)?.[1] ||
      /\b(img_[0-9a-z]{8,})\b/i.exec(txt)?.[1] ||
      null;

    // 最多等约 5 分钟（30 次 × 每次约 20 秒）
    for (let attempt = 0; !image && attempt < 30; attempt += 1) {
      const id = pendingId(result, text);
      if (!id) break;
      result = await callTool('generation_result', { id });
      text = textOf(result);
      image = imageOf(result);
    }

    if (!image) {
      // Magpie 没配图片模型时给的是可操作的提示，这里翻成人话
      if (/no model to draw with|not set up in Magpie/i.test(text)) {
        throw new StyleLabError(
          'MAGPIE_NO_IMAGE_MODEL',
          'Magpie 里还没有指定用于画图的模型。打开 Magpie → 设置 → 模型 → 图像 → 图像生成，选一个能出图的模型（例如 GPT Image 或 Gemini 图像模型）后再试。',
          400,
        );
      }
      throw new StyleLabError(
        'NO_IMAGE_RETURNED',
        `Magpie 没有返回图片：${text.slice(0, 400) || '（无内容）'}`,
        502,
      );
    }

    if (image.url) {
      const download = await fetch(image.url, { signal });
      if (!download.ok) {
        throw new StyleLabError('IMAGE_DOWNLOAD_FAILED', `下载生成图失败：HTTP ${download.status}`, 502);
      }
      const bytes = Buffer.from(await download.arrayBuffer());
      return { base64: bytes.toString('base64'), mimeType: (download.headers.get('content-type') || 'image/png').split(';')[0] };
    }
    return image;
  }

  async parseResponse(response, kind) {
    const text = await response.text();
    if (!response.ok) {
      throw new StyleLabError(
        'UPSTREAM_ERROR',
        `上游返回 ${response.status}：${text.slice(0, 600)}`,
        502,
      );
    }
    let payload;
    try {
      payload = JSON.parse(text);
    } catch {
      throw new StyleLabError('UPSTREAM_NOT_JSON', `上游返回的不是 JSON：${text.slice(0, 300)}`, 502);
    }
    const images = extractImages(payload);
    if (!images.length) {
      throw new StyleLabError(
        'NO_IMAGE_RETURNED',
        `上游没有返回图片${kind === 'gemini' ? '（可能是模型不具备图像输出能力，或安全策略拦截）' : ''}：${text.slice(0, 400)}`,
        502,
      );
    }
    const [first] = images;
    if (first.url) {
      const download = await fetch(first.url);
      if (!download.ok) {
        throw new StyleLabError('IMAGE_DOWNLOAD_FAILED', `下载生成图失败：HTTP ${download.status}`, 502);
      }
      const bytes = Buffer.from(await download.arrayBuffer());
      const mimeType = download.headers.get('content-type') || 'image/png';
      return { base64: bytes.toString('base64'), mimeType: mimeType.split(';')[0] };
    }
    return { base64: first.base64, mimeType: first.mimeType || 'image/png' };
  }

  async generate(projectId, { styleId, customPrompt, aspectRatio, modelKey, versionId, signal }) {
    const state = await this.loadState(projectId);
    if (!state.source) throw new StyleLabError('NO_SOURCE', '请先选择或拖入一张原图。');
    const ratio = ASPECT_RATIOS.includes(aspectRatio) ? aspectRatio : state.aspectRatio;
    const provider = this.resolveProvider(modelKey ?? state.modelKey);
    const prompt = this.buildPrompt(styleId ?? state.selectedStyleId, customPrompt ?? state.customPrompt);
    const { base64, mimeType } = await this.imageAsBase64(projectId, state.source.imageId);

    const result = await this.requestImage(provider, {
      prompt,
      sourceBase64: base64,
      sourceMimeType: mimeType,
      aspectRatio: ratio,
      signal,
    });

    const preset = STYLE_PRESETS.find((s) => s.id === styleId) || STYLE_PRESETS[0];
    const saved = await this.putImage(projectId, `data:${result.mimeType};base64,${result.base64}`, 'generated');
    const trimmed = String(customPrompt ?? state.customPrompt ?? '').trim();
    const version = {
      id: `ver_${Date.now()}_${randomUUID().slice(0, 6)}`,
      imageId: saved.imageId,
      // 记录这张结果基于哪张原图，换图后旧版本不再冒充「前后对比」
      sourceImageId: state.source.imageId,
      styleId: preset.id,
      styleLabel: trimmed ? `${preset.label.zh} · 自定义` : preset.label.zh,
      customPrompt: trimmed,
      prompt,
      aspectRatio: ratio,
      modelLabel: `${provider.label || provider.model}`,
      mimeType: saved.mimeType,
      createdAt: Date.now(),
    };
    const next = await this.saveState({
      ...state,
      selectedStyleId: preset.id,
      customPrompt: trimmed,
      aspectRatio: ratio,
      modelKey: provider.key,
      versions: [version, ...state.versions.filter((v) => v.id !== versionId)].slice(0, MAX_VERSIONS),
      activeVersionId: version.id,
    });
    return { version, state: next };
  }
}

export function createRoutes(service) {
  const json = (payload, status = 200) =>
    new Response(JSON.stringify(payload), {
      status,
      headers: {
        'content-type': 'application/json; charset=utf-8',
        'cache-control': 'no-store',
        'x-content-type-options': 'nosniff',
      },
    });

  return {
    path: '/api/style-lab',
    methods: ['GET', 'POST'],
    requestBody: 'buffered',
    async fetch(request) {
      const url = new URL(request.url);
      const action = url.searchParams.get('action') || 'state';
      try {
        if (request.method === 'GET' && action === 'image') {
          const projectId = url.searchParams.get('projectId') || 'default';
          const imageId = url.searchParams.get('imageId') || '';
          const { bytes, mimeType } = await service.readImage(projectId, imageId);
          return new Response(bytes, {
            headers: {
              'content-type': mimeType,
              'content-length': String(bytes.length),
              'cache-control': 'private, max-age=31536000, immutable',
              'x-content-type-options': 'nosniff',
            },
          });
        }
        if (request.method !== 'POST') {
          throw new StyleLabError('METHOD_NOT_ALLOWED', '请使用 POST 并携带 JSON 请求体。', 405);
        }
        const args = await readLimitedJson(request, MAX_UPLOAD_BYTES * 2);
        return json({ ok: true, data: await service.dispatch(args, { signal: request.signal }) });
      } catch (error) {
        const status = error instanceof StyleLabError ? error.status : 500;
        if (!(error instanceof StyleLabError)) {
          service.logger?.warn?.(`style-lab: ${error?.stack || error}`);
        }
        return json(errorEnvelope(error), status);
      }
    },
  };
}

/** 唯一操作入口：UI 路由与 agent 工具都走这里，行为保持一致。 */
export async function dispatchAction(service, args, exec = {}) {
  const action = String(args?.action || 'state');
  const projectId = String(args?.projectId || 'default');
  switch (action) {
    case 'state':
      return service.loadState(projectId);
    case 'projects':
      return { projects: await service.listProjects() };
    case 'createProject': {
      const id = `p_${Date.now().toString(36)}_${randomUUID().slice(0, 6)}`;
      const state = await service.saveState({ ...emptyState(id), title: String(args?.title || '未命名风格实验') });
      return { state };
    }
    case 'renameProject':
      return { state: await service.renameProject(projectId, args?.title) };
    case 'deleteProject':
      return service.deleteProject(projectId);
    case 'savePrefs': {
      const state = await service.loadState(projectId);
      return {
        state: await service.saveState({
          ...state,
          selectedStyleId: typeof args?.selectedStyleId === 'string' ? args.selectedStyleId : state.selectedStyleId,
          customPrompt: typeof args?.customPrompt === 'string' ? args.customPrompt : state.customPrompt,
          aspectRatio: ASPECT_RATIOS.includes(args?.aspectRatio) ? args.aspectRatio : state.aspectRatio,
          modelKey: typeof args?.modelKey === 'string' ? args.modelKey : state.modelKey,
          title: typeof args?.title === 'string' ? args.title.slice(0, 120) : state.title,
        }),
      };
    }
    case 'uploadSource': {
      const state = await service.loadState(projectId);
      const saved = await service.putImage(projectId, args?.data, args?.name || 'source');
      return {
        state: await service.saveState({
          ...state,
          source: { imageId: saved.imageId, name: saved.name, mimeType: saved.mimeType },
        }),
      };
    }
    case 'clearSource': {
      const state = await service.loadState(projectId);
      // 版本是「相对这张原图」的对比结果，原图清掉后保留它们会留下一条无法查看的版本条
      return { state: await service.saveState({ ...state, source: null, versions: [], activeVersionId: null }) };
    }
    case 'setActiveVersion': {
      const state = await service.loadState(projectId);
      if (!state.versions.some((v) => v.id === args?.versionId)) {
        throw new StyleLabError('VERSION_NOT_FOUND', '版本不存在。', 404);
      }
      return { state: await service.saveState({ ...state, activeVersionId: args.versionId }) };
    }
    case 'deleteVersion': {
      const state = await service.loadState(projectId);
      const versions = state.versions.filter((v) => v.id !== args?.versionId);
      return {
        state: await service.saveState({
          ...state,
          versions,
          activeVersionId:
            state.activeVersionId === args?.versionId ? (versions[0]?.id ?? null) : state.activeVersionId,
        }),
      };
    }
    case 'generate':
      // exec.signal 来自 HTTP 请求：浏览器取消时上游请求一并中止，不再继续消耗额度
      return service.generate(projectId, { ...(args || {}), signal: exec?.signal });
    case 'providers':
      return { providers: service.listProviders(), kinds: PROVIDER_KINDS };
    case 'saveProvider':
      return { provider: await service.saveProvider(args?.provider || {}) };
    case 'deleteProvider':
      return service.deleteProvider(String(args?.key || ''));
    case 'presets':
      return { presets: STYLE_PRESETS, aspectRatios: ASPECT_RATIOS };
    default:
      throw new StyleLabError('UNKNOWN_ACTION', `不支持的操作：${action}`);
  }
}
// 面板路由与工具都通过 service.dispatch 调用同一实现
StyleLabService.prototype.dispatch = function dispatch(args, exec = {}) {
  return dispatchAction(this, args, exec);
};

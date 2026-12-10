/**
 * 风格变换实验室 —— Host 半入口。
 *
 * 注册：
 *   - /api/style-lab 路由（面板与浏览器直接取图）
 *   - style_lab agent 工具（让 Agent 也能驱动同一套操作）
 *
 * 所有能力都落在 StyleLabService 上，UI 和工具共用同一份实现。
 */
import { existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { homedir } from 'node:os';
import { join } from 'node:path';
import { createRoutes, STYLE_PRESETS, StyleLabService } from './service.js';

export const name = 'style-lab';
export const inject = ['connection', 'tools'];

/** 首次运行时给几个常见后端的空白模板，用户只要填 Key 就能用。 */
const SEED_PROVIDERS = [
  {
    key: 'magpie-image',
    kind: 'magpie',
    label: 'Magpie 图像服务',
    baseURL: 'http://127.0.0.1:3425',
    model: '',
    apiKeyEnv: 'MAGPIE_GATEWAY_KEY',
    aspectRatioField: 'aspect_ratio',
    extraHeaders: {},
    builtin: true,
  },
  {
    key: 'openai-gpt-image',
    kind: 'openai-image',
    label: 'OpenAI gpt-image',
    baseURL: 'https://api.openai.com/v1',
    model: 'gpt-image-1',
    apiKeyEnv: 'OPENAI_API_KEY',
    aspectRatioField: 'size',
    extraHeaders: {},
    builtin: true,
  },
  {
    key: 'gemini-nano-banana',
    kind: 'gemini',
    label: 'Gemini · Nano Banana',
    baseURL: 'https://generativelanguage.googleapis.com/v1beta',
    model: 'gemini-2.5-flash-image',
    apiKeyEnv: 'GEMINI_API_KEY',
    aspectRatioField: 'aspect_ratio',
    extraHeaders: {},
    builtin: true,
  },
  {
    key: 'openai-compatible',
    kind: 'openai-image',
    label: 'OpenAI 兼容网关',
    baseURL: 'https://your-gateway.example.com/v1',
    model: 'gpt-image-1',
    apiKeyEnv: 'IMAGE_API_KEY',
    aspectRatioField: 'size',
    extraHeaders: {},
    builtin: true,
  },
];

function seedProviders() {
  const root = process.env.STYLE_LAB_HOME || join(homedir(), '.dsh', 'style-lab');
  const file = join(root, 'providers.json');
  if (existsSync(file)) return;
  try {
    mkdirSync(root, { recursive: true });
    writeFileSync(file, `${JSON.stringify({ providers: SEED_PROVIDERS }, null, 2)}\n`, { mode: 0o600 });
  } catch {
    // 目录不可写时跳过，用户在面板保存模型会再次尝试
  }
}

const string = (description) => ({ type: 'string', description });

export function createTool(service) {
  return {
    name: 'style_lab',
    description:
      'Run the Style Lab style-transfer tool: restyle a source image with one of 8 art styles (oil painting, anime, watercolor, cyberpunk, ukiyo-e, pixel art, 3D figurine, pencil sketch) plus an optional custom direction. Actions: status lists saved models and the current project; generate restyles the project source image and saves a version; presets lists style ids; models lists/saves image-generation provider profiles. The generate action spends the user\'s image-generation quota, so call it only when the user asked for a restyle.',
    parameters: {
      type: 'object',
      additionalProperties: false,
      required: ['action'],
      properties: {
        action: {
          type: 'string',
          enum: ['status', 'presets', 'generate', 'models', 'saveModel'],
          description:
            'status: current project plus configured models. presets: style ids and aspect ratios. generate: restyle the project source. models: list image providers. saveModel: add or update one provider profile.',
        },
        projectId: string('Project id, default "default".'),
        styleId: string('Style preset id from presets, default the project selection.'),
        customPrompt: string('Optional extra style direction appended to the preset prompt.'),
        aspectRatio: { type: 'string', enum: ['1:1', '16:9', '9:16', '4:3', '3:4'], description: 'Output aspect ratio.' },
        modelKey: string('Image provider key from models; default the project selection.'),
        setSource: {
          type: 'string',
          description:
            'generate only: a data URL or base64 image to use as the source, replacing the current one. Omit to reuse the project source.',
        },
        provider: {
          type: 'object',
          additionalProperties: false,
          description: 'saveModel only: the image-generation provider profile.',
          properties: {
            key: string('Stable key, lowercase letters, digits, dash or underscore.'),
            kind: { type: 'string', enum: ['magpie', 'openai-image', 'openai-chat', 'gemini'] },
            label: string('Display name in the model picker.'),
            baseURL: string('API base URL, for example https://api.openai.com/v1.'),
            model: string('Model id.'),
            apiKey: string('API key stored by the plugin; prefer apiKeyEnv when the key is in the environment.'),
            apiKeyEnv: string('Environment variable that holds the API key.'),
            aspectRatioField: { type: 'string', enum: ['size', 'aspect_ratio'] },
          },
          required: ['key', 'kind', 'baseURL', 'model'],
        },
      },
    },
    output: {
      schema: { type: 'object', properties: { ok: { type: 'boolean' } }, required: ['ok'] },
      render: (_args, value) => [{ type: 'text', text: JSON.stringify(value, null, 2) }],
    },
    timeoutMs: 280_000,
    async execute(args, exec) {
      try {
        if (args.action === 'status') {
          const state = await service.loadState(args.projectId || 'default');
          return {
            ok: true,
            project: {
              projectId: state.projectId,
              title: state.title,
              hasSource: Boolean(state.source),
              versionCount: state.versions.length,
              selectedStyleId: state.selectedStyleId,
              aspectRatio: state.aspectRatio,
              modelKey: state.modelKey,
            },
            models: service.listProviders(),
            styles: STYLE_PRESETS.map((s) => ({ id: s.id, label: s.label, tag: s.tag })),
          };
        }
        if (args.action === 'presets') {
          return { ok: true, data: await service.dispatch({ action: 'presets' }, exec) };
        }
        if (args.action === 'models') {
          return { ok: true, models: service.listProviders() };
        }
        if (args.action === 'saveModel') {
          return { ok: true, provider: await service.saveProvider(args.provider || {}) };
        }
        if (args.action === 'generate') {
          const projectId = args.projectId || 'default';
          if (args.setSource) {
            await service.dispatch(
              { action: 'uploadSource', projectId, data: args.setSource, name: 'agent-source' },
              exec,
            );
          }
          const result = await service.generate(projectId, {
            styleId: args.styleId,
            customPrompt: args.customPrompt,
            aspectRatio: args.aspectRatio,
            modelKey: args.modelKey,
          });
          return {
            ok: true,
            version: {
              id: result.version.id,
              imageId: result.version.imageId,
              styleLabel: result.version.styleLabel,
              modelLabel: result.version.modelLabel,
              aspectRatio: result.version.aspectRatio,
            },
            hint: '打开左侧栏的「风格变换」面板即可看到这张结果，并与原图做前后对比。',
          };
        }
        throw new Error(`不支持的操作：${args.action}`);
      } catch (error) {
        return {
          ok: false,
          error: { code: error.code || 'INTERNAL_ERROR', message: error.message || String(error) },
        };
      }
    },
  };
}

export function apply(ctx, config = {}) {
  ctx.effect(() => {
    seedProviders();
    const credentials = ctx.get('credentials');
    const service = new StyleLabService({
      logger: ctx.logger,
      getApiKey: async (envName) => {
        if (!envName) return undefined;
        if (credentials) {
          const ref = envName;
          const resolved = await credentials.resolve(ref);
          if (resolved?.value) return resolved.value;
        }
        return config.apiKeys?.[envName] || process.env[envName];
      },
    });

    const disposers = [];
    disposers.push(ctx.connection.fetch.register(createRoutes(service)));
    disposers.push(ctx.tools.register(createTool(service)));
    return async () => {
      for (const dispose of disposers.reverse()) {
        try {
          await dispose();
        } catch {
          // 卸载期间忽略单个清理失败
        }
      }
    };
  });
}
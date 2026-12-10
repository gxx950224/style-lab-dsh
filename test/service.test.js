import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { after, test } from 'node:test';
import assert from 'node:assert/strict';
import { ASPECT_RATIOS, extractImages, STYLE_PRESETS, StyleLabError, StyleLabService } from '../service.js';

const homes = [];
after(() => {
  for (const home of homes) rmSync(home, { recursive: true, force: true });
});

/** 每个测试独占一个数据目录，避免状态相互污染。 */
function freshHome() {
  const home = mkdtempSync(join(tmpdir(), 'style-lab-test-'));
  homes.push(home);
  process.env.STYLE_LAB_HOME = home;
  return home;
}

const TINY_PNG =
  'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==';

function makeService(overrides = {}) {
  freshHome();
  return new StyleLabService({ getApiKey: async () => 'test-key', ...overrides });
}

test('预设风格覆盖用户要的 8 种', () => {
  const ids = STYLE_PRESETS.map((s) => s.id);
  assert.equal(ids.length, 8);
  for (const id of ['oil-painting', 'anime', 'watercolor', 'cyberpunk', 'ukiyo-e', 'pixel-art', '3d-figurine', 'pencil-sketch']) {
    assert.ok(ids.includes(id), `缺少风格 ${id}`);
  }
  assert.deepEqual(ASPECT_RATIOS, ['1:1', '16:9', '9:16', '4:3', '3:4']);
});

test('默认项目自动创建且状态可回读', async () => {
  const service = makeService();
  const state = await service.loadState('default');
  assert.equal(state.projectId, 'default');
  assert.equal(state.source, null);
  assert.deepEqual(state.versions, []);
  assert.equal(state.selectedStyleId, 'oil-painting');
});

test('上传原图后写入 source，版本操作按预期联动', async () => {
  const service = makeService();
  await service.dispatch({ action: 'uploadSource', data: TINY_PNG, name: 'a.png' });
  const state = await service.loadState('default');
  assert.ok(state.source?.imageId);
  assert.equal(state.source.name, 'a.png');

  const bytes = await service.readImage('default', state.source.imageId);
  assert.equal(bytes.mimeType, 'image/png');
  assert.ok(bytes.bytes.length > 0);

  await service.saveState({
    ...state,
    versions: [
      { id: 'ver_a', imageId: state.source.imageId, styleId: 'anime', styleLabel: '日系动漫', createdAt: 1 },
      { id: 'ver_b', imageId: state.source.imageId, styleId: 'oil-painting', styleLabel: '经典油画', createdAt: 2 },
    ],
    activeVersionId: 'ver_b',
  });
  const active = await service.dispatch({ action: 'setActiveVersion', versionId: 'ver_a' });
  assert.equal(active.state.activeVersionId, 'ver_a');

  const afterDelete = await service.dispatch({ action: 'deleteVersion', versionId: 'ver_a' });
  assert.equal(afterDelete.state.versions.length, 1);
  assert.equal(afterDelete.state.activeVersionId, 'ver_b', '删掉当前版本后应回落到剩余的第一个版本');
});

test('删除当前版本后没有剩余版本时 activeVersionId 归零', async () => {
  const service = makeService();
  await service.dispatch({ action: 'uploadSource', projectId: 'p2', data: TINY_PNG });
  const state = await service.loadState('p2');
  await service.saveState({
    ...state,
    versions: [{ id: 'only', imageId: state.source.imageId, styleId: 'anime', styleLabel: 'x', createdAt: 1 }],
    activeVersionId: 'only',
  });
  const result = await service.dispatch({ action: 'deleteVersion', projectId: 'p2', versionId: 'only' });
  assert.equal(result.state.activeVersionId, null);
});

test('偏好保存只接受合法画幅并忽略非法值', async () => {
  const service = makeService();
  const ok = await service.dispatch({ action: 'savePrefs', aspectRatio: '9:16', selectedStyleId: 'anime' });
  assert.equal(ok.state.aspectRatio, '9:16');
  const bad = await service.dispatch({ action: 'savePrefs', aspectRatio: '7:3' });
  assert.equal(bad.state.aspectRatio, '9:16');
});

test('没有模型时报出可读的引导错误', () => {
  const service = makeService();
  assert.throws(
    () => service.resolveProvider(null),
    (error) => error instanceof StyleLabError && error.code === 'NO_PROVIDER',
  );
});

test('保存模型后可以按 key 选中，且留空 key 时沿用旧 Key', async () => {
  const service = makeService();
  const saved = await service.saveProvider({
    key: 'gateway',
    kind: 'openai-image',
    label: '网关',
    baseURL: 'https://gw.example.com/v1/',
    model: 'gpt-image-1',
    apiKey: 'sk-first',
  });
  assert.equal(saved.baseURL, 'https://gw.example.com/v1', '尾部斜杠应被去掉');
  assert.equal(saved.hasInlineKey, true);
  assert.equal(saved.apiKey, undefined, '对外不返回明文 Key');

  await service.saveProvider({
    key: 'gateway',
    kind: 'openai-image',
    label: '网关2',
    baseURL: 'https://gw.example.com/v1',
    model: 'gpt-image-1-mini',
  });
  const providers = service.listProviders();
  assert.equal(providers.length, 1, '同 key 应更新而不是新增');
  assert.equal(providers[0].model, 'gpt-image-1-mini');
  assert.equal(providers[0].hasInlineKey, true, '新配置没填 Key 时应沿用已保存值');
});

test('非法模型配置被拒绝', async () => {
  const service = makeService();
  await assert.rejects(
    () => service.saveProvider({ key: 'Bad Key', kind: 'openai-image', baseURL: 'https://a/v1', model: 'm' }),
    (error) => error.code === 'INVALID_PROVIDER_KEY',
  );
  await assert.rejects(
    () => service.saveProvider({ key: 'ok', kind: 'openai-image', baseURL: 'ftp://a', model: 'm' }),
    (error) => error.code === 'INVALID_BASE_URL',
  );
  await assert.rejects(
    () => service.saveProvider({ key: 'ok', kind: 'openai-image', baseURL: 'https://a/v1', model: '' }),
    (error) => error.code === 'INVALID_MODEL',
  );
  assert.equal(service.listProviders().length, 0, '被拒绝的配置不应落盘');
});

test('图片内容解析：data URL 与裸 base64 都能吃', async () => {
  const service = makeService();
  const fromDataUrl = await service.putImage('default', TINY_PNG, 'x');
  assert.equal(fromDataUrl.mimeType, 'image/png');
  const bare = TINY_PNG.split(',')[1];
  const fromBare = await service.putImage('default', bare, 'y');
  assert.equal(fromBare.mimeType, 'image/png');
  assert.notEqual(fromDataUrl.imageId, fromBare.imageId);
});

test('不合法的项目/图片标识被拒绝', async () => {
  const service = makeService();
  await assert.rejects(() => service.loadState('../../etc'), (e) => e.code === 'INVALID_PROJECT');
  await assert.rejects(() => service.readImage('default', '../x.png'), (e) => e.code === 'INVALID_IMAGE');
});

test('extractImages 覆盖 OpenAI images、chat 与 Gemini 三种响应', () => {
  assert.equal(
    extractImages({ data: [{ b64_json: 'A'.repeat(100) }] })[0].base64.length,
    100,
  );
  assert.equal(
    extractImages({ candidates: [{ content: { parts: [{ inlineData: { data: 'B'.repeat(80), mimeType: 'image/webp' } }] } }] })[0]
      .mimeType,
    'image/webp',
  );
  const chat = extractImages({ choices: [{ message: { content: `图片：![x](data:image/png;base64,${'C'.repeat(80)})` } }] });
  assert.equal(chat[0].mimeType, 'image/png');
  assert.equal(extractImages({ data: [] }).length, 0);
});

test('生图走通时落盘为新版本并更新 activeVersionId', async (t) => {
  const service = makeService();
  await service.dispatch({ action: 'uploadSource', data: TINY_PNG, name: 'src.png' });
  await service.saveProvider({
    key: 'fake',
    kind: 'openai-image',
    label: 'Fake',
    baseURL: 'https://fake.example.com/v1',
    model: 'fake-image',
    apiKey: 'sk-test',
  });

  const requests = [];
  t.mock.method(globalThis, 'fetch', async (url, init = {}) => {
    requests.push({ url: String(url), method: init.method });
    if (String(url).endsWith('/images/edits')) {
      return new Response(JSON.stringify({ data: [{ b64_json: TINY_PNG.split(',')[1] }] }), { status: 200 });
    }
    throw new Error(`unexpected ${url}`);
  });

  const result = await service.generate('default', { styleId: 'anime', modelKey: 'fake', aspectRatio: '16:9' });
  assert.equal(requests.length, 1);
  assert.match(requests[0].url, /\/images\/edits$/);
  assert.equal(requests[0].method, 'POST');
  assert.equal(result.version.styleLabel, '日系动漫');
  assert.equal(result.version.aspectRatio, '16:9');
  assert.equal(result.state.versions.length, 1);
  assert.equal(result.state.activeVersionId, result.version.id);
  assert.equal(result.state.modelKey, 'fake');
});

test('images/edits 失败时回落到 images/generations', async (t) => {
  const service = makeService();
  await service.dispatch({ action: 'uploadSource', data: TINY_PNG });
  await service.saveProvider({
    key: 'fallback',
    kind: 'openai-image',
    baseURL: 'https://fallback.example.com/v1',
    model: 'm',
    apiKey: 'sk-test',
  });
  let editCalls = 0;
  t.mock.method(globalThis, 'fetch', async (url) => {
    if (String(url).endsWith('/images/edits')) {
      editCalls += 1;
      return new Response('unsupported endpoint', { status: 404 });
    }
    return new Response(JSON.stringify({ data: [{ b64_json: TINY_PNG.split(',')[1] }] }), { status: 200 });
  });
  const result = await service.generate('default', { styleId: 'pixel-art', modelKey: 'fallback' });
  assert.equal(editCalls, 1);
  assert.equal(result.version.styleLabel, '像素艺术');
});

test('上游没返回图片时给出明确错误', async (t) => {
  const service = makeService();
  await service.dispatch({ action: 'uploadSource', data: TINY_PNG });
  await service.saveProvider({
    key: 'empty',
    kind: 'gemini',
    baseURL: 'https://gemini.example.com/v1beta',
    model: 'm',
    apiKey: 'k',
  });
  t.mock.method(globalThis, 'fetch', async () => new Response(JSON.stringify({ candidates: [] }), { status: 200 }));
  await assert.rejects(
    () => service.generate('default', { styleId: 'anime', modelKey: 'empty' }),
    (error) => error.code === 'NO_IMAGE_RETURNED',
  );
});

test('没有原图时拒绝生成', async () => {
  const service = makeService();
  await assert.rejects(
    () => service.generate('default', { styleId: 'anime' }),
    (error) => error.code === 'NO_SOURCE',
  );
});

test('Gemini 分支使用 x-goog-api-key 与 inline_data', async (t) => {
  const service = makeService();
  await service.dispatch({ action: 'uploadSource', data: TINY_PNG });
  await service.saveProvider({
    key: 'gem',
    kind: 'gemini',
    baseURL: 'https://gem.example.com/v1beta',
    model: 'gemini-2.5-flash-image',
    apiKey: 'secret',
  });
  let captured;
  t.mock.method(globalThis, 'fetch', async (url, init) => {
    captured = { url: String(url), headers: init.headers, body: JSON.parse(init.body) };
    return new Response(
      JSON.stringify({ candidates: [{ content: { parts: [{ inlineData: { data: TINY_PNG.split(',')[1], mimeType: 'image/png' } }] } }] }),
      { status: 200 },
    );
  });
  await service.generate('default', { styleId: 'anime', modelKey: 'gem' });
  assert.match(captured.url, /:generateContent$/);
  assert.equal(captured.headers['x-goog-api-key'], 'secret');
  assert.equal(captured.body.contents[0].parts[1].inline_data.mime_type, 'image/png');
});

test('自定义描述会拼进 prompt 并标记版本', async (t) => {
  const service = makeService();
  await service.dispatch({ action: 'uploadSource', data: TINY_PNG });
  await service.saveProvider({ key: 'c', kind: 'openai-image', baseURL: 'https://c.example.com/v1', model: 'm', apiKey: 'k' });
  let prompt;
  t.mock.method(globalThis, 'fetch', async (_url, init) => {
    prompt = init.body?.get?.('prompt');
    return new Response(JSON.stringify({ data: [{ b64_json: TINY_PNG.split(',')[1] }] }), { status: 200 });
  });
  const result = await service.generate('default', { styleId: 'anime', modelKey: 'c', customPrompt: '加金色逆光' });
  assert.match(prompt, /Additional direction: 加金色逆光/);
  assert.equal(result.version.styleLabel, '日系动漫 · 自定义');
});

test('项目列表与删除', async () => {
  const service = makeService();
  const created = await service.dispatch({ action: 'createProject', title: '测试项目' });
  assert.match(created.state.projectId, /^p_/);
  const list = await service.dispatch({ action: 'projects' });
  assert.ok(list.projects.some((p) => p.projectId === created.state.projectId));
  await service.dispatch({ action: 'deleteProject', projectId: created.state.projectId });
  const afterList = await service.dispatch({ action: 'projects' });
  assert.ok(!afterList.projects.some((p) => p.projectId === created.state.projectId));
  await assert.rejects(
    () => service.dispatch({ action: 'deleteProject', projectId: 'default' }),
    (error) => error.code === 'PROTECTED_PROJECT',
  );
});

test('未知操作给出明确错误', async () => {
  const service = makeService();
  await assert.rejects(
    () => service.dispatch({ action: 'nope' }),
    (error) => error.code === 'UNKNOWN_ACTION',
  );
});
test('清空原图时一起清掉版本，避免留下无法查看的版本条', async () => {
  const service = makeService();
  await service.dispatch({ action: 'uploadSource', data: TINY_PNG, name: 'a.png' });
  const state = await service.loadState('default');
  await service.saveState({
    ...state,
    versions: [{ id: 'v', imageId: state.source.imageId, styleId: 'anime', styleLabel: 'x', createdAt: 1 }],
    activeVersionId: 'v',
  });
  const cleared = await service.dispatch({ action: 'clearSource' });
  assert.equal(cleared.state.source, null);
  assert.deepEqual(cleared.state.versions, []);
  assert.equal(cleared.state.activeVersionId, null);
});

test('生成过程中的取消会中止上游请求', async (t) => {
  const service = makeService();
  await service.dispatch({ action: 'uploadSource', data: TINY_PNG });
  await service.saveProvider({
    key: 'abortable',
    kind: 'openai-image',
    baseURL: 'https://abort.example.com/v1',
    model: 'm',
    apiKey: 'k',
  });
  let sawAbort = false;
  t.mock.method(globalThis, 'fetch', async (_url, init = {}) => {
    // 上游请求一直挂着，直到传进来的 signal 被 abort
    await new Promise((resolve) => {
      const onAbort = () => { sawAbort = true; resolve(); };
      if (init.signal?.aborted) return onAbort();
      init.signal?.addEventListener('abort', onAbort, { once: true });
    });
    throw Object.assign(new Error('aborted'), { name: 'AbortError' });
  });

  const controller = new AbortController();
  const pending = service.generate('default', { styleId: 'anime', modelKey: 'abortable', signal: controller.signal });
  setTimeout(() => controller.abort(), 20);
  await assert.rejects(() => pending);
  assert.equal(sawAbort, true, '取消必须真的传到上游 fetch');
});

test('没有 signal 时上游请求仍然正常完成', async (t) => {
  const service = makeService();
  await service.dispatch({ action: 'uploadSource', data: TINY_PNG });
  await service.saveProvider({ key: 'nosig', kind: 'openai-image', baseURL: 'https://n.example.com/v1', model: 'm', apiKey: 'k' });
  t.mock.method(globalThis, 'fetch', async () => new Response(JSON.stringify({ data: [{ b64_json: TINY_PNG.split(',')[1] }] }), { status: 200 }));
  const result = await service.generate('default', { styleId: 'anime', modelKey: 'nosig' });
  assert.ok(result.version.id);
});

test('Magpie 通道把参考图作为 reference_images 发出，并解析回图片', async (t) => {
  const service = makeService();
  await service.dispatch({ action: 'uploadSource', data: TINY_PNG, name: 'a.png' });
  await service.saveProvider({
    key: 'magpie',
    kind: 'magpie',
    label: 'Magpie',
    baseURL: 'http://127.0.0.1:3425',
    model: '',
    apiKey: 'gw-key',
  });

  let sent;
  t.mock.method(globalThis, 'fetch', async (url, init = {}) => {
    sent = { url: String(url), auth: init.headers?.authorization, body: JSON.parse(init.body) };
    return new Response(
      JSON.stringify({
        jsonrpc: '2.0',
        id: 1,
        result: { content: [{ type: 'image', data: TINY_PNG.split(',')[1], mimeType: 'image/png' }] },
      }),
      { status: 200 },
    );
  });

  const result = await service.generate('default', { styleId: 'oil-painting', modelKey: 'magpie', aspectRatio: '16:9' });
  assert.equal(sent.url, 'http://127.0.0.1:3425/mcp/magpie/image', '应打到 Magpie 的图像服务');
  assert.equal(sent.auth, 'Bearer gw-key');
  assert.equal(sent.body.params.name, 'generate_image');
  assert.equal(sent.body.params.arguments.size, '1536x1024', '混元等模型只认 WxH，不能传比例');
  assert.match(sent.body.params.arguments.reference_images[0], /^data:image\/png;base64,/);
  assert.equal(result.version.styleLabel, '经典油画');
});

test('Magpie 未配置画图模型时给出可操作的错误码', async (t) => {
  const service = makeService();
  await service.dispatch({ action: 'uploadSource', data: TINY_PNG });
  await service.saveProvider({
    key: 'magpie-empty',
    kind: 'magpie',
    baseURL: 'http://127.0.0.1:3425',
    model: '',
    apiKey: 'k',
  });
  t.mock.method(globalThis, 'fetch', async () =>
    new Response(
      JSON.stringify({
        result: {
          isError: true,
          content: [{ type: 'text', text: "no image: no model to draw with: pick one in magpie's Settings" }],
        },
      }),
      { status: 200 },
    ),
  );
  await assert.rejects(
    () => service.generate('default', { styleId: 'anime', modelKey: 'magpie-empty' }),
    (error) => error.code === 'MAGPIE_NO_IMAGE_MODEL' && /Magpie/.test(error.message),
  );
});

test('Magpie 异步出图：从 _meta 和长句子里都能认出任务 id', async (t) => {
  const service = makeService();
  await service.dispatch({ action: 'uploadSource', data: TINY_PNG });
  await service.saveProvider({ key: 'magpie-async', kind: 'magpie', baseURL: 'http://127.0.0.1:3425', model: '', apiKey: 'k' });
  let calls = 0;
  t.mock.method(globalThis, 'fetch', async (_url, init = {}) => {
    const body = JSON.parse(init.body);
    calls += 1;
    if (body.params.name === 'generate_image') {
      // 真实返回：id 埋在句子里，_meta 里也有
      return new Response(
        JSON.stringify({
          result: {
            _meta: { 'usemagpie.ai/pending': 'img_a4f65d9c8dc0ea077148c6d3' },
            content: [
              {
                type: 'text',
                text: 'The image is still being made (20 s so far). Call generation_result with id "img_a4f65d9c8dc0ea077148c6d3" to wait for it.',
              },
            ],
          },
        }),
        { status: 200 },
      );
    }
    return new Response(
      JSON.stringify({ result: { content: [{ type: 'image', data: TINY_PNG.split(',')[1], mimeType: 'image/png' }] } }),
      { status: 200 },
    );
  });
  const result = await service.generate('default', { styleId: 'anime', modelKey: 'magpie-async' });
  assert.equal(calls, 2, '先生成再轮询一次');
  assert.ok(result.version.id);
});

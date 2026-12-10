# 风格变换（Style lab）

把一张图重绘成 8 种艺术风格，用拖动滑块对比原图与成品，版本自动保留，生图模型随时切换。这个插件把 Google Flow 上的「风格变换对比实验室」搬进了 DSH。

## 安装

```bash
dsh plugin install @gxx-labs/dsh-style-lab
```

或者在 DSH 的 **插件** → **添加插件** 里填入包名 `@gxx-labs/dsh-style-lab`。

装好后左侧栏会出现 **风格变换** 图标。

## 怎么用

1. 左侧栏点 **风格变换** 图标进入面板。
2. 在左侧画布点「选择图片」，或直接把图片文件拖进去。
3. 右侧选一个艺术风格，按需填「补充风格描述」和「输出画幅比例」。
4. 点底部 **应用风格变换**。生成完成后主画布会自动切换到对比模式，拖动中间滑块看前后差异。
5. 下方版本条保留每次结果，点缩略图切换、点右上角 × 删除、点「下载当前版本」导出。

## 生图模型

点右侧「管理模型」可以增删改模型配置。每条配置就是一份接口档案，切换模型 = 在「生图模型」下拉里选另一条。支持三种接口类型：

| 接口类型 | 请求 | 适用 |
|---|---|---|
| `magpie` | `POST {baseURL}/mcp/magpie/image`，调 `generate_image` 带 `reference_images` | Magpie 的**原生图生图**，图片模型在 Magpie 设置里选 |
| `openai-image` | `POST {baseURL}/images/edits`（失败回落 `/images/generations`） | OpenAI `gpt-image-1`、支持 edits 的兼容网关 |
| `openai-chat` | `POST {baseURL}/chat/completions`，`modalities: ["image","text"]` | 走对话接口出图的网关 |
| `gemini` | `POST {baseURL}/models/{model}:generateContent` | Google Gemini 官方 `gemini-2.5-flash-image` 等 |

内置四条模板（Magpie、OpenAI、Gemini、兼容网关）。`magpie` 类型的模型名可以留空——用 Magpie 设置里指定的图模型。

### 关于 Magpie 网关

`http://127.0.0.1:3425` 这个网关看起来像是「OpenAI 兼容」，但实际**只有 `/mcp/magpie/image` 能出图**：

- `/v1/models` 里的 13 个模型全是文本/多模态理解模型，`images: true` 只表示**能读图**，不是能画图；
- `/v1/images/generations` 会返回 `model [auto] is not supported on image endpoint`；
- `/v1/chat/completions` 加 `modalities:["image","text"]` 时，模型只会回一段 SVG 文本或一句「图给你了」，**响应体里没有图片数据**；
- 真正的出图走 `/mcp/magpie/image` 的 `generate_image`，它支持 `reference_images` 做图生图。

所以要把网关当生图源用，请选 `magpie` 类型，并在 **Magpie → 设置 → 模型 → 图像 → 图像生成** 里指定一个能画图的模型（对应设置项 `imageGen`）。

**API Key 有三种放法**，优先级从高到低：

1. 在面板「API Key」里直接填（存在 `~/.dsh/style-lab/providers.json`，文件权限 0600，接口不回传明文）；
2. 填「环境变量」名字，从 DSH 凭证服务或进程环境读取（例如 `OPENAI_API_KEY`）；
3. 提前 `export OPENAI_API_KEY=...` 再启动 DSH。

## Agent 工具

插件同时注册了 `style_lab` 工具，Agent 可以：

- `status` —— 看当前项目、已配模型、可用风格；
- `presets` —— 列出风格 id 与画幅；
- `models` / `saveModel` —— 查看或写入模型配置；
- `generate` —— 对项目原图执行重绘（可顺带用 `setSource` 换原图）。

提醒 Agent 时明确说「用 style_lab 生成」即可；生成会消耗你配置渠道的额度。

## 数据存哪

`~/.dsh/style-lab/`：

```
providers.json              模型配置（含 Key，0600）
projects/<projectId>/state.json   项目状态：原图、版本清单、当前选择
projects/<projectId>/images/*     原图与每个版本的图片文件
```

设置环境变量 `STYLE_LAB_HOME` 可以换目录。项目默认有一个 `default`，可在顶部「新建项目」开新的。

## 已知限制

- 生成是同步等待：上游慢的时候按钮会一直转，单次请求超时默认 240 秒。
- `openai-image` 的画幅通过 `size` 参数传递（1024x1024 / 1536x1024 / 1024x1536 等），具体取值受上游模型支持范围限制。
- 参考图会以 base64 或 multipart 完整发给上游，单图上限 24 MB。
- 中转网关对 `images/edits` 的实现差异很大；失败时会自动回落 `images/generations`，但回落路径不带参考图，效果可能偏离。如果你确认网关不支持 edits，改用 `magpie` 类型或 `gemini` 类型更可靠。
- `magpie` 通道出图超过约 20 秒时，Magpie 会返回一个任务 id（藏在 `_meta["usemagpie.ai/pending"]` 和那句 `call generation_result with id "img_…"` 里），插件会自动用 `generation_result` 轮询取图，最多约 5 分钟。
- Magpie 的 `size` 文档说可以传比例，但混元后端传 `1:1` 会被 400 拒绝。插件内部会把画幅换算成 `WxH`：`1024x1024 / 1536x1024 / 1024x1536 / 1408x1056 / 1056x1408`。
- 混元出图右下角带「AI生成 WORKBUDDY」水印，这是上游行为，插件不去掉。
- Magpie 里没指定图模型时，本插件会直接告诉你该去哪里选，而不是抛一段原始 JSON。
- 版本条最多保留 50 个，超出后最旧的会被裁掉（磁盘上的图片文件不会自动清理）。
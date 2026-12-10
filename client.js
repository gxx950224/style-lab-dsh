window.__ModuleLoader__.load({
  id: '@gxx-labs/dsh-style-lab',
  factory(require) {
    const React = require('react');
    const h = React.createElement;
    const ns = 'styleLab';

    // ---------------------------------------------------------------- 文案
    const dictionaries = {
      zh: {
        title: '风格变换',
        subtitle: '原图 + 风格预设 + 前后对比，一站式风格实验室',
        stageEmptyTitle: '从本机选择或拖入一张图片',
        stageEmptyHint: '用 8 种风格重绘这张图，拖动中间滑块即可对比前后效果。',
        pickImage: '选择图片',
        replaceImage: '更换图片',
        source: '原图素材',
        ready: '已就绪 · 支持拖拽替换',
        dropHere: '松开以替换原图',
        loadingSource: '正在加载原图…',
        generating: '正在重绘风格化结果…',
        styles: '选择艺术风格',
        customPrompt: '补充风格描述（可选）',
        customPlaceholder: '例如：增加金色逆光、保留人物面部细节、更浓郁的色彩…',
        aspect: '输出画幅比例',
        model: '生图模型',
        modelHint: '点「管理模型」可添加任意 OpenAI 兼容或 Gemini 接口。',
        manageModels: '管理模型',
        noModel: '还没有可用模型',
        addModel: '添加模型',
        generate: '应用风格变换',
        generatingButton: '正在生成风格…',
        versions: '已保留的版本',
        download: '下载当前版本',
        downloading: '正在下载…',
        deleteVersion: '删除此版本',
        original: '原图',
        noVersions: '还没有生成结果，选好风格后点「应用风格变换」。',
        project: '项目',
        newProject: '新建项目',
        renameProject: '重命名',
        deleteProject: '删除项目',
        projectNamePrompt: '项目名称',
        defaultProject: '默认项目',
        confirmDeleteProject: '删除这个项目？所有版本会一起删掉。',
        error: '操作未完成',
        retry: '重试',
        modelDialogTitle: '生图模型',
        modelDialogHint: '每个模型是一份接口配置。切换模型就是在这里选一条，或新加一条。',
        kind: '接口类型',
        kindOpenAIImage: 'OpenAI 图像接口（images/edits）',
        kindOpenAIChat: 'OpenAI 对话式（chat/completions 出图）',
        kindGemini: 'Google Gemini（generateContent）',
        kindMagpie: 'Magpie 图像服务（原生图生图）',
        modelKey: '标识',
        modelKeyHint: '小写字母、数字、短横线，用于记住选择',
        label: '显示名称',
        baseURL: '接口地址',
        modelId: '模型名',
        apiKey: 'API Key',
        apiKeyKeep: '留空则沿用已保存的 Key',
        apiKeyEnv: '或读取环境变量',
        apiKeyEnvHint: '例如 OPENAI_API_KEY；也可在 DSH 凭证里存同名 Key',
        aspectField: '画幅参数',
        aspectFieldSize: 'size（如 1024x1024）',
        aspectFieldRatio: 'aspect_ratio（如 16:9）',
        save: '保存',
        remove: '删除',
        edit: '编辑',
        builtin: '预设模板',
        hasKey: '已配置 Key',
        noKey: '未配置 Key',
        close: '关闭',
        modelSaved: '模型已保存',
        modelDeleted: '模型已删除',
        confirmDeleteModel: '删除这个模型配置？',
        noProviderError: '还没有配置生图模型，请先在「生图模型」里添加一个。',
        dragHint: '拖动对比',
        cleared: '已清空原图',
        clearSource: '清空原图',
        loading: '加载中…',
        needImageFile: '请选择图片文件（PNG / JPEG / WebP）。',
        readImageFailed: '读取图片失败，请重试。',
        busyGenerating: '正在生成风格，请等这一张完成后再操作。',
        sourceChanged: '原图已更换',
        dismiss: '关闭提示',
        cancel: '取消',
        ok: '确定',
        create: '创建',
        delete: '删除',
        showRawError: '查看原始错误',
        errMagpieNoModel: 'Magpie 还没有指定画图用的模型。去 Magpie → 设置 → 模型 → 图像 → 图像生成 选一个，或改用下面的其他模型。',
        errNoApiKey: '这条模型配置缺少 API Key，点右侧「管理模型」补上。',
        errUpstream: '上游生图接口拒绝了这次请求，展开下方「查看原始错误」可以看原文。',
        errNoImage: '上游只返回了文字，没有返回图片。多半是这条模型不支持出图。',
        errTooLarge: '图片超过 24 MB，请换一张小一点的。',
      },
      en: {
        title: 'Style lab',
        subtitle: 'A source image, a style preset, and a before/after slider.',
        stageEmptyTitle: 'Pick or drop an image',
        stageEmptyHint: 'Restyle it with 8 presets, then drag the handle to compare before and after.',
        pickImage: 'Choose image',
        replaceImage: 'Replace image',
        source: 'Source image',
        ready: 'Ready · drop or replace',
        dropHere: 'Drop to replace the source',
        loadingSource: 'Loading source image…',
        generating: 'Restyling the image…',
        styles: 'Art style',
        customPrompt: 'Extra direction (optional)',
        customPlaceholder: 'e.g. golden rim light, keep the face detail, richer color',
        aspect: 'Aspect ratio',
        model: 'Image model',
        modelHint: 'Manage models opens any OpenAI-compatible or Gemini endpoint.',
        manageModels: 'Manage models',
        noModel: 'No model configured',
        addModel: 'Add model',
        generate: 'Apply style',
        generatingButton: 'Restyling…',
        versions: 'Saved versions',
        download: 'Download current',
        downloading: 'Downloading…',
        deleteVersion: 'Delete this version',
        original: 'Source',
        noVersions: 'No result yet. Pick a style, then apply it.',
        project: 'Project',
        newProject: 'New project',
        renameProject: 'Rename',
        deleteProject: 'Delete project',
        projectNamePrompt: 'Project name',
        defaultProject: 'Default project',
        confirmDeleteProject: 'Delete this project and all its versions?',
        error: 'Incomplete',
        retry: 'Retry',
        modelDialogTitle: 'Image models',
        modelDialogHint: 'Each model is one endpoint profile. Switching models means picking one here.',
        kind: 'Endpoint kind',
        kindOpenAIImage: 'OpenAI images (images/edits)',
        kindOpenAIChat: 'OpenAI chat (chat/completions)',
        kindGemini: 'Google Gemini (generateContent)',
        kindMagpie: 'Magpie image service (native image-to-image)',
        modelKey: 'Key',
        modelKeyHint: 'Lowercase letters, digits, dash; remembers the selection',
        label: 'Display name',
        baseURL: 'Base URL',
        modelId: 'Model id',
        apiKey: 'API key',
        apiKeyKeep: 'Leave blank to keep the saved key',
        apiKeyEnv: 'Or read an environment variable',
        apiKeyEnvHint: 'e.g. OPENAI_API_KEY, or a DSH credential with that name',
        aspectField: 'Aspect parameter',
        aspectFieldSize: 'size (e.g. 1024x1024)',
        aspectFieldRatio: 'aspect_ratio (e.g. 16:9)',
        save: 'Save',
        remove: 'Remove',
        edit: 'Edit',
        builtin: 'Preset template',
        hasKey: 'Key configured',
        noKey: 'No key',
        close: 'Close',
        modelSaved: 'Model saved',
        modelDeleted: 'Model removed',
        confirmDeleteModel: 'Remove this model profile?',
        noProviderError: 'No image model yet. Add one in Manage models first.',
        dragHint: 'Drag to compare',
        cleared: 'Source cleared',
        clearSource: 'Clear source',
        loading: 'Loading…',
        needImageFile: 'Pick an image file (PNG, JPEG or WebP).',
        readImageFailed: 'Could not read the image. Try again.',
        busyGenerating: 'A generation is running. Wait for it to finish first.',
        sourceChanged: 'Source changed',
        dismiss: 'Dismiss',
        cancel: 'Cancel',
        ok: 'OK',
        create: 'Create',
        delete: 'Delete',
        showRawError: 'Show the raw error',
        errMagpieNoModel: 'Magpie has no image model set. Choose one in Magpie → Settings → Models → Images → Image generation, or pick another model below.',
        errNoApiKey: 'This model has no API key. Add one in Manage models.',
        errUpstream: 'The image endpoint rejected the request. Open "Show the raw error" for the original text.',
        errNoImage: 'The endpoint returned text but no image, which usually means this model cannot draw.',
        errTooLarge: 'That image is over 24 MB. Try a smaller one.',
      },
    };

    // ---------------------------------------------------------------- 样式
    const css = `
.slab{--slab-accent:#f5a623;--slab-accent-ink:#1b1200;display:flex;flex-direction:column;height:100%;min-height:0;color:var(--dsw-alias-label-primary);background:var(--dsw-alias-bg-base);font-size:14px;line-height:1.5}
.slab *{box-sizing:border-box}
.slab h1,.slab h2,.slab h3,.slab p{margin:0}
.slab button,.slab input,.slab select,.slab textarea{font:inherit;color:inherit}
.slab button{cursor:pointer;border:1px solid var(--dsw-alias-border-l1);background:var(--dsw-alias-bg-layer-1);color:var(--dsw-alias-label-primary);border-radius:8px;min-height:32px;padding:5px 12px;white-space:nowrap;transition:background .12s,border-color .12s}
.slab button:hover:not(:disabled){background:var(--dsw-alias-bg-layer-2)}
.slab button:disabled{opacity:.5;cursor:not-allowed}
.slab button:focus-visible,.slab input:focus-visible,.slab select:focus-visible,.slab textarea:focus-visible{outline:2px solid var(--dsw-alias-brand-primary);outline-offset:1px}
.slab .slab-accent{background:var(--slab-accent);border-color:var(--slab-accent);color:var(--slab-accent-ink);font-weight:600}
.slab .slab-accent:hover:not(:disabled){filter:brightness(1.06);background:var(--slab-accent)}
.slab .slab-primary{color:var(--dsw-alias-brand-primary);border-color:var(--dsw-alias-brand-primary);font-weight:600}
.slab .slab-ghost{border-color:transparent;background:transparent}
.slab .slab-ghost:hover:not(:disabled){background:var(--dsw-alias-bg-layer-2)}
.slab input,.slab select,.slab textarea{background:var(--dsw-alias-bg-base);border:1px solid var(--dsw-alias-border-l2);border-radius:7px;padding:6px 9px;width:100%;min-width:0}
.slab textarea{resize:vertical;line-height:1.45}
.slab input::placeholder,.slab textarea::placeholder{color:var(--dsw-alias-label-secondary)}

.slab-head{display:flex;align-items:center;justify-content:space-between;gap:12px;padding:16px 20px;border-bottom:1px solid var(--dsw-alias-border-l1);flex-wrap:wrap}
.slab-head-main{display:flex;align-items:center;gap:11px;min-width:0}
.slab-head h1{font-size:17px;font-weight:600;letter-spacing:-.2px}
.slab-head .slab-sub{font-size:12px;color:var(--dsw-alias-label-secondary)}
.slab-head-tools{display:flex;align-items:center;gap:8px;flex-wrap:wrap}
.slab-head-tools select{width:auto;min-width:130px;max-width:230px;min-height:32px}

.slab-body{display:flex;flex:1;min-height:0;flex-direction:column}
@media(min-width:960px){.slab-body{flex-direction:row}}

.slab-stage-wrap{flex:1;min-height:0;display:flex;flex-direction:column;gap:10px;padding:14px 16px;overflow:hidden}
@media(min-width:960px){.slab-stage-wrap{padding:18px 20px}}
.slab-stage{position:relative;flex:1;min-height:220px;border-radius:12px;overflow:hidden;background:#0b0b0e;border:1px solid var(--dsw-alias-border-l1);display:flex;align-items:center;justify-content:center}
.slab-stage.slab-dragover{border-color:var(--slab-accent);box-shadow:inset 0 0 0 2px color-mix(in srgb,var(--slab-accent) 45%,transparent)}
.slab-drop{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:12px;text-align:center;width:100%;height:100%;padding:28px;border:2px dashed var(--dsw-alias-border-l2);border-radius:12px;background:var(--dsw-alias-bg-layer-1);cursor:pointer}
.slab-drop:hover{border-color:var(--slab-accent)}
.slab-drop-icon{width:52px;height:52px;border-radius:15px;display:flex;align-items:center;justify-content:center;border:1px solid color-mix(in srgb,var(--slab-accent) 40%,transparent);background:color-mix(in srgb,var(--slab-accent) 14%,transparent);color:var(--slab-accent)}
.slab-drop strong{font-size:14px}
.slab-drop span{font-size:12px;color:var(--dsw-alias-label-secondary);max-width:30em}
.slab-stage img{display:block;max-width:100%;max-height:100%;width:100%;height:100%;object-fit:contain;pointer-events:none;user-select:none}
.slab-compare{position:relative;width:100%;height:100%;overflow:hidden;cursor:ew-resize;touch-action:none;user-select:none}
.slab-compare .slab-after{position:absolute;inset:0}
.slab-compare .slab-before{position:absolute;inset:0;overflow:hidden}
.slab-badge{position:absolute;top:10px;padding:3px 8px;border-radius:6px;font-size:11px;font-weight:600;pointer-events:none;z-index:2}
.slab-badge-l{left:10px;background:rgba(0,0,0,.66);color:#eee;border:1px solid rgba(255,255,255,.14)}
.slab-badge-r{right:10px;background:var(--slab-accent);color:var(--slab-accent-ink)}
.slab-handle{position:absolute;top:0;bottom:0;width:2px;background:var(--slab-accent);z-index:3;pointer-events:none;box-shadow:0 0 10px color-mix(in srgb,var(--slab-accent) 65%,transparent)}
.slab-knob{position:absolute;top:50%;left:50%;transform:translate(-50%,-50%);width:38px;height:38px;border-radius:50%;background:var(--slab-accent);color:var(--slab-accent-ink);display:flex;align-items:center;justify-content:center;border:2px solid #fff;box-shadow:0 2px 10px rgba(0,0,0,.35)}
.slab-veil{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:9px;background:rgba(6,8,12,.72);color:#e9edf5;font-size:12px;z-index:4;backdrop-filter:blur(2px)}
.slab-spin{animation:slab-spin 1s linear infinite}
@keyframes slab-spin{to{transform:rotate(360deg)}}
.slab-drop-overlay{position:absolute;inset:0;z-index:6;display:flex;align-items:center;justify-content:center;background:color-mix(in srgb,var(--slab-accent) 20%,rgba(0,0,0,.5));border:2px solid var(--slab-accent);border-radius:12px;font-weight:600;color:#fff;pointer-events:none}

.slab-versions{display:flex;flex-direction:column;gap:7px;flex:none}
.slab-versions-head{display:flex;align-items:center;justify-content:space-between;gap:10px;font-size:12px;color:var(--dsw-alias-label-secondary)}
.slab-versions-head strong{display:inline-flex;align-items:center;gap:6px;color:var(--dsw-alias-label-primary);font-weight:600}
.slab-strip{display:flex;gap:8px;overflow-x:auto;padding-bottom:4px}
.slab-thumb-wrap{position:relative;flex:none;width:82px;height:64px;border-radius:9px;border:1px solid var(--dsw-alias-border-l1);background:var(--dsw-alias-bg-layer-1);overflow:hidden}
.slab-thumb-wrap.slab-on{border-color:var(--slab-accent);box-shadow:0 0 0 1px var(--slab-accent)}
.slab-thumb{position:absolute;inset:0;width:100%;height:100%;border:0;border-radius:0;padding:0;background:transparent;overflow:hidden;min-height:0}
.slab-thumb:hover:not(:disabled){background:transparent;filter:brightness(1.08)}
.slab-thumb img{width:100%;height:100%;object-fit:cover;display:block}
.slab-thumb-label{position:absolute;inset-inline:0;bottom:0;padding:2px 5px;font-size:10px;font-weight:500;color:#fff;background:linear-gradient(to top,rgba(0,0,0,.86),transparent);text-align:left;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.slab-thumb-del{position:absolute;top:3px;right:3px;width:18px;height:18px;min-height:18px;padding:0;border-radius:4px;background:rgba(0,0,0,.7);border:0;color:#ddd;opacity:0;transition:opacity .12s;display:flex;align-items:center;justify-content:center;font-size:12px;line-height:1}
.slab-thumb-wrap:hover .slab-thumb-del,.slab-thumb-del:focus-visible{opacity:1}
.slab-thumb-del:hover{background:rgba(0,0,0,.9);color:#ff8080}

.slab-side{flex:none;width:100%;border-top:1px solid var(--dsw-alias-border-l1);background:var(--dsw-alias-bg-layer-1);display:flex;flex-direction:column;min-height:0}
@media(min-width:960px){.slab-side{width:330px;border-top:0;border-left:1px solid var(--dsw-alias-border-l1);height:100%}}
.slab-side-scroll{flex:1;min-height:0;overflow-y:auto;padding:16px;display:flex;flex-direction:column;gap:16px}
.slab-field{display:flex;flex-direction:column;gap:7px}
.slab-label{font-size:12px;font-weight:600;color:var(--dsw-alias-label-secondary);display:flex;align-items:center;justify-content:space-between;gap:8px}
.slab-source{display:flex;align-items:center;gap:10px;padding:8px;border-radius:9px;border:1px solid var(--dsw-alias-border-l1);background:var(--dsw-alias-bg-base);min-width:0}
.slab-source img{width:40px;height:40px;border-radius:6px;object-fit:cover;flex:none;background:var(--dsw-alias-bg-layer-2)}
.slab-source-info{min-width:0;flex:1}
.slab-source-info p:first-child{font-size:12px;font-weight:500;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.slab-source-info p:last-child{font-size:11px;color:var(--dsw-alias-label-secondary)}
.slab-grid{display:grid;grid-template-columns:1fr 1fr;gap:8px}
.slab-style{text-align:left;padding:9px 10px;border-radius:9px;border:1px solid var(--dsw-alias-border-l1);background:var(--dsw-alias-bg-base);color:var(--dsw-alias-label-primary);min-height:0;white-space:normal}
.slab-style strong{display:block;font-size:12px;font-weight:600}
.slab-style span{display:block;font-size:10px;color:var(--dsw-alias-label-secondary);margin-top:1px}
.slab-style.slab-on{border-color:var(--slab-accent);background:color-mix(in srgb,var(--slab-accent) 16%,var(--dsw-alias-bg-base));color:var(--dsw-alias-label-primary)}
.slab-style.slab-on strong{color:color-mix(in srgb,var(--slab-accent) 78%,var(--dsw-alias-label-primary))}
.slab-ratios{display:flex;flex-wrap:wrap;gap:6px}
.slab-ratio{padding:4px 10px;min-height:30px;border-radius:7px;font-size:12px;font-weight:500;background:var(--dsw-alias-bg-base);border:1px solid var(--dsw-alias-border-l1);color:var(--dsw-alias-label-secondary)}
.slab-ratio.slab-on{border-color:var(--slab-accent);color:color-mix(in srgb,var(--slab-accent) 80%,var(--dsw-alias-label-primary));background:color-mix(in srgb,var(--slab-accent) 14%,var(--dsw-alias-bg-base))}
.slab-model-row{display:flex;gap:8px;align-items:center}
.slab-model-row select{flex:1;min-height:34px}
.slab-note{font-size:11px;color:var(--dsw-alias-label-secondary)}
.slab-warn{padding:9px 11px;border-radius:8px;border:1px solid var(--dsw-alias-state-error-primary);color:var(--dsw-alias-state-error-primary);font-size:12px;display:flex;gap:7px;align-items:flex-start;overflow-wrap:anywhere}
.slab-raw{margin:6px 0 0;padding:8px 10px;border-radius:7px;border:1px solid var(--dsw-alias-border-l1);background:var(--dsw-alias-bg-base);font-family:ui-monospace,SFMono-Regular,monospace;font-size:10px;line-height:1.45;white-space:pre-wrap;word-break:break-word;max-height:180px;overflow:auto;color:var(--dsw-alias-label-secondary)}
.slab-ok{padding:8px 11px;border-radius:8px;border:1px solid var(--dsw-alias-border-l1);color:var(--dsw-alias-state-success-primary);font-size:12px}
.slab-side-foot{flex:none;padding:14px 16px;border-top:1px solid var(--dsw-alias-border-l1);background:var(--dsw-alias-bg-layer-1)}
.slab-side-foot .slab-go{width:100%;min-height:42px;border-radius:10px;font-size:14px;display:flex;align-items:center;justify-content:center;gap:8px}

.slab-overlay{position:fixed;inset:0;z-index:80;display:flex;align-items:center;justify-content:center;padding:20px;background:rgba(8,10,14,.5)}
.slab-modal{width:min(720px,100%);max-height:84vh;display:flex;flex-direction:column;background:var(--dsw-alias-bg-overlay);border:1px solid var(--dsw-alias-border-l1);border-radius:13px;box-shadow:0 20px 52px rgba(0,0,0,.32)}
.slab-modal-sm{width:min(420px,100%)}
.slab-danger{background:var(--dsw-alias-state-error-primary);border-color:var(--dsw-alias-state-error-primary);color:#fff;font-weight:600}
.slab-danger:hover:not(:disabled){filter:brightness(1.08);background:var(--dsw-alias-state-error-primary)}
.slab-modal-head{display:flex;align-items:center;justify-content:space-between;gap:12px;padding:14px 18px;border-bottom:1px solid var(--dsw-alias-border-l1)}
.slab-modal-head h2{font-size:15px;font-weight:600}
.slab-modal-body{padding:16px 18px;overflow-y:auto;display:flex;flex-direction:column;gap:14px}
.slab-modal-foot{display:flex;justify-content:flex-end;gap:8px;padding:12px 18px;border-top:1px solid var(--dsw-alias-border-l1)}
.slab-model-card{border:1px solid var(--dsw-alias-border-l1);border-radius:10px;padding:11px 13px;display:flex;flex-direction:column;gap:6px;background:var(--dsw-alias-bg-base)}
.slab-model-card.slab-on{border-color:var(--slab-accent)}
.slab-model-card-top{display:flex;align-items:center;justify-content:space-between;gap:10px}
.slab-model-card-top strong{font-size:13px}
.slab-model-meta{font-size:11px;color:var(--dsw-alias-label-secondary);overflow-wrap:anywhere;font-family:ui-monospace,SFMono-Regular,monospace}
.slab-chips{display:flex;gap:6px;align-items:center;flex-wrap:wrap}
.slab-chip{font-size:10px;padding:1px 7px;border-radius:20px;border:1px solid var(--dsw-alias-border-l1);color:var(--dsw-alias-label-secondary)}
.slab-chip.slab-good{color:var(--dsw-alias-state-success-primary);border-color:color-mix(in srgb,var(--dsw-alias-state-success-primary) 40%,transparent)}
.slab-chip.slab-bad{color:var(--dsw-alias-state-error-primary);border-color:color-mix(in srgb,var(--dsw-alias-state-error-primary) 40%,transparent)}
.slab-form{display:grid;grid-template-columns:1fr 1fr;gap:12px}
.slab-form .slab-wide{grid-column:1/-1}
.slab-form label{display:flex;flex-direction:column;gap:5px;font-size:12px}
.slab-form label>span{font-weight:600;color:var(--dsw-alias-label-secondary)}
@media(max-width:620px){.slab-form{grid-template-columns:1fr}}
/* 触屏没有 hover：删除按钮常显，触控目标加大到 24px */
@media(hover:none){.slab-thumb-del{opacity:1;width:24px;height:24px;min-height:24px}}
.slab-thumb-del{width:24px;height:24px;min-height:24px}
/* 可聚焦元素统一焦点环，对比滑块也在内 */
.slab-compare:focus-visible{outline:2px solid var(--dsw-alias-brand-primary);outline-offset:-2px}
`;

    // ---------------------------------------------------------------- 图标
    function Glyph({ size = 22, active = false }) {
      return h(
        'svg',
        {
          width: size,
          height: size,
          viewBox: '0 0 24 24',
          fill: 'none',
          stroke: 'currentColor',
          strokeWidth: 1.7,
          strokeLinecap: 'round',
          strokeLinejoin: 'round',
          'aria-hidden': true,
          style: { opacity: active ? 1 : 0.86 },
        },
        h('path', { d: 'M12 3.2 13.7 8.3 18.8 10 13.7 11.7 12 16.8 10.3 11.7 5.2 10 10.3 8.3Z' }),
        h('path', { d: 'M18.4 15.4l.8 2.2 2.2.8-2.2.8-.8 2.2-.8-2.2-2.2-.8 2.2-.8Z' }),
      );
    }
    function IconImage({ size = 26 }) {
      return h(
        'svg',
        { width: size, height: size, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', strokeWidth: 1.6, strokeLinecap: 'round', strokeLinejoin: 'round', 'aria-hidden': true },
        h('rect', { x: 3, y: 4, width: 18, height: 16, rx: 2.5 }),
        h('circle', { cx: 8.6, cy: 9.4, r: 1.5 }),
        h('path', { d: 'M4 17.5 9 12l3.4 3.4 2.3-2.3 5.3 5.3' }),
      );
    }
    function IconMove({ size = 17 }) {
      return h(
        'svg',
        { width: size, height: size, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', strokeWidth: 2.1, strokeLinecap: 'round', strokeLinejoin: 'round', 'aria-hidden': true },
        h('path', { d: 'M9 7 5 12l4 5M15 7l4 5-4 5' }),
      );
    }
    function IconLayers({ size = 13 }) {
      return h(
        'svg',
        { width: size, height: size, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', strokeWidth: 1.8, strokeLinecap: 'round', strokeLinejoin: 'round', 'aria-hidden': true },
        h('path', { d: 'M12 3 3 8l9 5 9-5-9-5Z' }),
        h('path', { d: 'm4.5 12.5 7.5 4.2 7.5-4.2' }),
      );
    }
    function IconDownload({ size = 13 }) {
      return h(
        'svg',
        { width: size, height: size, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', strokeWidth: 1.9, strokeLinecap: 'round', strokeLinejoin: 'round', 'aria-hidden': true },
        h('path', { d: 'M12 4v10m0 0 4-4m-4 4-4-4M5 19h14' }),
      );
    }
    function IconSpark({ size = 16 }) {
      return h(
        'svg',
        { width: size, height: size, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', strokeWidth: 1.8, strokeLinecap: 'round', strokeLinejoin: 'round', 'aria-hidden': true },
        h('path', { d: 'M12 3.5 13.8 8.7 19 10.5 13.8 12.3 12 17.5 10.2 12.3 5 10.5 10.2 8.7Z' }),
      );
    }
    function IconSpinner({ size = 22 }) {
      return h(
        'svg',
        { className: 'slab-spin', width: size, height: size, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', strokeWidth: 2.2, strokeLinecap: 'round', 'aria-hidden': true },
        h('path', { d: 'M12 3a9 9 0 1 0 9 9', opacity: 0.95 }),
      );
    }

    // ---------------------------------------------------------------- 工具
    const imageUrl = (projectId, imageId) =>
      `/api/style-lab?action=image&projectId=${encodeURIComponent(projectId)}&imageId=${encodeURIComponent(imageId)}`;

    function sanitizeFilename(label) {
      const clean = String(label || 'styled')
        .replace(/[\\/:*?"<>|]+/g, ' ')
        .replace(/\s+/g, '-')
        .slice(0, 48);
      return clean || 'styled';
    }

    function readFileAsDataUrl(file) {
      return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(String(reader.result));
        reader.onerror = () => reject(new Error('读取图片失败'));
        reader.readAsDataURL(file);
      });
    }

    return {
      inject: ['slots', 'locale'],
      apply(ctx) {
        for (const [lang, dict] of Object.entries(dictionaries)) {
          ctx.effect(() => ctx.locale.register(ns, lang, dict));
        }
        const t = ctx.locale.bind(ns);

        /** 预设里的 label/tag 是 {zh, en} 多语言对象，按当前语言取值。 */
        function pickText(value) {
          if (!value) return '';
          if (typeof value === 'string') return value;
          const snapshot = ctx.locale.getSnapshot?.() || {};
          const locale = String(snapshot.id || snapshot.locale || 'zh').slice(0, 2);
          return value[locale] || value.zh || value.en || '';
        }

        // ------------------------------------------------------------ 服务调用
        async function call(action, params, signal) {
          const response = await fetch('/api/style-lab', {
            method: 'POST',
            credentials: 'same-origin',
            headers: { 'content-type': 'application/json' },
            body: JSON.stringify({ action, ...params }),
            signal,
          });
          let payload;
          try {
            payload = await response.json();
          } catch {
            throw new Error(`${t('error')} (HTTP ${response.status})`);
          }
          if (!response.ok || !payload.ok) {
            const error = new Error(payload.error?.message || `${t('error')} (HTTP ${response.status})`);
            error.code = payload.error?.code;
            throw error;
          }
          return payload.data;
        }

        // ------------------------------------------------------------ 状态容器
        let state = {
          ready: false,
          bootFailed: false,
          projectId: 'default',
          projects: [],
          project: null,
          presets: [],
          aspectRatios: ['1:1', '16:9', '9:16', '4:3', '3:4'],
          providers: [],
          selectedStyleId: 'oil-painting',
          customPrompt: '',
          aspectRatio: '1:1',
          modelKey: '',
          busy: '',
          notice: '',
          error: '',
          errorDetail: '',
          dragOver: false,
          modelsOpen: false,
          modelDraft: null,
          downloading: false,
          // 自绘的输入/确认框：Electron 里 window.prompt 不弹窗，直接返回 null
          dialog: null,
        };
        const listeners = new Set();
        let disposed = false;
        let controller;
        const update = (patch) => {
          if (disposed) return;
          state = { ...state, ...patch };
          for (const fn of listeners) fn();
        };
        const subscribe = (fn) => {
          listeners.add(fn);
          return () => listeners.delete(fn);
        };
        const snapshot = () => state;

        function applyProject(data) {
          return {
            projectId: data.projectId,
            project: data,
            selectedStyleId: data.selectedStyleId,
            customPrompt: data.customPrompt,
            aspectRatio: data.aspectRatio,
            modelKey: data.modelKey || '',
          };
        }

        async function bootstrap() {
          update({ busy: 'boot', error: '' });
          try {
            const [presets, models, projects] = await Promise.all([
              call('presets'),
              call('providers'),
              call('projects'),
            ]);
            const project = await call('state', { projectId: 'default' });
            update({
              ready: true,
              busy: '',
              presets: presets.presets,
              aspectRatios: presets.aspectRatios,
              providers: models.providers,
              projects: projects.projects,
              ...applyProject(project),
              modelKey: project.modelKey || models.providers[0]?.key || '',
            });
          } catch (error) {
            update({ ready: true, busy: '', error: error.message, bootFailed: true });
          }
        }

        /**
         * 执行一次带忙碌态的操作。
         * 生成是一次已经付费的远程调用，不能被切项目/换图之类的小操作打断，
         * 所以它在自己的 controller 里跑，只有用户明确点「停止等待」才中止。
         */
        async function run(label, operation, { exclusive = false } = {}) {
          if (exclusive) {
            controller = new AbortController();
          } else if (state.busy === 'generate') {
            // 生成期间拒绝任何会打断它的操作，避免「看起来取消、后台还在扣额度」
            update({ error: t('busyGenerating'), errorDetail: '' });
            return undefined;
          }
          controller?.abort();
          controller = new AbortController();
          const ownController = controller;
          update({ busy: label, error: '', errorDetail: '', notice: '' });
          try {
            const value = await operation(ownController.signal);
            if (!disposed && controller === ownController) update({ busy: '' });
            return value;
          } catch (error) {
            if (disposed) return undefined;
            if (error.name === 'AbortError') {
              if (controller === ownController) update({ busy: '' });
              return undefined;
            }
            const described = describeError(error);
            if (controller === ownController) update({ busy: '', ...described });
            else update(described);
            return undefined;
          }
        }

        /** 把后端错误码翻译成一句结论，长原文折叠到详情里。 */
        function describeError(error) {
          const code = error?.code || '';
          const map = {
            MAGPIE_NO_IMAGE_MODEL: t('errMagpieNoModel'),
            NO_PROVIDER: t('noProviderError'),
            NO_SOURCE: t('stageEmptyTitle'),
            NO_API_KEY: t('errNoApiKey'),
            UPSTREAM_ERROR: t('errUpstream'),
            NO_IMAGE_RETURNED: t('errNoImage'),
            IMAGE_TOO_LARGE: t('errTooLarge'),
          };
          const summary = map[code] || error?.message || t('error');
          return { error: summary, errorDetail: map[code] ? error?.message || '' : '' };
        }

        /** 供各处复用：把一次调用包进错误提示里。 */
        async function attempt(operation) {
          try {
            return await operation();
          } catch (error) {
            if (!disposed) update(describeError(error));
            return undefined;
          }
        }

        async function refreshProviders() {
          const models = await call('providers');
          update({ providers: models.providers });
          return models.providers;
        }

        async function loadProject(projectId) {
          const project = await call('state', { projectId });
          update({ ...applyProject(project) });
        }

        async function openProject(projectId) {
          const result = await run('project', (signal) => call('state', { projectId }, signal));
          if (result) update(applyProject(result));
        }

        function createProject() {
          update({
            dialog: { kind: 'prompt', title: t('newProject'), label: t('projectNamePrompt'), value: '', confirmLabel: t('create') },
          });
        }

        function renameProject() {
          update({
            dialog: {
              kind: 'prompt',
              then: 'rename',
              title: t('renameProject'),
              label: t('projectNamePrompt'),
              value: state.project?.title || '',
              confirmLabel: t('save'),
            },
          });
        }

        function deleteProject() {
          if (!state.projectId || state.projectId === 'default') return;
          update({
            dialog: {
              kind: 'confirm',
              then: 'deleteProject',
              title: t('deleteProject'),
              message: t('confirmDeleteProject'),
              confirmLabel: t('delete'),
              danger: true,
            },
          });
        }

        /** 对话框确认后的实际动作；提示框和确认框共用一处出口。 */
        async function submitDialog(dialog, value) {
          update({ dialog: null });
          if (dialog.kind === 'prompt' && dialog.then === 'rename') {
            const result = await run('project', (signal) =>
              call('renameProject', { projectId: state.projectId, title: value }, signal),
            );
            if (!result) return;
            const list = await attempt(() => call('projects'));
            update({ projects: list?.projects ?? state.projects, ...applyProject(result.state) });
            return;
          }
          if (dialog.kind === 'prompt') {
            const result = await run('project', (signal) =>
              call('createProject', { title: value.trim() || undefined }, signal),
            );
            if (!result) return;
            const list = await attempt(() => call('projects'));
            update({ projects: list?.projects ?? state.projects, ...applyProject(result.state) });
            return;
          }
          if (dialog.kind === 'confirm' && dialog.then === 'removeModel') {
            const key = dialog.target;
            const removed = await attempt(() => call('deleteProvider', { key }));
            if (!removed) return;
            const models = await refreshProviders();
            if (state.modelKey === key) await savePrefs({ modelKey: models[0]?.key || '' });
            update({ notice: t('modelDeleted'), modelDraft: null });
            return;
          }
          if (dialog.kind === 'confirm' && dialog.then === 'deleteProject') {
            const id = state.projectId;
            const removed = await run('project', (signal) => call('deleteProject', { projectId: id }, signal));
            if (!removed) return;
            const list = await attempt(() => call('projects'));
            const fallback = await attempt(() => call('state', { projectId: 'default' }));
            if (!fallback) return;
            update({ projects: list?.projects ?? [], ...applyProject(fallback) });
          }
        }

        let prefsTicket = 0;
        async function savePrefs(patch) {
          const ticket = ++prefsTicket;
          update(patch);          // 先乐观更新，界面立即响应
          try {
            const result = await call('savePrefs', {
              projectId: state.projectId,
              selectedStyleId: state.selectedStyleId,
              customPrompt: state.customPrompt,
              aspectRatio: state.aspectRatio,
              modelKey: state.modelKey,
              ...patch,
            });
            // 只接受最新一次写回包，避免慢响应把更晚的点击覆盖掉
            if (!disposed && ticket === prefsTicket) {
              update({
                selectedStyleId: result.state.selectedStyleId,
                aspectRatio: result.state.aspectRatio,
                modelKey: result.state.modelKey || state.modelKey,
                customPrompt: state.customPrompt,
              });
            }
          } catch (error) {
            if (!disposed) update({ error: error.message });
          }
        }

        async function uploadSourceFile(file) {
          if (!file || !/^image\//.test(file.type)) {
            update({ error: t('needImageFile'), errorDetail: '' });
            return;
          }
          const dataUrl = await readFileAsDataUrl(file).catch((error) => {
            update({ error: error.message });
            return null;
          });
          if (!dataUrl) return;
          const result = await run('upload', (signal) =>
            call('uploadSource', { projectId: state.projectId, data: dataUrl, name: file.name }, signal),
          );
          if (result) {
            update(applyProject(result.state));
            const list = await attempt(() => call('projects'));
            if (list) update({ projects: list.projects });
          }
        }

        async function clearSource() {
          const result = await run('upload', (signal) =>
            call('clearSource', { projectId: state.projectId }, signal),
          );
          if (result) update({ ...applyProject(result.state), notice: t('cleared') });
        }

        async function generate() {
          if (!state.project?.source) {
            update({ error: t('stageEmptyTitle'), errorDetail: '' });
            return;
          }
          if (!state.providers.length) {
            update({ error: t('noProviderError'), errorDetail: '', modelsOpen: true });
            return;
          }
          const result = await run('generate', (signal) =>
            call(
              'generate',
              {
                projectId: state.projectId,
                styleId: state.selectedStyleId,
                customPrompt: state.customPrompt,
                aspectRatio: state.aspectRatio,
                modelKey: state.modelKey,
              },
              signal,
            ),
            { exclusive: true },
          );
          if (!result) return;
          update(applyProject(result.state));
          const list = await attempt(() => call('projects'));
          if (list) update({ projects: list.projects });
        }

        async function setActiveVersion(versionId) {
          const result = await attempt(() =>
            call('setActiveVersion', { projectId: state.projectId, versionId }),
          );
          if (result) update(applyProject(result.state));
        }

        async function deleteVersion(versionId, event) {
          event?.stopPropagation?.();
          const result = await attempt(() =>
            call('deleteVersion', { projectId: state.projectId, versionId }),
          );
          if (result) update(applyProject(result.state));
        }

        async function downloadCurrent() {
          const version = currentVersion();
          if (!version) return;
          update({ downloading: true, error: '' });
          try {
            const response = await fetch(imageUrl(state.projectId, version.imageId), { credentials: 'same-origin' });
            if (!response.ok) throw new Error(`HTTP ${response.status}`);
            const blob = await response.blob();
            const ext = (blob.type.split('/')[1] || 'png').replace('jpeg', 'jpg');
            const url = URL.createObjectURL(blob);
            const link = Object.assign(document.createElement('a'), {
              href: url,
              download: `${sanitizeFilename(state.project?.title || version.styleLabel)}-${version.styleLabel || 'styled'}.${ext}`,
            });
            link.click();
            // 下载链接只需短暂存活：延时回收，避免每次下载都往插件上下文里堆一个常驻 effect
            setTimeout(() => URL.revokeObjectURL(url), 1500);
          } catch (error) {
            update({ error: error.message });
          } finally {
            if (!disposed) update({ downloading: false });
          }
        }

        function currentVersion() {
          const versions = state.project?.versions || [];
          if (!versions.length) return null;
          return versions.find((v) => v.id === state.project.activeVersionId) || versions[0];
        }

        function openModelForm(provider) {
          update({
            modelsOpen: true,
            modelDraft: provider
              ? { ...provider, apiKey: '', hasInlineKey: provider.hasInlineKey, isNew: false }
              : {
                  key: '',
                  kind: 'magpie',
                  label: '',
                  baseURL: 'http://127.0.0.1:3425',
                  model: '',
                  apiKey: '',
                  apiKeyEnv: 'OPENAI_API_KEY',
                  aspectRatioField: 'size',
                  isNew: true,
                },
          });
        }

        async function saveModel(draft) {
          try {
            const provider = await call('saveProvider', {
              provider: {
                key: draft.key,
                kind: draft.kind,
                label: draft.label || draft.model,
                baseURL: draft.baseURL,
                model: draft.model,
                apiKey: draft.apiKey || '',
                apiKeyEnv: draft.apiKeyEnv || '',
                aspectRatioField: draft.aspectRatioField,
              },
            });
            const hadModel = Boolean(state.modelKey);
            const models = await refreshProviders();
            update({ modelDraft: null, notice: t('modelSaved') });
            // 之前没有选中模型时，把刚保存的这条设为当前模型并持久化
            if (!hadModel) await savePrefs({ modelKey: provider.provider.key });
            else if (!models.some((m) => m.key === state.modelKey) && models[0]) {
              await savePrefs({ modelKey: models[0].key });
            }
          } catch (error) {
            update({ error: error.message });
          }
        }

        function removeModel(key) {
          update({
            dialog: {
              kind: 'confirm',
              then: 'removeModel',
              target: key,
              title: t('remove'),
              message: t('confirmDeleteModel'),
              confirmLabel: t('remove'),
              danger: true,
            },
          });
        }

        ctx.effect(() => {
          bootstrap();
          return () => {
            disposed = true;
            controller?.abort();
            listeners.clear();
          };
        });

        // ------------------------------------------------------------ 组件
        function CompareStage({ project, version, t: tr }) {
          const [pos, setPos] = React.useState(50);
          const [dragging, setDragging] = React.useState(false);
          const boxRef = React.useRef(null);
          React.useEffect(() => setPos(50), [version?.id]);
          const move = (clientX) => {
            const box = boxRef.current;
            if (!box) return;
            const rect = box.getBoundingClientRect();
            if (rect.width <= 0) return;
            setPos(Math.max(0, Math.min(100, ((clientX - rect.left) / rect.width) * 100)));
          };
          const down = (event) => {
            event.currentTarget.setPointerCapture?.(event.pointerId);
            setDragging(true);
            move(event.clientX);
          };
          const onMove = (event) => {
            if (dragging) move(event.clientX);
          };
          const up = () => setDragging(false);
          return h(
            'div',
            {
              ref: boxRef,
              className: 'slab-compare',
              role: 'slider',
              tabIndex: 0,
              'aria-label': tr('dragHint'),
              'aria-valuemin': 0,
              'aria-valuemax': 100,
              'aria-valuenow': Math.round(pos),
              onPointerDown: down,
              onPointerMove: onMove,
              onPointerUp: up,
              onPointerCancel: up,
              'aria-orientation': 'horizontal',
              'aria-describedby': undefined,
              onKeyDown: (event) => {
                const step = event.shiftKey ? 10 : 4;
                if (event.key === 'ArrowLeft') { event.preventDefault(); setPos((v) => Math.max(0, v - step)); }
                else if (event.key === 'ArrowRight') { event.preventDefault(); setPos((v) => Math.min(100, v + step)); }
                else if (event.key === 'Home') { event.preventDefault(); setPos(0); }
                else if (event.key === 'End') { event.preventDefault(); setPos(100); }
              },
            },
            h('img', { className: 'slab-after', src: imageUrl(project.projectId, version.imageId), alt: version.styleLabel || 'styled', draggable: false }),
            h(
              'div',
              { className: 'slab-before', style: { clipPath: `inset(0 ${100 - pos}% 0 0)` } },
              h('img', { src: imageUrl(project.projectId, project.source.imageId), alt: tr('original'), draggable: false }),
            ),
            h('div', { className: 'slab-badge slab-badge-l' }, tr('original')),
            h('div', { className: 'slab-badge slab-badge-r' }, version.styleLabel || ''),
            h(
              'div',
              { className: 'slab-handle', style: { left: `${pos}%`, transform: 'translateX(-50%)' } },
              h('div', { className: 'slab-knob' }, h(IconMove, { size: 16 })),
            ),
          );
        }

        function StageArea({ s, tr }) {
          const inputRef = React.useRef(null);
          const project = s.project;
          const version = currentVersion();
          const onDrop = async (event) => {
            event.preventDefault();
            update({ dragOver: false });
            const file = event.dataTransfer?.files?.[0];
            if (file) await uploadSourceFile(file);
          };
          const pick = () => inputRef.current?.click();
          const stageClass = 'slab-stage' + (s.dragOver ? ' slab-dragover' : '');
          const hiddenInput = h('input', {
            ref: inputRef,
            type: 'file',
            accept: 'image/png,image/jpeg,image/webp',
            style: { display: 'none' },
            onChange: async (event) => {
              const file = event.target.files?.[0];
              event.target.value = '';
              if (file) await uploadSourceFile(file);
            },
          });

          let inner;
          if (!project) {
            inner = h('div', { className: 'slab-veil' }, h(IconSpinner, { size: 22 }), h('span', null, tr('loading')));
          } else if (!project.source) {
            inner = h(
              'div',
              {
                className: 'slab-drop',
                role: 'button',
                tabIndex: 0,
                onClick: pick,
                onKeyDown: (event) => {
                  if (event.key === 'Enter' || event.key === ' ') pick();
                },
              },
              h('div', { className: 'slab-drop-icon' }, h(IconImage, { size: 26 })),
              h('div', null, h('strong', null, tr('stageEmptyTitle')), h('br'), h('span', null, tr('stageEmptyHint'))),
            );
          } else if (version && version.sourceImageId === project.source.imageId) {
            inner = h(CompareStage, { project, version, t: tr });
          } else if (version) {
            // 版本来自另一张原图：不再拿它假装前后对比，直接展示该版本本身
            inner = h(
              React.Fragment,
              null,
              h('img', { src: imageUrl(project.projectId, version.imageId), alt: version.styleLabel || '' }),
              h('div', { className: 'slab-badge slab-badge-r' }, version.styleLabel || ''),
              h('div', { className: 'slab-badge slab-badge-l' }, tr('sourceChanged')),
            );
          } else {
            inner = h(
              React.Fragment,
              null,
              h('img', { src: imageUrl(project.projectId, project.source.imageId), alt: project.source.name }),
              h('div', { className: 'slab-badge slab-badge-l' }, tr('original')),
            );
          }

          const overlay =
            s.busy === 'generate'
              ? h('div', { className: 'slab-veil' }, h(IconSpinner, { size: 26 }), h('span', null, tr('generating')))
              : s.busy === 'upload'
                ? h('div', { className: 'slab-veil' }, h(IconSpinner, { size: 26 }), h('span', null, tr('loadingSource')))
                : null;

          return h(
            'div',
            {
              className: stageClass,
              onDragOver: (event) => {
                event.preventDefault();
                if (!s.dragOver) update({ dragOver: true });
              },
              onDragLeave: (event) => {
                if (event.currentTarget.contains(event.relatedTarget)) return;
                update({ dragOver: false });
              },
              onDrop,
            },
            hiddenInput,
            inner,
            overlay,
            s.dragOver ? h('div', { className: 'slab-drop-overlay' }, tr('dropHere')) : null,
          );
        }

        function VersionStrip({ s, tr }) {
          const project = s.project;
          const versions = project?.versions || [];
          const active = currentVersion();
          if (!versions.length) {
            return h('p', { className: 'slab-note' }, tr('noVersions'));
          }
          return h(
            'div',
            { className: 'slab-versions' },
            h(
              'div',
              { className: 'slab-versions-head' },
              h('strong', null, h(IconLayers, { size: 13 }), `${tr('versions')} (${versions.length})`),
              h(
                'button',
                {
                  type: 'button',
                  className: 'slab-ghost',
                  disabled: s.downloading || !active,
                  onClick: downloadCurrent,
                  style: { minHeight: 26, padding: '2px 8px', fontSize: 12 },
                },
                s.downloading ? h(IconSpinner, { size: 12 }) : h(IconDownload, { size: 12 }),
                s.downloading ? tr('downloading') : tr('download'),
              ),
            ),
            h(
              'div',
              { className: 'slab-strip' },
              versions.map((version) =>
                h(
                  // 外层用 div 承载 hover，内部两个真按钮并列，避免 button 嵌套 button 的非法结构
                  'div',
                  {
                    key: version.id,
                    className: 'slab-thumb-wrap' + (active?.id === version.id ? ' slab-on' : ''),
                  },
                  h(
                    'button',
                    {
                      type: 'button',
                      className: 'slab-thumb',
                      onClick: () => setActiveVersion(version.id),
                      'aria-pressed': active?.id === version.id,
                      title: `${version.styleLabel}${version.modelLabel ? ` · ${version.modelLabel}` : ''}`,
                    },
                    h('img', { src: imageUrl(project.projectId, version.imageId), alt: '', loading: 'lazy' }),
                    h('span', { className: 'slab-thumb-label' }, version.styleLabel),
                  ),
                  h(
                    'button',
                    {
                      type: 'button',
                      className: 'slab-thumb-del',
                      'aria-label': `${tr('deleteVersion')} · ${version.styleLabel}`,
                      title: tr('deleteVersion'),
                      onClick: (event) => deleteVersion(version.id, event),
                    },
                    '×',
                  ),
                ),
              ),
            ),
          );
        }

        /** 统一的错误/成功提示块：侧栏和模型弹窗共用，避免弹窗盖住错误。 */
        function Notice({ s, tr }) {
          if (!s.error && !s.notice) return null;
          return h(
            React.Fragment,
            null,
            s.error
              ? h(
                  'div',
                  { className: 'slab-warn', role: 'alert' },
                  h('span', { style: { flex: 1 } }, s.error),
                  h(
                    'button',
                    {
                      type: 'button',
                      className: 'slab-ghost',
                      style: { minHeight: 20, padding: '0 6px', fontSize: 11, flex: 'none' },
                      'aria-label': tr('dismiss'),
                      onClick: () => update({ error: '', errorDetail: '' }),
                    },
                    '×',
                  ),
                )
              : null,
            s.notice
              ? h(
                  'div',
                  { className: 'slab-ok', role: 'status' },
                  h('span', { style: { flex: 1 } }, s.notice),
                  h(
                    'button',
                    {
                      type: 'button',
                      className: 'slab-ghost',
                      style: { minHeight: 20, padding: '0 6px', fontSize: 11, flex: 'none' },
                      'aria-label': tr('dismiss'),
                      onClick: () => update({ notice: '' }),
                    },
                    '×',
                  ),
                )
              : null,
          );
        }

        function SidePanel({ s, tr }) {
          const project = s.project;
          const models = s.providers;
          const currentModel = models.find((m) => m.key === s.modelKey) || models[0];
          const inputRef = React.useRef(null);
          return h(
            'aside',
            { className: 'slab-side' },
            h(
              'div',
              { className: 'slab-side-scroll' },
              // 原图素材
              h(
                'div',
                { className: 'slab-field' },
                h(
                  'div',
                  { className: 'slab-label' },
                  h('span', null, tr('source')),
                  h(
                    'span',
                    { style: { display: 'flex', gap: 6 } },
                    project?.source
                      ? h(
                          'button',
                          {
                            type: 'button',
                            className: 'slab-ghost',
                            style: { minHeight: 22, padding: '0 6px', fontSize: 12 },
                            onClick: clearSource,
                          },
                          tr('clearSource'),
                        )
                      : null,
                    h(
                      'button',
                      {
                        type: 'button',
                        className: 'slab-ghost',
                        style: { minHeight: 22, padding: '0 6px', fontSize: 12, color: 'var(--dsw-alias-brand-primary)' },
                        onClick: () => inputRef.current?.click(),
                      },
                      project?.source ? tr('replaceImage') : tr('pickImage'),
                    ),
                  ),
                ),
                h('input', {
                  ref: inputRef,
                  type: 'file',
                  accept: 'image/png,image/jpeg,image/webp',
                  style: { display: 'none' },
                  onChange: async (event) => {
                    const file = event.target.files?.[0];
                    event.target.value = '';
                    if (file) await uploadSourceFile(file);
                  },
                }),
                project?.source
                  ? h(
                      'div',
                      { className: 'slab-source' },
                      h('img', { src: imageUrl(project.projectId, project.source.imageId), alt: project.source.name }),
                      h(
                        'div',
                        { className: 'slab-source-info' },
                        h('p', null, project.source.name),
                        h('p', null, tr('ready')),
                      ),
                    )
                  : h('p', { className: 'slab-note' }, tr('stageEmptyHint')),
              ),
              // 风格
              h(
                'div',
                { className: 'slab-field' },
                h('div', { className: 'slab-label' }, h('span', null, tr('styles'))),
                h(
                  'div',
                  { className: 'slab-grid' },
                  s.presets.map((preset) =>
                    h(
                      'button',
                      {
                        key: preset.id,
                        type: 'button',
                        className: 'slab-style' + (s.selectedStyleId === preset.id ? ' slab-on' : ''),
                        onClick: () => savePrefs({ selectedStyleId: preset.id }),
                        'aria-pressed': s.selectedStyleId === preset.id,
                      },
                      h('strong', null, pickText(preset.label) || preset.id),
                      h('span', null, pickText(preset.tag) || ''),
                    ),
                  ),
                ),
              ),
              // 补充描述
              h(
                'div',
                { className: 'slab-field' },
                h('div', { className: 'slab-label' }, h('span', null, tr('customPrompt'))),
                h('textarea', {
                  rows: 2,
                  value: s.customPrompt,
                  placeholder: tr('customPlaceholder'),
                  onChange: (event) => update({ customPrompt: event.target.value }),
                  onBlur: () => savePrefs({ customPrompt: s.customPrompt }),
                }),
              ),
              // 画幅
              h(
                'div',
                { className: 'slab-field' },
                h('div', { className: 'slab-label' }, h('span', null, tr('aspect'))),
                h(
                  'div',
                  { className: 'slab-ratios' },
                  s.aspectRatios.map((ratio) =>
                    h(
                      'button',
                      {
                        key: ratio,
                        type: 'button',
                        className: 'slab-ratio' + (s.aspectRatio === ratio ? ' slab-on' : ''),
                        onClick: () => savePrefs({ aspectRatio: ratio }),
                        'aria-pressed': s.aspectRatio === ratio,
                      },
                      ratio,
                    ),
                  ),
                ),
              ),
              // 模型
              h(
                'div',
                { className: 'slab-field' },
                h(
                  'div',
                  { className: 'slab-label' },
                  h('span', null, tr('model')),
                  h(
                    'button',
                    {
                      type: 'button',
                      className: 'slab-ghost',
                      style: { minHeight: 22, padding: '0 6px', fontSize: 12, color: 'var(--dsw-alias-brand-primary)' },
                      onClick: () => openModelForm(null),
                    },
                    tr('manageModels'),
                  ),
                ),
                h(
                  'div',
                  { className: 'slab-model-row' },
                  models.length
                    ? h(
                        'select',
                        {
                          value: currentModel?.key || '',
                          'aria-label': tr('model'),
                          onChange: (event) => savePrefs({ modelKey: event.target.value }),
                        },
                        models.map((model) =>
                          h('option', { key: model.key, value: model.key }, model.label || model.model),
                        ),
                      )
                    : h('span', { className: 'slab-note' }, tr('noModel')),
                ),
                currentModel
                  ? h(
                      'p',
                      { className: 'slab-note' },
                      `${currentModel.model} · ${currentModel.hasInlineKey ? tr('hasKey') : currentModel.apiKeyEnv || tr('noKey')}`,
                    )
                  : h('p', { className: 'slab-note' }, tr('modelHint')),
              ),
              h(Notice, { s, tr }),
              s.errorDetail
                ? h(
                    'details',
                    { style: { fontSize: 11 } },
                    h('summary', { style: { cursor: 'pointer', color: 'var(--dsw-alias-label-secondary)' } }, tr('showRawError')),
                    h('pre', { className: 'slab-raw' }, s.errorDetail),
                  )
                : null,
            ),
            h(
              'div',
              { className: 'slab-side-foot' },
              h(
                'button',
                {
                  type: 'button',
                  className: 'slab-accent slab-go',
                  disabled: !project?.source || s.busy === 'generate',
                  onClick: generate,
                },
                s.busy === 'generate'
                  ? h(React.Fragment, null, h(IconSpinner, { size: 16 }), tr('generatingButton'))
                  : h(React.Fragment, null, h(IconSpark, { size: 16 }), tr('generate')),
              ),
            ),
          );
        }

        /** 启动失败（后端没起来/接口 500）时的兜底页，带重试。 */
        function BootFailure({ s, tr }) {
          return h(
            'div',
            { className: 'slab', style: { padding: 24, gap: 14, alignItems: 'flex-start' } },
            h('style', null, css),
            h('h1', { style: { fontSize: 17, fontWeight: 600 } }, tr('title')),
            h(Notice, { s, tr }),
            h(
              'button',
              {
                type: 'button',
                className: 'slab-primary',
                onClick: () => update({ bootFailed: false }) || bootstrap(),
              },
              tr('retry'),
            ),
          );
        }

        /**
         * 自绘的输入框 / 确认框。
         * Electron 里 window.prompt 不弹窗且直接返回 null，所以所有需要用户输入或
         * 二次确认的操作都必须走这里，不能依赖浏览器原生对话框。
         */
        function PromptDialog({ s, tr }) {
          const dialog = s.dialog;
          const [value, setValue] = React.useState(dialog?.value || '');
          const inputRef = React.useRef(null);
          React.useEffect(() => {
            if (dialog?.kind !== 'prompt') return;
            setValue(dialog.value || '');
            // 打开即聚焦，并选中已有文字，方便直接改名
            const timer = setTimeout(() => {
              inputRef.current?.focus();
              inputRef.current?.select?.();
            }, 0);
            return () => clearTimeout(timer);
          }, [dialog?.kind, dialog?.value, dialog?.title]);
          if (!dialog) return null;

          const close = () => update({ dialog: null });
          const confirm = () => {
            if (dialog.kind === 'prompt') {
              const trimmed = value.trim();
              if (!trimmed && dialog.then === 'rename') return;   // 改名不能为空
              submitDialog(dialog, trimmed);
            } else {
              submitDialog(dialog, null);
            }
          };

          return h(
            'div',
            {
              className: 'slab-overlay',
              onMouseDown: (event) => {
                if (event.target === event.currentTarget) close();
              },
            },
            h(
              'form',
              {
                className: 'slab-modal slab-modal-sm',
                role: 'dialog',
                'aria-modal': 'true',
                'aria-label': dialog.title,
                onSubmit: (event) => {
                  event.preventDefault();
                  confirm();
                },
              },
              h('div', { className: 'slab-modal-head' }, h('h2', null, dialog.title)),
              h(
                'div',
                { className: 'slab-modal-body' },
                dialog.kind === 'prompt'
                  ? h(
                      'label',
                      { style: { display: 'flex', flexDirection: 'column', gap: 6, fontSize: 12 } },
                      h('span', { style: { fontWeight: 600, color: 'var(--dsw-alias-label-secondary)' } }, dialog.label),
                      h('input', {
                        ref: inputRef,
                        value,
                        onChange: (event) => setValue(event.target.value),
                        placeholder: dialog.label,
                      }),
                    )
                  : h('p', { style: { fontSize: 13 } }, dialog.message),
              ),
              h(
                'div',
                { className: 'slab-modal-foot' },
                h('button', { type: 'button', onClick: close }, tr('cancel')),
                h(
                  'button',
                  {
                    type: 'submit',
                    className: dialog.danger ? 'slab-danger' : 'slab-primary',
                    disabled: dialog.kind === 'prompt' && dialog.then === 'rename' && !value.trim(),
                  },
                  dialog.confirmLabel || tr('ok'),
                ),
              ),
            ),
          );
        }

        function ModelDialog({ s, tr }) {
          const draft = s.modelDraft;
          if (!s.modelsOpen) return null;
          const close = () => update({ modelsOpen: false, modelDraft: null });
          const set = (patch) => update({ modelDraft: { ...draft, ...patch } });
          return h(
            'div',
            {
              className: 'slab-overlay',
              role: 'dialog',
              'aria-modal': 'true',
              'aria-label': tr('modelDialogTitle'),
              onMouseDown: (event) => {
                if (event.target === event.currentTarget) close();
              },
            },
            h(
              'div',
              { className: 'slab-modal' },
              h(
                'div',
                { className: 'slab-modal-head' },
                h('h2', null, tr('modelDialogTitle')),
                h('button', { type: 'button', className: 'slab-ghost', onClick: close, 'aria-label': tr('close') }, '×'),
              ),
              h(
                'div',
                { className: 'slab-modal-body' },
                h(Notice, { s, tr }),
                h('p', { className: 'slab-note' }, tr('modelDialogHint')),
                s.providers.length === 0
                  ? h('p', { className: 'slab-note' }, tr('noProviderError'))
                  : null,
                s.providers.map((model) =>
                  h(
                    'div',
                    { key: model.key, className: 'slab-model-card' + (s.modelKey === model.key ? ' slab-on' : '') },
                    h(
                      'div',
                      { className: 'slab-model-card-top' },
                      h('strong', null, model.label || model.model),
                      h(
                        'span',
                        { className: 'slab-chips' },
                        h('span', { className: 'slab-chip' }, model.kind),
                        h(
                          'span',
                          { className: 'slab-chip ' + (model.hasInlineKey || model.apiKeyEnv ? 'slab-good' : 'slab-bad') },
                          model.hasInlineKey ? tr('hasKey') : model.apiKeyEnv || tr('noKey'),
                        ),
                        model.builtin ? h('span', { className: 'slab-chip' }, tr('builtin')) : null,
                        h(
                          'button',
                          {
                            type: 'button',
                            className: 'slab-ghost',
                            style: { minHeight: 22, padding: '0 7px', fontSize: 11 },
                            onClick: () => openModelForm(model),
                          },
                          tr('edit'),
                        ),
                        h(
                          'button',
                          {
                            type: 'button',
                            className: 'slab-ghost',
                            style: { minHeight: 22, padding: '0 7px', fontSize: 11, color: 'var(--dsw-alias-state-error-primary)' },
                            onClick: () => removeModel(model.key),
                          },
                          tr('remove'),
                        ),
                      ),
                    ),
                    h('div', { className: 'slab-model-meta' }, `${model.baseURL} · ${model.model}`),
                  ),
                ),
                draft
                  ? h(
                      'div',
                      { style: { display: 'flex', flexDirection: 'column', gap: 12, paddingTop: 4 } },
                      h('h3', { style: { fontSize: 13, fontWeight: 600 } }, draft.isNew ? tr('addModel') : tr('edit')),
                      h(
                        'div',
                        { className: 'slab-form' },
                        h(
                          'label',
                          null,
                          h('span', null, tr('modelKey')),
                          h('input', {
                            value: draft.key,
                            placeholder: 'nano-banana',
                            disabled: !draft.isNew,
                            onChange: (event) => set({ key: event.target.value.trim() }),
                          }),
                          h('span', { className: 'slab-note' }, tr('modelKeyHint')),
                        ),
                        h(
                          'label',
                          null,
                          h('span', null, tr('label')),
                          h('input', {
                            value: draft.label || '',
                            placeholder: 'Nano Banana',
                            onChange: (event) => set({ label: event.target.value }),
                          }),
                        ),
                        h(
                          'label',
                          { className: 'slab-wide' },
                          h('span', null, tr('kind')),
                          h(
                            'select',
                            { value: draft.kind, onChange: (event) => set({ kind: event.target.value }) },
                            h('option', { value: 'magpie' }, tr('kindMagpie')),
                            h('option', { value: 'openai-image' }, tr('kindOpenAIImage')),
                            h('option', { value: 'openai-chat' }, tr('kindOpenAIChat')),
                            h('option', { value: 'gemini' }, tr('kindGemini')),
                          ),
                        ),
                        h(
                          'label',
                          { className: 'slab-wide' },
                          h('span', null, tr('baseURL')),
                          h('input', {
                            value: draft.baseURL || '',
                            placeholder: 'https://api.openai.com/v1',
                            onChange: (event) => set({ baseURL: event.target.value.trim() }),
                          }),
                        ),
                        h(
                          'label',
                          null,
                          h('span', null, tr('modelId')),
                          h('input', {
                            value: draft.model || '',
                            placeholder: 'gpt-image-1',
                            onChange: (event) => set({ model: event.target.value.trim() }),
                          }),
                        ),
                        h(
                          'label',
                          null,
                          h('span', null, tr('aspectField')),
                          h(
                            'select',
                            {
                              value: draft.aspectRatioField || 'size',
                              onChange: (event) => set({ aspectRatioField: event.target.value }),
                            },
                            h('option', { value: 'size' }, tr('aspectFieldSize')),
                            h('option', { value: 'aspect_ratio' }, tr('aspectFieldRatio')),
                          ),
                        ),
                        h(
                          'label',
                          null,
                          h('span', null, tr('apiKey')),
                          h('input', {
                            type: 'password',
                            value: draft.apiKey || '',
                            placeholder: draft.hasInlineKey ? tr('apiKeyKeep') : 'sk-…',
                            autoComplete: 'off',
                            onChange: (event) => set({ apiKey: event.target.value }),
                          }),
                        ),
                        h(
                          'label',
                          null,
                          h('span', null, tr('apiKeyEnv')),
                          h('input', {
                            value: draft.apiKeyEnv || '',
                            placeholder: 'OPENAI_API_KEY',
                            onChange: (event) => set({ apiKeyEnv: event.target.value.trim() }),
                          }),
                          h('span', { className: 'slab-note' }, tr('apiKeyEnvHint')),
                        ),
                      ),
                    )
                  : null,
              ),
              h(
                'div',
                { className: 'slab-modal-foot' },
                draft
                  ? h(
                      'button',
                      {
                        type: 'button',
                        className: 'slab-primary',
                        disabled: !draft.key || !draft.baseURL || !draft.model,
                        onClick: () => saveModel(draft),
                      },
                      tr('save'),
                    )
                  : h(
                      'button',
                      { type: 'button', className: 'slab-primary', onClick: () => openModelForm(null) },
                      tr('addModel'),
                    ),
                h('button', { type: 'button', onClick: close }, tr('close')),
              ),
            ),
          );
        }

        function Page() {
          const s = React.useSyncExternalStore(subscribe, snapshot, snapshot);
          React.useSyncExternalStore(
            (fn) => ctx.locale.subscribe(fn),
            () => ctx.locale.getSnapshot(),
            () => ctx.locale.getSnapshot(),
          );
          React.useEffect(() => {
            if (!s.modelsOpen && !s.dialog) return undefined;
            const onKey = (event) => {
              if (event.key !== 'Escape') return;
              if (s.dialog) update({ dialog: null });
              else update({ modelsOpen: false, modelDraft: null });
            };
            window.addEventListener('keydown', onKey);
            return () => window.removeEventListener('keydown', onKey);
          }, [s.modelsOpen, s.dialog]);

          if (s.bootFailed) return h(BootFailure, { s, tr: t });

          return h(
            'div',
            { className: 'slab' },
            h('style', null, css),
            h(
              'header',
              { className: 'slab-head' },
              h(
                'div',
                { className: 'slab-head-main' },
                h(Glyph, { size: 26, active: true }),
                h(
                  'div',
                  null,
                  h('h1', null, t('title')),
                  h('p', { className: 'slab-sub' }, t('subtitle')),
                ),
              ),
              h(
                'div',
                { className: 'slab-head-tools' },
                s.projects.length
                  ? h(
                      'select',
                      {
                        value: s.projectId,
                        'aria-label': t('project'),
                        onChange: (event) => openProject(event.target.value),
                      },
                      s.projects.map((p) =>
                        h(
                          'option',
                          { key: p.projectId, value: p.projectId },
                          p.title || (p.projectId === 'default' ? t('defaultProject') : p.projectId),
                        ),
                      ),
                    )
                  : null,
                h('button', { type: 'button', onClick: createProject }, t('newProject')),
                s.projectId !== 'default' ? h('button', { type: 'button', onClick: renameProject }, t('renameProject')) : null,
                s.projectId !== 'default' ? h('button', { type: 'button', onClick: deleteProject }, t('deleteProject')) : null,
              ),
            ),
            h(
              'div',
              { className: 'slab-body' },
              h(
                'div',
                { className: 'slab-stage-wrap' },
                h(StageArea, { s, tr: t }),
                h(VersionStrip, { s, tr: t }),
              ),
              h(SidePanel, { s, tr: t }),
            ),
            h(PromptDialog, { s, tr: t }),
            h(ModelDialog, { s, tr: t }),
          );
        }

        ctx.slots.inject('sidebar.panellist', () =>
          ctx.slots.register({ name: 'sidebar.panellist', id: 'style-lab', order: 12, label: () => t('title') }, Glyph),
        );
        ctx.slots.inject('main', () => ctx.slots.register({ name: 'main', key: 'style-lab' }, Page));
      },
    };
  },
});
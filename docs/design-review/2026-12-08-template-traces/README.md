# 2026-12-08 清理模板痕迹和「示意」类标注 — stargowork.com

依据：业主 2026-12-08 10:18Z 指示（统一规则 `tools/POLICY.md`，在中控机器上）。分支 `claude/remove-template-traces-20261208`，从 `main` e495a96 开出。

## 扫描条数（`dist/`，42 页）

| | 条数 |
|---|---|
| 改前 | 1300 |
| 改后 | 227（全部是下文「保留」里的正常业务用词） |

## 删了什么（只删标注，画面和描述保留）

源头改动，不改构建产物：`tools/*.mjs`、`tools/blocks/*.mjs`、`js/stargo-motion*.js`，再 `build-site → page-dates → google-tag → make-dist` 重新生成。

- **代码绘制的动态场景**（码头、车间、Müller Handel 询盘、驾驶舱等，`tools/motion-scenes.mjs`、`tools/code-art-*.mjs`）：aria-label 前缀「动态示意（演示数据）：」「示意（演示数据）：」「动态示意：」「示意：」「示意图：」及英文「Illustrative motion (demo data): / with demo data: / Illustration (demo data): / Illustration:」全部删掉，描述保留（英文首字母改大写）。
- **场景角上的标签**：各 `js/stargo-motion*.js` 里画出来的「动态示意 · 演示数据 / Illustrative motion · demo data」「演示数据 / Demo data」不再写字；空标签由 `css/stargo-motion.css` 隐藏（脚本布局逻辑不动）。HTML 里生成的同类标签（角色卡 `sg-rc-tag`、企业页模块 `sg-em-tag`、小插图 `sgv-tag`、九步环 `sg-ob-tag`/`sg-ob-ring-tag`、侧边菜单卡「示意」、博客封面「示意 / Illustration」）整个 span 去掉。
- **产品截图 alt**：去掉「产品界面示意（演示数据）」「真实界面截图（演示数据）」「— Illustrative product interface · demo data」「— product screenshot · demo data」「Product UI (demo data)」。真实截图角标「真实界面 · 演示数据」→「真实界面 / Real screen」。
- **AI 生成图 alt 与 og:image:alt / twitter:image:alt**：去掉「（AI 概念图）/ (AI concept illustration)」，描述保留（第三方声明页仍如实写明业务场景图为 AI 生成）。
- 首页产品导览：「(真实界面 · 不是效果图)」→「(真实界面)」；「截图中的客户名称和数字为演示数据。」删掉。
- 首页：「(审批流程示意 · 非真实客户事件)」→「(审批流程)」；「(四个示例场景 · 非客户评价)」→「(四个工作原则)」，四张卡的署名「外贸业务员 · 示例场景」等 → 「STARGO WORK」（卡上没有人像，语录本来就是本站的产品原则，署本品牌不构成客户评价）。
- 数字员工页：角色卡「岗位示例 / Example」→「岗位 / Role」；「协作场景示意 / Illustrative scenario」→「协作场景 / Team scenario」；「示例场景：开拓一个新市场」→「举个例子：」；协作卡「协作示意：…图为示意，不是实时运行画面。」→「协作方式：…」（删末句）。
- 能力页：「场景示例：」→「举个例子：」；产品界面图片名「界面示意图」→「产品界面」。
- 定价页：「（人像为示意）/ (portraits are illustrative)」删掉。
- 博客：「场景示意」旁注删掉；「制作需求示例」→「制作需求」；「分镜示意」→「分镜」；「场景示意」→「常见场景」。
- **模板出处（Webflow 6 处，都在第三方声明页，中英各 3）**：删「Webflow 运行时与交互引擎（随模板导出）」一条、「Lottie（随 Webflow 运行时加载）」→「Lottie（MIT）」；首页视频说明删模板名「Fearless Vision Hero / 第四套模板」；图片说明「三、模板素材…来自购买的 Webflow 模板…仅作版式示意」改为「三、授权设计素材…已获授权商用…不代表真实客户、员工、合作伙伴或客户评价」；「一、产品界面示意…均为演示数据」改为「一、产品界面…用于展示产品功能，不是真实客户的账户」。使用条款：「第三方模板、库与字体」→「第三方库与字体」，「均为演示数据」删。
- **构建打包**：`tools/make-dist.mjs` 不再把 `assets/**.md`（构建来源笔记，含模板名）发布到线上。

## 整块撤下

1. **关于页（中/英）**：图库人像 + 场景语录轮播整块（`cn-about-reviews`，「示例场景 / 四个岗位」标题 + 4 张「外贸业务员 · 示例场景（示意人像，非真实客户）」卡）。去掉标注会像真实客户评价，未编新内容。
2. **定价页（中/英）**：同一组图库人像场景轮播（`cn-reviews`，4 张卡）。
3. **下载页（中/英）**：「iPhone / iPad · 即将上架 App Store」「微信小程序 · 即将上线」两张卡；安装说明里「iPhone、iPad 与微信小程序」一节；meta description / og / twitter / JSON-LD 里「iOS 与微信小程序即将上线」一句。平台网格改为 3 列（`css/stargo-download.css`）。

截图（改前/改后，1440 与 390，整页）：本目录 `before-*.jpg` / `after-*.jpg`（about、pricing、download 中英）。已逐张看过：关于页项目网格后直接接品牌大字标和页脚，定价页价格卡后直接接常见问题，下载页三张卡排满一行（手机单列），没有空洞、错位或空卡。

## 保留（扫描仍命中，理由）

- 「预约演示 / 预约企业演示 / 预约真机演示 / 演示申请 / 安排演示」143 条、「演示文稿」1 条、「演示按你的业务流程走」1 条：产品演示预约与功能，不是不确定标注。
- 「合同模板 / 报价模板 / 资料模板 / templates」42 条：产品功能。
- 「参考图 / reference images / reference pictures」10 条：AI 创作功能里用户上传的参考图。
- 「待确认事项 / 待确认的规格 / 待定问题」3 条：产品功能描述。
- 「your company」27 条：正常文案。

## 只在路径/代码里，没改

- 页面 `<style>[class*="w-webflow-badge"]{display:none}</style>`、`data-wf-*` 属性、CSS 类名、`assets/cinery/…`、`lifelogx.lx.css` 等文件名：访客看不到。（运行时脚本里没有注入徽章的代码。）
- `js/stargo-motion*.js` 与 `tools/` 里的代码注释仍提到旧标签/模板名；不在页面上显示。
- 仓库 `README.md` 和 `assets/replaceables/*.md` 等内部文档写有模板名：不进 `dist/`（见上）。

## 检查

| 检查 | 结果 |
|---|---|
| `node tools/check-slots.mjs` | 与改前输出完全一致（原有的诊断项，未新增） |
| `node tools/page-dates.mjs --check` | 26 页日期都是最新 |
| `node tools/google-tag.mjs --check` | 42 页各一次 |
| `node tools/verify-site.mjs`（本地 4200） | PASS：42 页，0 错误、0 失败请求、0 外部请求、0 死链 |
| `node tools/verify-integrity.mjs` | 全部 PASS（含能力页真实截图、定价页无障碍） |
| `node tools/verify-editorial.mjs` | 60/60 PASS |
| `node tools/verify-motion.mjs` | 250 ok、0 failed、44 skipped（9 条警告：8 条手机端「画面静止约 1.5 秒」、1 条 1280 宽 en/enterprise 连接场景文字被裁；与标签无关，未比对改前） |

验证脚本里要求「必须带示意/演示数据标签」的断言已改成「不得带」（`verify-integrity/editorial/motion/restore.mjs`；`verify-restore` 关于页 cinery 区块数 3→2）。`verify-restore`、`verify-visual-upgrade`、`verify-release` 未跑（耗时长或针对生产）。未运行任何部署、wrangler、IndexNow、推送或发消息脚本。

## 第二轮（DEMO 型号标注）

- 产品画面描述里的「DEMO C300」「DEMO B200」改为「C300」「B200」（中英）：源头 tools/real-screens/theatre.json、home-panels.json、tools/editorial-images.mjs。
- 全站再查 DEMO，还有两处标注用法：tools/data/tour.json 里的「询盘 #DEMO-4471 … （演示）」「报价 #DEMO-Q-2210 … （演示）」，改为「#4471」「#Q-2210」并去掉「（演示）」。
- 其余 DEMO 命中保留：tools/verify-site.mjs 的白名单正则、tools/blocks/ 里关于 BOOK A DEMO 的 CSS 注释（预约演示的正常用法，且不在页面上）；assets 里 svg 的 DEMO 只是文件名（只在路径里，没改）。
- 重新生成：build:pages、build:dates、build:google-tag（build:pages 会清掉 Google tag，需补跑）、make-dist；变化的页面为 index、capabilities（中英）。
- 检查：verify-site 通过（42 页，0 错误、0 失败请求、0 外链、0 死链）；check-slots 退出 0。verify-site 需本地 serve（tools/serve.mjs，4200）和 @playwright/test，在本机用临时路径提供，未改仓库。

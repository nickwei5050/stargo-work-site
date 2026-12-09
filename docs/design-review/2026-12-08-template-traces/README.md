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

## 第三轮（按 ai-cross-review-r1 改，2026-12-08）

审核结论：去掉「演示数据」后，产品截图、动画和代码画面里的虚构客户（Müller Handel、Q-1042、A-200 等）读起来像真实客户和真实订单。业主那句话禁的是「示意 / 演示数据」这类标注，没有要求把虚构数据说成真的，所以这一轮的做法（业主决定卡上推荐的方案「留画面加一句虚构说明」，业主改选前先按它做）：

- **页脚每页一句**（中英）：「本站产品截图和动画里的公司名、人名、单号和金额均为虚构，不是真实客户或订单。」（`tools/copy.mjs` FICTION_LINE，接在版权和运营主体后面）。
- **每张画面的读屏文字末尾一句**：「画面中的名称和数字为虚构。」/「Names and figures shown are fictitious.」（`tools/motion-scenes.mjs` FICTION_NOTE / FICTION_SCENES，原来带「（演示数据）」的 46 个动态场景；企业页 5 张模块卡、数字员工角色卡、小插图、产品截图和真实截图的 alt 都加）。画面上不再贴角标。
- **首页产品导览说明恢复**（中英）：「截图里的公司名、人名和数字为虚构，不是真实客户的记录。」
- **AI 生成图恢复来源说明**：alt、og:image:alt、twitter:image:alt 末尾「（AI 生成）/ (AI-generated)」，只去掉「概念图」三个字（规则 4）。
- **撤下两处模板演示内容**（上一轮漏掉）：首页模板自带的 8 张示例 logo 翻牌墙（acme、Ollio、Radius 等，原本连标题都没有）连同上方「2026©」标题行一起撤下；定价页价格卡上模板自带的 4 张「client」人像撤下（原来靠「人像为示意」说明，现在说明不能留，人像就撤）。
- 使用条款、第三方声明按审核意见改并把日期改为 2026-12-08；运行时清单如实写回「页面交互运行时（随所购授权设计素材一同授权）」和 Lottie 的加载方，不写平台名。

截图（本目录 `r1fix-*.jpg`，已逐张看过）：`r1fix-home-after-wall-1440/390`（导览说明和下一节之间不再有 logo 墙，多出的上边距一并去掉，1440 宽约 290px 间距）、`r1fix-pricing-card-1440/390`（价格卡只剩「288 个 AI 员工」和一句限定，没有空洞）、`r1fix-download-768`（768 宽两列，第三张换行）、`r1fix-footer-1440`（首页收尾卡）、`r1fix-footer-pricing-1440`、`r1fix-footer-390`（页脚）、`r1fix-tour-note-1440`。

## ai-cross-review-r1 的处理

| # | 级别 | 文件 | 处理 |
|---|---|---|---|
| 0 | blocker | js/stargo-motion-quote.js | 〔13:59Z 业主决定后撤回：加的「虚构 / 非真实客户事件 / 不是实时」说明已删，见下节〕 已修：quote 场景读屏文字末尾加 FICTION_NOTE；每页页脚写明产品动画里的公司名、单号、金额为虚构。画面上不贴角标（业主禁这类标注；业主决定卡待回复，改选再调整）。 |
| 1 | blocker | README（截图角标、alt、首页说明） | 〔13:59Z 业主决定后撤回：加的「虚构 / 非真实客户事件 / 不是实时」说明已删，见下节〕 已修：所有产品截图 alt 以「画面中的名称和数字为虚构。」结尾（verify-editorial、verify-integrity 强制）；首页导览说明恢复为「截图里的公司名、人名和数字为虚构，不是真实客户的记录。」中英一致。角标「真实界面」保留，见 #33。 |
| 2 | blocker | README（DEMO 型号、导览单号） | 已修：alt 不再引用型号（「已识别出型号和数量」），截图像素里的 DEMO 字样不再被改写；tools/data/tour.json 恢复原样（见 #24）。 |
| 3 | major | README（AI 概念图） | 已修：CONCEPT_CAPTION 改为「（AI 生成）/ (AI-generated)」，og/twitter alt 同步。 |
| 4 | major | README（审批流程标签） | 〔13:59Z 业主决定后撤回：加的「虚构 / 非真实客户事件 / 不是实时」说明已删，见下节〕 已修：「(审批流程 · 非真实客户事件)」/「(Approval workflow · not real customer events)」。 |
| 5 | major | README（协作卡） | 〔13:59Z 业主决定后撤回：加的「虚构 / 非真实客户事件 / 不是实时」说明已删，见下节〕 已修：句末加「画面不是实时运行的客户业务。」/「The picture is not a live customer workspace.」；qx-projects.mjs 构建检查改为要求这句。 |
| 6 | major | README（使用条款） | 〔13:59Z 业主决定后撤回：加的「虚构 / 非真实客户事件 / 不是实时」说明已删，见下节〕 已修：「页面中界面图和动画里的公司名、人名与数字均为虚构……不是真实客户的账户」。 |
| 7 | major | js/stargo-motion-creative.js | 〔13:59Z 业主决定后撤回：加的「虚构 / 非真实客户事件 / 不是实时」说明已删，见下节〕 已修：同 #0（creative 场景读屏文字 + 页脚）。 |
| 8 | major | js/stargo-motion-rolecard.js | 〔13:59Z 业主决定后撤回：加的「虚构 / 非真实客户事件 / 不是实时」说明已删，见下节〕 已修：同 #0（deskReport 场景读屏文字 + 页脚）。 |
| 9 | major | tools/blocks/qx-orbit.mjs | 已修：删掉空替换和过时注释；九张缩略图的 aria-label 早已无「示意」（code-art-capareas.mjs，dist 扫描 0 命中）。 |
| 10 | major | css/stargo-download.css | 已修：768–991px 两列；截图 r1fix-download-768.jpg。 |
| 11 | minor | js/stargo-motion-atmos.js | 已修：标题「U 形产线 / U-shaped line」，读屏「一条 U 形产线的线描图」，不再叫车间平面。 |
| 12 | minor | tools/blog-art.mjs | 已修：封面读屏文字前加「封面图：/ Cover: 」。 |
| 13 | minor | README（verify-motion 1280 裁字） | 反驳：同一视口、同一取样点（near@0.92）对比改前 e495a96，改前同样裁掉「Connected 3/5、Connected×3、Set access」（另加角标本身）；不是这次引入的。 |
| 14 | nit | css/stargo-real.css | 已修：注释改写，删掉不再用的 `<i>` 规则。 |
| 15 | blocker | tools/code-art-enterprise.mjs | 〔13:59Z 业主决定后撤回：加的「虚构 / 非真实客户事件 / 不是实时」说明已删，见下节〕 已修：5 张卡读屏文字末尾加 FICTION_NOTE；页脚说明。没有恢复画面角标（同 #0）。 |
| 16 | blocker | tools/code-art-homemore.mjs | 〔13:59Z 业主决定后撤回：加的「虚构 / 非真实客户事件 / 不是实时」说明已删，见下节〕 已修：stage-find…org 6 个场景在 FICTION_SCENES 里，读屏文字末尾加 FICTION_NOTE。 |
| 17 | blocker | tools/code-art-atmos.mjs | 〔13:59Z 业主决定后撤回：加的「虚构 / 非真实客户事件 / 不是实时」说明已删，见下节〕 已修：night、board、plant 加 FICTION_NOTE；request 不含虚构客户，不加。 |
| 18 | major | tools/code-art-people.mjs | 〔13:59Z 业主决定后撤回：加的「虚构 / 非真实客户事件 / 不是实时」说明已删，见下节〕 已修：角色卡读屏文字末尾加 FICTION_NOTE；注释改写。 |
| 19 | major | tools/code-art-vignettes.mjs | 〔13:59Z 业主决定后撤回：加的「虚构 / 非真实客户事件 / 不是实时」说明已删，见下节〕 已修：每个小插图读屏文字末尾加 FICTION_NOTE；头部注释改写；「the the plant」修掉。 |
| 20 | minor | tools/blog.mjs | 已修：「比如老板这样交办 / Say the owner asks」「比如这样提需求 / Say the brief reads」。 |
| 21 | nit | tools/code-art-atmos.mjs | 已修：the the plant → the plant（另两处在 JS 注释和 vignettes）。 |
| 22 | nit | tools/blog.mjs | 已修：「举几个例子 / A few examples」。 |
| 23 | blocker | tools/editorial-images.mjs | 已修：同 #3。 |
| 24 | blocker | tools/data/tour.json | 已修：恢复原样。这个文件是 tools/extract-data.mjs 从产品源码导出的数据，不在任何页面上（42 页搜 Moto Verde / 4471 / Q-2210 均 0 命中），不该手改。 |
| 25 | major | tools/editorial-images.mjs | 〔13:59Z 业主决定后撤回：加的「虚构 / 非真实客户事件 / 不是实时」说明已删，见下节〕 已修：产品和导览截图 alt 末尾加 FICTION_NOTE；live52 alt 不再引用型号；过时注释改写。 |
| 26 | major | tools/copy.mjs（定价人像） | 已修：4 张模板人像撤下（规则 2，图库人像不能靠删标注留下）。 |
| 27 | major | tools/copy.mjs（协作句） | 〔13:59Z 业主决定后撤回：加的「虚构 / 非真实客户事件 / 不是实时」说明已删，见下节〕 已修：同 #5。 |
| 28 | major | tools/copy.mjs（使用条款） | 已修：生效日 2026-12-08（与 page-dates.json 一致）；知识产权条款写「第三方授权设计素材、库与字体不属于上述所有权范围」。 |
| 29 | major | tools/copy.mjs（第三方声明） | 已修：运行时清单写回页面交互运行时和 Lottie 的加载方（不写平台名），日期 2026-12-08；logo 墙已从首页撤下，声明不再需要提它。 |
| 30 | minor | tools/downloads.mjs | 已修：安装说明加「iPhone、iPad 与其他手机：用 Safari 或微信打开你企业的工作台地址……」，不写上线时间。 |
| 31 | blocker | tools/product-tour.mjs | 〔13:59Z 业主决定后撤回：加的「虚构 / 非真实客户事件 / 不是实时」说明已删，见下节〕 已修：同 #1，中英两句一致。 |
| 32 | major | tools/motion-scenes.mjs | 〔13:59Z 业主决定后撤回：加的「虚构 / 非真实客户事件 / 不是实时」说明已删，见下节〕 已修：同 #16，46 个场景。 |
| 33 | major | tools/real-screens.mjs | 〔13:59Z 业主决定后撤回：加的「虚构 / 非真实客户事件 / 不是实时」说明已删，见下节〕 部分修、部分反驳：已修注释、去掉空的 `<i>`；每张真实截图 alt 以 FICTION_NOTE 结尾（verify-integrity 强制）。角标仍只写「真实界面」：界面本身确实是产品真实截图；再贴第二段字就是业主要撤的那类逐图标注，所以改在页脚和 alt 说明。业主若在决定卡改选，再调整。 |
| 34 | major | tools/real-screens/home-panels.json | 已修：alt 不再引用型号（像素仍是原图）。 |
| 35 | major | tools/real-screens/theatre.json | 已修：同 #34。 |
| 36 | major | tools/verify-editorial.mjs | 已修：业主照片 alt 和分享卡 alt 必须以「（AI 生成）」结尾一次；产品截图 alt 必须以 FICTION_NOTE 结尾一次。 |
| 37 | minor | tools/verify-restore.mjs | 已修：注释改为「工作原则卡」，另断言区块标题是「四个工作原则」；首页 logo 墙断言改为「不存在」。 |

另改：首页视频读屏「品牌概念动画」→「品牌动画」；第三方声明英文「illustrating」→「showing」。

### 本轮检查

| 检查 | 结果 |
|---|---|
| dist 扫描禁用词（示意、演示数据、概念图、效果图、仅供参考、占位、待补充、即将上线、样例、示例、illustrat、coming soon、demo data、mock-up、Logoipsum、Lorem、源铺） | 0 命中；剩 `placeholder`（表单输入框属性）和 `w-webflow-badge`（隐藏徽章的 CSS 选择器），按规则保留 |
| `node tools/verify-editorial.mjs` | 60/60 PASS |
| `node tools/verify-integrity.mjs` | 全部 PASS |
| `node tools/check-slots.mjs` | 退出 0 |
| `node tools/page-dates.mjs --check`、`node tools/google-tag.mjs --check` | 通过 |
| `node tools/verify-site.mjs`（本地 4200） | PASS：42 页，0 错误、0 失败请求、0 外部请求、0 死链 |
| verify-motion（1280×720，en/enterprise） | 8 ok、0 failed；裁字警告改前同样存在（#13） |

仍需业主看：截图像素本身还有「DEMO C300 / DEMO B200」「unobtainium」这类测试字样（产品真实截图），要换就得从产品里重截，本轮不动。

## 业主决定：产品画面里的假客户名和金额什么都不加（2026-12-08 13:59Z）

Scott 在本线程回复：「stargowork 产品画面里的假客户名和金额什么都不加」。第三轮按审核意见加上的「虚构」说明全部撤掉，画面本身不动：

- 每页页脚那句「本站产品截图和动画里的公司名、人名、单号和金额均为虚构……」删除（`tools/copy.mjs` 的 `FICTION_LINE` 和 8 处页脚引用）。
- 每个动画、代码画面、角色卡、产品截图读屏文字末尾的「画面中的名称和数字为虚构。」删除（`tools/motion-scenes.mjs` 的 `FICTION_NOTE` / `FICTION_SCENES`，以及 `code-art-enterprise`、`code-art-people`、`code-art-vignettes`、`editorial-images` 里的拼接）。读屏文字回到只写画面内容。
- 首页产品导览说明回到「点截图可放大看。」/ “The screens show the Chinese interface. Click a screenshot to enlarge it.”
- 使用条款「内容用途」一段回到 main 上原来的写法（界面图、公司名、人名与数字用于说明产品工作方式，不构成对任何真实客户或结果的陈述），不再加「均为虚构」。
- 同一类的两句也撤掉：能力页审批流程小标题回到「(审批流程)」/ “(Approval workflow)”，协作卡句末「画面不是实时运行的客户业务。」删除。
- 检查脚本跟着改：`verify-editorial`、`verify-integrity` 改为要求产品截图 alt 只描述画面，并且不能带「演示数据 / 示意 / 虚构」这类标注或说明；`qx-projects` 不再要求协作卡那句。

没动的：AI 生成照片和分享卡 alt 末尾的「（AI 生成）」（来源说明，不是对假客户名的说明）；第三方声明里「产品界面……不是真实客户的账户」那句是 main 上原有的图片分类说明，第一轮只删了「示意 / 演示数据」字样，本次没有新加也没有改。

因此 `ai-cross-review-r1 的处理` 表里 #0、#1、#4、#5、#6、#7、#8、#15–#19、#25、#31–#33 里「加 FICTION_NOTE / 页脚说明 / 非真实客户事件」那部分，现在的处理是「业主决定不加说明」，其余改动（logo 墙、模板头像、型号 DEMO 引用、注释等）保留。

检查（本次重跑）：`build-site` + `page-dates` + `google-tag` 通过；`google-tag --check` 42 页各一次；`page-dates --check` 26 页最新；`check-slots` 与改前输出一致；`verify-site` 42 页 0 错误 0 死链；`verify-integrity` 全部 PASS；`verify-editorial` 60/60。生成的页面里搜「虚构 / fictitious / 非真实客户事件 / 画面不是实时」为 0。截图：`owner-nofiction-footer-1440.jpg`（页脚只剩版权、公司名和开发方）、`owner-nofiction-tour-1440.jpg`（导览）。

## ai-cross-review-r2 的处理

第 2 轮（Cursor，文字，`ai-cross-review-r2.json`）：request_changes，40 条（6 blocker、22 major、9 minor、3 nit）。其中大半要求把「名称和数字不是真实客户 / 订单」这类说明加回产品截图、动画读屏文字、导览、页脚或条款，或者删掉画面里的假客户名和金额。**业主 2026-12-08 13:59Z 已经在本线程定了：「stargowork 产品画面里的假客户名和金额什么都不加」**，所以这些条目按业主决定反驳，画面和读屏文字都不动；不是这一类的问题照常修。

| # | 级别 | 文件 | 处理 |
|---|---|---|---|
| 1 | blocker | README（13:59 决定） | 反驳：业主决定，不加说明，也不删名字和数字。 |
| 2 | major | README（首页四张卡） | 反驳：四张卡现在是公司自己的工作原则（报价前核对历史和价格政策、先挑一条流程做、先核实补货信号、记下成败再改进），没有示例角色、客户、场景结果或虚构说话人；署名是 STARGO WORK 和它的字标，没有人像。审核给的修法本身就写了「句子已经是产品原则、不含示例角色和客户的卡可以留」。另按 #19 去掉了引号。 |
| 3 | major | css/stargo-real.css | 反驳：「真实界面 / Real screen」说的是界面本身是产品的真实界面，这是事实；像素里的 DEMO C300 / B200、unobtainium 要从产品里重截，已列进「仍需业主看」，业主决定画面不加说明。 |
| 4 | minor | css/stargo-download.css | 已修：单列卡片的横排卡头挪到和单列网格同一个 767px 断点。 |
| 5 | minor | README（r1 表） | 已修：r1 表里 17 行在「处理」前标了「13:59Z 业主决定后撤回」。 |
| 6 | major | ai-cross-review-r1.json | 反驳：这是第 1 轮的原始审核记录，按规矩不改；它里面互相矛盾的修法都已被业主 13:59 的决定取代，现行做法以本 README 为准。 |
| 7 | minor | ai-cross-review-r1.json | 反驳：同 #6。 |
| 8 | nit | ai-cross-review-r1.json | 反驳：同 #6；r1 表 #22 用的是「举几个例子 / A few examples」。 |
| 9 | blocker | js/stargo-motion-quote.js | 反驳：业主决定。空的 tagline 不占位：`css/stargo-motion.css` 第 544–545 行 `.sgs-tagline:empty, .sgc-tagline:empty, .sg-tag:empty … { display: none !important; }`。 |
| 10 | blocker | js/stargo-motion-creative.js | 反驳：同 #9。 |
| 11 | major | js/stargo-motion-atmos.js | 反驳：同 #9；不把「演示数据」加回去（它在业主的标注词清单里）。 |
| 12 | major | tools/code-art-enterprise.mjs | 反驳：业主决定。 |
| 13 | major | tools/code-art-atmos.mjs | 反驳：业主决定。 |
| 14 | major | js/stargo-motion-rolecard.js 等 | 反驳：空标签不显示（同 #9 的 CSS），页面上没有空胶囊；周报数字属于业主决定不加说明的画面。 |
| 15 | minor | tools/blocks/qx-projects.mjs | 已修：注释改成和断言一致（协作卡要写员工之间直接交流；画面按业主规则不加标注）。 |
| 16 | blocker | tools/code-art-homemore.mjs | 反驳：业主决定。 |
| 17 | major | tools/code-art-vignettes.mjs | 反驳：业主决定。 |
| 18 | major | tools/code-art-people.mjs | 反驳：业主决定；第 108 行注释已改成「标签 12-08 已删」。 |
| 19 | major | tools/copy.mjs（四张卡） | 已修：四句去掉「」和 “ ”，不再是引语；注释重写（工作原则、没有人像、价格页和关于页的滑块 12-08 已撤）。署名保留：是公司自己的原则，不是评价。 |
| 20 | major | tools/copy.mjs:421 | 反驳：「非真实客户事件」正是业主 13:59 决定撤掉的那类说明。 |
| 21 | major | tools/copy.mjs:879 | 反驳：价格卡上的 4 张模板人像 12-08 已撤（`dist/pricing.html` 没有 `client-avatar`），「人像为示意」已无对象，删掉是对的；剩下的是 288 这个数字本身。 |
| 22 | major | tools/copy.mjs:2046 | 反驳：同 #20。 |
| 23 | major | tools/copy.mjs（声明和条款） | 已修一部分：运行时改写成「随网站所有者购买的设计素材从建站平台导出，按导出时附带的许可使用」，首页视频写成「网站所有者购买的设计素材里的一段银色轨道动画」，条款的所有权句把「页面交互运行时」和第三方授权设计素材、库、字体一起排除在外。中文是我写的原文，英文是草稿，放进 `r2-translate-segments.json` 等电脑端 CLI 重译。反驳一部分：不写模板名和平台名（业主规则）；条款「内容用途」仍写「不构成对任何真实客户或结果的陈述」，是 main 原有的话。 |
| 24 | minor | tools/downloads.mjs | 已修：小标题改「iPhone 与 iPad」/「iPhone and iPad」。 |
| 25 | nit | tools/code-art-vignettes.mjs | 已修：两处注释改成无标签。 |
| 26 | major | tools/editorial-images.mjs | 反驳：业主决定。 |
| 27 | major | tools/product-tour.mjs | 反驳：业主决定。 |
| 28 | major | tools/real-screens.mjs | 反驳：业主决定。 |
| 29 | major | tools/real-screens/home-panels.json | 已修一部分：中文 alt 不再说「客户原话」，改成和英文同样的事实「Adventure Works 询价 8 台，运到美国休斯敦，CIF，型号和数量已识别出来」（草稿，进 CLI 队列）。名字和地点按业主决定保留。 |
| 30 | major | tools/motion-scenes.mjs | 反驳：业主决定。另已修：crewQuote 英文去掉「sample」，和中文「A-300询盘」一致。 |
| 31 | minor | tools/real-screens/theatre.json | 已修：「4 台设备」改「4 台」，中英一致（两处）。 |
| 32 | minor | tools/make-dist.mjs | 已修：只跳过 `assets/` 下的 .md。 |
| 33 | blocker | tools/verify-integrity.mjs | 已修一部分：标签按页面绑定（`capabilities.html` 只认「真实界面」，`en/capabilities.html` 只认「Real screen」）；alt 检查改用新文件 `tools/owner-labels.mjs` 里一份不分大小写的业主标注词表。反驳一部分：不恢复「演示数据」说明（业主决定）。 |
| 34 | blocker | tools/verify-editorial.mjs | 已修一部分：注释改成现行规则，alt 检查用同一份不分大小写的词表。反驳一部分：同 #33。 |
| 35 | major | tools/verify-restore.mjs:312 | 已修一部分：第 3 张卡的读屏文字用同一份词表。反驳一部分：不要求加「这是图画」的说明（业主决定）。 |
| 36 | major | tools/verify-motion.mjs | 已修：画面上只要出现词表里的词就算失败，不看透明度；宿主 aria-label 里出现也算失败；删掉标签字号的警告。每个宿主都单独测量，首页两扇门各自都会被读到。 |
| 37 | major | tools/verify-restore.mjs:303 | 已修：断言页面上没有「(Partners)」「我们服务过的品牌」「Brands we have served」。 |
| 38 | minor | tools/verify-restore.mjs:316 | 已修：要求正好 4 个署名、用 textContent 读，读四句正文并要求不是引语，标题按页面语言分别判断。 |
| 39 | minor | tools/verify-restore.mjs:382 | 已修：`.cn-about-reviews` 必须为 0，`.cn-about` 和 `.cn-about-projects` 各 1。 |
| 40 | nit | tools/verify-restore.mjs:534 | 已修：删掉 `if (false)` 的 mono-partners；博客封面注释改成「没有示意 / Illustration 标签」。 |

### 本轮检查
- `node tools/build-site.mjs` + `page-dates` + `google-tag`：通过，42 页；8 页日期更新为 2026-12-08（首页、条款、声明、下载页，中英）。
- `verify-integrity`：0 FAIL；`verify-editorial`：60/60；`verify-site`：42 页 0 错误 0 死链。
- `verify-motion`（1280×720，首页中英 + 能力页）：22 ok、0 failed。第一次跑时词表里还有「待确认」，首页 loop 场景里产品界面本身显示的「贸易术语 待确认」被判失败；这是产品画面里的字段状态，属于正常用法，所以词表只收给画面打折扣的词（示意、示例、仅供参考、参考图、效果图、演示数据、占位、虚构、illustrat、placeholder、coming soon、demo data 等），不收「待确认」这类状态词。
- `verify-restore` 改动的几条（四张原则卡、合作方标题、cinery 三个区块）单独在浏览器里跑过：中英首页 4 个署名都是 STARGO WORK、4 句都不是引语、标题按语言对；页面上没有合作方标题；关于页 `.cn-about-reviews` 0、`.cn-about` 1、`.cn-about-projects` 1。整套 `verify-restore` 在云端会被外部请求（Google 标签经代理被拒，`ERR_TUNNEL_CONNECTION_FAILED`）打成 console 错误，结果不作数，以自托管 CI 的结果为准。
- 截图 `r2fix-download-640.jpg`：640px 宽时三张下载卡单列，卡头横排。

## 第 2 轮待译句子：第一次 CLI 译文没有采用

业主电脑上第一次用 Cursor CLI 翻译的结果（`r2-translate-cli.json`，原样保留）没有套用：调用时没带术语表，把「第三方声明」页译成 “Third-Party Statement”（站内英文叫 Notices），把银色「轨道」动画译成 “track animation”，把首页「成交工作台手机端」的画面说明理解成打电话（“销售台电话对话”），还留了英文 “8 units”。重排成 `r2-translate-segments-v2.json`：每条写明方向、原文、现有文字和术语表，下次在电脑上重译后再套用；在那之前页面上仍是现有文字。

## 第 2 轮待译句子：带术语表的 CLI 译文已用上

业主电脑上带术语表重译（Cursor CLI，`r2-translate-cli-v2.json`，每条一次调用，原样记录），4 条都没有上一次的错：Notices 页、silver orbital animation、手机端对话、「8 台」。原样替换 `tools/copy.mjs`（声明页第三方清单、首页视频说明的第一句、条款知识产权一句）和 `tools/real-screens/home-panels.json`（首页成交工作台画面说明），没有改字；英文里 CLI 用了美式 license，和站内其他地方的 licence 不一致，按译文原样不改，留给 Codex 复核时看。
- 重建 `build-site` + `page-dates` + `google-tag`：42 页，首页、英文条款和声明页日期 2026-12-08。
- `verify-site`：42 页 0 错误 0 死链；`verify-integrity`：通过。

## ai-cross-review-r3 的处理

第 3 轮（Cursor，文字，`ai-cross-review-r3.json`，范围 e495a96…f0ae706）：request_changes，46 条（3 blocker、30 major、10 minor、3 nit）。这是最后一轮：能修的修，其余用实测证据或业主决定反驳，不再开第 4 轮。大半条目仍是要求给产品截图、动画读屏文字、声明和条款加回「名称和数字不是真实客户 / 订单 / 规格」这类说明，或删掉假客户名和金额；业主 2026-12-08 13:59Z 已决定「stargowork 产品画面里的假客户名和金额什么都不加」，这些一律按业主决定反驳（下表写「业主决定」）。

| # | 级别 | 文件 | 处理 |
|---|---|---|---|
| 1 | major | css/stargo-real.css | 反驳：「真实界面 / Real screen」说的是界面本身是 STARGO WORK 的真实界面，这是事实；画面里的名字和数字按业主决定不加说明。像素里的 DEMO C300 / B200、unobtainium 要从产品里重截，已列在「仍需业主看」。 |
| 2 | minor | README（译文拼写 license） | 未改：这三句是 Cursor CLI 原样译文，翻译只用 CLI、不手改；拼写统一（licence）放进 Codex 恢复后的译文复核一起重跑。 |
| 3 | nit | css/stargo-download.css | 已修：991px 注释改成「三张平台卡（各带校验值）平板上放不下三列：每行两张，第三张换行」。 |
| 4 | major | ai-cross-review-r1.md | 反驳：第 1 轮原始审核记录，按规矩不改。两种修法（#4471 / #Q-2210 留着加说明，或删掉）都已被业主 13:59 决定取代：留着，不加说明。现行做法以本 README 为准。 |
| 5 | major | ai-cross-review-r1.md | 反驳：同 #4。alt 现在不转写型号（不写错，只是不写），像素重截是业主决定项。 |
| 6 | minor | ai-cross-review-r1.md | 反驳：同 #4。现行门禁 `tools/owner-labels.mjs` 禁「演示数据 / demo data」，不会再加回。 |
| 7 | nit | ai-cross-review-r1.md | 反驳：原始记录不改；「阻断项」是审核脚本的口径，等于 blocker + major。 |
| 8 | major | ai-cross-review-r2.json | 反驳：同 #4、#6。 |
| 9 | blocker | r2-translate-segments-v2.json | 反驳：这是待译队列文件，不上线。线上中文是 `r2-translate-cli-v2.json` 第 3 条 CLI 原样输出（「要求将 8 台交付至美国休斯敦，CIF，型号和数量已选定」，和英文同义）；公司名和数量按业主决定保留，不加说明。 |
| 10 | major | r2-translate-segments-v2.json | 反驳：线上已用 cli-v2 英文：`tools/copy.mjs` 第 1354 行（运行时，随购买的设计素材导出、按导出时附带的许可使用）和第 1361 行（首页视频是购买的设计素材里的一段银色轨道动画，已压缩并自托管）与 `r2-translate-cli-v2.json` 第 0、1 条一致，没有 "as brand imagery"。 |
| 11 | minor | js/stargo-motion-areas.js | 反驳：空标签不显示也不占位：`css/stargo-motion.css` 第 544–545 行 `.sg-tag:empty, .sga-tag:empty, .sga-ptag:empty … { display: none !important; }`。不删节点，是为了不动场景里依赖这些节点的定位和适配逻辑（第 3 轮不做设计改动）。 |
| 12 | nit | ai-cross-review-r2.md | 反驳：同 #7。 |
| 13 | blocker | js/stargo-motion-quote.js | 反驳：业主决定（Q-1042、Müller Handel 不删、不加说明）；空 tagline 不显示，同 #11。 |
| 14 | major | js/stargo-motion-creative.js | 反驳：业主决定（A-200）；空 tagline 同 #11。 |
| 15 | major | js/stargo-motion-rolecard.js | 反驳：业主决定（周报数字）；空标签同 #11。 |
| 16 | major | js/stargo-motion-atmos.js | 已修：厂区图标题「U 形产线 / U-shaped line」改成「车间平面 / Floor plan」（英文回到原来的 Floor plan，中文是原来的「车间平面示意」去掉「示意」），不再像在说一条真实产线。空标签同 #11。 |
| 17 | major | tools/blocks/qx-projects.mjs | 反驳：业主决定（协作画面属于产品画面）；空标签同 #11。 |
| 18 | major | tools/blocks/qx-orbit.mjs | 反驳：实测仓库里全部构建页面（`git ls-files '*.html'`）只有不上线的模板片段 `tools/fragments/index.fused.html` 还有「示意」；上线页面和 `dist/` 的 aria-label 里没有「示意」或 "Illustrat"，缩略图的标签已经不带。 |
| 19 | major | tools/build-site.mjs | 反驳：五张卡是产品里的 AI 员工岗位（`tools/code-art-people.mjs` ROLES：统筹协调等），卡面是产品界面的画法；卡上的状态数字按业主决定不加说明。 |
| 20 | major | js/stargo-motion-staff.js 等 | 反驳：业主决定；空标签同 #11。 |
| 21 | minor | js/stargo-motion-cockpit.js | 反驳：`.sg-ck-foot` 那条底栏是驾驶舱画面原有的高度（36px / 迷你 21px），去掉会改场景排版；里面的空标签不显示，同 #11。 |
| 22 | major | tools/code-art-homemore.mjs | 反驳：业主决定。 |
| 23 | major | tools/code-art-enterprise.mjs | 反驳：业主决定（97%、Q-1042、Müller Handel、时间日志）。第 5 张卡「登录凭据集中保管、AI 员工看不到」是产品的真实功能，站上别处同样写着（`tools/copy.mjs` 第 1062、1874 行）。 |
| 24 | major | tools/code-art-atmos.mjs | 反驳：业主决定。 |
| 25 | major | tools/code-art-people.mjs | 反驳：业主决定。 |
| 26 | major | tools/code-art-vignettes.mjs | 反驳：业主决定；第 1060 行提到 Q-1042 的是代码注释，不上线。 |
| 27 | blocker | tools/editorial-images.mjs | 反驳：业主决定（截图 alt 不加说明）。`PRODUCT_CAPTION` 在用：`tools/blog.mjs` 第 1233 行、`tools/build-site.mjs` 第 1258、1274、2670 行拿它做产品封面的 alt；产品截图和导览截图用各自的描述，不另加。live52 的数量是截图里本来就有的内容。 |
| 28 | major | tools/copy.mjs:1340 | 反驳：业主决定不再加说明。声明页现有的一句已写明产品界面里的工作区、公司名和金额用于展示产品功能，不是真实客户的账户，也不表示已完成的业务结果（英文第 1362 行 "do not show completed business results"）；业务场景图写明是 AI 生成。 |
| 29 | major | tools/copy.mjs:1443 | 反驳：同 #28；条款生效日 2026-12-08 保留。 |
| 30 | major | tools/copy.mjs:879 | 反驳：价格卡的 4 张模板人像 12-08 已撤（`tools/blocks/cn-price-card.mjs` 第 346–351 行；`pricing.html`、`en/pricing.html` 里 `client-avatar` 0 处），旁边只剩 288 这个数字。 |
| 31 | major | tools/copy.mjs:2046 | 反驳：业主决定（「图为示意，不是实时运行画面」正是要撤的那类说明）。 |
| 32 | major | tools/copy.mjs:648 | 反驳：这个模板图位已换成真实产品截图（live05、live09、live23 等，各用自己的描述做 alt）；全部构建页面里没有一处 `alt="产品界面"` 或 `alt="Product interface"`，这一条只留在对照表里，不上线。 |
| 33 | minor | tools/copy.mjs:421 | 反驳：「非真实客户事件」是业主 13:59 决定撤掉的那类说明。 |
| 34 | major | tools/product-tour.mjs | 反驳：业主决定。「下面每一张都是 STARGO WORK 的真实截图」是事实（都是产品本身的截图）。 |
| 35 | major | tools/real-screens.mjs | 反驳：同 #1。门禁里的「虚构 / fictitious」是为了不让这类标注回到页面，这正是业主决定。 |
| 36 | major | tools/real-screens/home-panels.json | 反驳：业主决定（Adventure Works、8 台、休斯敦、CIF 保留，不加说明）；alt 不转写 DEMO B200（不写错，只是不写），重截是业主决定项。 |
| 37 | major | tools/real-screens/theatre.json | 反驳：同 #36（Alex Morgan、4 台、斯德哥尔摩；DEMO C300）。 |
| 38 | major | tools/motion-scenes.mjs | 反驳：业主决定。 |
| 39 | major | tools/owner-labels.mjs | 已修：「参考图」只在单独当图注时算标注（整句就是「参考图」或「（参考图）」）；「产品参考图」是 AI 创作的输入，属于产品功能，不算。加了「待补充」和单独成词的 TBD。上线页面里没有「待补充」或 TBD。 |
| 40 | minor | tools/verify-editorial.mjs | 反驳：业主决定不在 alt 里写说明；门禁只管标注词不回来。 |
| 41 | major | tools/verify-integrity.mjs | 反驳：同 #1、#35。 |
| 42 | major | tools/verify-restore.mjs:316 | 反驳：业主决定；aria-label 说画面里是什么，不写「示意」类说明。 |
| 43 | minor | tools/verify-restore.mjs:322 | 未改（minor）：四句原则固定在 `tools/copy.mjs`，构建断言查标题；第 3 轮不再扩门禁。 |
| 44 | minor | tools/verify-restore.mjs:308 | 未改（minor）：`.partner-grid` 整块不存在的断言已在；标题文字是附加检查。 |
| 45 | minor | tools/verify-restore.mjs:338 | 未改（minor）：封面是 `aria-hidden` 的线描，标签要求为空就是业主的「不加标注」。 |
| 46 | minor | tools/verify-interactions.mjs | 反驳：这是第 2 轮 CI 修复的做法：CPU 节流 4 倍时，每次按键前多一次往返就超过 2.2 秒的按住时间；首帧时图片请求被拦住，按钮布局已定。 |

已修 3 条（#3、#16、#39），其余反驳或未改（minor）。

检查：`build:pages → build:dates → build:google-tag`（42 页）后 `npm run dist`；`verify:site` 通过，`verify:integrity` 通过，`verify:editorial` 60/60 通过，`check:google-tag`、`check:dates` 通过。新扫描（public-copy-hygiene.md §5）在 `dist/` 命中 30 条，都是产品用词：「草稿」22（回复草稿等功能）、「参考图」6（产品参考图作为 AI 创作输入）、「待确认」2（产品界面里的「贸易术语 待确认」）。`verify:motion`、`verify:restore` 在自托管 CI 上跑（云端的 Google 标签请求被代理拦住，结果不作数）。

## 业主 12-08 23:25Z 决定后的改动（第 4 批）

业主原话（2026-12-08 23:25:15Z）：「所有的图片不标注AI生成模板人像全部都保留，你改了的全部还原巨石的25个产品保留模板，这个字全部都去掉，草稿也全部都去掉模板全部不写公开署名」；23:25:45Z：「所有的模板在饮食政策里面都不要提到」（饮食 = 隐私）。本站按这几条改：

1. **图片不标 AI 生成**：业务场景照片的 alt 和图注不再接「（AI 生成）」/「(AI-generated)」（`tools/editorial-images.mjs` 的 `CONCEPT_CAPTION` 置空）；声明页那句改成「业务场景、品牌雕塑与数字角色图像用于解释……」，英文同样去掉 "are AI-generated"（`tools/copy.mjs`）。来源仍记在 `tools/imagegen/photo-assets.json` 等登记表里。`tools/verify-editorial.mjs` 的断言改成：照片 alt 要有内容，且不含「AI 生成 / AI-generated / 概念图 / concept illustration」。
2. **模板人像保留**：价格卡那 4 张模板人像放回（`tools/blocks/cn-price-card.mjs`，旁边不加任何说明），`pricing.html`、`en/pricing.html` 各 4 处 `client-avatar`。首页的模板 logo 墙（acme/Radius 等标志）不在这次决定里，仍是撤下状态，留给业主定。
3. **「这个字全部都去掉」= 产品截图里的 DEMO**：14 张截图（加上各自的 480/768/1024 宽度版）里的 `DEMO` 字样从像素里拿掉，同一行后面的文字左移补位（胶囊标签整排一起左移，空出来的地方用上下行的底色补），型号写成 C300 / A100 / B200 / C3000。逐张做了前后对照截图核对，再用 OCR 复查，0 处 DEMO。登记表 `tools/imagegen/product-assets.json` 和 `tools/real-screens/*.json` 更新了字节数，并在这 14 条上加 `pixelEdit` 说明；`tools/real-screens.py` 遇到带 `pixelEdit` 的条目不再从原截图重切（重切会把 DEMO 带回来，`REAL_RECUT=1` 才重切）。
   - 改过的：live09-capabilities-inbox、live09-sales-desk-case-16x9 / 3x2 / 4x3、live09-theatre-case-wide、live11-capabilities-customers、live51-52-mobile-pair-16x9、live52-mobile-case-16x9 / needs / screen、live52-theatre-case-up、m02-panels-stage-inquiry-3x2、m05-capabilities-customers-up、m06-capabilities-account。
   - 关于页的品牌片（`assets/stargo-film/`，业主 10-24 提供的 2 分钟视频）：3 段画面共 118 帧（约 0:03–0:05、0:38–0:39、1:30–1:31）里的 DEMO 已逐帧去掉，型号写成 C300；顶栏的「合成数据」角标和「演示数据」同一类，一起去掉。4 个文件（1080/720 的 mp4 和 webm）只重编含改动帧的片段，其余帧逐帧与原片一致，时长、配乐、封面不变。做法、前后对照和核对结果见 `film-demo-removal/README.md`。
4. **草稿**：本站「草稿」都是产品功能（回复草稿、报价草稿等），不是给内容打折扣的标注，保留。
5. **模板署名 / 政策页**：许可、声明、隐私、条款页的文字里没有模板名或模板署名（新扫描只在 CSS 类名、脚本注释里见到 template 字样，属于代码，不改）。

检查：`build:pages → build:dates → build:google-tag`（42 页），`npm run dist`（2271 个文件）；`verify:site`、`verify:integrity`、`verify:editorial`（60/60）、`check:google-tag`、`check:dates` 全部通过。新词扫描（AI 生成 / 模板 / 草稿 / draft 等）在 `dist/` 剩 136 行，全是产品功能用词（合同模板、报价草稿、AI-assisted spreadsheets 等），「AI 生成」0 处。

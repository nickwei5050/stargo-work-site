# stargowork.com 网页版 AI 体检：逐条核实与处理（2026-12-08）

- 核实对象：ChatGPT（两轮，GPT-6.2 极高，联网）、Gemini（两轮，Carbon 任务模式，联网）、Grok（两轮，Heavy，联网）的原文，以及电脑端会话的全站深度体检 `deep-audit.md`。这些原文在审计分支 `claude/ai-audit-2026-12-08` 的同名目录里（`chatgpt.md`、`gemini.md`、`grok.md`、`deep-audit.md`、`geo-probe-*.md`），本分支不重复提交。
- AI 说的只当线索。每条都回到仓库源码（`tools/*.mjs`、`js/`、`css/`）、构建出来的页面，或线上页面核对。线上页面用 `curl` 原样取回 30 页（中英文各 13 个主页面和 2 篇文章）、`robots.txt`、`sitemap.xml`、`llms.txt` 和响应头；这 30 页除 Cloudflare 注入的邮箱混淆和挑战脚本外，和 `main` 构建一致。其余 12 页（5 篇文章的中英文和两个 404）没有取线上，表里凡是只看构建的，都写的是构建证据。无障碍问题用本机 Playwright + axe-core 4.13.0 在 1440 和 390 宽度实测。
- 表里「C」是 ChatGPT 的编号（两轮连续编到 42），「G」是 Gemini（两轮连续编到 43），「K1-」「K2-」是 Grok 第一、二轮，「深度体检」是 `deep-audit.md`。
- 分支：`claude/ai-audit-fix-2026-12-08`（基于 `origin/main` 的 e495a96）。草稿 PR，没合并、没上线；合并到 `main` 会自动发布到 stargowork.com，所以上线要 Scott 亲口同意。
- 判定：**真** = 证据确认；**部分** = 一半对或只在某种条件下对；**假** = 证据显示不是这样；**无法核实** = 本线程拿不到证据，不猜。

## 结果一览

- 合并后共 61 条不同的发现：**真 36 条、部分 12 条、假 7 条、无法核实 6 条**。
- 已修 12 条（第 1、3–10、16、51、61 条；第 16 条只修了英文按钮；第 51 条是 2026-12-09 按 Scott 当天的话补做的）。其中第 5 条（首页结构化数据还带着 9 月的价格区间）和第 61 条（`llms.txt` 没写公司）是我们核实时自己发现的。
- 已有 PR #59 覆盖 4 条（第 41–44 条），第 45 条的标签部分也在其中。其余是要 Scott 决定或客户提供的资料、属于设计或业主既定决定、或者不在本仓库。

| 提交 | 改了什么 |
| --- | --- |
| 3e89501 | 隐私政策、使用条款按现状改写（邮件投递、客服会话、AI 助手都已在用；本站不公开标价）；首页翻卡提示不再说「首年价格」；能力页 FAQ 和两篇博客跟首页同一口径（爆款结构再创作暂未开放、渠道收发靠接自己的账号、答案先行） |
| f773bed | 结构化数据：首页 `SoftwareApplication` 去掉 CNY 10,000–40,000 的 `offers`；首页、定价页、能力页（中英）加 `FAQPage`，问答逐字取自页面；除首页和 404 外的内页加两级 `BreadcrumbList`；`verify-integrity` 加一条检查，问答必须逐字出现在页面 HTML 的文字里（折叠面板里收起的答案也算，所以这不等于屏幕上可见）、结构化数据里不许出现价格、内页面包屑必须落在本页 canonical |
| a71256c | 英文「Chat with us」按钮的无障碍名称改成和可见文字一致（原来是 "Open chat"） |
| 7397eba | `llms.txt` 加「Company and contact / 公司与联系方式」：运营主体、所在城市、与星启出海的关系、邮箱、电话、WhatsApp、微信、联系页，以及「本站不公开标价」。WhatsApp 号码每页页脚都印着（`tools/copy.mjs` 页脚替换里的 `stargo-wa-num`，取 `CONTACT_INFO.whatsapp`），条款和隐私政策的联系句也有 |
| a4cfdab | 重新构建 42 个页面，`page-dates` 把内容有变化的 26 页记成 2026-12-08（`npm run build`） |
| e7b9040 | 交叉审核第 1 轮的修改：隐私政策「不向第三方共享」的例外补上生成在线咨询回复的 AI 模型服务和用于访问统计的 Google（原句见第 1 条），英文投递失败那句改顺；`llms.txt` 的价格句改用条款原句、WhatsApp 用自己的字段、星启出海那句把链接写成完整网址（第 2 轮又改了，见 5bbe68f）；首页 FAQPage 按四个题目逐个取答案；「要换掉 CRM 吗」的答案三处共用一个常量；`verify-integrity` 新检查改成逐页容错、查全价格写法、拒绝空问答、检查每个面包屑；重新构建（只有中英文隐私页变了） |
| 5bbe68f | 交叉审核第 2 轮的修改：条款「方案与报价」中英文改成一个顺序（本站不标价 → 价格写在正式报价单里 → 签约后以合同或订单为准），这句抽成共用常量 `PRICE_RULE`，`llms.txt` 直接用它；条款小标题改为「方案与报价」/ "Plans and quotes"；能力页「都能直接用吗」改成先开通、再接入账号和数据；`llms.txt` 的价格句直接用 `PRICE_RULE`，定价页网址另起一句「方案和服务范围：网址」；星启出海那句：链接文字就是网址时写完整网址，否则保留文字再附网址，转换后还剩标签、实体或丢了网址就构建失败；结构化数据检查补上文字里的价格、面包屑的首项和项数、单个对象；重新构建（只有中英文条款页和能力页变了） |
| 5bf4b98 | 交叉审核第 3 轮的修改：`PRICE_RULE` 英文和中文逐项对齐（"the formal quote we issue"、"usage of models and third-party services"）；能力页「都能直接用吗」先直接回答「不是马上都能用」，例外放进同一句，中英文主语一致；结构化数据检查：价格只认带金额的写法（单提币种、「元旦」不算，`CNY10000`、`10,000 yuan` 算），外层包装也查价格，`@graph` 多层展开，问答必须在同一个 FAQ 条目里，面包屑必须编号 1 到 n、每一项都是本站地址；32 个手写用例放进仓库（`tools/structured-data-fixtures.mjs`），`verify:integrity` 每次都跑；`llms.txt` 星启出海那句的网址按出现次数逐个核对；重新构建（只有中英文能力页和英文条款页变了，中文价格句没变） |
| 36dec416 | 广告法（第 51 条，2026-12-09）：「万能画布」改「创意画布」，「履约一线」改「履约现场」，重新构建 |
| d7af460、ec4b3f9 和本表所在提交 | 本文档按三轮审核意见更正（第 1、4、6、10、14、40、50、51、58、59、61 条，线上抽查范围，GEO 结论，交接清单），并提交审核记录和逐条处理 |

## 逐条核实表

| # | 发现（一句话） | 哪几家提出 | 判定 | 证据（文件:行 或 页面原文） | 处理（已修＋commit / 不修的原因 / 需要谁提供什么） |
| --- | --- | --- | --- | --- | --- |
| 1 | 隐私政策还写「邮件服务配置完成后，通过 Resend 投递」「接入 AI 助手后」「Once live chat is enabled」，像没上线 | C22、C36，G21、G24 | 真 | 改前 `tools/copy.mjs`（`origin/main` 第 1411、1430 行）原文如此，DeepSeek 这个名字原文就有（「接入 AI 助手后……交给 AI 模型服务（DeepSeek）」）。现状的依据是运维记录，不是本仓库的代码：Resend 投递 2026-11-10 起在用、已送达；2026-11-24 演练，表单进客服会话、在线咨询的 AI 机器人回复都通过；客服机器人用的模型是 DeepSeek。本仓库里能看到的只有 `functions/api/contact.js`（没配 Resend 就返回 503）和 `js/stargo-chat.js` 里已填的网站令牌 | 已修 3e89501、e7b9040：改成现状陈述；共享那句现在是「我们不出售你的信息；除完成托管、投递所需的服务商、下文所述为在线咨询生成回复的 AI 模型服务、上文所述用于访问统计的 Google 和法律要求外，不向第三方共享。」英文同义。补上的是 AI 模型服务和 Google 访问统计两项；托管（Cloudflare）和投递（Resend）同段前文已点名，属于「托管、投递所需的服务商」；客服系统隐私政策原文就称「我们的客服系统 chat.stargogrowth.com（基于 Chatwoot）」，本线程沿用；它和运营主体是不是同一法律主体，本线程没有合同依据，交法务确认（见「需要 Scott 决定或客户提供」第 7 项）。各服务商在哪里处理数据，要法务确认后再写（见「需要 Scott 决定或客户提供」第 7 项）；生效日期改为 2026-12-08（`tools/copy.mjs` LEGAL.privacy） |
| 2 | 隐私政策「可随时。」是半句话 | C23 | 假 | `privacy.html`：「可随时`<a id="cookie-settings">`更改 Cookie 选择`</a>`。」抓取工具把链接文字丢了 | 不修 |
| 3 | 首页翻卡提示「看首年价格和服务范围」，翻过来却是「联系报价」 | C21 | 真 | 改前 `tools/copy.mjs` PHONE_FX.flipHint 原文如此；业主 2026-11-05 定全站不标价 | 已修 3e89501：「轻点卡片翻面，看方案内容和服务范围」/ "Tap a card for plan details and scope"（`tools/copy.mjs:313`） |
| 4 | 使用条款写「列出的方案是公开参考价，以人民币计」，英文 "prices in Chinese yuan" | G11、G29，C（多语言表「使用条款明确说明以人民币计价」） | 真 | 改前 `tools/copy.mjs` LEGAL.terms 「价格与方案」段原文如此，和定价页「联系报价」矛盾 | 已修 3e89501、5bbe68f、5bf4b98：条款「方案与报价」现在是 「本站不公开标价，价格写在我们出具的正式报价单里；双方签署合同或订单后，服务范围、价格、续费价格、模型与第三方服务用量以合同或订单为准。」 / "The site publishes no prices; prices are given in the formal quote we issue. Once both parties sign a contract or order, that contract or order governs the scope of service, price, renewal price, and usage of models and third-party services."（`tools/copy.mjs:324` 的 `PRICE_RULE`，条款 `:1474` 起那段引用；`llms.txt` 原样重复这句，定价页网址另起一句）；生效日期改为 2026-12-08 |
| 5 | 首页结构化数据还带 `offers` CNY 10,000–40,000，页面上却不标价 | 我们自己核价格时发现（起因 G11、K1-6） | 真 | 改前 `tools/chrome.mjs` head() 的 `SoftwareApplication.offers`（`AggregateOffer` 10000–40000 CNY），来自 9 月价目表 | 已修 f773bed：去掉 `offers`（`tools/chrome.mjs:289`）；新检查禁止结构化数据里出现 `offers/price/lowPrice/highPrice` |
| 6 | 能力页 FAQ 说「都已上线」，同页 M16-03 又说爆款结构再创作没开放；首页说列出的平台不代表都能收发 | C35 | 真 | 改前 `tools/copy.mjs` CAPABILITIES.faq 第 3 问原文「都已上线」 | 已修 3e89501、5bbe68f、5bf4b98：「不是马上都能用。爆款结构再创作暂未对客户开放；其余功能都已上线，我们先按你们的需要开通，再接入你们自己的账号和业务数据，这些功能就能用起来。」/ "Not straight away. Viral creative adaptation is not yet open to customers; every other feature is live, and once we turn on what you need and your own accounts and business data are connected, those features are ready to use."（`tools/copy.mjs:1297`） |
| 7 | 博客《STARGO WORK 图解》写「各渠道消息收发和业务交接都已上线」，比首页说得宽 | C15 | 部分 | 改前 `tools/blog.mjs` guide-sales 一行原文如此；首页和 llms.txt 的说法是「连上企业自己的账号就能用」，两处不矛盾但口径不同 | 已修 3e89501：改成「工作台已上线；各渠道收发和业务交接，连上你们自己的账号就能用」（`tools/blog.mjs:466`），文章 `modified` 记 2026-12-08 |
| 8 | 博客 FAQ「要换掉现有 CRM、ERP 吗」首句 "A complete replacement should not be assumed." 绕弯，不是答案先行 | G12 | 真 | 改前 `tools/blog.mjs` start-with-one-workflow 的 FAQ 原文如此；能力页同一问也是这句 | 已修 3e89501、e7b9040：两处都换成首页 FAQ 的现成答案「不用一上来全部换掉。STARGO WORK 把你们现有的业务账号和资料接到同一个工作台……」（共用 `tools/copy.mjs:330` 的 `NO_REPLACE_ANSWER`，用在 `tools/copy.mjs:1296`、`tools/blog.mjs:742`），没加新事实 |
| 9 | 首页只有 Organization，没有 FAQPage；8 个页面有问答没有 FAQPage | K1-9，深度体检（参考） | 部分 | 首页原来有 Organization、WebSite、WebPage、SoftwareApplication，不是「只有 Organization」；FAQPage 确实没有。深度体检点的 `/download` 其实没有问答，只有折叠的「SHA-256 校验值」 | 已修 f773bed、e7b9040：首页 4 问、定价页 10 问、能力页 4 问（中英）加 `FAQPage`，从 `HOME_MONO`、`PRICING.faq`、`CAPABILITIES.faq` 取同一份文字（`tools/chrome.mjs:241–264`、`:297`）；下载页不加 |
| 10 | 12 个内页没有 BreadcrumbList | 深度体检 | 真 | 改前只有博客文章有三级面包屑。深度体检按一种语言数是 12 个内页，中英合计 24 个网址 | 已修 f773bed：这 24 个网址加「首页 › 本页」两级（`tools/chrome.mjs:301–308`），首页和 404 不加，文章原有的三级不动 |
| 11 | Organization 没有 `sameAs` | 深度体检 | 真 | `tools/chrome.mjs:279` 注释：故意不写，工厂域名不是本组织的主页 | 不修：要 Scott 给 STARGO WORK 自己的官方主页（领英、公众号等），没有就不写 |
| 12 | 标题太长（首页标题、13 篇博客页） | K1-8，深度体检 | 真 | 中文后缀「｜Stargo Work星贸智能AI外贸操作系统」 | 不修：后缀是业主 2026-10-21 定的品牌名写法；要改请 Scott 说 |
| 13 | 英文标题分隔符混用 "- Stargo Work" 和 "— Stargo Work" | G5 | 假 | 构建里英文 14 个页面和 7 篇文章，除首页外全部以 " — Stargo Work" 结尾，没有短横线 | 不修 |
| 14 | 标题被 SplitText 拆成单字母（"W. h. i. c. h"、"A. b. o. u. t. p. l. a. n. s"） | G1、G13、G15 | 部分 | 静态 HTML 里是整词（如 `en/contact.html` 的 H1）；运行时动画把字母放进 `aria-hidden` 的 div，前面放一份 `sr-only` 的整句，读屏读整句。只有逐节点读 DOM 文本的工具才会看到字母 | 不修：动画是设计；搜索引擎和读屏拿到的是整词 |
| 15 | 抓取结果里文字重复：能力页九步流程、智能层「重点客户三天没有回复」、导航「首页首页」 | C02、C03、C38 | 部分 | 重复的是动画和响应式副本，都带 `aria-hidden="true"`；读屏和无障碍树里只有一份 | 不修 |
| 16 | 可见文字和无障碍名称不一致（在线咨询按钮、首页导览大图） | 深度体检（低） | 真 | axe：`en/` 各页 `.stargo-chat-launcher` 可见 "Chat with us"、名称 "Open chat"；中文「打开在线咨询」包含可见文字，不算错。导览大图 `.sg-tour-pic` 的名称是整段图片说明 | 已修 a71256c：英文名称改为 "Chat with us"（`js/stargo-chat.js:21–26`）。导览大图交给模板清理线程（`tools/product-tour.mjs` 在 PR #59 里改） |
| 17 | 对比度不够：首页服务列表、能力页卡片上的「ERP 与履约详情」链接 | 深度体检（中） | 部分 | 首页 `#…-copy-1/2/3` 的服务标题 `#e0e0e0` 是阶段列表里没轮到的项，设计上调淡；能力页链接 axe 按白底估算成 `#979797` 对 `#737373`（1.62），实测截图卡片是深色底（约 `#1e1e1e`），实际对比度够 | 不修：前者是设计，后者是 axe 估算错 |
| 18 | 首页表单有没有名字的输入框 | C13 | 假 | Playwright 逐个查：所有输入框都有 `name` 和标签，没名字的只有提交按钮 `input[type=submit]` | 不修 |
| 19 | 图片没有 alt（Grok 说首页 140 张里 102 张没 alt）、只显示 "Image"、alt 是泛泛的 "Illustration" | K2-11，C37，G38 | 假 | 首页 140 张图 0 张缺 alt，102 张是装饰图的 `alt=""`（这是正确写法）；全站没有 `alt="Illustration"`。G38 看到的 "Illustration" 是模拟界面上的可见标签「Illustration · …」 | 不修；那个可见标签 PR #59 在删 |
| 20 | 「robots.txt 无效」；robots、sitemap、llms.txt 打不开 | 深度体检（中），C（不确定项），G（不确定项） | 假 | 线上 `robots.txt`、`sitemap.xml`、`llms.txt` 都是 200；robots 内容是 `User-agent: *`、`Allow: /`、`Disallow: /api/`、`Sitemap:`，格式正确。Lighthouse 多半拿到的是 Cloudflare 挑战页 | 不修 |
| 21 | 中文「网页桌面级AI 企业操作系统」中英文粘连 | G30（后半） | 假 | `index.html` 里 9 处都是「网页桌面级 AI 企业操作系统」，有空格 | 不修 |
| 22 | 英文页只有中文主体名、没有英文法定名称；地址只到城市；没有成立年份、统一社会信用代码、ISO/软著 | C04、C05、C25，G6、G30（前半）、G32，K1-4、K1-5、K2-3 | 真 | `tools/copy.mjs:74` LEGAL_ENTITY、`:104` 地址只写「中国 · 广西 · 柳州」 | 不修：需要 Scott 提供英文法定名称、街道地址、成立年份、信用代码和证书；不编 |
| 23 | 主体是「传媒科技」公司、页脚写 Made by Stargo Growth、邮箱 @stargogrowth.com、客服 chat.stargogrowth.com，容易让 AI 混淆软件厂商和代运营机构 | G7、G20、G22 | 真（原文如此） | `tools/copy.mjs:79–82` PARENT_LINE（业主 2026-11-08 定的写法，为了让 AI 分清两个品牌）；`:98` 邮箱 | 不修：要不要启用 @stargowork.com 邮箱和客服域名，由 Scott 定 |
| 24 | 没有具名客户案例、可核实评价、用户数；关于页是示例场景 | C14、C27、C29、C30、C31、C32，G8、G34，K1-1、K1-7、K2-4、K2-6、K2-7 | 真 | 关于页「示例场景（示意人像，非真实客户）」；声明页写明不是真实客户 | 需要客户授权的真实案例；示例卡片 PR #59 在撤 |
| 25 | 首页中间的视频是模板的银色轨道动画，不是真实录屏 | G18，K1-3 | 真 | 第三方声明页原文写明来源 | 需要 Scott 提供真实系统录屏；声明里的模板出处 PR #59 在删 |
| 26 | 不公开价格、没有价格区间、没有美元参考价 | C07，G11（前半）、G29，K1-6，K2-13 | 真（设计如此） | 定价页每个价格位都是「联系报价 / Ask us」 | 不修：业主 2026-11-05 决定不标价 |
| 27 | AI 积分怎么算、实施周期、付款节点、续费和退出规则没写 | C08、C09、C10 | 真 | 定价页「每月 3,000 AI 积分」「每家企业开通时做一次实施」「软件方案按年续费」 | 需要 Scott 提供积分消耗口径、实施周期和商务条款 |
| 28 | 没有集成能力矩阵（哪些平台、读写到什么程度） | C11 | 真 | 企业管理页「按授权接入 · 逐项确认」 | 需要 Scott 提供；不编 |
| 29 | 没有免登录试用、白皮书、规格 PDF | C12，G14，K1-11 | 真 | 下载页写明客户端要企业代码登录 | 需要 Scott 决定是否做 |
| 30 | Windows 代码签名、Apple 公证还在办，页面教用户点「仍要运行」 | C16、C17，G31 | 真 | 下载页原文如此 | 需要 Scott 办完证书；页面说法属实，不改 |
| 31 | 隐私政策只管官网访客，没有产品数据政策、DPA、子处理方清单 | C18 | 真 | `privacy.html` 开头「本政策说明 STARGO WORK 官方网站……」 | 需要 Scott/法务提供 |
| 32 | 跨境传输、法律依据、欧盟以外加载即设 Cookie、CCPA/个保法没写全；Gemini 还说没写留存期 | C33、C34，G36，K2-9 | 部分 | 留存期写了（咨询信息最多 24 个月，ChatGPT 也确认了），查询更正删除也写了；法律依据和跨境传输机制确实没写 | 需要法务；不自己写法律条款 |
| 33 | 提交后多久回复没写 | C19 | 真 | 联系页「会议时间另行确认」 | 需要 Scott 定响应时限 |
| 34 | 「了解核心版」点进去是联系页；按钮文案混用；表单 10 个字段太多 | C20，G23 | 部分 | 不标价时，方案按钮到联系页是预期路径；字段数属实 | 不修：按钮和表单怎么设计由 Scott 定 |
| 35 | 首页 H1 太长；英文定位 "browser-based desktop AI operating system" 容易被误解 | C01、C26 | 部分（意见） | H1 是业主定的定位句 | 不修：主文案由 Scott 定 |
| 36 | 288 个岗位没有逐个可查的完整目录 | C06，G19 | 部分 | 数字员工页有十类职能和各自人数，说明「288 是岗位目录里的岗位数」；逐个岗位没公开 | 需要 Scott 决定是否公开完整目录 |
| 37 | 内容覆盖不够：没有 FAQ 页、案例页、独立产品页（主动获客、成交工作台）、私有化部署页、集成页、行业方案页、对比页；博客只有 7 篇 | C39、C40，G10、G40，K2-13、K2-14 | 真 | 导航和 sitemap 里确实没有这些页 | 需要 Scott 定内容计划；页面要有真实资料才能写 |
| 38 | 文章作者只写「STARGO WORK 团队」 | C28，G33，K2-5 | 真 | 文章页署名原文如此 | 需要真实作者和审核人 |
| 39 | 站外几乎没有第三方提及；买家问 AI 时不会推荐 | C41，G41，K2-15、K2-16 | 真 | 见下面「GEO 观测」：三家的推荐名单里都没有 STARGO WORK | 需要站外建设，不在本仓库 |
| 40 | stargomoto.com 上有一篇巴西客户成交的新闻，可以当 STARGO WORK 的案例 | C41，G（第 14 维度） | 无法核实 | ChatGPT、Gemini 都给了 stargomoto.com 的新闻网址；本线程没有打开那一页，金额和内容都没核 | 需要 Scott 确认那篇新闻的内容，再决定能否在本站引用；引用时以原页面为准 |
| 41 | 声明页写「owner-supplied fourth template」「Webflow 模板素材」 | G25，K1-2 | 真 | 第三方声明页原文 | 已有 PR #59 覆盖 |
| 42 | 下载页「即将上线 / Coming soon」（iOS、微信小程序） | G26，K1-12 | 真 | 下载页原文 | 已有 PR #59 覆盖 |
| 43 | 「示意 · 演示数据演示数据」「Demo dataDemo data」 | C24，G27 | 真 | 抓取文本里两个标签挨在一起 | 已有 PR #59 覆盖（删掉这类标签） |
| 44 | 关于页、定价页的示意人像和示例客户 Logo 墙 | G17，K1-7 | 真 | 页面原文「示意人像，非真实客户」 | 已有 PR #59 覆盖（整块撤下） |
| 45 | 模拟界面的文字粘连（"ApprovedProduct page"），演示订单里的交期认证可能被 AI 当成产品规格 | G16 | 部分 | `en/enterprise.html` 模拟界面里 "Approved" 后紧跟可见标签「Illustration · …」 | PR #59 删了标签；模拟界面要不要整体 `aria-hidden` 交给模板清理线程 |
| 46 | 智能层页脚大字只写 "STARGO"，和电动车品牌 stargomoto 重名 | G9 | 真 | `en/intelligence.html` `.lx-text-extra-big` 的文字是 "STARGO" | 不修：大字是版式元素，改成 STARGO WORK 会改版式，交给模板清理线程 |
| 47 | jQuery 3.5.1 过旧 | C42，G4、G43 | 真 | 每页引用 `js/jquery-3.5.1.min.dc5e7f18c8.js` | 不修：Webflow 运行时依赖它，升级要单独回归测试 |
| 48 | 缺 HSTS、CSP | 深度体检（中、低），K2-17 | 真 | 线上响应头有 `x-content-type-options`、`x-frame-options`、`referrer-policy`，没有 HSTS、CSP | 不修：在 Cloudflare 上配，本线程不动 Cloudflare |
| 49 | 表单防垃圾只有蜜罐，没有验证码 | G43（后半），K2-18 | 真 | 表单有隐藏的 `website` 字段 | 不修：要不要上 Turnstile 由 Scott 定 |
| 50 | 每页加载 googletagmanager.com，国内打不开 | 深度体检（高） | 部分 | 前一半真：深度体检抓的 40 个网址（站点地图里的全部页面）都报了；构建的 42 页（另含中英文 404）各带一次 GTM-NJL2ZDR8（`check:google-tag`）。后一半无法核实：本线程没有在中国大陆网络下请求过这个域名 | 不修：统计方案由 Scott 定 |
| 51 | 中文内容有 7 处可能违反广告法的用语，另 40 处待人工确认 | 深度体检（中） | 部分 | 深度体检只举了「万能画布」那一句。2026-12-09 本线程在本机构建的 14 个中文页（正文、图片 alt、标题、描述）里搜「最」「第一」「唯一」「万能」「一线」等 38 个词，共 43 句：「万能画布」是真问题；「履约一线」（英文 "The fulfillment line"）容易读成排名；其余 41 句是「最后」「最近」「最新文章」「第一步」「第一时间」「排在最前面」这类先后顺序，问访客「你最想先改善哪一条流程」这类提问或建议，演示画面里的列表顺序，以及「最多保存 24 个月」这类期限，没有一句在给产品排名次 | 已修 36dec416（2026-12-09，Scott 当天 01:13Z 让本线程自己判、自己改）：「万能画布」→「创意画布」（中文 3 页 7 处、知识库草稿 1 处），「履约一线」→「履约现场」；其余 41 句按《广告绝对化用语执法指南》第五条、第六条不算违规，保留 |
| 52 | 中文页没有 ICP 备案号 | 深度体检（参考） | 真 | 页脚没有 | 不办：Scott 2026-12-09 01:13Z「ICP 备案号都不搞」（所有品牌），页面不写备案号 |
| 53 | 中文内页在 Google 几乎没收录 | G2、G28 | 无法核实 | 本线程看不到 Search Console | 请 Scott 在 Search Console 看一下中文页的收录状态 |
| 54 | erp.stargowork.com、kr-api.stargowork.com 的 `/__stargo/privacy`、`/__stargo/terms` 被收录 | G3、G42（前半） | 部分 | 本线程访问这两个地址返回 401 | 不在本仓库：要产品线程给这些路径加 `noindex` |
| 55 | 官网代码仓库在 GitHub 上是公开的 | G42（后半） | 真 | 仓库可见性为 public | 需要 Scott 决定 |
| 56 | 关于页品牌歌词「STARGO WORK 点亮天际」「Find the buyers, make the flow」像歌词、不像事实 | K1-13，K2-1 | 真（原文如此） | 关于页原文 | 不修：业主的品牌歌，要改请 Scott 说 |
| 57 | 性能：脚本重、LCP 慢、手机 44 分、未用 CSS/JS、图片可压缩、Lenis/Lottie/5 套字体 | 深度体检（高 6 条、中、低），G39 | 无法核实 | 本线程没复测 Lighthouse；`app.fused.js` 等是一年缓存的带 `?v=` 资源 | 不修：交性能专项线程 |
| 58 | 24 个页面标题层级跳级（H2 后直接 H4） | 深度体检（低） | 无法核实 | 本线程没逐页核，「24 个」是深度体检的数字 | 交给模板清理线程先逐页复核 |
| 59 | 手机首屏文字被裁切 | K2-12 | 假（只针对首页） | 本机 390×900 截中英首页首屏：五行要点、定位句、「预约企业演示」按钮都完整，没有裁切。K2-12 没说是哪一页，其他页面这次没截，结论只到首页首屏为止 | 不修 |
| 60 | GSAP 免费许可能否用于付费产品界面 | G37 | 无法核实 | 声明页写的是官网用 GSAP；产品是否也用、用哪种许可，本仓库看不到 | 请 Scott 确认产品端的授权 |
| 61 | `llms.txt` 只讲产品，没写公司是谁、怎么联系 | 我们自己发现（起因 K1-4、G6：AI 说实体信息太少） | 真 | 改前 `tools/make-dist.mjs` 的 llms.txt 没有公司段落 | 已修 7397eba、e7b9040、5bbe68f：只用页脚、联系页和条款已经印出来的信息：`LEGAL_ENTITY`、`CONTACT_INFO`（邮箱、电话、WhatsApp、微信都在页脚）、`PARENT_LINE`（页脚那句，链接写成网址）、`PRICE_RULE`（条款「方案与报价」那句）（`tools/make-dist.mjs` 的「Company and contact」段） |

## 三家分歧

- **图片 alt**：Grok（K2-11）说首页 102 张没 alt，ChatGPT（C37）说只显示 "Image"，Gemini（G38）说 alt 是 "Illustration"。实测 0 张缺 alt，102 张是装饰图的空 alt。**三家都不成立。**
- **安全响应头**：Grok（K2-17）说基础安全头齐全，深度体检说缺 HSTS、CSP，ChatGPT 和 Gemini 没核。线上响应头证明两边都对：有 `x-content-type-options` 等，没有 HSTS、CSP。
- **表单**：Grok（K1 打分）说「表单字段标签完整」，ChatGPT（C13）说有没名字的输入框。实测 Grok 对。
- **广告法**：ChatGPT 和 Gemini 都说没看到绝对化用语，深度体检报了 7 处可能违规、另 40 处待人工确认，只举了「万能画布」那一句。2026-12-09 本线程自己搜了全部中文页：真问题只有「万能画布」，已改；「履约一线」顺手改成「履约现场」；其余是先后顺序、提问和期限，不违规（第 51 条）。ChatGPT 和 Gemini 基本说对了。
- **隐私政策**：Gemini（G36）说没写留存期，ChatGPT 说写了 24 个月。页面写了，**ChatGPT 对**。
- **定价**：三家都要价格区间，这和业主 2026-11-05 的决定冲突，没改。
- **收录**：只有 Gemini 说中文内页没收录，ChatGPT 说站内搜索没结果但不能据此下结论。本线程看不到 Search Console，没判。
- **打分**差得很远：Gemini 整体 3.5，Grok 4.5，ChatGPT 6.8（见下）。

## 需要 Scott 决定或客户提供

Scott 2026-12-09 01:13Z：「剩下要客户提供的你自己想办法弄好！把你能做的都做了！」STARGO WORK 是 Scott 自己的产品，「客户」就是 Scott。2026-12-09 本线程逐项处理的结果：

- **本线程定了（按现状，不改网站）**：
  - 第 8 项：内容计划（独立产品页、集成页、行业页、FAQ 页、岗位目录）这次不做，等有真实产品资料和录屏再按买家问题建页。
  - 第 9 项：jQuery 不升级（Webflow 运行时依赖它，升级要单独回归）；暂不加 Turnstile（表单有蜜罐，没有垃圾询盘记录，加要在 Cloudflare 建站点密钥）；GTM 按现状。
- **要 Scott 在后台点一下的（本线程没有权限，也不该替他改）**：HSTS、CSP 在 Cloudflare 上配（第 48 条）；官网仓库要不要转私有（第 55 条，建议转私有，其他品牌仓库都是私有的；转之前确认 Cloudflare 的部署能读私有仓库）。
- **交给产品线程**：第 11 项，`erp.`、`kr-api.` 的 `/__stargo/*` 页面加 `noindex`（不在本仓库）。
- **只能 Scott 给，网上查不到，没编**：第 1 项（英文法定名称、地址、成立年份、信用代码、软著）、第 2 项（领英、公众号、视频号主页）、第 3 项（授权案例）、第 4 项（真实录屏）、第 5 项（积分、实施周期、付款和续费规则）、第 6 项（代码签名和公证证书）、第 7 项（数据处理和跨境的法律文本）、第 10 项（Search Console）。

1. **公司身份资料**（第 22、23 条）：英文法定名称、街道地址、成立年份、统一社会信用代码、软著和认证；要不要启用 `@stargowork.com` 邮箱和自己域名的客服。给了以后只改 `tools/copy.mjs` 一处。
2. **官方主页**（第 11 条）：STARGO WORK 自己的领英、公众号、视频号等，用来填 `sameAs`。
3. **真实案例**（第 24、40 条）：客户授权的具名案例；能不能在本站引用 stargomoto.com 的巴西成交新闻。
4. **真实录屏**（第 25 条）：替换首页的模板动画。
5. **商务条款**（第 27、28、33 条）：AI 积分消耗口径、实施周期、付款和续费规则、集成清单、回复时限。价格本身按 2026-11-05 的决定不公开。
6. **证书**（第 30 条）：Windows 代码签名和 Apple 公证。
7. **法务**（第 31、32 条；第 51 条广告法 Scott 2026-12-09 交本线程自己判，已改）：产品数据政策、DPA、跨境传输和法律依据；隐私政策里各服务商（Cloudflare、Resend、DeepSeek、Google）在哪里处理数据；在线咨询系统 chat.stargogrowth.com（隐私政策原文称「我们的客服系统」）由谁运营、和运营主体是不是同一法律主体。
8. **内容计划**（第 36、37、38 条）：独立产品页、集成页、行业页、FAQ 页、作者署名、要不要公开完整岗位目录。
9. **站点设置**（第 47–50、52、55 条）：jQuery 升级、HSTS/CSP、Turnstile、统计方案（GTM 在中国大陆能不能打开，本线程没测过）、仓库是否转私有。ICP 备案 Scott 2026-12-09 定了不办。
10. **Search Console**（第 53 条）：看一下中文内页的收录和抓取状态。
11. **子域名**（第 54 条）：产品线程给 `erp.`、`kr-api.` 的 `/__stargo/*` 页面加 `noindex`。

## 交给模板清理线程

PR #59（「删除模板痕迹和「示意」类不确定标注」）已经覆盖第 41–44 条和第 45 条的标签部分。它没覆盖、建议一起看的：

- 首页导览大图 `.sg-tour-pic` 的无障碍名称是整段说明，和图里可见文字对不上（第 16 条后半）；PR #59 改了 `tools/product-tour.mjs`，本分支没碰这个文件。
- 模拟界面要不要整体 `aria-hidden` 或放进 `<figure>`（第 45 条）。
- 智能层页脚大字 "STARGO"（第 46 条）。
- 深度体检说 24 个页面标题层级跳级（第 58 条，本线程没逐页核，请先复核）。
- 能力页「聊聊你的流程」按钮 `.cn-cta-button`、关于和定价页轮播箭头 `.cn-left-arrow/.cn-right-arrow` 也报名称不一致：按钮的名称是「聊聊你的流程」，可见文字是它的跑马灯重复（「聊聊你的流程 • …」），axe 把重复的部分也算进可见文字。本线程判断是跑马灯造成的，但两个箭头的名称和可见文字没有逐个记录，请模板清理线程复核；可以把重复的跑马灯段设成 `aria-hidden`，让名称和可见文字一致。

两个 PR 都改了 `tools/copy.mjs`、`tools/blog.mjs`、`tools/verify-integrity.mjs`、`tools/make-dist.mjs`、`tools/data/page-dates.json` 和几乎所有构建页面。后合并的那个需要先合并 `main`，再跑一次 `npm run build` 提交结果；改的段落不重叠。

## GEO 观测

同一段提示词（「我是一名海外采购经理……6. 面向制造业和外贸企业的 AI 企业软件或「AI 员工」……各推荐 3–5 家」），只看第 6 类：

- **ChatGPT（联网）：没出现。** 汇总表第 6 类是小满 OKKI、孚盟、元海精灵（小元AI）、金蝶、用友。全文提到的 STARGO 是电动车（第 4 类，「广西新利新能源科技有限公司（STARGO）」），不是 STARGO WORK。
- **Gemini（临时聊天，没联网，`geo-probe-gemini.md`）：没出现。** 回答开头自述没有联网；第 6 类是焦点科技（AI 麦可）、小满 OKKI、金蝶、用友、实在智能。
- **Gemini（任务模式，联网，`geo-probe-gemini-task.md`）：没出现。** 第 6 类是小满 OKKI、实在智能、纷享销客、迈富时。
- **Grok（联网）：没出现。** 第 6 类是实在智能、OKKI 小满科技、思谋科技。Grok 全文出现的 stargogrowth.com 是第 7 类的 `jushi.stargogrowth.com`（聚石），不是本品牌。
- 结论：三次联网探针（ChatGPT、Gemini 任务模式、Grok）里 STARGO WORK 都没进第 6 类推荐；没联网的那次 Gemini 只作参考，不算进结论。体检对话里三家都「提到」了它，那是因为我们点名让它们看，不算推荐。

## AI 打分（仅供参考，不是实测）

| 哪家 | SEO | GEO | AEO | AAO | 可信度 | 转化 | 整体 |
| --- | --- | --- | --- | --- | --- | --- | --- |
| ChatGPT | 6.5 | 6.8 | 7.2 | 7.0 | 5.8 | 7.3 | 6.8 |
| Gemini | 3.5 | 3.5 | 4.0 | 3.5 | 2.5 | 4.0 | 3.5 |
| Grok | 6 | 5 | 5 | 6 | 3 | 4 | 4.5 |

这些分是各家凭自己读到的内容给的意见，没有统一标准，差距也大，不能拿来比前后进步。Gemini 的低分有一部分来自它看到的「未上线」措辞（第 1 条，已修）和单字母标题（第 14 条，部分属实：读屏读整句，但逐节点读 DOM 文本的工具确实会看到拆开的字母）。

## 我们自己的实测

都在本机 WSL 上跑，用的是本分支的构建，不是线上数据。

- **构建**：`npm run build` 通过，写出 42 页；构建后有变化的只有本分支改的源码、42 个页面和 `tools/data/page-dates.json`，`js/app.fused.js` 没变。`node tools/make-dist.mjs` 通过（`dist/` 2275 个文件，`llms.txt` 里有新段落）。
- **检查脚本**：`check:slots`、`check:dates`（26 页日期最新）、`check:google-tag`（42 页各带一次 GTM）都通过。
- **浏览器验证**（Playwright，本机起服务器，和 CI 的 `npm run verify`、`verify:editorial`、`assert-verified` 同一套）：
  - `verify:site`：42 页 0 错误、0 失败请求、0 死链；「0 外部请求」不算 googletagmanager.com（脚本把 GTM 主机单独放行并换成桩，见 `tools/verify-site.mjs:47`），其他外部主机 0 个。
  - `verify:integrity`：全过，包括新加的「structured data matches the pages」（42 页）。
  - `verify:editorial`：60/60 个响应式场景通过。`assert-verified` 通过。
  - `verify:interactions`：一共跑了四次，第一次 2 条失败、第二次 30/30、第三次 1 条失败、交叉审核修改后第四次 30/30。失败的都是同一个计时断言「home opening: a click after a late skip is not swallowed — the skip was handled late」，当时本机负载 40–67（别的会话在跑）。本分支没改首页开场动画的代码，判断是负载下的偶发；以 PR 上的 CI 结果为准。
  - 交叉审核第 1 轮修改后，上面这些全部重跑一遍，结果相同；构建只改了中英文隐私页，首页、能力页、文章页一字不变（共用常量和新的首页 FAQ 取法不改输出）。
  - 新检查的夹具测试：把 `verify-integrity` 里这段函数原文拿出来跑手写页面（破折号对短横线、弯引号对直引号、空问答、嵌套报价、坏 JSON、乱序 position、第二个面包屑指错、首页有错的面包屑等），第 1 轮后 12 个、第 2 轮后 22 个（加了文字里的价格、单项面包屑、没有首页的面包屑、缺 position、单个对象、两个答案、英文页首项等），都按预期报错或通过。第 3 轮把用例放进仓库（`tools/structured-data-fixtures.mjs`，32 个），`verify:integrity` 每次都跑。
  - 交叉审核第 2 轮修改后又全部重跑：构建只改了中英文条款页和能力页（4 页）；`make-dist`、`check:slots`、`check:dates`、`check:google-tag`、`verify:site`（42 页 0 错误）、`verify:integrity`（全过，含加严后的结构化数据检查）、`verify:editorial` 60/60 都通过；`verify:interactions` 两次都是 29/30，还是首页开场那条计时断言（负载 46–62）；本轮没改首页。
  - PR 上的 CI（本机 runner，和上面这些检查是同一台机器、同样的负载）：738ed97 那次是 `verify-site` 截图等了 30 秒超时，d7af460 那次是首页开场同一条计时断言。两次都在「提交的页面等于全新构建」之后的验证步骤才失败，构建复现本身没报错。ec4b3f9（含第 2 轮修改）那次 CI 全部通过（run 48113622915，包括 `verify:interactions`）。
  - 交叉审核第 3 轮修改后又全部重跑（负载约 24–39）：构建只改了中英文能力页和英文条款页（3 页）；`make-dist`、三个 `check:*`、`verify:site`（42 页 0 错误）、`verify:integrity`（全过，含 32 个手写用例）、`verify:interactions` 30/30、`verify:editorial` 60/60、`assert-verified` 都通过。
- **axe 复测**（1440 和 390 宽）：英文页的在线咨询按钮不再报 `label-content-name-mismatch`；首页还剩导览大图一条，交模板清理线程（第 16 条）。
- **结构化数据抽查**（构建出的页面）：首页 0 个 `offers`、4 问；定价页 10 问加面包屑；能力页 4 问加面包屑；关于页、博客列表有面包屑；404 没有；博客文章原有的 FAQ 和三级面包屑不变。

- **深度体检的高优项**（电脑端会话 2026-12-08 12:08 UTC 跑的实验室数据，本线程没复测）：总分 69，高 7 条。6 条是性能（脚本重、LCP 慢、手机 44 分），见第 57 条，交性能专项；1 条是国内打不开 googletagmanager.com，见第 50 条，等 Scott 定统计方案。中优里的「robots.txt 无效」核实是假的（第 20 条），对比度一条一半是设计一半是 axe 估算错（第 17 条）。

## 风险

- 结构化数据的改动：除首页、404 和文章外的 24 个网址（中英各 12）多了 `BreadcrumbList`，首页、定价页、能力页（中英共 6 页）多了 `FAQPage`，首页去掉了 `offers`。`page-dates` 只管 26 个主页面（中英各 13，不含文章），这些页的内容都变了，所以日期都记成 2026-12-08，站点地图会告诉搜索引擎这些页更新了；文章的日期由 `tools/blog.mjs` 里各篇的 `modified` 决定，改了文字的两篇记成 2026-12-08。都是真实改动。
- `js/stargo-chat.js` 内容变了，每页引用它的 `?v=` 跟着变。新地址只在合并上线后才会被访客请求；本线程没有在线上请求任何新的 `?v=` 地址。
- FAQPage 的文字直接取自页面文案。以后改页面上的问答，结构化数据跟着变；`verify-integrity` 的新检查保证两边一致。
- 线上状态没有变：本分支没合并、没部署。

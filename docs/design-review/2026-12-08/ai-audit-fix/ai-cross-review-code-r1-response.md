# 交叉审核第 1 轮：逐条处理（2026-12-08）

审核记录：同目录 `ai-cross-review-code-r1.md` / `.json`（Cursor CLI，grok-4.7-xhigh，4 片，结论 request_changes，major 3 条）。

审核范围说明：完整改动有 2.4 MB，其中绝大部分是 42 个重新构建的单行 HTML 页面，超过脚本 12 片的上限。所以审核用的是本地引用 `refs/review/ai-audit-fix-src`：源码和文档的改动，去掉构建页面和 `tools/data/page-dates.json`。构建页面由 CI 的「提交的页面必须等于全新构建」检查兜底。

第一次跑（13:41Z）没有结果：Cursor 单片 600 秒超时，agy 额度用完（429），Codex 用量到 12 月 9 日 23:50 才恢复；按规定加 `--slice-chars 20000 --timeout-ms 1800000` 重跑，Cursor 4 片都给了结论。那次只在本机留下了一个部分结果文件，重跑时被覆盖，没有提交；失败原因以这段为准。

| # | 级别 | 位置 | 处理 |
| --- | --- | --- | --- |
| 1 | major | verification.md 第 40 条 | 接受。改成「无法核实」，删掉金额；本线程没打开那篇新闻。 |
| 2 | minor | verification.md 第 1 条（DeepSeek 依据） | 接受。写明 DeepSeek 这个名字原文就有（`origin/main` 的 `tools/copy.mjs` 第 1411、1430 行），现状依据是运维记录（Resend 11-10 起在用；11-24 演练表单进客服会话、AI 机器人回复通过；客服机器人用 DeepSeek），并写明本仓库能看到的部分。 |
| 3 | minor | verification.md 第 51 条和「三家分歧」 | 接受。改成「无法核实」：报告说 7 处、另 40 处待人工确认，只举了一例；删掉「应用名不算夸自己」的判断，交法务看完整清单。 |
| 4 | minor | verification.md 第 50 条（40 和 42） | 接受。写明：深度体检抓的是站点地图里的 40 个网址，构建 42 页多出中英文两个 404，`check:google-tag` 确认 42 页各一次。 |
| 5 | minor | verification.md「0 外部请求」 | 接受。写明 `tools/verify-site.mjs:47` 把 GTM 主机单独放行并换成桩，「0 外部请求」不算它。 |
| 6 | minor | verification.md 线上抽查范围 | 接受。改成只说取回的 30 页（中英文各 13 个主页面和 2 篇文章）和构建一致，其余 12 页写明只看了构建。 |
| 7 | nit | verification.md GEO 结论 | 接受。没联网的 Gemini 那次不算进结论，只用三次联网探针。 |
| 8 | minor | `tools/chrome.mjs` 首页 FAQ 取法 | 接受。改成按模板的四个题目逐个找：每个题目在 `HOME_MONO` 里必须正好出现一次，紧跟它的一条必须是答案（不以问号结尾、中英文都不空），否则构建报错。不再用固定步长。 |
| 9 | nit | `tools/chrome.mjs` 定价 `slice(0, 10)`、能力页 4 条 | 部分接受。能力页加了「必须正好 4 条」。定价不能要求正好 10 条：`PRICING.faq` 有 11 条，模板只有 10 个位置，`tools/build-site.mjs:1959–1963` 填满 10 个、少一个就报错，第 11 条（多公司、多品牌）本来就不印在页面上。所以结构化数据取前 10 条才和页面一致；加了「少于 10 条就报错」，并在注释里写明。 |
| 10 | nit | `tools/blog.mjs` 注释和中英文措辞 | 注释接受，已改成真实出处。措辞不改：这一对中英文和 `llms.txt` 里成交工作台那条要点（`tools/make-dist.mjs`）一字不差，是站上已有的说法；单改一处反而不一致。 |
| 11 | major | `tools/copy.mjs` 隐私政策共享范围 | 接受。中英文「不向第三方共享」的例外里补上「下文所述为在线咨询生成回复的 AI 模型服务」/ "the AI model service that drafts live-chat replies as described below"。客服系统没加（第 3 轮更正：这只是沿用隐私政策原文「我们的客服系统 chat.stargogrowth.com」的说法；它和运营主体是不是同一法律主体，本线程没有合同依据，交法务确认，见 r3 处理）。 |
| 12 | major | `tools/make-dist.mjs` 价格句 | 接受。改成条款原句：「本站不公开标价，价格以我们出具的正式报价单为准」/ "The site publishes no prices; prices are set in the formal quote we send."，注释写明出处。 |
| 13 | minor | `tools/make-dist.mjs` WhatsApp 字段 | 接受。电话用 `CONTACT_INFO.phone`，WhatsApp 用 `CONTACT_INFO.whatsapp`，和条款、隐私页同字段。 |
| 14 | nit | `tools/make-dist.mjs` 星启出海那句的去标签 | 接受。链接换成它指向的地址，其余标签换成空格再压空白，句末已有句号就不再加。 |
| 15 | nit | `tools/copy.mjs` CRM 答案复制了一份 | 接受。抽成 `NO_REPLACE_ANSWER` 一个常量，首页、能力页、文章三处共用；构建结果一字不变。 |
| 16 | nit | `tools/copy.mjs` 英文「for the moment」 | 接受。改成 "If delivery fails temporarily or cannot be confirmed, …"。 |
| 17 | minor | `tools/verify-integrity.mjs` 价格只查 4 个键 | 接受。改成递归查：`@type` 是 Offer、AggregateOffer、PriceSpecification（含两个子类型），或出现 offers、price、lowPrice、highPrice、priceCurrency、priceSpecification、priceRange、minPrice、maxPrice 任一键，都报错并写出是哪个。不查文字里的金额：FAQPage 的文字本来就必须和页面可见文字一致，页面上写没写金额是文案的事，不是结构化数据的事。 |
| 18 | minor | 空问答能通过 | 接受。问题和答案规整后为空就报错；`FAQPage` 没有问题也报错。 |
| 19 | minor | 一页 JSON 坏了整个检查就断 | 接受。每页单独 try/catch，读不了记为该页失败，其余页照查，结果文件照写；顶层是数组的 JSON-LD 也展开。 |
| 20 | nit | 零宽字符的正则看不见 | 接受。改成按码位列出五个字符（U+200B、U+200C、U+200D、U+2060、U+FEFF），不用区间；原来的区间实际只覆盖 U+200B–U+200D，不会吃掉破折号和引号，但写成看不见的字符确实不该。新加的夹具测试里，破折号对短横线、弯引号对直引号都会报错。 |
| 21 | nit | 只查第一个面包屑、取数组最后一项 | 接受。每个 `BreadcrumbList` 都查，取 position 最大的一项比对 canonical；首页和 404 不要求有，但有的话也要对。 |

夹具测试：`verify-integrity` 新检查的函数原文拿出来，跑 12 个手写页面（好页面、破折号、弯引号、空问答、嵌套报价、坏 JSON、乱序 position、第二个面包屑指错、内页没有面包屑、首页没有、首页指错、顶层数组），12 个都按预期。第 2 轮加到 22 个，逐条结果见 `ai-cross-review-code-r2-response.md` 末尾。

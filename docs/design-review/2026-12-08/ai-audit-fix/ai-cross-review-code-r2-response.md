# 交叉审核第 2 轮：逐条处理（2026-12-08）

审核记录：同目录 `ai-cross-review-code-r2.md` / `.json`（Cursor CLI，grok-4.7-xhigh，7 片，结论 request_changes，major 4 条，共 22 条）。审核范围和第 1 轮一样是 `refs/review/ai-audit-fix-src`（源码和文档，不含 42 个重建页面），这次的头是 d7af460。

本轮的代码修改在 5bbe68f。结论：4 条 major 里 2 条接受并改了，1 条部分接受（输出本来没丢信息，但写法脆，改了），1 条未复现（英文条款在 3e89501 就改了）；18 条 minor/nit 里 15 条接受，1 条部分接受（第 9 条），2 条不改并写明理由（第 13、18 条）。第 3 轮又对第 6、9、10、14、18 条做了补充，见 `ai-cross-review-code-r3-response.md`。

| # | 级别 | 位置 | 处理 |
| --- | --- | --- | --- |
| 1 | major | verification.md e7b9040 行、第 1 条 | 接受。第 1 条引用了现在的原句：「我们不出售你的信息；除完成托管、投递所需的服务商、下文所述为在线咨询生成回复的 AI 模型服务、上文所述用于访问统计的 Google 和法律要求外，不向第三方共享。」e7b9040 行写明补的是 AI 模型服务和 Google 访问统计两项。 |
| 2 | minor | verification.md 7397eba 行、第 61 条（WhatsApp） | 接受。写明 WhatsApp 号码每页页脚都印着（`tools/copy.mjs` 页脚替换里的 `stargo-wa-num`，值是 `CONTACT_INFO.whatsapp`），条款和隐私政策的联系句也有。 |
| 3 | minor | verification.md 第 50 条 | 接受。改为「部分」：每页带 GTM 是真的；「国内打不开」本线程没有在中国大陆网络下测过，无法核实。总数随之改为真 36、部分 12。 |
| 4 | nit | verification.md 打分说明 | 接受。第 14 条改称「部分属实」，不再说误判。 |
| 5 | nit | verification.md 第 59 条 | 接受。结论写成「假（只针对首页）」，写明其他页面这次没截。 |
| 6 | major | r1-response 第 11 条 | 接受，补全记录（代码不用再改）。现在的例外清单就是第 1 条引用的那句，英文是 "We share it only with the service providers needed for hosting and delivery, with the AI model service that drafts live-chat replies as described below, with Google for visit measurement as described above, or when the law requires it." 对照实际在用的服务：托管（Cloudflare）和投递（Resend）同段前文已点名，属于「托管、投递所需的服务商」；在线咨询的模型（DeepSeek）已列；Google 访问统计已列；客服系统不列（第 3 轮更正：这只是沿用隐私政策原文「我们的客服系统 chat.stargogrowth.com」的说法；它和运营主体是不是同一法律主体，本线程没有合同依据，交法务确认，见 r3 处理）。各服务商在哪里处理数据，见第 13 条。 |
| 7 | minor | r1-response 第 17 条（文字里的价格） | 接受，改了检查：结构化数据里任何字符串出现货币名称（CNY、RMB、USD、EUR、人民币、美元）、货币符号加数字、或「数字＋元/万元」，都算写了价格，报错并写出命中的字样。 |
| 8 | nit | r1-response「提成」 | 接受。改为「抽成」。 |
| 9 | nit | r1-response 夹具测试 | 部分接受。用例和结果逐条列在本文件末尾，不再指向 PR 说明。没有提交成仓库测试：仓库的 verify 脚本都要先起本地服务和浏览器，夹具脚本每次运行都从当前的 `tools/verify-integrity.mjs` 截取这段函数原文来跑，不会和文件分叉。CI 里由 `verify:integrity` 对 42 个真页面跑同一段函数。 |
| 10 | minor | r1 审核记录第 11 条的修改建议 | 接受，以勘误写在这里，不改审核原始记录：最终的共享句保留托管、投递、Google 访问统计和法律要求四项，只加上同段已经点名的 AI 模型服务。Resend 属于投递服务商（同段已点名），不用单独列；客服系统见第 6 条的更正。 |
| 11 | major | `tools/copy.mjs` 英文条款没改 | 未复现。英文条款的价格段在 3e89501 就改了（英文 `terms.body`，原第 1485 行 "The site publishes no prices; prices are set in the formal quote we send…"），本轮第 7 片也引用了这段英文。本轮按第 14、17 条把中英两段一起改成同一个顺序，见下。 |
| 12 | minor | `tools/copy.mjs` 能力页「都能直接用吗」 | 接受。改成先后顺序：中文「除爆款结构再创作暂未对客户开放，其余都已上线。先按你们的需要开通，再接入你们自己的账号和业务数据，就能用起来。」英文 "Viral creative adaptation is not yet open to customers; everything else is live. We first turn on what you need; once your own accounts and business data are connected, it is ready to use." 去掉了 "All but one" 和 "as soon as"。FAQPage 用同一份文字，跟着变。 |
| 13 | minor | `tools/copy.mjs` 隐私政策没写处理地点 | 不改，交法务。Resend 和 DeepSeek 在哪里处理数据，本线程没有能引用的服务商记录或合同，按「不编造」不写。已列在 `verification.md`「需要 Scott 决定或客户提供」第 7 项（跨境传输和法律依据）。 |
| 14 | nit | `tools/copy.mjs` 条款两个「为准」 | 接受。新加共用常量 `PRICE_RULE`：「本站不公开标价，价格写在我们出具的正式报价单里；双方签署合同或订单后，服务范围、价格、续费价格、模型与第三方服务用量以合同或订单为准。」英文 "The site publishes no prices; prices are given in the formal quote we send. Once both parties sign a contract or order, that contract or order sets the scope of service, price, renewal price and allowance for model and third-party usage." 条款中英文都用它。 |
| 15 | major | `tools/make-dist.mjs` parentLine | 部分接受。现在的输出没有丢信息：链接文字就是 `stargogrowth.com`，换成完整网址 `https://stargogrowth.com/`，本来就在括号里，没有粘连（`llms.txt` 实际是 "Made by Stargo Growth 星启出海, an export website and SEO/GEO agency (https://stargogrowth.com/)"）。但写法确实脆，改了：链接文字就是网址时写完整网址，否则写「文字 (网址)」；单引号 `href` 和链接里的嵌套标签都能处理；转换后还剩标签或 HTML 实体、或者丢了任何一个网址，`make-dist` 直接报错，不会发出去。这个检查放在生成 `llms.txt` 的地方，而不是 `verify-integrity`，坏了构建就停。 |
| 16 | minor | `tools/make-dist.mjs` 价格行 | 接受。中英两行都直接用 `PRICE_RULE`，和条款同一句，条款改了这里跟着改；定价页网址单独写成「方案和服务范围：网址」，不再挂在「正式报价单」后面。 |
| 17 | minor | `tools/copy.mjs` 英文条款两份文件定价 | 接受，同第 14 条。 |
| 18 | minor | `tools/verify-integrity.mjs` 问答只要在正文里就算 | 不改。首页和能力页的答案在模板的折叠面板 `.toggle-content` 里（`overflow: hidden`，点开才展开），按「只认可见文字」会把正确的页面判失败。FAQPage 和页面用的是同一份文案（`tools/chrome.mjs` 的 `pageFaq` 直接取 `HOME_MONO`、`PRICING.faq`、`CAPABILITIES.faq`），这条检查要抓的是两边文字走样，逐字比对能抓到；问答配错对由取数那一步管：首页按题目找答案，结构不对构建就报错（e7b9040）。 |
| 19 | minor | `tools/verify-integrity.mjs` 文字里的价格 | 接受，同第 7 条。 |
| 20 | minor | `tools/verify-integrity.mjs` 面包屑太松 | 接受。现在要求：至少两项；position 是互不相同的正整数（缺了或不是数字就报错）；按 position 排序后，第一项是本语言首页（`https://stargowork.com/` 或 `https://stargowork.com/en/`），最后一项是本页 canonical；网址可以写成字符串、`item.@id`、`item.url` 或 `url`。 |
| 21 | nit | `tools/verify-integrity.mjs` 单个对象 | 接受。`mainEntity`、`itemListElement`、`acceptedAnswer` 是单个对象时当成一项的数组；一个问题必须正好有一个答案。 |
| 22 | nit | `tools/copy.mjs` 英文条款小标题 | 接受。中文「价格与方案」改为「方案与报价」，英文 "Plans and prices" 改为 "Plans and quotes"。 |

## 本轮修改后的本机检查

本机 WSL，和 CI 同一套，2026-12-08 第 2 轮修改后：

- `npm run build` 通过；只有 4 页变了：中英文条款页和能力页（`page-dates` 只更新了这 4 页的内容指纹，日期本来就是 2026-12-08）。
- `make-dist` 通过；`llms.txt` 的「Company and contact / 公司与联系方式」价格句和条款同一句，定价页网址单独一句；星启出海那句仍是「…（https://stargogrowth.com/）」。
- `check:slots`、`check:dates`、`check:google-tag` 通过。
- `verify:site` 42 页 0 错误 0 死链；`verify:integrity` 全过，加严后的「structured data matches the pages」在 42 个真页面上 0 报错（文字里的价格也没有误报）；`verify:editorial` 60/60。
- `verify:interactions` 跑两次都是 29/30，失败的是首页开场同一条计时断言（「a click after a late skip is not swallowed — the skip was handled late」，两次按下相隔 0–1 ms），当时本机负载 46–62。前几轮在同样负载下也是时好时坏（共四次，两次 30/30）。本轮没有改首页，首页 HTML 和脚本都没变；`assert-verified` 因为这一条报失败。以 PR 上的 CI 结果为准。

## 夹具测试（新检查的函数原文，22 个手写页面）

每次运行都从当前的 `tools/verify-integrity.mjs` 截取这段函数原文，在浏览器里跑下面这些手写页面。括号里是期望的报错条数，22 个全部符合。

1. 正常页面（0）
2. 页面是破折号，结构化数据是短横线（1）
3. 页面是弯引号，结构化数据是直引号（1）
4. 问题和答案都是空白或零宽字符（2）
5. 嵌套的 AggregateOffer 和 priceSpecification（1）
6. JSON 写坏了（1）
7. 面包屑 position 和数组顺序相反（0）
8. 第二个面包屑结尾指到别的页（1）
9. 内页没有面包屑（1）
10. 首页没有面包屑（0）
11. 首页有面包屑但结尾不对（1）
12. 顶层是数组的 JSON-LD（0）
13. description 里写「From CNY 10,000 a year」（1）
14. FAQ 答案里写「每年 ¥10000 起」，页面上也印着（1）
15. 只有一项、正好是本页的面包屑（1）
16. 面包屑第一项不是首页（1）
17. 面包屑没有 position（1）
18. 面包屑的网址写成 `item.@id`（0）
19. `mainEntity` 是单个对象（0）
20. 一个问题有两个答案（1）
21. 英文页面包屑从 `/en/` 开始（0）
22. 英文页面包屑从中文首页开始（1）

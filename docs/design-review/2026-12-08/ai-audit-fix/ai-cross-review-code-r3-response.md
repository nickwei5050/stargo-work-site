# 交叉审核第 3 轮（最后一轮）：逐条处理（2026-12-08）

审核记录：同目录 `ai-cross-review-code-r3.md` / `.json`（Cursor CLI，grok-4.7-xhigh，11 片，结论 request_changes，major 5 条，共 34 条）。审核范围是 `refs/review/ai-audit-fix-src`，头是 ec4b3f9；这一轮的范围里已经包括前两轮的审核记录和处理记录，所以有不少条是对记录本身的意见。

按项目规定交叉审核最多 3 轮，这是最后一轮，下面的修改没有再送审。本轮的代码修改在 5bf4b98。

结论：5 条 major 里 4 条接受并改了，1 条不改（隐私政策里服务商的处理地点要法务给，不能编）；29 条 minor/nit 里 19 条接受，1 条部分接受（第 20 条），9 条不改并写明理由（其中第 12、13、14 条是对审核原始记录的意见，原始记录按原样保存，勘误写在本文）。

| # | 级别 | 位置 | 处理 |
| --- | --- | --- | --- |
| 1 | major | verification.md 第 61 条、e7b9040 和 5bbe68f 行、第 4 条 | 接受。第 4 条现在引用 `PRICE_RULE` 中英文全文，没有省略号；第 61 条和 5bbe68f 行写明 `llms.txt` 原样重复这句、定价页网址另起一句；星启出海那句写明「链接文字就是网址时写完整网址，否则保留文字再附网址，丢了网址或剩下标签、实体就构建失败」；e7b9040 行注明第 2 轮又改过。 |
| 2 | minor | verification.md 第 10 条、页面日期说明 | 接受。写明深度体检的「12 个」是一种语言的数，中英合计 24 个网址；结构化数据说明改成 24 个网址加面包屑、6 页加 FAQPage；写明 `page-dates` 只管 26 个主页面，文章日期由各篇的 `modified` 决定（改了文字的两篇是 2026-12-08）。 |
| 3 | minor | verification.md f773bed 行「逐字可见」 | 接受。改成「逐字出现在页面 HTML 的文字里（折叠面板里收起的答案也算，所以这不等于屏幕上可见）」。 |
| 4 | minor | verification.md 第 6 条只引了中文 | 接受。中英文都引了（本轮改后的版本，见第 25 条）。 |
| 5 | minor | verification.md「GTM 在国内的替代」 | 接受。改成「统计方案（GTM 在中国大陆能不能打开，本线程没测过）」。 |
| 6 | minor | verification.md「24 个页面标题层级跳级」 | 接受。交接清单和第 58 条都写明这是深度体检的数字，本线程没逐页核，请模板清理线程先复核。 |
| 7 | minor | verification.md 跑马灯按钮和轮播箭头 | 接受。删掉「不用改」：按钮是跑马灯重复造成的判断保留，但写明两个箭头的名称和可见文字没有逐个记录，交模板清理线程复核，并给出做法（重复段 `aria-hidden`）。 |
| 8 | minor | verification.md 没有 CI 通过记录 | 接受。ec4b3f9（含 5bbe68f）的 CI 跑通了（run 48113622915，`verify:interactions` 在 CI 里通过），已写进「我们自己的实测」。本轮修改后的 CI 结果补在 PR 说明里。 |
| 9 | minor | r1 处理第 11 条「同一主体运营」 | 接受。这句没有依据：隐私政策原文只说「我们的客服系统 chat.stargogrowth.com（基于 Chatwoot）」，本线程没有合同能证明它和运营主体是同一法律主体。r1、r2 处理记录里的说法都加了更正；隐私政策正文不改（原文就这么写），把「这个系统由谁运营」加进 `verification.md`「需要 Scott 决定或客户提供」第 7 项，交法务确认。 |
| 10 | nit | r1 处理里的 `partial.json` | 接受。改成：那次只在本机留下部分结果文件，重跑时被覆盖，没有提交。 |
| 11 | minor | r1 审核记录横幅「阻断项 3」 | 不改。这是审核脚本生成的原始记录：脚本把 major 也计入 `blocking`（第 1、2 轮都是这样），原始记录不改；本文和 PR 说明里的表格都按级别分开写 blocker 和 major。 |
| 12 | minor | r1 审核记录第 11 条的建议名单 | 不改原始记录，已在 r2 处理第 10 条写过勘误：最终的共享句保留托管、投递、Google 访问统计和法律要求，只加同段已点名的 AI 模型服务。 |
| 13 | minor | r1 审核记录里「广告法」那句 | 不改原始记录，这里勘误：那是审核方的说法，我们没有采用，条款和核实表里都没有写广告法的结论；广告法用语交法务（「需要 Scott 决定或客户提供」第 7 项）。 |
| 14 | nit | r1 审核记录里 `<br>` 和 `&amp;` 没转义 | 不改。原始记录由脚本生成，按原样保存；`.json` 里是未经渲染的原文。 |
| 15 | minor | r2 处理开头的数 | 接受。改成「15 条接受，1 条部分接受（第 9 条），2 条不改（第 13、18 条）」。 |
| 16 | minor | r2 处理里 `PRICE_RULE` 中英不一致 | 接受，同第 27 条。 |
| 17 | minor | r2 处理第 18 条：定价页和能力页答案配错对抓不到 | 接受，改了检查：每个答案必须和它自己的问题在同一个 FAQ 条目里。做法是从包含问题文字的最小元素往上找，找到第一个也包含答案的祖先，这个祖先里不能有同一个 FAQPage 的其他问题。文字仍然从 HTML 取，折叠的答案照样算。手写用例里有「答案互换」一例，报 2 条错。 |
| 18 | nit | r2 处理：22 个用例不在仓库里 | 接受。用例放进仓库 `tools/structured-data-fixtures.mjs`（现在 32 个），`verify-integrity` 把检查函数抽成 `checkLd`，先跑 42 个真页面，再跑这些用例，任何一个报错条数不对，就多一条失败结果「structured data check catches the 32 hand-made cases」。CI 跑 `verify:integrity` 时一起跑。 |
| 19 | major | r2 审核记录前后矛盾（英文条款） | 接受，以勘误写在这里，不改原始记录：r2 审核第 6 片那条 major 说英文条款没改，和同一记录里第 7 片的两条（英文 "Plans and prices" 段已经写了正式报价单和合同、`llms.txt` 英文价格句取自这段）矛盾，那条 major 不成立（r2 处理第 11 条已判未复现）。三处修改建议统一按一个顺序落实：本站不标价；价格写在正式报价单里；双方签署合同或订单后，服务范围、价格、续费价格、模型与第三方服务用量以合同或订单为准。中英文现在逐项一致（第 27 条）。 |
| 20 | minor | `tools/blog.mjs` 成交工作台那句 | 部分接受。注释改准：这句和 `llms.txt` 成交工作台那条是同一个事实（工作台已上线；各渠道收发和业务交接接上自己的账号就能用），只是按这篇文章的口吻对读者说「你们 / your」，不是逐字同一句。正文不改：范围和 `llms.txt` 一样，没有更宽；英文小写 "available now" 跟在加粗的 "In practice:" 后面，和上一行 "Value for the owner: anyone can…" 一样，是这个版式的写法。 |
| 21 | minor | `tools/chrome.mjs` FAQPage 带了 `url` | 不改。这个写法照的是 `main` 上文章已经在用的 FAQPage（`tools/chrome.mjs:333`，本 PR 没碰）：`@id` 用 `#faq` 片段、`isPartOf` 指回页面。只改新加的这 6 页会和 14 篇文章不一致，一起改又超出本 PR 范围；记作后续优化。 |
| 22 | nit | `tools/chrome.mjs` `plain()` 去标签不留空格 | 不改。这些 FAQ 文案里只有行内标签，没有 `<br>` 或段落；就算以后出现，问答逐字比对会让构建失败，不会悄悄发出去。 |
| 23 | nit | `tools/chrome.mjs` 首页答案取「下一行」、定价页只断言至少 10 条 | 不改。首页的取法在 e7b9040 已经加了结构断言；定价页模板正好印 10 条，第 11 条（多公司、多品牌）本来就不印，JSON-LD 取的是同样的前 10 条。印出来的和 JSON-LD 不一致时，问答逐字比对和本轮加的「同一条目」检查都会失败。 |
| 24 | nit | `tools/chrome.mjs` 页面节点没有 `breadcrumb` 属性 | 不改。和第 21 条同理，文章的面包屑在 `main` 上也是这样挂在 `@graph` 里；作为后续优化一起看。 |
| 25 | major | `tools/copy.mjs` 能力页「都能直接用吗」 | 接受。先直接回答，例外放进同一句，中英文主语一致：「不是马上都能用。爆款结构再创作暂未对客户开放；其余功能都已上线，我们先按你们的需要开通，再接入你们自己的账号和业务数据，这些功能就能用起来。」/ "Not straight away. Viral creative adaptation is not yet open to customers; every other feature is live, and once we turn on what you need and your own accounts and business data are connected, those features are ready to use." FAQPage 跟着变。 |
| 26 | major | `tools/copy.mjs` 隐私政策没写处理地点 | 不改，理由同 r2 处理第 13 条：Resend、DeepSeek、chat.stargogrowth.com 在哪里处理数据，本线程没有能引用的服务商记录或合同，按「不编造」不能写。审核建议的另一条路（在确认前把这些写回「启用后才会」的条件句）也不行：这些服务都已在用，写成条件句正是这次体检第 1 条要改掉的问题。已列进「需要 Scott 决定或客户提供」第 7 项，法务给出地点后只改 `tools/copy.mjs` 这一段。 |
| 27 | major | `tools/copy.mjs` `PRICE_RULE` 中英不一致 | 接受。英文改成和中文逐项一致："The site publishes no prices; prices are given in the formal quote we issue. Once both parties sign a contract or order, that contract or order governs the scope of service, price, renewal price, and usage of models and third-party services."（「出具」= issue；「用量」= usage，不是额度 allowance）。条款和 `llms.txt` 都跟着变。 |
| 28 | minor | `tools/copy.mjs` 英文共享句里 AI 模型服务指什么数据 | 不改。中英文结构相同，都已限定为「为在线咨询生成回复的 AI 模型服务」/ "the AI model service that drafts live-chat replies"，同段后文又写明只有在线咨询窗口里发送的内容会交给它。再改隐私正文要等法务看第 26 条时一起改，避免同一段改两次。 |
| 29 | nit | `tools/copy.mjs` 注释顺序 | 接受。两段注释各放回自己的常量上面。 |
| 30 | minor | `tools/verify-integrity.mjs` 价格写法 | 接受。只认带金额的写法：币种代码、符号或「人民币 / 美元」紧挨数字（两边都算，`CNY10000`、`10000 RMB` 也算），或者数字后面跟「元 / 万元 / 块钱 / yuan / dollar」。单提币种不算价格；「2026元旦」不算。手写用例各有一例。中文数字金额（「一万元」）还不认，结构化数据里目前没有这种写法，记作已知限制。 |
| 31 | minor | `tools/verify-integrity.mjs` 外层包装和多层 `@graph` | 接受。价格检查现在看每段 JSON-LD 解析出来的完整值（包括 `@graph` 旁边的字段）；FAQ 和面包屑用的节点列表把 `@graph` 一层层全部展开。各有一个手写用例。 |
| 32 | minor | `tools/verify-integrity.mjs` 问答只要在正文某处 | 接受，同第 17 条。 |
| 33 | minor | `tools/verify-integrity.mjs` 面包屑编号和中间项 | 接受。现在要求编号正好是 1 到 n；编号不对时也照样检查首尾；每一项都必须是本站地址。手写用例有「1 和 3」「中间一项在别的网站」。 |
| 34 | nit | `tools/make-dist.mjs` 网址比对 | 接受。链接文字和网址用同一种方式规整（去协议、去结尾斜杠、小写）再比；改成逐个记录写出去的网址，和源文里的网址按顺序、按次数比对，不再用 `includes`；链接文字里如果还有标签或实体，构建失败。 |

## 本轮修改后的本机检查

本机 WSL，和 CI 同一套，2026-12-08 第 3 轮修改后（当时负载约 24–39，比前两轮低）：

- `npm run build` 通过；只有 3 页变了：中英文能力页和英文条款页（中文价格句没变）。
- `make-dist` 通过；`llms.txt` 两种语言的价格句和条款逐字相同，定价页网址另起一句；星启出海那句仍是「…（https://stargogrowth.com/）」。
- `check:slots`、`check:dates`、`check:google-tag` 通过。
- `verify:site` 42 页 0 错误 0 死链。
- `verify:integrity` 全过：「structured data matches the pages」42 个真页面 0 报错（问答同一条目、价格写法、面包屑 1 到 n 都过了），「structured data check catches the 32 hand-made cases」通过。
- `verify:interactions` 30/30；`verify:editorial` 60/60；`assert-verified` 通过。

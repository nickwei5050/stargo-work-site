# ChatGPT · stargowork

- 第一轮发送时间（UTC）：2026-12-08T11:23:09Z
- 第二轮发送时间（UTC）：2026-12-08T11:37:27Z
- 复制时间（UTC）：2026-12-08T11:42:55.871Z
- 哪一家：ChatGPT（网页版，Scott 的已登录账号，Claude 桌面版内置浏览器）
- 屏幕上显示的模型和模式：GPT-6.2 · 思考强度「极高」（模型选择器显示「6.2 极高」，强度滑块第 4 档、共 4 档；界面「聊天」模式）
- 是否联网：是（两轮都在 + 菜单里手动开启「网页搜索」）
- 对话类型：临时聊天（不使用记忆、储存和自定义指令，不进历史），两轮在同一个对话里
- 复制方式：从页面 DOM 原样转成 Markdown（表格、链接保留），未删改；同目录 .innertext.txt 是页面纯文本，用于核对

## 第一轮提示词

```text
你是一名资深的外贸 B2B 网站审计专家，熟悉技术 SEO、生成式引擎优化（GEO）、答案引擎优化（AEO）、AI 代理可用性（AAO）、询盘转化和内容合规。请联网实际打开并浏览下面这个网站：首页，加上至少 8 个关键页面（产品或分类页、产品详情页、关于我们、案例、新闻或博客、联系或询价页、FAQ、隐私政策），并查看 /robots.txt、/sitemap.xml 和 /llms.txt（如果有）。只根据你真正打开看到的内容下结论；打不开的页面写「未能访问」，不要猜。

网站：https://stargowork.com
品牌：STARGO WORK 星贸智能
行业：面向制造业与外贸企业的 AI 企业操作系统（软件）
说明：正式站

请按下面 7 个维度检查，每个维度最多列 6 条最重要的问题：
1. 技术 SEO：能否抓取和收录、canonical、hreflang、标题和描述、H1 结构、结构化数据（Organization / Product / FAQPage / Article / BreadcrumbList）、站点地图、死链和重定向、移动端、速度隐患。
2. GEO / AI 可见性：AI 搜索和对话助手能否准确理解这家公司是谁、做什么、在哪里、凭什么可信；公司全称、地址、成立年份、认证等实体信息是否前后一致、可被引用；有没有可以被直接引用的事实段落、数据和来源。
3. AEO：买家常问的问题（价格区间、起订量、交期、认证、规格、定制、付款、运输）有没有直接答案；FAQ 是否答案先行。
4. AAO：一个替采购员干活的 AI 代理，能否不登录就找到规格、下载资料、提交询价；表单字段是否有清晰标签；关键信息是否只放在图片或脚本里。
5. 内容真实性和可信度：有没有看起来编造、夸大、没有出处或前后矛盾的说法（数字、客户名、认证、评价、「全球领先」之类）；同一个事实在不同页面是否不一致。
6. 询盘路径：从任意页面到发出询价要几步；行动按钮是否清楚；邮箱、电话、WhatsApp、地址是否一致；表单有没有问题。
7. 模板残留和不确定标注：有没有模板默认文字、占位符（Lorem ipsum、示例、示意、sample、placeholder、TBD、coming soon、test 等）、别家公司名、与本行业无关的内容、坏图或坏链接。

输出格式（严格遵守，用中文）：
先用 3 句话总结这个网站最大的 3 个问题。
然后用一张表列出全部问题，列为：
| # | 维度 | 严重度（高/中/低） | 页面网址 | 你看到的原文或现象（逐字引用，30 字以内） | 为什么是问题 | 具体改法 |
最后单独列出：
- 我不确定或无法验证的地方
- 如果你是采购员，看完这个网站会不会发询价，为什么（2 句话）
不要泛泛而谈；页面上没有看到证据的问题不要写。
```

## 第一轮回答原文

<!-- 页面显示：思考了 1m 15s；过程消息：我会先核验正式站的页面入口和爬虫文件，再逐页检查实际可见内容、跨页面一致性及询盘路径。对于无法读取的 HTML 元数据或无法实测的功能，我会单独标注，不把推测当成缺陷。 / 核心页面已成功读取，包括中英文首页、能力目录、定价、企业管理、关于、博客、联系及隐私政策。已经发现几处有直接证据的商业信息和可信度问题；我正在复核三个爬虫文件、具体功能入口以及技术元数据能否被实际读取。 -->

# **STARGO WORK 星贸智能｜正式站深度审计报告**

**审计网站：** [stargowork.com](https://stargowork.com/?utm_source=chatgpt.com) **审计日期：** 2026 年 12 月 8 日 **审计对象：** 面向制造业及外贸企业的 AI 企业操作系统

## **一、最大的三个问题**

1. **企业可信度证据不足：** 网站已经较完整地介绍了产品能力，但关于我们、业务场景和博客页面缺少可供采购方独立核验的真实客户实施案例、量化交付成果及完整企业资质。
2. **采购决策信息不够透明：** 定价、实施周期、AI 积分消耗成本、具体第三方平台接入能力等信息，尚不足以让采购人员独立完成供应商评估。
3. **部分商业承诺与实际能力边界的表达不够统一：** 首页对第三方平台收发消息有所保留，但博客使用了更宽泛的已上线表述，同时客户端页面明确披露正式代码签名及 Apple 开发者公证仍在办理中，影响企业 IT 部门的采购信心。

## **二、全部问题及具体整改方案**

本次成功打开首页及另外 12 个不同页面入口，其中英文首页首次返回页面标题和抓取记录，复查正文失败；另外打开了核心版、专业版的两个带参数询价入口，不重复计入页面数量。

正文审计覆盖首页、企业智能、能力全景、数字员工、企业管理、联系、定价、关于、博客、博客文章、客户端下载、隐私政策。FAQ 已通过首页及定价页内嵌内容检查。

以下仅将实际读取到的现象列为问题，严重度按照对企业采购决策、询盘转化和机器理解的影响划分。

| # | 维度 | 严重度 | 页面网址 | 你看到的原文或现象（30 字以内） | 为什么是问题 | 具体改法 |
| --- | --- | --- | --- | --- | --- | --- |
| 01 | 技术 SEO | 中 | [/](https://stargowork.com/?utm_source=chatgpt.com) | H1 包含产品定位、多个功能及审批描述 <br>stargowork.com | 主标题承担过多信息，核心产品主题不够集中 | H1 精简为“面向制造业与外贸企业的 AI 企业操作系统”，其余功能放入副标题 |
| 02 | 技术 SEO | 中 | [/capabilities](https://stargowork.com/capabilities?utm_source=chatgpt.com) | 机器读取时，九步业务流程重复出现 <br>stargowork.com | 重复文本增加内容提取和机器阅读负担 | 保留一套语义化正文，检查动画副本及响应式副本的可访问性 |
| 03 | 技术 SEO | 低 | [/intelligence](https://stargowork.com/intelligence?utm_source=chatgpt.com) | “重点客户三天没有回复。”重复出现 <br>stargowork.com | 动效内容在机器提取结果中重复，影响内容信噪比 | 将轮播克隆内容与主语义内容分离，不牺牲现有视觉效果 |
| 04 | GEO | 高 | [/about](https://stargowork.com/about?utm_source=chatgpt.com) | “从实际业务出发，把分散的工作串起来。” <br>从实际业务出发｜Stargo Work星贸智能AI外贸操作系统 | 关于页更像产品宣传页，缺乏公司成立时间、发展历程、企业资质等实体资料 | 增加标准企业事实档案，包括法定主体、品牌关系、成立年份、发展历程和真实资质 |
| 05 | GEO | 中 | [/contact](https://stargowork.com/contact?utm_source=chatgpt.com) | “中国 · 广西 · 柳州” <br>stargowork.com | 城市信息明确，但缺少可供采购方核实的详细办公地址 | 公布经确认的办公地址、邮编及企业地图位置 |
| 06 | GEO | 中 | [/workforce](https://stargowork.com/workforce?utm_source=chatgpt.com) | “288 是岗位目录里的岗位数” <br>stargowork.com | 已清楚解释数字含义，也列出十类岗位统计，但采购方仍缺少可逐项核查的完整岗位清单 | 增加可检索的288岗位目录，展示岗位职责、输入、输出、权限与可用状态 |
| 07 | AEO | 中 | [/pricing](https://stargowork.com/pricing?utm_source=chatgpt.com) | “联系报价” <br>stargowork.com | 不公开价格有合理商业原因，但采购员无法预判预算是否匹配 | 保留正式报价机制，增加预算评估器、计价依据或典型配置预算示例 |
| 08 | AEO | 高 | [/pricing](https://stargowork.com/pricing?utm_source=chatgpt.com) | “每月 3,000 AI 积分” <br>stargowork.com | 积分数量明确，但采购人员难以判断实际可以执行多少业务任务 | 增加典型任务积分消耗表、加购规则及第三方服务费用说明 |
| 09 | AEO | 中 | [/pricing](https://stargowork.com/pricing?utm_source=chatgpt.com) | “每家企业开通时做一次实施” <br>stargowork.com | 说明了实施内容，但未给出标准实施周期和开通时间 | 增加实施时间范围、客户准备资料、上线里程碑及验收条件 |
| 10 | AEO | 中 | [/pricing](https://stargowork.com/pricing?utm_source=chatgpt.com) | “软件方案按年续费。” <br>stargowork.com | 明确了订阅周期，但企业付款节点、取消续费、退出及数据迁移等问题仍未得到充分回答 | 增加商务采购 FAQ，公布付款方式、续费规则及退出机制 |
| 11 | AAO | 高 | [/enterprise](https://stargowork.com/enterprise?utm_source=chatgpt.com) | “按授权接入 · 逐项确认” <br>stargowork.com | AI 采购代理能理解接入原则，但无法据此确定具体平台支持哪些读写操作 | 建立集成能力矩阵，列出平台、接入方式、读写权限、前置条件、费用和可用状态 |
| 12 | AAO | 中 | [/download](https://stargowork.com/download?utm_source=chatgpt.com) | “下载 APK” <br>stargowork.com | 已提供客户端安装包，但客户端需要企业工作区及账号，不能代替采购评估资料 | 新增免登录产品白皮书、版本对比表、系统架构说明和安全技术资料下载 |
| 13 | AAO | 中 | [/](https://stargowork.com/?utm_source=chatgpt.com) | 机器读取结果存在无名称的 Input <br>stargowork.com | 部分首页表单字段在当前机器提取结果中缺少可辨识名称，代理可能无法正确填写 | 检查实际 HTML 的 label、id、name、autocomplete 和 accessible name，并用自动化代理验证表单 |
| 14 | 内容真实性 | 高 | [/about](https://stargowork.com/about?utm_source=chatgpt.com) | “示意人像，非真实客户” <br>从实际业务出发｜Stargo Work星贸智能AI外贸操作系统 | 网站诚实标注了示例，但示例不能作为真实客户成功案例的证明 | 补充经授权的真实客户案例、实施前后数据、应用模块、验收结果和客户反馈 |
| 15 | 内容真实性 | 高 | [/blog/stargo-work-visual-guide](https://stargowork.com/blog/stargo-work-visual-guide?utm_source=chatgpt.com) | “各渠道消息收发和业务交接都已上线。” <br>stargowork.com | 首页又声明所列平台并非都能收发消息，两处表述范围不够一致 <br>stargowork.com | 统一引用同一份实时功能状态矩阵，明确原生支持、授权接入、通知邮件接入和定制接入的区别 |
| 16 | 内容真实性 | 高 | [/download](https://stargowork.com/download?utm_source=chatgpt.com) | “正式代码签名证书正在办理中” <br>stargowork.com | Windows 客户端可能触发安全警告，影响企业 IT 安全审核及软件分发 | 完成正式代码签名，保留文件哈希校验，并验证安装包及自动更新的签名 |
| 17 | 内容真实性 | 高 | [/download](https://stargowork.com/download?utm_source=chatgpt.com) | “Apple 开发者公证正在办理中。” <br>stargowork.com | macOS 客户端可能要求用户额外解除系统安全限制 | 完成 Developer ID 签名和 Apple Notarization，移除临时绕过安全提示的安装说明 |
| 18 | 内容真实性 | 高 | [/privacy](https://stargowork.com/privacy?utm_source=chatgpt.com) | “本政策说明 STARGO WORK 官方网站” <br>stargowork.com | 该政策主要覆盖官网访客数据，不能单独回答企业工作区客户资料、商业秘密及 AI 数据处理问题 | 单独公布企业产品数据保护政策、数据处理协议（DPA）、子处理商清单及数据留存规则 |
| 19 | 询盘路径 | 中 | [/contact](https://stargowork.com/contact?utm_source=chatgpt.com) | “会议时间另行确认。” <br>stargowork.com | 采购方提交后不知道预计多久获得回应，预约结果不够明确 | 公布经业务团队确认的响应时限，并在提交成功后显示下一步安排 |
| 20 | 询盘路径 | 中 | [/contact?plan=core](https://stargowork.com/contact?plan=core&utm_source=chatgpt.com) | “了解核心版”跳转至联系页 <br>stargowork.com+1 | CTA 表达的是了解产品，但实际目的地是询价页面，用户预期存在偏差 | 改为“获取核心版报价”，或建立独立核心版产品详情页 |
| 21 | 询盘路径 | 中 | [/](https://stargowork.com/?utm_source=chatgpt.com) | “轻点卡片翻面，看首年价格和服务范围” <br>stargowork.com | 实际读取到的方案价格仍是联系报价，与引导文案不完全匹配 | 改成“查看方案配置、计费方式和服务范围” |
| 22 | 询盘路径 | 中 | [/privacy](https://stargowork.com/privacy?utm_source=chatgpt.com) | “邮件服务配置完成后，通过 Resend 投递” <br>stargowork.com | 政策仍使用条件性部署描述，采购方无法从该说明确认正式站投递服务的当前状态 | 核验生产环境邮件投递链路，根据真实上线状态更新政策描述 |
| 23 | 模板残留及不确定标注 | 中 | [/privacy](https://stargowork.com/privacy?utm_source=chatgpt.com) | “可随时。” <br>stargowork.com | Cookie 同意管理说明存在不完整句子，用户不知道具体如何修改选择 | 补全文案，并提供实际可用的 Cookie 设置入口 |
| 24 | 模板残留及不确定标注 | 低 | [/](https://stargowork.com/?utm_source=chatgpt.com) | “示意 · 演示数据演示数据” <br>stargowork.com | 机器读取结果出现重复标注，降低正文整洁度 | 合并重复标签，检查动画克隆节点和无障碍文本 |

## **本次已识别的问题分布**

高严重度

# **8**

中严重度

# **14**

低严重度

# **2**

技术 SEO

3 项

GEO

3 项

AEO

4 项

AAO

3 项

内容真实性与可信度

5 项

询盘路径

4 项

模板残留及不确定标注

2 项

合计 24 项。未能验证的技术项目没有计入问题数量。

## **三、我不确定或无法验证的地方**

### **1. 爬虫文件及独立页面访问结果**

| 检测网址 | 实际结果 |
| --- | --- |
| [robots.txt](https://stargowork.com/robots.txt?utm_source=chatgpt.com) | 未能访问 |
| [sitemap.xml](https://stargowork.com/sitemap.xml?utm_source=chatgpt.com) | 未能访问 |
| [llms.txt](https://stargowork.com/llms.txt?utm_source=chatgpt.com) | 未能访问 |
| [cases](https://stargowork.com/cases?utm_source=chatgpt.com) | 未能访问 |
| [faq](https://stargowork.com/faq?utm_source=chatgpt.com) | 未能访问，已检查内嵌 FAQ |
| [terms](https://stargowork.com/terms?utm_source=chatgpt.com) | 未能访问 |
| [notices](https://stargowork.com/notices?utm_source=chatgpt.com) | 未能访问 |
| [英文首页](https://stargowork.com/en/?utm_source=chatgpt.com) | 首次获取标题及页面记录，正文复查未能访问 |

上述访问失败不等于服务器返回 404，也不代表相应文件或页面不存在。

### **2. 尚未完成验证的技术项目**

| 检查项目 | 核验结论 |
| --- | --- |
| 搜索引擎收录 | 本次站点限定搜索未返回结果，但不能据此认定 Google 未收录 |
| Canonical | 未取得原始 HTML，无法验证 |
| Hreflang | 未取得原始 HTML，无法验证 |
| Meta Description | 无法验证完整标签内容 |
| Organization Schema | 无法验证 |
| Product / SoftwareApplication Schema | 无法验证 |
| FAQPage Schema | 无法验证 |
| Article Schema | 无法验证 |
| BreadcrumbList Schema | 无法验证 |
| GPTBot、OAI-SearchBot 等爬虫访问权限 | 无法验证 |
| LCP、INP、CLS、TTFB | 未取得实测性能数据 |
| 移动端适配及视觉排版 | 未完成真实设备渲染测试 |
| 图片损坏及全站死链 | 未完成全部资源 HTTP 状态检测 |
| 中英文内容一致性 | 尚未完成逐页对照 |
| 表单真实提交及邮件投递 | 未实际发送测试询盘 |
| 客户端安装及运行 | 未下载运行安装包 |
| 企业资质和产品安全能力 | 未取得独立证明材料 |

技术审计的具体限制是：网页搜索成功提取了多个正式站页面的正文，但补充使用 Firecrawl 获取原始 HTML 时，连接账户的额度已经用完，因此本次不能将结构化数据、Canonical、Hreflang 等项目判定为通过或不通过。

此外，我没有把明确标注的演示数据、示意人像、AI 概念图认定为虚假宣传，也没有把尚未上线且明确披露的移动端应用认定为模板残留。作为企业软件网站，本次采购问题以订阅、实施、部署、集成、数据安全及服务交付为准，不机械套用实体商品的 MOQ 和运输要求。

## **四、如果我是采购员，会不会发询价？**

**我会发出预约演示询盘，但暂时不会直接作出采购决定**，因为网站已经能够清晰展示产品定位、业务流程、功能配置与人工审批机制，具备进一步了解的价值。

正式签约之前，我会要求查看真实客户实施案例、完整报价、第三方平台集成清单、数据安全证明以及可执行的实施验收方案。

## 第二轮提示词（追问）

```text
继续检查同一个网站，补充下面这些维度。同样只写你实际打开看到证据的问题，同样用那张表格（维度列写下面的编号）。
8. 多语言：各语言版本是否齐全、译文是否像机翻、hreflang 和语言切换是否对得上、货币单位日期格式。
9. E-E-A-T 与信任：公司实体证据（工厂地址、成立年份、团队、真实照片）、证书能否核验（编号、发证机构、有效期）、案例是否具名可信、评价能否核实、文章作者和日期。
10. 竞品对比：和这个行业里你知道的 3 家中国头部同行官网相比（写出名字和网址），这个站在内容、证据、询盘便利度上差在哪里、强在哪里。
11. 合规：隐私政策、Cookie 提示、GDPR / CCPA、中国广告法禁用词（最、第一、顶级、国家级等）、认证和安全声明有没有依据、图片版权。
12. 性能与体验：首屏加载、图片体积、手机端排版、按钮可点区域、弹窗干扰、无障碍（对比度、图片替代文字、键盘可用）。
13. 内容覆盖：写出买家在 Google 会搜的 10 个关键词，这个站有没有对应页面承接，缺哪些页面。
14. 站外与 AI 推荐：在你联网搜到的结果里，这个品牌有没有出现在第三方网站（B2B 平台、行业媒体、社媒、百科、地图）；买家问你这个行业的中国供应商推荐时，你会不会推荐它，为什么。
15. 安全与技术卫生：HTTPS、混合内容、安全响应头、表单防垃圾、对外暴露的测试页或后台入口、过期的脚本库。
最后按 10 分制给这个网站打分（SEO、GEO、AEO、AAO、可信度、转化、整体），每项一句理由。
```

## 第二轮回答原文

<!-- 页面显示：思考了 2m 8s；过程消息：我会在上一轮审计基础上补查中英文页面、三家外贸 AI 软件同行官网、站外品牌搜索结果，并将可证实的问题与需要浏览器或服务器实测的项目分开。评分只反映本次可核验的公开网站表现，不等同于软件本身的能力评分。 / 这轮有两项重要的新证据：英文首页已经成功读到正文，隐私政策、使用条款和第三方声明也已打开；此外，我找到了 STARGO 电动车官网发布的一篇关联业务成交报道，可作为案例线索，但不能当作独立第三方背书。 -->

# **STARGO WORK 星贸智能｜第二轮官网深度审计**

**审计日期：2026 年 12 月 8 日** **审计对象：** [https://stargowork.com/](https://stargowork.com/?utm_source=chatgpt.com) **补充范围：** 多语言、E-E-A-T、竞品、合规、性能体验、内容覆盖、站外影响力及安全技术卫生。

## **一、核心结论**

1. **STARGO WORK 已经具备较好的 AI 原生企业软件官网内容基础**，尤其是真实系统界面展示、数字员工协作、人工审批机制和企业业务闭环，产品定位具有差异化。
2. **目前与成熟外贸软件同行的最大差距不是功能介绍，而是商业信任证据与搜索内容资产**，包括具名客户案例、企业资质、专业作者、行业解决方案页面和独立第三方报道。
3. **发现一项值得优先处理的技术维护问题和一项重要商业表述冲突**：第三方声明仍列出 jQuery 3.5.1，而能力页声称所有渠道和功能均已上线，首页却对渠道实际收发能力作了限制说明。

本轮已成功读取中英文首页、中英文关于页、定价页、博客、隐私政策、使用条款和第三方声明。以下问题均以本次实际取得的网页内容为依据，未实测的项目不作为已确认故障。

## **二、第 8—15 维度问题清单**

延续上一轮的编号，从第 25 项开始记录。对已明确披露的示意素材、演示数据和第三方软件，不直接认定为虚假宣传或侵权。

| # | 维度 | 严重度 | 页面网址 | 你看到的原文或现象（30 字以内） | 为什么是问题 | 具体改法 |
| --- | --- | --- | --- | --- | --- | --- |
| 25 | 8 多语言 | 中 | [/en/](https://stargowork.com/en/?utm_source=chatgpt.com) | “广西博韦尔传媒科技有限公司” <br>Browser-based desktop AI operating system | 英文版法律主体仅显示中文，不利于海外客户识别、检索和核验公司 | 保留法定中文名称，增加经企业确认的英文名称及统一主体资料 |
| 26 | 8 多语言 | 低 | [/en/](https://stargowork.com/en/?utm_source=chatgpt.com) | “A browser-based desktop AI operating system” <br>Browser-based desktop AI operating system | 英文定位虽然可以理解，但容易让海外买家误以为是通用桌面操作系统，而非企业业务软件 | 增加 AI Business Operating System、AI Export Management Software 等采购人员熟悉的分类表达 |
| 27 | 9 E-E-A-T | 高 | [/about](https://stargowork.com/about?utm_source=chatgpt.com) | “示意人像，非真实客户” <br>从实际业务出发｜Stargo Work星贸智能AI外贸操作系统 | 关于页没有充分展示实际团队、研发人员及实施团队的真实身份和经历 | 增设创始团队、核心研发、实施团队及真实办公环境介绍 |
| 28 | 9 E-E-A-T | 中 | [/blog/stargo-work-visual-guide](https://stargowork.com/blog/stargo-work-visual-guide?utm_source=chatgpt.com) | “STARGO WORK 团队” <br>stargowork.com | 有作者署名和发布日期，但缺少可核实的个人专业经历 | 建立作者档案页，补充真实姓名、职务、行业经验和技术审核人 |
| 29 | 9 E-E-A-T | 高 | [/about](https://stargowork.com/about?utm_source=chatgpt.com) | “外贸经理 · 示例场景” <br>从实际业务出发｜Stargo Work星贸智能AI外贸操作系统 | 示例场景能够解释产品，却不能证明真实企业实施效果 | 建立客户案例中心，展示经授权的真实实施记录、效果与验收证据 |
| 30 | 10 竞品对比 | 高 | [STARGO WORK](https://stargowork.com/about?utm_source=chatgpt.com) / [OKKI](https://www.okki.com/?utm_source=chatgpt.com) | 对方展示“深圳市华睿世纪科技有限公司” <br>okki.com | OKKI 官网具有具名客户评价、案例、白皮书和安全中心入口，采购信任资产更加完整 | 补充具名客户案例、客户访谈、白皮书、企业安全中心 |
| 31 | 10 竞品对比 | 高 | [STARGO WORK](https://stargowork.com/capabilities?utm_source=chatgpt.com) / [询盘云](https://www.leadscloud.com/?utm_source=chatgpt.com) | 对方设有 WhatsApp、邮件管理等独立入口 <br>leadscloud.com | STARGO WORK 将大量功能集中在能力总览页，询盘云对具体采购需求的页面承接更细 | 将获客、CRM、WhatsApp、ERP、报价、数字员工拆分为独立的可索引产品页 |
| 32 | 10 竞品对比 | 高 | [STARGO WORK](https://stargowork.com/?utm_source=chatgpt.com) / [富通天下](https://www.joinf.com/?utm_source=chatgpt.com) | 对方展示“精选案例”“免费体验” <br>joinf.com+1 | 对方公开展示企业案例和资质，并提供低门槛体验入口；本站主要引导预约演示 | 保持预约演示模式，同时增加免登录的交互式产品导览、实际工作流视频及采购资料 |
| 33 | 11 合规 | 中 | [/privacy](https://stargowork.com/privacy?utm_source=chatgpt.com) | “其他地区在页面加载时设置” <br>stargowork.com | 按地区设置统计 Cookie 的策略已披露，但需要进一步核验其他司法辖区的隐私义务及地域识别准确性 | 完善地区化同意管理，并提供随时撤回同意的入口 |
| 34 | 11 合规 | 高 | [/privacy](https://stargowork.com/privacy?utm_source=chatgpt.com) | “在美国及其他国家处理这些数据” <br>stargowork.com | 已披露跨境处理，但公开政策未充分说明适用的处理法律基础及跨境传输保障 | 根据实际适用法律补充处理基础、跨境传输机制、数据主体权利和投诉渠道 |
| 35 | 11 合规 | 高 | [/capabilities](https://stargowork.com/capabilities?utm_source=chatgpt.com) | “都已上线。” <br>stargowork.com | 首页却明确说明，列出的平台不代表都能收发消息；对功能可用范围的理解可能出现偏差 | 建立唯一的功能状态数据源，统一标注已上线、授权后可用、定制接入和暂未支持 |
| 36 | 11 合规 | 中 | [/privacy](https://stargowork.com/privacy?utm_source=chatgpt.com) | “接入 AI 助手后” <br>stargowork.com | 正式站政策仍使用条件性表述，未清楚区分当前实际启用的服务和计划启用的服务 | 根据生产环境真实配置生成隐私服务清单，明确模型供应商、处理目的及数据保留方式 |
| 37 | 12 性能与体验 | 中 | [/](https://stargowork.com/?utm_source=chatgpt.com) | 多处图片在提取结果中仅显示“Image” <br>stargowork.com | 部分图片缺少可被当前读取工具识别的描述，可能影响机器理解和无障碍体验 | 检查图片替代文字；装饰图使用空 alt，功能截图使用准确的描述性 alt |
| 38 | 12 性能与体验 | 中 | [/](https://stargowork.com/?utm_source=chatgpt.com) | 多处导航文字出现“首页首页” <br>stargowork.com | 动画或响应式内容在机器提取结果中出现重复，可能影响辅助技术的阅读效率 | 检查动画副本的 aria-hidden、inert 及无障碍树，确保导航项只有一个有效名称 |
| 39 | 13 内容覆盖 | 高 | [/capabilities](https://stargowork.com/capabilities?utm_source=chatgpt.com) | “四个板块，十四类能力” <br>stargowork.com | 功能覆盖较广，但大量不同搜索意图集中在同一长页面 | 为高商业价值功能建立独立产品落地页，分别优化标题、正文、FAQ 和询盘入口 |
| 40 | 13 内容覆盖 | 高 | [/blog](https://stargowork.com/blog?utm_source=chatgpt.com) | 最新列表文章为“2026 年 9 月 17 日” <br>stargowork.com | 本次读取到的博客列表只有七篇文章，行业需求、软件选型和实际实施经验覆盖有限 | 建立持续更新的行业知识中心、采购指南、产品对比和实施教程 |
| 41 | 14 站外与 AI 推荐 | 高 | [STARGO WORK](https://stargowork.com/?utm_source=chatgpt.com) / [STARGO 电动车官网](https://www.stargomoto.com/zh/news/brazil-customer-visits-stargo-work-tank-thunder-deal-2026-10-31?utm_source=chatgpt.com) | 关联业务网站报道“成交 47,282 美元” <br>stargomoto.com | 已存在有价值的跨域案例线索，但该案例尚未在本次读取的 STARGO WORK 官网案例内容中得到充分承接 | 将关联报道整理成产品实施案例，链接原文，并补充脱敏业务过程和订单证明 |
| 42 | 15 安全与技术卫生 | 中 | [/notices](https://stargowork.com/notices?utm_source=chatgpt.com) | “jQuery 3.5.1（MIT）” <br>stargowork.com | 网站披露的依赖版本明显落后，jQuery 3.x 已进入仅提供关键更新的维护阶段；但不能仅凭声明认定存在可利用漏洞 <br>GitHub | 核对生产环境实际版本，建立 SBOM 和依赖漏洞扫描机制，完成兼容性测试后升级或移除不必要的依赖 |

**本轮新增 18 项有证据支持的问题或改进点。** 其中部分问题与上一轮属于同一根因，因此最终整改时应合并处理，而不是机械地按 42 个独立缺陷计算。

## **三、多语言专项检查**

相比上一轮，这次已经成功读取英文版正文，并实测了英文关于页切换回中文关于页的链接。

| 检查项目 | 实际结果 |
| --- | --- |
| 中文首页 | 已访问 |
| 英文首页 | 已访问 |
| 英文关于页 | 已访问 |
| 英文定价页 | 已访问 |
| 英文博客 | 已访问 |
| 英文隐私政策 | 已访问 |
| 中英文语言切换 | 抽测正常，关于页切换后进入对应页面 |
| 英文翻译质量 | 整体自然，未发现大面积低质量机翻 |
| 日期本地化 | 中文年月日、英文月份日期格式均已使用 |
| 货币单位 | 使用条款明确说明以人民币计价 |
| 其他语种 | 本次读取的导航仅提供中文、英文 |
| Hreflang | 未能验证原始 HTML |

Browser-based desktop AI operating system+4

**多语言整改建议：** STARGO WORK 的主要目标客户是中国制造企业与外贸公司，因此不需要为了 SEO 盲目扩展几十种语言。先把中英文产品分类、商务信息、企业主体和技术术语做到准确一致，比增加低质量翻译页面更重要。

## **四、中国成熟同行官网对比**

本次选择三家能够实际打开官网正文、业务范围具有较高重合度的成熟同行作为对标对象。这是官网竞争力对比，不是经独立市场调查确认的行业前三排名。

**01｜OKKI 小满科技**

外贸 AI 获客、CRM 与独立站

[www.okki.com](https://www.okki.com/?utm_source=chatgpt.com)

**02｜询盘云**

Marketing CRM、外贸营销与客户旅程管理

[www.leadscloud.com](https://www.leadscloud.com/?utm_source=chatgpt.com)

**03｜富通天下**

外贸 CRM、ERP、AI Agent 与私域营销

[www.joinf.com](https://www.joinf.com/?utm_source=chatgpt.com)

### **4.1 官网竞争力矩阵**

| 对比维度 | STARGO WORK | OKKI | 询盘云 | 富通天下 |
| --- | --- | --- | --- | --- |
| 核心定位 | AI 企业操作系统 | 外贸智能体 | 营销型 CRM | 外贸营销管理云平台 |
| AI 数字员工 | 288 个岗位目录 | 外贸 AI 智能体 | AI 营销及企业 GPT | 外贸 AI Agent |
| ERP 业务闭环 | 有明确介绍 | 官网重点为营销及客户管理 | 官网重点为营销销售 | 有明确介绍 |
| 企业人工审批 | **重点展示** | 未专项核验 | 未专项核验 | 有权限审批相关介绍 |
| 产品截图 | 真实界面及演示数据 | 有产品展示 | 有产品展示 | 有产品展示 |
| 具名客户案例 | 本站已读页面缺乏 | 有 | 有 | 有 |
| 量化成果案例 | 关联网站有成交报道 | 有 | 有 | 有 |
| 功能独立落地页 | 相对集中 | 产品线分类 | 分类细致 | 分类细致 |
| 行业解决方案 | 覆盖不足 | 有客户行业案例 | 多行业案例 | 多行业案例 |
| 公开采购资料 | 相对有限 | 有白皮书入口 | 有白皮书入口 | 有详细产品分类 |
| 数据处理协议 | 未找到专门入口 | 已读取协议及附件 | 未专项核验 | 未专项核验 |
| 询盘入口 | 预约演示 | 立即体验、注册 | 体验 DEMO | 免费体验、咨询 |
| 资质展示 | 已读页面不足 | 有荣誉及安全中心入口 | 有荣誉栏目 | 有资质认证栏目 |

资料依据：STARGO WORK 的首页与能力目录、OKKI 官网与服务合同、询盘云官网及富通天下官网。竞品公开披露的经营数据和认证没有逐项独立核验。

stargowork.com+7

### **4.2 STARGO WORK 官网真正有竞争力的地方**

**业务架构的表达更接近 AI 原生企业操作系统**

不只是外贸获客和客户管理，而是把 ERP、企业知识、内容生产、数字员工、经营控制放在同一套业务流程中。

**AI 执行治理的表达具有差异化**

对审批、执行、发送、预算及结果核验进行明确区分，比单纯宣传 AI 自动化更有利于建立企业管理者的信任。

**真实系统展示意识较强**

首页不仅有品牌宣传，还提供获客、询盘、报价审批、ERP 和手机操作的系统截图，并注明数据性质。

**多岗位 AI 团队具有鲜明的产品定位**

官网解释了数字员工的职责、技能、权限及组队机制，而且没有简单把岗位数量等同于替代真人数量。

stargowork.com+3

需要强调：上述优势是**官网公开表达和产品定位上的优势**，不是经过四套软件实际运行测试后得出的功能领先结论。

### **4.3 最大竞争差距**

STARGO WORK 目前更擅长回答“我们的系统能做什么”，而成熟同行已经建立了更多能够回答“谁在使用、取得了什么结果、为什么值得购买”的内容。

从外贸 B2B 网站增长的角度，下一阶段不应继续单纯堆叠功能介绍，而应重点建设客户成功证据、专业采购内容和可独立核验的品牌资产。

## **五、合规专项审计**

| 合规项目 | 检测结论 |
| --- | --- |
| 隐私政策 | 已设置，中英文页面均可读取 |
| 使用条款 | 已设置，公布运营主体及适用法律 |
| 第三方声明 | 已设置，披露素材、软件库及上游项目 |
| 个人信息保留期限 | 已明确咨询信息最多保存24个月 |
| 个人信息权利 | 已说明查询、更正、删除及退订方式 |
| Cookie 政策 | 已披露地区化同意策略，实际执行未验证 |
| GDPR | 存在需要补充的披露内容，实际合规性未验证 |
| CCPA | 是否达到适用条件以及实际合规性无法确认 |
| 中国广告法绝对化用语 | 已读内容未发现可直接认定为违法的绝对化宣传 |
| 图片版权 | 官网声明模板已获得授权，但授权凭证未验证 |
| AI 生成素材 | 已明确披露素材性质 |
| 第三方品牌背书 | 明确说明列出第三方项目不代表获得背书 |

stargowork.com+3

特别值得肯定的是，[第三方声明](https://stargowork.com/notices?utm_source=chatgpt.com) 主动区分了真实产品界面、AI 概念视觉和已购买的模板素材。这比直接使用未经标注的虚构客户照片更加规范。

广告法也不能简单按照敏感词进行机械判断。例如“第一时间”并不是宣称行业排名第一，需要结合实际语境判断。

samr.gov.cn

## **六、Google 买家搜索关键词覆盖审计**

以下十个关键词是根据 STARGO WORK 的实际业务选取的商业搜索意图，不是已经通过 Google Keyword Planner 验证的搜索量数据。

判断标准为：有没有与关键词直接匹配、可以独立承担搜索排名和询盘转化任务的页面。

## **10 个重点采购搜索意图**

# **2**

专门页面

# **8**

内容已有，独立承接不足

按本次已读取页面判断，不代表完整站点索引统计。

| # | Google 搜索关键词 | 当前承接页面 | 覆盖情况 | 建议新增页面路径 |
| --- | --- | --- | --- | --- |
| 1 | AI 外贸获客软件 / AI Lead Generation Software | [/capabilities](https://stargowork.com/capabilities?utm_source=chatgpt.com) | 有功能章节 | `/solutions/ai-lead-generation` |
| 2 | 外贸 CRM 客户管理软件 | [/capabilities](https://stargowork.com/capabilities?utm_source=chatgpt.com) | 有功能章节 | `/solutions/export-crm` |
| 3 | AI 外贸询盘自动回复 | [/blog/from-inquiry-to-quote](https://stargowork.com/blog/from-inquiry-to-quote?utm_source=chatgpt.com) | 有相关文章 | `/solutions/ai-inquiry-management` |
| 4 | 外贸报价及 PI 管理软件 | [/blog/from-inquiry-to-quote](https://stargowork.com/blog/from-inquiry-to-quote?utm_source=chatgpt.com) | 有相关文章 | `/solutions/quotation-management` |
| 5 | 制造业 AI ERP 系统 | [/capabilities](https://stargowork.com/capabilities?utm_source=chatgpt.com) | 有功能章节 | `/solutions/manufacturing-erp` |
| 6 | 外贸 WhatsApp 客户管理系统 | [/capabilities](https://stargowork.com/capabilities?utm_source=chatgpt.com) | 有渠道介绍 | `/integrations/whatsapp` |
| 7 | 企业 AI 数字员工系统 | [/workforce](https://stargowork.com/workforce?utm_source=chatgpt.com) | 有独立页面 | 优化现有页面 |
| 8 | 企业 AI 私有化部署方案 | [首页](https://stargowork.com/?utm_source=chatgpt.com) | 有简要介绍 | `/deployment/private-cloud` |
| 9 | 外贸 AI 软件价格及费用 | [/pricing](https://stargowork.com/pricing?utm_source=chatgpt.com) | 有独立页面 | 优化现有页面 |
| 10 | 企业 AI 系统数据安全 | [/enterprise](https://stargowork.com/enterprise?utm_source=chatgpt.com) | 有治理相关内容 | `/security` |

stargowork.com+7

### **为什么独立页面非常重要？**

目前能力全景页有大量详细业务信息，本次网页读取结果达到 **1,592 行**，说明内容并不贫乏，而是过于集中。

如果采购方搜索“外贸 WhatsApp 客户管理软件”，一张围绕 WhatsApp 集成方式、功能范围、授权、实际截图及费用展开的专门页面，比一个包含十四类能力的综合页面更容易精确匹配搜索意图。

这也是 GEO、AEO 和 AAO 共同需要的内容架构。

## **七、站外影响力与 AI 推荐**

### **7.1 本次实际搜索范围**

检索了品牌英文名称、中文名称、域名、法定主体，以及排除官网后的品牌组合搜索，并尝试查找相关媒体和社交平台结果。

| 站外渠道 | 本轮核验结果 |
| --- | --- |
| 关联业务网站 | 发现并成功打开相关报道 |
| 独立行业媒体 | 未找到可确认的品牌报道 |
| B2B 软件采购平台 | 未找到可确认的产品档案 |
| LinkedIn | 未找到可确认的官方品牌页面 |
| YouTube | 未找到可确认的官方品牌结果 |
| Facebook | 访问受到爬虫限制，无法确认 |
| 百度百科等百科平台 | 未找到可确认的品牌词条 |
| 地图企业档案 | 未验证 |
| 独立软件评价平台 | 未找到可确认的用户评价 |
| 独立技术评测 | 未找到可确认的评测文章 |

未检索到结果并不代表相关账号、文章或企业档案一定不存在。

### **7.2 发现了一项有价值的站外案例**

**STARGO 电动车官网成交报道**

2026 年 11 月 11 日发布 · 关联业务网站

报道所披露的成交金额

# **$47,282**

客户来源

**巴西**

工厂到访日期

**2026 年 10 月 31 日**

获客方式

**STARGO WORK AI**

客户公司名称

未公开

[查看原始成交报道](https://www.stargomoto.com/zh/news/brazil-customer-visits-stargo-work-tank-thunder-deal-2026-10-31?utm_source=chatgpt.com)

该文章披露了事件日期、作者、获客路径、成交金额及客户到访照片，并区分了软件公司和电动车工厂的法律主体。

stargomoto.com

这是非常有价值的 GEO 内容素材。但它属于关联业务网站的自述，目前不能作为独立审计确认的成交证明。

建议在取得必要授权后，将它整理成 STARGO WORK 官网的正式案例，并补充脱敏询盘记录、AI 工作流执行记录、报价审批以及实际订单凭证。

### **7.3 如果买家问我推荐中国外贸 AI 软件，我会不会推荐 STARGO WORK？**

**会将 STARGO WORK 纳入候选推荐名单，但目前不会直接将其列为无条件的行业首选。**

如果客户特别重视 AI 数字员工、多部门协作、ERP 业务闭环、私有化部署及人工审批治理，我会建议进一步评估 STARGO WORK；如果客户最重视成熟客户案例、大规模实施经验和可独立核验的供应商信誉，那么 OKKI、询盘云和富通天下目前公开的信任证据更加充分。

## **八、性能、安全和技术卫生实测边界**

| 检测项 | 当前结果 |
| --- | --- |
| HTTPS 页面访问 | 已成功 |
| HTTP 强制跳转 HTTPS | 未验证 |
| SSL 证书有效期及完整证书链 | 未验证 |
| HSTS | 未验证 |
| Content-Security-Policy | 未验证 |
| X-Content-Type-Options | 未验证 |
| Referrer-Policy | 未验证 |
| Mixed Content 混合内容 | 未验证 |
| 表单防垃圾及服务端限流 | 未验证 |
| 对外暴露测试页或后台入口 | 未进行主动扫描 |
| JavaScript 依赖版本 | 声明中发现 jQuery 3.5.1 |
| 图片及视频传输体积 | 未取得网络资源实测数据 |
| Lighthouse 性能评分 | 未取得实测结果 |
| 手机端排版及点击区域 | 未完成真实设备测试 |
| WCAG 色彩对比度 | 未验证 |
| 键盘导航及焦点顺序 | 未验证 |
| 弹窗及动画干扰 | 未完成交互测试 |
| robots.txt | 未能访问 |
| sitemap.xml | 未能访问 |
| llms.txt | 未能访问 |

官网披露使用 Webflow 运行时、GSAP、Lenis、Lottie 等动画及交互技术，也说明首页中心视频经过压缩并自托管。

stargowork.com+1

这些信息足以说明网站存在较复杂的前端交互架构，但**不能据此认定网站加载缓慢**。本轮没有取得真实 Lighthouse 报告、浏览器 Network 瀑布图、完整响应头或原始 DOM，因此我不编造任何性能分数或安全漏洞。

# **九、官网综合评分**

STARGO WORK 官网综合评分

## **6.8**

/ 10

具备较好的产品内容基础，商业信任与搜索获客体系仍需完善。

SEO 搜索引擎优化

6.5

GEO 生成式引擎优化

6.8

AEO 答案引擎优化

7.2

AAO AI 代理可用性

7.0

E-E-A-T 可信度

5.8

B2B 询盘转化

7.3

| 评分维度 | 得分 | 评分理由 |
| --- | --- | --- |
| SEO | **6.5/10** | 正文可被提取且页面内容丰富，但独立关键词落地页不足，底层索引技术尚未完成核验。 |
| GEO | **6.8/10** | 产品定位、企业主体及业务逻辑较明确，但独立第三方背书和可核验事实资产不足。 |
| AEO | **7.2/10** | 已具备较好的问答及功能解释结构，但采购成本、实施周期和集成能力仍需更直接的答案。 |
| AAO | **7.0/10** | AI 可以读取大量功能及业务信息，也能识别询盘入口，但机器可填写性和实际提交成功率未验证。 |
| 可信度 | **5.8/10** | 真实系统截图和透明披露具有价值，但具名案例、实际团队资料、企业资质和安全证明明显不足。 |
| 转化 | **7.3/10** | 预约演示入口清晰、联系方式完整，当前短板是采购决策证据及预约后的响应机制。 |
| **整体** | **6.8/10** | 产品表达已经具有竞争力，下一步需要补足技术验证、商业证据与搜索获客能力。 |

评分采用六个维度等权平均，是基于两轮公开内容审计的专家估评，不是自动化检测工具跑出的客观性能分数，也不是软件实际能力评分。

## **十、建议的整改优先级**

### **官网整改执行清单**

0/10 已完成

P0 · 优先整改

统一所有功能及第三方渠道的上线状态

建立真实客户案例中心，完善成交证据链

建立企业安全中心及产品数据处理协议

完成 robots、sitemap、canonical、hreflang 实测

P1 · 增长能力建设

建设高商业价值关键词独立产品落地页

完善公司档案、真实团队及专业作者页面

检查前端依赖版本、无障碍及移动端性能

提供采购白皮书、集成矩阵与实施交付说明

P2 · 长期品牌建设

建立独立媒体、软件评价及站外品牌资产

持续发布有真实业务依据的行业专业内容

## **最终判断**

STARGO WORK 的官方网站已经不再是一个简单的软件宣传站，其公开内容具备 AI 企业操作系统的完整叙事和较丰富的产品展示。

但距离中国头部外贸软件企业的官网竞争力，仍然存在三项关键差距：

- **产品能力 → 可验证的客户成功证据。**
- **综合功能介绍 → 可持续获得搜索流量的内容资产。**
- **企业安全承诺 → 可供采购部门审核的技术及合规资料。**

我不建议现在推翻现有网站重新设计。应优先保留现有产品定位和视觉体系，把资源集中在 **真实案例、技术证据、SEO/GEO 内容架构、企业安全中心及询盘转化** 上。

这才是目前最有价值的升级方向。

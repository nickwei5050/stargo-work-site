# 全站深度体检报告

- 网站：https://stargowork.com/
- 体检时间：2026-12-08 12:08 UTC，用时 5 分 26 秒
- 检查范围：40 个网址（可访问页面 40 个），站点地图 40 个网址，Lighthouse 8 次测量
- 总体健康分：**69** / 100（全站深度体检 · 实验室数据 · 非正式评分）
- 分数封顶：各项加权平均 96 分，因 手机性能低于 50、存在高优问题封顶为 69 分
- 问题数：严重 0 · 高 7 · 中 19 · 低 12（另有参考信息 5 条）

## 一、各项体检结果

| 项目 | 得分 | 严重 | 高 | 中 | 低 |
| --- | --- | --- | --- | --- | --- |
| 抓取与收录 | 100 | 0 | 0 | 0 | 0 |
| 页面 SEO | 98 | 0 | 0 | 0 | 1 |
| 内容质量 | 100 | 0 | 0 | 0 | 0 |
| 结构化数据 | 97 | 0 | 0 | 0 | 2 |
| AI 搜索准备度（GEO） | 100 | 0 | 0 | 0 | 0 |
| Lighthouse 四项（性能 / 无障碍 / 最佳实践 / SEO） | 86 | 0 | 6 | 16 | 5 |
| 服务器速度与资源 | 100 | 0 | 0 | 0 | 0 |
| 断链与外链 | 100 | 0 | 0 | 0 | 0 |
| 安全与 HTTPS | 91 | 0 | 0 | 1 | 1 |
| 移动端适配 | 98 | 0 | 0 | 0 | 1 |
| 无障碍 | 90 | 0 | 0 | 1 | 2 |
| 多语言 / hreflang | 100 | 0 | 0 | 0 | 0 |
| 国内访问与广告法 | 78 | 0 | 1 | 1 | 0 |

**Lighthouse 平均分**（实验室数据）

| 设备 | 性能 | 无障碍 | 最佳实践 | SEO |
| --- | --- | --- | --- | --- |
| 手机 | 44 | 99 | 95 | 100 |
| 电脑 | 58 | 99 | 96 | 98 |

## 二、处方（按轻重缓急）

**先做这几件（见效快、工作量小）：**
- 手机性能平均只有 44 分 —— 按下面同类别的具体问题逐项修复，修完复测。
- [最佳实践] 图片被拉伸变形 —— 按原比例显示图片。
- [最佳实践] 用了浏览器即将废弃的功能 —— 升级相关库。
- [SEO] robots.txt 无效 —— 修正 robots.txt 语法。
- 缺少安全响应头：HSTS（Strict-Transport-Security） —— 在服务器/CDN 添加：Strict-Transport-Security: max-age=31536000; includeSubDomains
- [无障碍] 文字和背景对比度不够 —— 加深文字颜色或调整背景，正文对比度至少 4.5:1。
- 中文内容里有 7 处可能违反广告法的用语（另有 40 处待人工确认） —— 改为可证明的具体事实（例如“2019 年通过 ISO 9001”），或删除。需法务确认。

### P1 · 本周内处理（明显拉低排名与 AI 推荐）（7 项）
1. **手机性能平均只有 44 分**（2 处） —— 按下面同类别的具体问题逐项修复，修完复测。 〔工作量：小（半天内）〕
2. **[性能] 脚本太重，页面“卡住”的时间长**（4 处） —— 删除不用的脚本，延迟加载第三方脚本（客服、统计、地图），拆分大 JS 包。 〔工作量：中（1–3 天）〕
3. **[性能] 最大内容（通常是首屏大图或大标题）出现太慢**（4 处） —— 首屏大图压缩成 WebP/AVIF、加 fetchpriority="high"、不要懒加载首屏图；减少阻塞渲染的脚本和样式；用 CDN。 〔工作量：中（1–3 天）〕
4. **[性能] 页面整体出现得慢**（4 处） —— 优化首屏资源顺序，延迟加载非首屏内容。 〔工作量：中（1–3 天）〕
5. **[性能] 第一屏内容出现太慢**（4 处） —— 减少阻塞渲染的 CSS/JS，内联关键 CSS，字体用 font-display: swap。 〔工作量：中（1–3 天）〕
6. **手机端首屏大内容加载超过 4 秒（2 个页面）**（2 处） —— 首屏大图压缩成 WebP/AVIF、加 fetchpriority="high"、不要懒加载首屏图；减少阻塞渲染的脚本和样式；用 CDN。 〔工作量：中（1–3 天）〕
7. **引用了国内打不开的资源：www.googletagmanager.com**（40 处） —— 字体自托管，Google Maps 换成图片或高德，reCAPTCHA 换成 Cloudflare Turnstile，YouTube 换成自托管视频或 B 站。 〔工作量：中（1–3 天）〕

### P2 · 本月内处理（体验与质量提升）（19 项）
1. **[最佳实践] 图片被拉伸变形**（4 处） —— 按原比例显示图片。 〔工作量：小（半天内）〕
2. **[最佳实践] 用了浏览器即将废弃的功能**（1 处） —— 升级相关库。 〔工作量：小（半天内）〕
3. **[SEO] robots.txt 无效**（1 处） —— 修正 robots.txt 语法。 〔工作量：小（半天内）〕
4. **[性能] Max Potential First Input Delay**（4 处） —— The maximum potential First Input Delay that your users could experience is the duration of the longest task. 〔工作量：中（1–3 天）〕
5. **[性能] 主线程太忙**（4 处） —— 减少 JS、简化 DOM 和动画。 〔工作量：中（1–3 天）〕
6. **[性能] JavaScript 执行时间长**（4 处） —— 减少和延后脚本。 〔工作量：中（1–3 天）〕
7. **[性能] Minify CSS**（4 处） —— Minifying CSS files can reduce network payload sizes. 〔工作量：中（1–3 天）〕
8. **[性能] 加载了大量用不到的 CSS**（4 处） —— 清理无用样式，按页面拆分 CSS。 〔工作量：中（1–3 天）〕
9. **[性能] Forced reflow**（4 处） —— A forced reflow occurs when JavaScript queries geometric properties (such as offsetWidth) after styles have been invalidated by a change to the DOM state. 〔工作量：中（1–3 天）〕
10. **[性能] 图片体积可以大幅减小**（4 处） —— 按显示尺寸输出图片，转 WebP/AVIF，并压缩。 〔工作量：中（1–3 天）〕
11. **[性能] Network dependency tree**（4 处） —— Avoid chaining critical requests by reducing the length of chains, reducing the download size of resources, or deferring the download of unnecessary resources to improve page load 〔工作量：中（1–3 天）〕
12. **[性能] 有 CSS/JS 阻塞首屏**（4 处） —— 关键 CSS 内联，其余 CSS/JS 加 defer/async 或延后加载。 〔工作量：中（1–3 天）〕
13. **[性能] 页面要很久才能操作**（4 处） —— 减少主线程 JavaScript。 〔工作量：中（1–3 天）〕
14. **[性能] 加载了大量用不到的 JavaScript**（4 处） —— 按页面拆分代码，移除没用的库和插件。 〔工作量：中（1–3 天）〕
15. **[性能] LCP breakdown**（3 处） —— Each subpart has specific improvement strategies. 〔工作量：中（1–3 天）〕
16. **[性能] 首屏大图被发现得太晚**（1 处） —— 首屏图直接写在 HTML 里，加 fetchpriority="high"，不要懒加载。 〔工作量：中（1–3 天）〕
17. **缺少安全响应头：HSTS（Strict-Transport-Security）**（1 处） —— 在服务器/CDN 添加：Strict-Transport-Security: max-age=31536000; includeSubDomains 〔工作量：小（半天内）〕
18. **[无障碍] 文字和背景对比度不够**（2 处） —— 加深文字颜色或调整背景，正文对比度至少 4.5:1。 〔工作量：小（半天内）〕
19. **中文内容里有 7 处可能违反广告法的用语（另有 40 处待人工确认）**（14 处） —— 改为可证明的具体事实（例如“2019 年通过 ISO 9001”），或删除。需法务确认。 〔工作量：小（半天内）〕

### P3 · 有空再做（细节优化）（12 项）
1. **[最佳实践] 缺少 source map**（4 处） —— 可选：生产环境提供 source map 便于排错。 〔工作量：小（半天内）〕
2. **[性能] 图片没写宽高**（4 处） —— <img> 写 width/height，避免布局跳动。 〔工作量：中（1–3 天）〕
3. **[性能] Minify JavaScript**（4 处） —— Minifying JavaScript files can reduce payload sizes and script parse time. 〔工作量：中（1–3 天）〕
4. **[性能] 静态资源缓存时间太短**（4 处） —— 图片/CSS/JS 设置长缓存（如 1 年）并用文件名哈希更新。 〔工作量：中（1–3 天）〕
5. **[性能] 给新浏览器下发了旧版 JS**（2 处） —— 构建工具关闭不必要的 polyfill。 〔工作量：中（1–3 天）〕
6. **13 个页面标题过长**（13 处） —— 把最重要的词放前面，品牌名放最后或省略。 〔工作量：小（半天内）〕
7. **12 个内页没有面包屑结构化数据**（12 处） —— 内页加 BreadcrumbList，与页面上的面包屑一致。 〔工作量：小（半天内）〕
8. **Organization 缺少字段：sameAs**（1 处） —— 补齐真实信息；sameAs 只放确实属于你的主页。 〔工作量：小（半天内）〕
9. **缺少安全响应头：CSP（Content-Security-Policy）**（1 处） —— 在服务器/CDN 添加：先用 Content-Security-Policy-Report-Only 观察，再逐步收紧。 〔工作量：小（半天内）〕
10. **大部分图片没有提供手机尺寸**（40 处） —— 用 srcset 提供 640/1024/1600 等多个宽度。 〔工作量：小（半天内）〕
11. **24 个页面标题层级跳级**（24 处） —— 按 H1→H2→H3 顺序。 〔工作量：小（半天内）〕
12. **[无障碍] Elements with visible text labels do not have matching accessible names.**（3 处） —— Visible text labels that do not match the accessible name can result in a confusing experience for screen reader users. 〔工作量：小（半天内）〕

## 三、详细诊断

### 抓取与收录（100 分）

未发现问题。

### 页面 SEO（98 分）

#### [低] 13 个页面标题过长
- 诊断：超过约 60 个英文字符 / 30 个汉字，搜索结果会被截断。
- 影响：关键信息被“…”吃掉，点击率下降。
- 处方：把最重要的词放前面，品牌名放最后或省略。
- 涉及页面：https://stargowork.com/blog/stargo-work-visual-guide，https://stargowork.com/blog/start-with-one-workflow，https://stargowork.com/blog/from-inquiry-to-quote，https://stargowork.com/blog/approval-gates-for-ai-in-trade，https://stargowork.com/blog/ai-operating-system-for-global-trade，https://stargowork.com/blog/288-ai-employees-not-288-chatbots，https://stargowork.com/blog/enterprise-ontology-explained，https://stargowork.com/en/blog/stargo-work-visual-guide 等共 13 处

### 内容质量（100 分）

未发现问题。

### 结构化数据（97 分）

#### [低] 12 个内页没有面包屑结构化数据
- 诊断：二级以上页面没有 BreadcrumbList。
- 影响：搜索结果显示长网址而不是“首页 › 产品 › 型号”的路径。
- 处方：内页加 BreadcrumbList，与页面上的面包屑一致。
- 涉及页面：https://stargowork.com/en/intelligence，https://stargowork.com/en/capabilities，https://stargowork.com/en/workforce，https://stargowork.com/en/enterprise，https://stargowork.com/en/contact，https://stargowork.com/en/about，https://stargowork.com/en/pricing，https://stargowork.com/en/blog 等共 12 处

#### [低] Organization 缺少字段：sameAs
- 诊断：在 / 的 Organization 里缺少 sameAs。
- 影响：sameAs/地址/电话是 AI 核对“你是谁”的关键证据。
- 处方：补齐真实信息；sameAs 只放确实属于你的主页。
- 涉及页面：https://stargowork.com/

#### [参考] 8 个页面有 FAQ 区块但没有 FAQPage 标记
- 诊断：页面上有问答，结构化数据没标。
- 影响：Google 已基本不给普通网站展示 FAQ 富结果，但标记有助于机器理解问答对。
- 处方：可选：加 FAQPage，问答必须与页面可见内容一致。
- 涉及页面：https://stargowork.com/，https://stargowork.com/capabilities，https://stargowork.com/pricing，https://stargowork.com/download，https://stargowork.com/en/，https://stargowork.com/en/capabilities，https://stargowork.com/en/pricing，https://stargowork.com/en/download

### AI 搜索准备度（GEO）（100 分）

#### [参考] 已有 24 个问答式页面
- 诊断：这些页面适合被 AI 引用。
- 影响：数量和覆盖面越接近买家真实问题越好。
- 处方：对照 AI 实测里没被引用的问题，继续补齐。
- 涉及页面：https://stargowork.com/，https://stargowork.com/capabilities，https://stargowork.com/pricing，https://stargowork.com/download，https://stargowork.com/en/，https://stargowork.com/blog/stargo-work-visual-guide，https://stargowork.com/blog/start-with-one-workflow，https://stargowork.com/blog/from-inquiry-to-quote 等共 24 处

#### [参考] 有 llms.txt
- 诊断：/llms.txt 存在。
- 影响：这是社区提案，不是 Google/OpenAI 公布的排名规则；有无都不影响排名。
- 处方：保持与网站内容一致即可，不必投入更多。
- 涉及页面：https://stargowork.com/llms.txt

### Lighthouse 四项（性能 / 无障碍 / 最佳实践 / SEO）（86 分）

#### [高] [性能] 脚本太重，页面“卡住”的时间长
- 诊断：Lighthouse「Total Blocking Time」在 4 个页面不达标（手机/电脑），例如 10,940 ms。
- 影响：速度影响跳出率与转化；Core Web Vitals 是 Google 排名信号之一。
- 处方：删除不用的脚本，延迟加载第三方脚本（客服、统计、地图），拆分大 JS 包。
- 涉及页面：https://stargowork.com/，https://stargowork.com/contact，https://stargowork.com/en/contact，https://stargowork.com/capabilities

#### [高] [性能] 最大内容（通常是首屏大图或大标题）出现太慢
- 诊断：Lighthouse「Largest Contentful Paint」在 4 个页面不达标（手机/电脑），例如 5.0 s。
- 影响：速度影响跳出率与转化；Core Web Vitals 是 Google 排名信号之一。
- 处方：首屏大图压缩成 WebP/AVIF、加 fetchpriority="high"、不要懒加载首屏图；减少阻塞渲染的脚本和样式；用 CDN。
- 涉及页面：https://stargowork.com/，https://stargowork.com/contact，https://stargowork.com/en/contact，https://stargowork.com/capabilities

#### [高] [性能] 页面整体出现得慢
- 诊断：Lighthouse「Speed Index」在 4 个页面不达标（手机/电脑），例如 10.7 s。
- 影响：速度影响跳出率与转化；Core Web Vitals 是 Google 排名信号之一。
- 处方：优化首屏资源顺序，延迟加载非首屏内容。
- 涉及页面：https://stargowork.com/，https://stargowork.com/contact，https://stargowork.com/en/contact，https://stargowork.com/capabilities

#### [高] [性能] 第一屏内容出现太慢
- 诊断：Lighthouse「First Contentful Paint」在 4 个页面不达标（手机/电脑），例如 3.1 s。
- 影响：速度影响跳出率与转化；Core Web Vitals 是 Google 排名信号之一。
- 处方：减少阻塞渲染的 CSS/JS，内联关键 CSS，字体用 font-display: swap。
- 涉及页面：https://stargowork.com/，https://stargowork.com/contact，https://stargowork.com/en/contact，https://stargowork.com/capabilities

#### [高] 手机性能平均只有 44 分
- 诊断：抽测 4 个页面，最低 33 分。
- 影响：低于 50 分属于“差”。
- 处方：按下面同类别的具体问题逐项修复，修完复测。
- 涉及页面：https://stargowork.com/，https://stargowork.com/capabilities

#### [高] 手机端首屏大内容加载超过 4 秒（2 个页面）
- 诊断：最慢 6.3 秒（实验室模拟 4G）。Google“良好”标准是 2.5 秒。
- 影响：超过 4 秒属于“差”，大量访客会在看到内容前离开。
- 处方：首屏大图压缩成 WebP/AVIF、加 fetchpriority="high"、不要懒加载首屏图；减少阻塞渲染的脚本和样式；用 CDN。
- 涉及页面：https://stargowork.com/，https://stargowork.com/capabilities

#### [中] [性能] Max Potential First Input Delay
- 诊断：Lighthouse「Max Potential First Input Delay」在 4 个页面不达标（手机/电脑），例如 2,700 ms。
- 影响：速度影响跳出率与转化；Core Web Vitals 是 Google 排名信号之一。
- 处方：The maximum potential First Input Delay that your users could experience is the duration of the longest task.
- 涉及页面：https://stargowork.com/，https://stargowork.com/contact，https://stargowork.com/en/contact，https://stargowork.com/capabilities

#### [中] [性能] 主线程太忙
- 诊断：Lighthouse「Minimize main-thread work」在 4 个页面不达标（手机/电脑），例如 38.7 s。
- 影响：速度影响跳出率与转化；Core Web Vitals 是 Google 排名信号之一。
- 处方：减少 JS、简化 DOM 和动画。
- 涉及页面：https://stargowork.com/，https://stargowork.com/contact，https://stargowork.com/en/contact，https://stargowork.com/capabilities

#### [中] [性能] JavaScript 执行时间长
- 诊断：Lighthouse「Reduce JavaScript execution time」在 4 个页面不达标（手机/电脑），例如 10.4 s。涉及：https://stargowork.com/js/app.schunk.25099a4fefa544e6.js?v=64569d56b346ca5a；https://stargowork.com/；https://www.googletagmanager.com/gtm.js?id=GTM-NJL2ZDR8
- 影响：速度影响跳出率与转化；Core Web Vitals 是 Google 排名信号之一。
- 处方：减少和延后脚本。
- 涉及页面：https://stargowork.com/，https://stargowork.com/contact，https://stargowork.com/en/contact，https://stargowork.com/capabilities

#### [中] [性能] Minify CSS
- 诊断：Lighthouse「Minify CSS」在 4 个页面不达标（手机/电脑），例如 Est savings of 97 KiB。涉及：https://stargowork.com/css/stargo-fusion.css?v=833d390d521f5840；https://stargowork.com/css/rototo.ro.css?v=0c56a273b104aa9e；https://stargowork.com/css/monof-template.app.shared.ed8969994.css?v=abc99db
- 影响：速度影响跳出率与转化；Core Web Vitals 是 Google 排名信号之一。
- 处方：Minifying CSS files can reduce network payload sizes.
- 涉及页面：https://stargowork.com/，https://stargowork.com/contact，https://stargowork.com/en/contact，https://stargowork.com/capabilities

#### [中] [性能] 加载了大量用不到的 CSS
- 诊断：Lighthouse「Reduce unused CSS」在 4 个页面不达标（手机/电脑），例如 Est savings of 145 KiB。涉及：https://stargowork.com/css/stargo-fusion.css?v=833d390d521f5840；https://stargowork.com/css/monof-template.app.shared.ed8969994.css?v=abc99db31614ca3c；https://stargowork.com/css/scalora-modules.sc.css?
- 影响：速度影响跳出率与转化；Core Web Vitals 是 Google 排名信号之一。
- 处方：清理无用样式，按页面拆分 CSS。
- 涉及页面：https://stargowork.com/，https://stargowork.com/contact，https://stargowork.com/en/contact，https://stargowork.com/capabilities

#### [中] [性能] Forced reflow
- 诊断：Lighthouse「Forced reflow」在 4 个页面不达标（手机/电脑）。
- 影响：速度影响跳出率与转化；Core Web Vitals 是 Google 排名信号之一。
- 处方：A forced reflow occurs when JavaScript queries geometric properties (such as offsetWidth) after styles have been invalidated by a change to the DOM state.
- 涉及页面：https://stargowork.com/，https://stargowork.com/contact，https://stargowork.com/en/contact，https://stargowork.com/capabilities

#### [中] [性能] 图片体积可以大幅减小
- 诊断：Lighthouse「Improve image delivery」在 4 个页面不达标（手机/电脑），例如 Est savings of 135 KiB。涉及：https://stargowork.com/assets/699b6466d5f19893993a4bf2/699b6466d5f19893993a4f4a_logo-7.webp?v=a45c99e789656c59；https://stargowork.com/assets/brand/stargo-wordmark-600.png.webp?v=b1c1eeca5074694c；https
- 影响：速度影响跳出率与转化；Core Web Vitals 是 Google 排名信号之一。
- 处方：按显示尺寸输出图片，转 WebP/AVIF，并压缩。
- 涉及页面：https://stargowork.com/，https://stargowork.com/contact，https://stargowork.com/en/contact，https://stargowork.com/capabilities

#### [中] [性能] Network dependency tree
- 诊断：Lighthouse「Network dependency tree」在 4 个页面不达标（手机/电脑）。
- 影响：速度影响跳出率与转化；Core Web Vitals 是 Google 排名信号之一。
- 处方：Avoid chaining critical requests by reducing the length of chains, reducing the download size of resources, or deferring the download of unnecessary resources to improve page load
- 涉及页面：https://stargowork.com/，https://stargowork.com/contact，https://stargowork.com/en/contact，https://stargowork.com/capabilities

#### [中] [性能] 有 CSS/JS 阻塞首屏
- 诊断：Lighthouse「Render-blocking requests」在 4 个页面不达标（手机/电脑），例如 Est savings of 540 ms。涉及：https://stargowork.com/css/stargo-fusion.css?v=833d390d521f5840；https://stargowork.com/css/stargo-motion-atmos-cards.css?v=b353c2927e4feb6a；https://stargowork.com/css/lenis.css?v=39017b276da179d7
- 影响：速度影响跳出率与转化；Core Web Vitals 是 Google 排名信号之一。
- 处方：关键 CSS 内联，其余 CSS/JS 加 defer/async 或延后加载。
- 涉及页面：https://stargowork.com/，https://stargowork.com/contact，https://stargowork.com/en/contact，https://stargowork.com/capabilities

#### [中] [性能] 页面要很久才能操作
- 诊断：Lighthouse「Time to Interactive」在 4 个页面不达标（手机/电脑），例如 22.0 s。
- 影响：速度影响跳出率与转化；Core Web Vitals 是 Google 排名信号之一。
- 处方：减少主线程 JavaScript。
- 涉及页面：https://stargowork.com/，https://stargowork.com/contact，https://stargowork.com/en/contact，https://stargowork.com/capabilities

#### [中] [性能] 加载了大量用不到的 JavaScript
- 诊断：Lighthouse「Reduce unused JavaScript」在 4 个页面不达标（手机/电脑），例如 Est savings of 181 KiB。涉及：https://www.googletagmanager.com/gtm.js?id=GTM-NJL2ZDR8；https://stargowork.com/js/app.schunk.e0c428ff9737f919.js?v=3919feec7d51d56e；https://stargowork.com/js/app.schunk.25099a4fefa544e6.js?v=64569d56b
- 影响：速度影响跳出率与转化；Core Web Vitals 是 Google 排名信号之一。
- 处方：按页面拆分代码，移除没用的库和插件。
- 涉及页面：https://stargowork.com/，https://stargowork.com/contact，https://stargowork.com/en/contact，https://stargowork.com/capabilities

#### [中] [最佳实践] 图片被拉伸变形
- 诊断：Lighthouse「Displays images with incorrect aspect ratio」在 4 个页面不达标（电脑）。涉及：https://stargowork.com/assets/699b6466d5f19893993a4bf2/699b6466d5f19893993a4ef3_new-moon.webp?v=f3950373b1d840ac
- 影响：影响安全性、稳定性与专业形象。
- 处方：按原比例显示图片。
- 涉及页面：https://stargowork.com/，https://stargowork.com/contact，https://stargowork.com/en/contact，https://stargowork.com/capabilities

#### [中] [性能] LCP breakdown
- 诊断：Lighthouse「LCP breakdown」在 3 个页面不达标（手机/电脑）。
- 影响：速度影响跳出率与转化；Core Web Vitals 是 Google 排名信号之一。
- 处方：Each subpart has specific improvement strategies.
- 涉及页面：https://stargowork.com/，https://stargowork.com/contact，https://stargowork.com/capabilities

#### [中] [最佳实践] 用了浏览器即将废弃的功能
- 诊断：Lighthouse「Uses deprecated APIs」在 1 个页面不达标（手机），例如 1 warning found。涉及：https://stargowork.com/cdn-cgi/challenge-platform/scripts/jsd/main.js?ray=a66ba900bf02f907
- 影响：影响安全性、稳定性与专业形象。
- 处方：升级相关库。
- 涉及页面：https://stargowork.com/

#### [中] [SEO] robots.txt 无效
- 诊断：Lighthouse「robots.txt is not valid」在 1 个页面不达标（电脑）。
- 影响：直接影响搜索引擎理解和收录。
- 处方：修正 robots.txt 语法。
- 涉及页面：https://stargowork.com/en/contact

#### [中] [性能] 首屏大图被发现得太晚
- 诊断：Lighthouse「LCP request discovery」在 1 个页面不达标（手机/电脑）。
- 影响：速度影响跳出率与转化；Core Web Vitals 是 Google 排名信号之一。
- 处方：首屏图直接写在 HTML 里，加 fetchpriority="high"，不要懒加载。
- 涉及页面：https://stargowork.com/capabilities

#### [低] [最佳实践] 缺少 source map
- 诊断：Lighthouse「Missing source maps for large first-party JavaScript」在 4 个页面不达标（手机/电脑）。
- 影响：影响安全性、稳定性与专业形象。
- 处方：可选：生产环境提供 source map 便于排错。
- 涉及页面：https://stargowork.com/，https://stargowork.com/contact，https://stargowork.com/en/contact，https://stargowork.com/capabilities

#### [低] [性能] 图片没写宽高
- 诊断：Lighthouse「Image elements do not have explicit `width` and `height`」在 4 个页面不达标（手机/电脑）。涉及：https://stargowork.com/assets/699b6466d5f19893993a4bf2/699b6466d5f19893993a4e8c_logo-3.webp?v=feb6e539f8d9302f；https://stargowork.com/assets/699b6466d5f19893993a4bf2/699b6466d5f19893993a4f22_logo-2.we
- 影响：速度影响跳出率与转化；Core Web Vitals 是 Google 排名信号之一。
- 处方：<img> 写 width/height，避免布局跳动。
- 涉及页面：https://stargowork.com/，https://stargowork.com/contact，https://stargowork.com/en/contact，https://stargowork.com/capabilities

#### [低] [性能] Minify JavaScript
- 诊断：Lighthouse「Minify JavaScript」在 4 个页面不达标（手机/电脑），例如 Est savings of 44 KiB。涉及：https://stargowork.com/js/stargo-motion-atmos.js?v=8808c2de5796bb1a；https://stargowork.com/js/stargo-motion.js?v=aef9a5b857043df7；https://stargowork.com/js/stargo-motion-pain.js?v=c526cfd41fab9baf
- 影响：速度影响跳出率与转化；Core Web Vitals 是 Google 排名信号之一。
- 处方：Minifying JavaScript files can reduce payload sizes and script parse time.
- 涉及页面：https://stargowork.com/，https://stargowork.com/contact，https://stargowork.com/en/contact，https://stargowork.com/capabilities

#### [低] [性能] 静态资源缓存时间太短
- 诊断：Lighthouse「Use efficient cache lifetimes」在 4 个页面不达标（手机/电脑），例如 Est savings of 4 KiB。涉及：https://static.cloudflareinsights.com/beacon.min.js/vce701823e78c4301a35b7e07294d87301792088814092；https://stargowork.com/cdn-cgi/scripts/5c5dd728/cloudflare-static/email-decode.min.js
- 影响：速度影响跳出率与转化；Core Web Vitals 是 Google 排名信号之一。
- 处方：图片/CSS/JS 设置长缓存（如 1 年）并用文件名哈希更新。
- 涉及页面：https://stargowork.com/，https://stargowork.com/contact，https://stargowork.com/en/contact，https://stargowork.com/capabilities

#### [低] [性能] 给新浏览器下发了旧版 JS
- 诊断：Lighthouse「Legacy JavaScript」在 2 个页面不达标（手机/电脑），例如 Est savings of 10 KiB。涉及：https://static.cloudflareinsights.com/beacon.min.js/vce701823e78c4301a35b7e07294d87301792088814092
- 影响：速度影响跳出率与转化；Core Web Vitals 是 Google 排名信号之一。
- 处方：构建工具关闭不必要的 polyfill。
- 涉及页面：https://stargowork.com/，https://stargowork.com/en/contact

### 服务器速度与资源（100 分）

未发现问题。

### 断链与外链（100 分）

未发现问题。

### 安全与 HTTPS（91 分）

#### [中] 缺少安全响应头：HSTS（Strict-Transport-Security）
- 诊断：首页响应里没有这个头。
- 影响：强制浏览器只用 HTTPS 访问，防止降级攻击。
- 处方：在服务器/CDN 添加：Strict-Transport-Security: max-age=31536000; includeSubDomains
- 涉及页面：https://stargowork.com/

#### [低] 缺少安全响应头：CSP（Content-Security-Policy）
- 诊断：首页响应里没有这个头。
- 影响：限制页面能加载的脚本来源，降低被注入恶意代码的风险。
- 处方：在服务器/CDN 添加：先用 Content-Security-Policy-Report-Only 观察，再逐步收紧。
- 涉及页面：https://stargowork.com/

### 移动端适配（98 分）

#### [低] 大部分图片没有提供手机尺寸
- 诊断：2484/2692 张图片没有 srcset/picture。
- 影响：手机要下载电脑尺寸的大图。
- 处方：用 srcset 提供 640/1024/1600 等多个宽度。
- 涉及页面：https://stargowork.com/，https://stargowork.com/capabilities，https://stargowork.com/intelligence，https://stargowork.com/workforce，https://stargowork.com/enterprise，https://stargowork.com/contact，https://stargowork.com/about，https://stargowork.com/pricing 等共 40 处

### 无障碍（90 分）

#### [中] [无障碍] 文字和背景对比度不够
- 诊断：Lighthouse「Background and foreground colors do not have a sufficient contrast ratio.」在 2 个页面不达标（手机/电脑）。涉及：<p class="top-text big svr">；<h2 data-wf-target="[[[&quot;f4f6d413-6968-d40f-07ed-7736cdf55b9b&quot;,&quot;f4f6d413-6968-d40f-07ed-7736cdf…" class="service-title">；<p class="top-text big svr">
- 影响：影响残障用户和读屏软件，也影响 AI 代理理解页面。
- 处方：加深文字颜色或调整背景，正文对比度至少 4.5:1。
- 涉及页面：https://stargowork.com/，https://stargowork.com/capabilities

#### [低] 24 个页面标题层级跳级
- 诊断：例如 H2 后直接 H4。
- 影响：文档结构不清，读屏导航困难。
- 处方：按 H1→H2→H3 顺序。
- 涉及页面：https://stargowork.com/workforce，https://stargowork.com/blog，https://stargowork.com/privacy，https://stargowork.com/terms，https://stargowork.com/blog/stargo-work-visual-guide，https://stargowork.com/blog/start-with-one-workflow，https://stargowork.com/blog/from-inquiry-to-quote，https://stargowork.com/notices 等共 24 处

#### [低] [无障碍] Elements with visible text labels do not have matching accessible names.
- 诊断：Lighthouse「Elements with visible text labels do not have matching accessible names.」在 3 个页面不达标（手机/电脑）。涉及：<div class="sg-tour-pic" tabindex="0" role="button" aria-label="主动获客首页：上手进度，还有“开始找客户”和“发送开发信”两个入口，启动前都会先请你确认。真实界面截图（演示数据）">
- 影响：影响残障用户和读屏软件，也影响 AI 代理理解页面。
- 处方：Visible text labels that do not match the accessible name can result in a confusing experience for screen reader users.
- 涉及页面：https://stargowork.com/，https://stargowork.com/en/contact，https://stargowork.com/capabilities

### 多语言 / hreflang（100 分）

#### [参考] 已声明 3 个语言版本
- 诊断：zh-CN、en、x-default

### 国内访问与广告法（78 分）

#### [高] 引用了国内打不开的资源：www.googletagmanager.com
- 诊断：1 个被墙/不稳定域名，出现在 40 个页面。
- 影响：国内访客（包括你的采购同行、国内客户、百度爬虫）页面会卡住几十秒或缺字体/缺地图/表单无法提交。
- 处方：字体自托管，Google Maps 换成图片或高德，reCAPTCHA 换成 Cloudflare Turnstile，YouTube 换成自托管视频或 B 站。
- 涉及页面：https://stargowork.com/，https://stargowork.com/capabilities，https://stargowork.com/intelligence，https://stargowork.com/workforce，https://stargowork.com/enterprise，https://stargowork.com/contact，https://stargowork.com/about，https://stargowork.com/pricing 等共 40 处

#### [中] 中文内容里有 7 处可能违反广告法的用语（另有 40 处待人工确认）
- 诊断：例如“万能”：…、15 个账号,装好主动获客、流程编排、万能画布、视频中心等全套应用。 (002)…
- 影响：《广告法》禁止“最、第一、国家级”等绝对化用语，可能被罚款；也会让 AI 回答时谨慎引用。
- 处方：改为可证明的具体事实（例如“2019 年通过 ISO 9001”），或删除。需法务确认。
- 涉及页面：https://stargowork.com/，https://stargowork.com/capabilities，https://stargowork.com/workforce，https://stargowork.com/contact，https://stargowork.com/pricing，https://stargowork.com/blog，https://stargowork.com/privacy，https://stargowork.com/blog/stargo-work-visual-guide 等共 14 处

#### [参考] 中文页面上没看到 ICP 备案号
- 诊断：页脚没有“X ICP 备 xxxx 号”。
- 影响：服务器在国内则必须备案；服务器在海外不需要，但国内访问速度会受影响。
- 处方：确认服务器位置；国内服务器需完成备案并在页脚展示。

## 说明
- 实验室数据：从体检服务器访问网站，速度会与真实访客所在地不同；真实用户数据请看 Search Console 核心网页指标。
- 体检遵守 robots.txt，不登录、不提交表单、不访问后台/购物车类网址。
- Lighthouse 只抽测代表性页面；无障碍自动检查只覆盖部分 WCAG 要求，仍需人工键盘/读屏检查。
- llms.txt、固定字数、自定义 GEO 分数都不是 Google/OpenAI 公布的排名规则，本报告只作参考记录。
- 体检分是各维度扣分的加权平均，有严重或高优问题、手机性能偏低时会封顶；用于前后对比和排优先级，不代表搜索排名或 AI 推荐的保证。

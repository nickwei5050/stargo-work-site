# 11 月 24 日表单演练复核（2026-12-20）

当时表单检查失败，两分钟后的聊天检查通过。后一次记录覆盖了前一次失败，不能用聊天通过来证明表单也通过。参见中控 website-SEO- [#539](https://github.com/nickwei5050/website-SEO-/pull/539) 和 docs/website-growth/inquiry-no-loss.md 的演练记录。

最可能的原因是演练脚本查找会话时漏读了收件箱编号。中控记录 integrations/harness2/pitfalls.d/2026-11-24-drill-search-inbox-id-shape.json 和修复 159b219a 指出，Chatwoot 搜索结果可以把编号放在 inbox.id，旧逻辑只识别 inbox_id。因此，表单已被接收、会话也已创建时，演练仍可能一直等到超时。聊天演练不依赖相同的表单搜索路径。

## 本站能证明的范围

- js/stargo-forms.js 将表单字段送到本站 /api/contact。functions/api/contact.js 的 POST 处理先校验字段，再带幂等键提交邮件。邮件被接受且配置了 Chatwoot 时才异步写入会话。表单成功并不证明会话或邮件最终送达。
- 在隔离的模拟服务上，运行中控 tests/inquiry-reconcile-drill.test.mjs 的两项 form entry 用例。仅恢复旧的收件箱匹配逻辑时，两项均失败，表单入口已返回 202，查找会话却报 conversation_not_found_before_deadline。用支持两种编号位置的版本（0ddddc4b）运行，两个用例都通过。
- 本站 npm run verify:contact 的模拟测试也通过。未发真实表单、邮件或对话。缺少当时逐条投递记录，不能排除独立的写入或投递故障，也没有证据支持改动本站表单。将来获准进行真实演练时，按表单和聊天两条路径分别核对结果。

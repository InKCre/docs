# 11 月的跨仓文档审查

2026 年 11 月 1–30 日（香港时间），审查范围为 Python、TypeScript、Swift、Registry 和共享文档五仓。分别以远端默认分支为基线，从仓库首页、贡献指南、用户网站和实际发布流程查证。会话用于还原使用者问过什么，代码、配置、版本和当次观测各自回答不同的问题。本次最终授权五仓通过正常流程合入 `main`。

## 从实际问题走回事实归属

| 11 月会话中的实际问题 | 原阅读路径与障碍 | 修订后的阅读路径和关键例外 |
| --- | --- | --- |
| 11/04–09，首页用真实材料，能否据此宣称个人部署的成长过程，或让读者体验实时 Agent 问答？ | 产品主张、网站示例、旧规划在不同目录；四份已有内容的合同仍自称脚手架。页面构建和可预览也曾被当成同一结果。 | [网站维护入口](../../website/README.md)说明实际内容与浏览器验收路径。[产品主张](https://github.com/InKCre/docs/blob/86e2ca70278b7adc21abd25baf8fc484e73d08b3/10-prd/behavior/claims.md)→[证据条件](https://github.com/InKCre/docs/blob/86e2ca70278b7adc21abd25baf8fc484e73d08b3/20-product-tdd/claim-realization-matrix.md)。讲清已收集的真实信息如何被用上；检索与实时回答有各自的交付证据。11/05 的实例数据许可仅属于当次取材。 |
| 11/04，Core 必须启动 App 吗，在 Apple 和浏览器又到哪里验证？ | 核心合同已有目标边界；Hub 把所有消费者写成子模块，Swift 默认分支没有这个挂载。Python 的 SDK 使用示例藏在首页底部。 | [索引 → 实现与交付](https://github.com/InKCre/docs/blob/86e2ca70278b7adc21abd25baf8fc484e73d08b3/docs/index.md#实现与交付) → 各仓对应 SDK／App 入口。Swift 可直接消费 PeerCore；App 的签名、隐私授权和真实数据库用例要去 Apple 实现核实。 |
| 11/12–13，钥匙串需要谁输入密码？能否用浏览器开发者模式安装？ | Swift 根首页混合了打包、安装与系统设置。TS 首页只把人送回产品首页。 | [Swift 使用入口](https://github.com/InKCre/impl-swift)解释重新授权；[TS 安装入口](https://github.com/InKCre/impl-ts)把 Chromium 开发者模式和 Firefox 临时扩展分开。原会话重装一次的许可未进入常规步骤。 |
| 11/20–23，关掉采集能否让 Peer 闲置，超时后谁唤醒它？ | Hub 只提不同部署选择不同 TTL。Web 和 WebExt 的续租实现要从两个包查找。 | [委派与租约](https://github.com/InKCre/docs/blob/86e2ca70278b7adc21abd25baf8fc484e73d08b3/20-product-tdd/semantic-retrieval-and-peer-capabilities.md#peer-discovery-and-delegation) → TS 与 Python 运行说明。Web 可以停止空闲续租，WebExt 主线仍有续租 alarm。租约只决定委派资格，不能唤醒进程。 |
| 11/20–23，第一方与第三方从哪安装？配置和版本哪些是共享的？ | Hub 总览写成部署级安装，发行合同却写每个 Peer 选择精确版本；Registry 另有 Forge 试验。 | [权威归属](https://github.com/InKCre/docs/blob/86e2ca70278b7adc21abd25baf8fc484e73d08b3/20-product-tdd/system-state-and-authority.md#extension-installation-authority) → [安装合同](../../20-product-tdd/extension-release-and-installation.md)。共享插件身份、配置及业务状态，版本和启用意图按 Peer 保存。Swift 随签名 App 交付。GitHub 来源和重设计逐 Peer 参与属于讨论及候选工作，取当前状态应看[Registry 默认分支](https://github.com/InKCre/ext-reg)。 |
| 11/27–29，构建、发布或 Job 成功，能否证明特定用户读到了资料？ | CI、开发环境和历史验收说明交错，ChatGPT 示例工具名也已变化。 | [网站开发入口](../../website/content/en/developer/index.md)给出默认分支到发布与验收的次序；[ChatGPT 用户路径](../../website/content/en/guide/sinks/chatgpt.md)要求从目标连接实际读回已知内容。 |

会话定位包括 11/04 Core/App、11/04–09 两次 Landing Page、11/12 macOS 连接与钥匙串、11/13 浏览器 dogfood、11/20–23 Eco／分发、11/27–29 跨仓验证。过滤系统注入、自动摘要、重复转录与当次任务本身。具体平台入口及其基线由相应仓库维护。

## 核查与运行范围

Hub 基线为 `ad76242`，含 90 份跟踪 Markdown。逐项检查产品和技术合同、网站、工具指引及历史任务的相对链接。六个修改的公共页面逐个保留了原有标题，新增的页面内导航在实际 VitePress 产物中核对。仓内 Markdown 片段按 GitHub 规则核对，网站按已重写的真实路由核对。网站完整检查通过，并在本机桌面和窄屏打开页面、切换 Web/CLI、定位 ChatGPT 与 Heroku 深链接。

有意移除旧的仓内 SVC 入口。当前 CLI 的状态报告将其列为未接管的退役技能，文件仍在推荐不存在的 `svc lookup`。[该版本的历史原件](https://github.com/InKCre/docs/blob/ad76242bd3a10536001aa751c1152bec7fb42990/.agents/skills/svc/SKILL.md)可按原锚点查阅。共享子模块的维护者现在从[独立的项目技能](https://github.com/InKCre/docs/blob/366309f9c63c640b1ce70a7bfcff5fb7cf178f8b/00-meta/skills/edit-svc-shared-docs/SKILL.md)进入；这不需要更改任何仓库的 SVC 配置。

发布资料与实时服务分别核验。Registry 的生产 origin 和六个扩展 release 列表与默认分支路由一致，本次访问返回 HTTP 503；不能据此判定某个版本已撤回。Neon 控制台通过普通 GET 到达登录页。按仓库正常 CI 和静态站检查核验文档，本次没有在用户的个人部署重新采集、重装设备或更改云端配置。

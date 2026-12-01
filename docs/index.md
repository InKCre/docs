# Documentation

## Shared Truth

| 你要查什么 | 从哪里开始 |
| --- | --- |
| 为什么收集、整理和应用各有独立价值？ | [产品主张与工作流](../10-prd/index.md)，[知识能力与持久图](../20-product-tdd/knowledge-capability-contract.md) |
| Core 能否独立使用？App、Peer、数据库分别拥有什么？ | [Core 与 App](../20-product-tdd/core-app-boundary.md)，[拓扑](../20-product-tdd/unit-topology.md)，[系统状态](../20-product-tdd/system-state-and-authority.md)，[数据库协议](../20-product-tdd/peer-database-runtime-contract.md) |
| 安装的是哪个分发，谁拥有配置，作者如何发布文档？ | [扩展安装与参与](../20-product-tdd/extension-release-and-installation.md)，[扩展文档托管](../20-product-tdd/extension-documentation-hosting.md) |
| 写入和读取 B 站收藏、Twitter 归档、本地文件、主动采集材料时共用哪些信息？ | [B 站](../20-product-tdd/bilibili-archive-contract.md)，[Twitter](../20-product-tdd/twitter-archive-contract.md)，[本地文件](../20-product-tdd/local-files-contract.md)，[主动采集](../20-product-tdd/capture-contract.md) |
| 如何检索、委派、观察与诊断？ | [语义检索与租约](../20-product-tdd/semantic-retrieval-and-peer-capabilities.md)，[特征与媒体](../20-product-tdd/feature-retrieval-and-media-interpretation.md)，[图导航](../20-product-tdd/graph-navigation-retrieval.md)，[跨 Peer 观测](../20-product-tdd/observability-contract.md) |
| 产品主张的验收需要什么证据？ | [验证条件与参与实现](../20-product-tdd/claim-realization-matrix.md)，[安全边界](../20-product-tdd/security-boundary-model.md)，[跨实现合同总览](../20-product-tdd/cross-unit-contracts.md) |
| 怎样验收跨仓候选或排查联调失败？ | [InKCre 跨仓验收技能](../00-meta/skills/verify-inkcre/SKILL.md) |

## 实现与交付

核对能否实际使用某个能力，先看维护它的仓库和发行版本。验收某次部署时，再确认实际加载的版本、环境和用户操作。

| 事实归属 | 实现入口 |
| --- | --- |
| Python Peer、Core SDK、CLI、数据库 schema 与迁移 | [impl-py](https://github.com/InKCre/impl-py) |
| Web App、浏览器扩展及各自能执行的采集 | [impl-ts](https://github.com/InKCre/impl-ts) |
| 原生 macOS App、签名包携带的扩展及本机采集 | [impl-swift](https://github.com/InKCre/impl-swift) |
| Registry 服务、托管、原生产物与发布接口 | [ext-reg](https://github.com/InKCre/ext-reg) |
| 用户操作指南、文档站源码与发布工作流 | [网站维护入口](../website/README.md) |

## 维护共享文档

[事实归属与导出范围](../00-meta/submodule-profile.md)决定是否要改 Hub。使用子模块的下游按[更新次序](../00-meta/submodule-operations.md)和[操作指令](../00-meta/skills/edit-svc-shared-docs/SKILL.md)接入。一次性授权与验收结果归[任务记录](../tasks/README.md)。

<!-- svc:begin navigation sha256=55c5c21e0087021bc7f81047e2ffe91f889b81829473655d86d78fbe2029d4f2 -->
## SVC CLI

Use `svc --help` and the installed SVC Skills for framework guidance. Project documentation outside this marked block remains Consumer-owned.
<!-- svc:end navigation -->

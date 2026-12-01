# InKCre Shared Product Docs

首次使用 InKCre，从[用户指南](https://inkcre.dev/getting-started)开始。查产品意图和跨实现合同，从[文档索引](docs/index.md)按问题进入；它也列出实现、发布及运行事实应去哪个仓库核实。

## Repository shape

- [`10-prd/`](10-prd/index.md) — product intent, observable behavior, vocabulary, and derived domain boundaries
- [`20-product-tdd/`](20-product-tdd/unit-topology.md) — stable cross-unit topology, authority, and interoperability contracts
- [`00-meta/`](00-meta/submodule-profile.md) — InKCre-specific Hub/Spoke transport and shared-reference workflow
- [`website/`](website/) — the source of [inkcre.dev](https://inkcre.dev) (developer guide, architecture, and extension docs)
- [`tasks/`](tasks/README.md) — volatile Hub-local collaboration state, not durable shared truth

## How Spokes consume this Hub

采用子模块的仓库从只读的 `docs/_shared/` 查阅锁定版本。没有挂载的实现可直接查此 Hub。共享修改和下游升级的次序见[共享引用操作](00-meta/submodule-operations.md)。

## Documentation

- [Agent operating guide](AGENTS.md)
- [Documentation index](docs/index.md)
- [本仓 SVC 配置](svc.json)，用 `svc status . --json` 对照本机 CLI 检查。

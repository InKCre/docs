---
name: verify-inkcre
description: 验证 InKCre 文档站、Python Peer、Web、WebExt 和 Registry 的真实行为。修改跨仓契约、判断是否删除测试、验收候选构建或定位 CI 未执行的路径时使用。
---

# 验证 InKCre

从受影响的入口写出用户动作、可观察结果和归属。用下表找到执行验证的仓库。仓库维护运行命令与环境配置，Hub 的 [Product TDD](../../../20-product-tdd/) 维护共享契约。测试选择遵循 [Verification and Test Policy](https://github.com/InKCre/.github/blob/main/TESTING.md)。

| 行为 | 在哪里运行 | 通过时应看到 |
| --- | --- | --- |
| 文档站导航和静态产物 | `docs`：`pnpm --dir website install --frozen-lockfile`，再运行 `pnpm --dir website check` | 构建成功，导航目标有对应页面，站点产出 sitemap 和 robots |
| Python Peer 的迁移、PostgREST、持久业务状态 | `impl-py`：[本地环境](https://github.com/InKCre/impl-py/blob/main/docs/40-deployment/development-environment.md) 的一次性数据库和 `pdm run test:database` | 目标用例实际执行。写入经独立读取方或重新打开后可见，拒绝发生在声明的边界 |
| Web 经过 PostgREST 操作实际数据库 | `impl-ts`：`pnpm test:e2e:web` | 构建后的 Web 和选定 Core 启动，浏览器旅程实际执行 |
| WebExt 采集、恢复及持久投递 | `impl-ts`：`pnpm test:e2e:webext` | Chromium 中加载扩展，实际采集结果通过共享数据库读取 |
| Registry 迁移、发布、原生制品读取 | `ext-reg`：[本地开发](https://github.com/InKCre/ext-reg/blob/main/docs/40-deployment/local-development.md) 的一次性 PostgreSQL 和 `pnpm registry:check`。交付 wheel 时还需 `pnpm build` 后运行 `pnpm packages:check` | 一次性库中的发布和读取经过真实服务边界。安装证据来自构建的包和独立环境 |

## 文档站体验

在 `docs` 构建成功后运行 `pnpm --dir website preview --host 127.0.0.1 --port 4173`。打开终端给出的 loopback 地址，从首页导航进入 **Getting Started**，再从侧栏进入 **Find What You Saved**。检查地址、页面主标题和所修改的链接。验证结束后停止 preview 进程。Cloudflare 路由、索引响应头和部署身份用目标 PR 或正式发布的 Pages smoke 证明。

## 指定 Python Core 候选

Web 与 WebExt 的普通 CI 验收使用 `impl-ts` 声明准入的镜像。变更触及消费者依赖的数据库结构、协议或运行时生命周期时，把受影响消费者对准生产方报告的候选。先在 `impl-ts` 安装锁定依赖并运行 `pnpm exec playwright install chromium`。按 [TypeScript 本地运行说明](https://github.com/InKCre/impl-ts/blob/main/docs/40-deployment/development-runtime.md) 检查 Docker 或 SSH 提供方。验收入口会创建并清理自己的 Compose 项目和数据库。

在 `impl-ts` 工作树选择要验证的 Python 工作树：

```sh
pnpm test:e2e:core ../impl-py
```

默认运行 Web 和 WebExt。只验证一个消费者时，在路径后加 `web` 或 `webext`。先暂存新增的 Python 源文件。命令从同一快照生成源码镜像和数据库契约，检查镜像、契约和 Docker daemon 身份，再给每个消费者创建独立数据库。复用已有的 OCI 摘要时，使用 [TypeScript 本地运行说明](https://github.com/InKCre/impl-ts/blob/main/docs/40-deployment/development-runtime.md) 的候选镜像配置。

浏览器运行打印 Core 回执路径。修订消费方或只重跑一个场景时，在同一 Docker daemon 用 `pnpm test:e2e:core --core-receipt <path> webext`，或者用 `pnpm contract:check --core-receipt <path>` 核对生成类型。手动开发时用 `pnpm dev --core-source ../impl-py` 打开连到所选 Python 工作树的独立 Web 会话。

运行结束后记录实际镜像、Core 源码版本、数据库契约、消费者源码版本及旅程结果。启动失败时，先用 `docker context inspect --format '{{.Endpoints.docker.Host}}'` 检查本机 Docker context，并查看 `test-results/database/` 下的运行器诊断。浏览器失败证据在 `test-results/playwright/`。生产方镜像发布成功和消费者使用其他镜像通过，各自只证明各自运行的版本。

## Registry 到宿主

在 `ext-reg` 工作树运行 `pdm run registry:verify-peer ../impl-py`，可验证候选 Registry、Toolkit 和 Python Runtime 的整条安装链。命令从两个工作树构建候选，在一次性 PostgreSQL 和 Moto 上发布确切 wheel，随后由真实 Python Peer 选择、重执行、启用并冷重启。对照输出中两端的镜像、源码版本、具体 Release 及 wheel 摘要。环境和入口由 [Registry 本地开发说明](https://github.com/InKCre/ext-reg/blob/main/docs/40-deployment/local-development.md) 维护。

同一目录运行 `pdm run registry:verify-browser ../impl-ts ../impl-py` 验证 Web 的 Module Federation 交付。命令发布构建出的 GitHub 扩展。Chromium 经临时 Registry 获取确切 Release、manifest 和模块，再通过 Web Host 读取一次性数据库里的 GitHub 数据。远端 CI 在 **Registry checks** 选择 Registry 分支，并填写 Core 和浏览器的完整提交 SHA。

涉及其他分发或宿主时，按 [共享发行与安装契约](../../../20-product-tdd/extension-release-and-installation.md) 确定目标环境、确切分发和运行后的独立观察。

## 审计已有测试

先读完整用例、参数和断言，再追踪生产入口、调用方和其他验证。说明可信回归和会失败的独立观察。其余验证已经保护同一契约，或类型、构建与约束能直接保证它时，优先删除现有测试及无生产用途的接缝。序列化、迁移、持久化、传输和重启各自可能保护不同风险。断言必须由真正执行的生产逻辑触发。

记录实际运行的命令、源码或产物标识、目标场景结果，以及未运行或跳过的原因。对修复或有争议的删改，优先复现一次原先漏报的错误，恢复后重跑拥有该契约的检查。复用 Playwright、CI 和仓库运行器生成的输出。提交最小的可复核证据，并去除凭据、用户数据及私有运行地址。

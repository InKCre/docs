# Capabilities

## Capability: Collection

- related claim(s): collect external information into reusable units
- non-goal: collection is not an information state, and neither source configuration nor a source-native object store becomes the product's shared memory

## Capability: Info-base organization

- related claim(s): organize information in one reusable info-base
- non-goal: organization does not own collection-time graph construction or application indexes; breakdown, merge, and linking are known operations rather than a complete list

## Capability: Retrieval and downstream use

- related claim(s): expose info-base information for retrieval and downstream use
- non-goal: application indexes, embeddings, and projections do not take over source or info-base authority

## 能力：检索来源仍可访问的资料

- 新建 Source 在 info-base 中有可发现的锚点。通过同一个锚点可沿图阅读已收录资料，也可显式使用该来源提供的检索能力。
- 来源检索可命中尚未收录的资料。结果带来源和原生定位，可以在来源提供精确证据时链接已有 Block。
- 词法检索默认查 info-base。调用者可以显式选择支持文本检索的来源，也可以同时查 info-base 和选定来源。

## Capability: Semantic retrieval

- related claim(s): expose info-base information for retrieval and downstream use; retrieve semantically related info-base entities
- non-goal: semantic retrieval does not generate an answer, create transient information units, silently maintain its index while reading, or subsume feature and graph-navigation retrieval

## Capability: Lexical feature retrieval

- related claim(s): expose info-base information for retrieval and downstream use; recall blocks from lexical feature evidence
- non-goal: lexical feature retrieval does not generate an answer, recursively index the graph, replace semantic or graph-navigation retrieval, or imply perceptual/hybrid retrieval is implemented

## Capability: Media interpretation

- related claim(s): organize information in one reusable info-base; recall blocks from lexical feature evidence
- non-goal: system-driven interpretation is one additive organization approach; it does not replace faithful Resolver materialization, write retrieval records directly, or define all media organization

## Capability: Video organization

- related claim(s): organize information in one reusable info-base
- For a video already in the info-base, organization gathers source-faithful text from graph-linked subtitle files, embedded subtitle tracks, matching public subtitles, automatic speech recognition (ASR), and OCR of on-screen text as available.
- A model writes a rich-text interpretation that identifies the main theme, organizes the content by topic, and attributes its claims to the evidence. Readers can revisit the interpretation alongside the video, find it through retrieval, and reuse it in later organization.
- non-goal: organization adds the interpretation without replacing or deleting the video, presenting the summary as source-faithful text, or writing retrieval records directly.

## Capability: Focal-block rumination

- related claim(s): organize information in one reusable info-base; retrieve semantically related info-base entities
- non-goal: rumination is one organization approach rather than the definition of organization; it does not replace or delete the focal block, promise a mutation, or run automatically during collection

## Capability: Extension-based capability growth

- related claim(s): collect external information into reusable units; expose info-base information for retrieval and downstream use; accept memo-like capture through familiar clients
- non-goal: extensions may add protocol APIs and compose their authentication, but do not bypass graph authority or silently inherit a core terminal-user model

## Capability: Memo-like capture

- related claim(s): accept memo-like capture through familiar clients
- non-goal: a memo-compatible backend does not become a complete clone of the external product and does not include browsing or using the wider InKCre info-base

## Capability: Multi-runtime peer participation

- related claim(s): organize information in one reusable info-base
- non-goal: one runtime does not become the only valid participant in the shared system

### Peer 本地连接管理（推荐）

推荐 Peer 支持保存多个命名连接并切换当前连接，让用户在个人、工作或测试信息库之间切换时，
不必反复覆盖地址和凭据。通常需要这一能力的是直接与用户交互的 Peer，例如 Web、桌面应用和
浏览器扩展。固定部署、持续服务于一个信息库的进程可以只使用部署配置；`impl-py` 的服务器是
这一例外，不要求提供连接列表或交互式切换。是否需要此能力取决于运行形态，而非实现语言；
同一仓库交付的 CLI 仍可提供本机命名连接。

提供多连接的界面应保存列表与当前选择，重新打开后恢复；保留已有单连接，并在切回已保存连接时
复用其身份。连接名称用于本机辨认，不改变共享 Peer 名称。连接列表和凭据属于各自的本地配置，
不因参与同一信息库而自动同步。不同入口仍使用各自支持的协议和凭据，不能互换地址。

切换只改变后续交互的当前目标，不迁移或合并信息库，也不把已经绑定目标的待办或持续收入任务
改投新库。前台内容须与当前连接一致，不能把旧连接的结果显示为新库内容。后台任务是否继续执行
由对应能力的生命周期约定决定；切换不能被当作取消旧任务的操作。

## 能力：理解运行与诊断问题

- 使用者通过统一观测记录理解执行过程、定位异常并返回业务对象。
- 内置与外部存储对采集和查询调用方保持相同语义，Web 提供共同的筛选与关联体验。
- 行为与范围由 [可观测性](observability.md) 拥有；观测记录不取得业务状态或完整审计的权威。

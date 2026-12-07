# Knowledge Capability Contract

## Purpose

Define the shared technical boundaries through which collection, organization, and
application operate on the InKCre info-base. This contract records cross-unit semantics;
each unit still owns its protocol DTOs, exact graph grammar, transactions, and runtime
mechanics.

## Capability Topology

Collection, organization, and application are actions rather than information states or a
mandatory processing pipeline:

```text
source-native input -> collection ---------+
                                              |
                                              v
                                     blocks + relations
                                              |
                   organization -------------+------------- application
                   (improve later use)                      (obtain useful results)
```

- Collection may construct one block or a graph as part of correctly persisting source
  information.
- Organization starts with information already in the info-base and is justified by an
  intended use improvement. Breakdown, merge, and linking are known operations, not a
  complete taxonomy.
- Application includes feature, semantic, and graph-navigation retrieval. Indexes,
  embeddings, and projections are derived application support, not organization output or
  graph authority.
- The first admitted organization/application compound path is explicit focal-block
  rumination followed by semantic retrieval. Its detailed shared contract lives in
  [Semantic Retrieval And Peer Capabilities](semantic-retrieval-and-peer-capabilities.md);
  it does not redefine organization as rumination or imply that the other retrieval modes
  are implemented.
- The first feature-retrieval increment and system-driven media interpretation live in
  [Feature Retrieval And Media Interpretation](feature-retrieval-and-media-interpretation.md).
  Lexical records remain application support，faithful media text remains Resolver-owned，and
  model-authored interpretation remains Organization-owned even when they compose over time。

## Graph, Content, And Authority

```text
block.content: inline content or opaque pointer --+
                                                   |
storage(pointer) -> actual bytes ------------------+-> resolver -> solved/use-facing meaning
                                                   |
direct relations ---------------------------------+
```

- Blocks and relations are the shared persisted information authority. A source-native object
  is mapped into that graph; it
  does not gain a parallel durable object store merely because its native shape is useful.
- When `block.storage` is absent, `block.content` is inline content. When storage is present,
  `block.content` is an opaque pointer whose grammar belongs to that storage handler.
- A block-level hydration operation hides the inline/pointer branch and returns inline text
  or bytes loaded through storage. Its cache is an instance-local snapshot; `refresh`
  bypasses and replaces that snapshot without promising cross-instance invalidation.
- Storage owns pointer mechanics and actual bytes. Writable storage also owns pointer
  serialization and its supported byte lifecycle. Storage does not own MIME, filename,
  information kind, or resolver meaning.
- A resolver interprets hydrated content together with the direct relations required by its
  contract. Solved values are derived projections rather than another durable authority.
- Block row timestamps describe persistence. Storage-backed bytes may change independently,
  so `block.updated_at` is not a universal content-freshness guarantee. Source-authored time
  remains canonical content or metadata.

### 可写存储池

- 新对象的写入目标可以是单个可写存储或可写存储池。池在 Storage 目录中使用类型
  `writable_pool`，配置 `storage_ids` 是非空、唯一的实际成员 Storage ID 列表。
  目标类型在目录中声明可写，执行写入的 Peer 需要能使用每个成员。扩展接受写入目标的 ID，
  通过 Peer 共用的目标解析入口选择实际存储。
- 每次创建字节对象时，Peer 从池中等概率选择一个成员，并使用它的写入接口。
  Block 保存实际成员 ID 与该成员生成的指针。
- 读回、原地更新和删除沿用 Block 已有的存储地址。成员变更影响后续分配，
  仍有引用的存储实例需要保留。

### Block and relation boundaries

- Start with the object users read and change together. Keep its owned fields together by default.
  Give a component its own Block when a workflow needs to address, cite, update, or reuse it
  independently, or when it has its own source identity or lifecycle. A field's length or type
  alone is weak evidence for a separate identity.
- Use a Relation when the association between independently meaningful objects is itself a fact
  users or other capabilities need. For example, a subtask has a parent that can be opened and
  edited on its own. Reminder text belongs with the reminder whose meaning depends on its
  trigger and calendar item.
- A Resolver may build one use-facing object from its Block content and typed Relations.
  A field can come from an independently owned target. Its Relation identifies the role and
  the target owns the value, so edits to the target can be reflected in every resolved object
  that uses it. Define a single authority for each field. If a field can be owned locally or
  linked, each object uses one representation for that field at a time.
- Decide retrieval granularity separately. A Resolver can expose owned fields as searchable
  text, and a retrieval capability can index passages and return the owning Block. A match on
  a task's description should normally lead to the task. Add a separately reachable Block
  when a known use needs that identity.
- When a boundary is uncertain, compare real read, edit, and reuse paths. For retrieval, use
  representative queries and compare whether the intended object ranks near the top, how often
  one object fills several result slots, index footprint, and latency. For graph operations,
  count Blocks and Relations together and check the cost of reading and updating the owning object.

## Metadata And Semantic Content Pattern

Protocol/source-authored metadata and actual semantic content may require separate blocks:

```text
source object metadata block -> semantic content block -> storage-backed bytes
```

- Use a metadata block when the source object has independently useful identity, role,
  provenance, or lifecycle facts. This is a responsibility name for an ordinary block, not
  a new graph node type.
- Filename, declared MIME, declared length, source URL, and source-authored time remain with
  the metadata authority. The semantic content block uses an exact resolver identity to
  state image, audio, video, PDF, EPUB, ZIP, text, HTML, Markdown, or file meaning.
- Byte-derived facts belong to resolver output unless an organization command has a proven
  reason to materialize them into the graph.
- Do not add a metadata block when the input has no independent meaning; the pattern is not a
  mandatory wrapper around every storage-backed block.
- When an independently useful component is modeled as its own block, its relation is the
  sole association fact. Root content must not copy that association merely to simplify an
  adapter.

## Resolver Contract

- The resolver identity selects the exact resolver contract version for persisted block
  content. Unknown versions fail explicitly instead of being guessed.
- The shared semantic resolver identities are `core.text.v1`, `core.html.v1`, `core.markdown.v1`,
  `core.image.v1`, `core.audio.v1`, `core.video.v1`, `core.pdf.v1`, `core.epub.v1`,
  `core.zip.v1`, and `core.file.v1`.
- `core.markdown.v1` 解释 Unicode Markdown 源文，解算值及文字投影保留源文，包括空白、代码和链接目标。阅读按 GFM 呈现表格、只读任务列表、删除线和自动链接；派生 HTML 仅用于呈现。来源按明确格式选择 Markdown，不根据纯文本标点猜测。
- HTML 文字投影保留段落和代码边界、表格单元对应关系与链接目标。来源负责从已取得材料提取结构，resolver 解释已保存内容。通用 HTML／Markdown 阅读净化并隔离不可信内容，不执行来源脚本或自动加载资源。
- Resolver availability is an exact registry property. Re-registering the same decoder is
  idempotent; a different decoder claiming the same identity is a contract error.
- Unknown resolver, unsupported capability, supported-but-no-meaningful-result, and authored
  empty content are different outcomes. A consumer must not turn all four into an empty
  string or a default resolver.
- Resolver managers may provide exact media-type matching as a shared helper. Each source or
  protocol integration still owns its evidence order and explicit file fallback; the helper
  is not a universal classification policy.
- Direct relation selection uses `include_in` / `include_out` in Python and `includeIn` /
  `includeOut` in TypeScript relative to the subject block. Incoming means the subject is the
  target; outgoing means it is the source. These options do not request recursive traversal.

## Effect Vocabulary

New InKCre-owned APIs use stable, orthogonal effect names:

- `refresh`: bypass and replace an existing local snapshot from current authority;
- `materialize_missing` / `materializeMissing`: permit creation only when a required
  derivation is absent;
- `recompute`: explicitly regenerate an existing derivation through an organization command;
- `invalidate`: discard a cache without reading a replacement.

`refresh` itself does not grant AI or graph mutation, and it is not a synonym for recompute,
redownload, `force`, or `reload`. Protocol-owned parameter names remain exact even when an
external API uses one of those words.

## Extension Protocol And Lifecycle Contract

- Extension APIs use peer authentication by default.
- An extension that implements an external protocol may explicitly own an auth-neutral
  extension root, then compose public and protocol-authenticated child routers.
  Authentication ownership stays visible at the route-tree boundary:

  ```python
  class ProtocolExtension(ExtensionBase):
    @classmethod
    def api_dependencies(cls):
      return []

    @classmethod
    def _register_apis(cls, root):
      root.include_router(public_routes)
      root.include_router(protocol_routes, dependencies=[protocol_auth])
  ```

- This composition does not introduce a core terminal-user identity. External users or
  accounts retain only the meaning required by their protocol or source boundary.
- Enabling and disabling an extension changes the runtime capabilities and route surface of
  that runtime. Direct route publication/removal is proportionate for the current
  single-process deployment.
- Extension configuration is validated as a complete next value before it becomes durable
  or live. Credentials may remain ordinary extension configuration within the deployment's
  existing trust boundary; a stronger lifecycle requires a separately proven threat or
  product requirement.

## Source Identity, State, And Jobs

- Reconciliation uses the strongest stable external identity the source can prove. When no
  exact identity exists, a unit may accept duplication or explicit discard rather than use a
  fuzzy content match to overwrite uncertain graph state.
- A timestamp, cursor, ETag, or Last-Modified value is scoped to the authority that produced
  it. Durable source state keeps the scope reference needed to reject reuse after a source
  URL or graph identity changes.
- A source-time watermark may reduce duplicate admission when exact identity is unavailable,
  but it is not identity, reconciliation, or a correctness proof.
- Creating a Source also creates its unique `core.source.v1` anchor in the same persistence
  transaction. The Source row owns operational configuration and the current anchor binding.
  The Block is a readable projection. Source deletion preserves existing Blocks and Relations.
  Historical anchors without a live binding remain readable.
- 采集扩展根据各自的领域合同决定是否写入以 Source 锚点为端点的关系。关系应能表达有独立用途的领域事实，
  或承载已明确的访问、管理或导航能力。采集成功和锚点存在本身都不要求写入 `collects` 或逐记录血缘。
  已采集事实沿用图中的身份，采集游标、验证器和执行记录留在运行层。
- Source 可指定一个可写存储目标，包括存储实例或池。未指定时使用部署默认目标，
  部署未配置默认目标时使用内置 PostgreSQL 二进制存储。
- Manual and scheduled triggers create typed, one-shot pending Jobs and use the same
  capability-handler, eligibility, atomic-claim, execution, and closure path. A Job has no
  retry or business-specific completeness semantics; timeout is a per-attempt execution
  budget, while partial progress and checkpointing remain owned by the invoked capability.
- Job admission only confirms persistence; the admitting Peer need not be an eligible executor.
  `abort_requested` records best-effort stop intent. Pending work may close as aborted immediately;
  running work stays running until its executor has exited and released its resources. Repeated
  requests do not rewrite terminal outcomes. Stopping never promises rollback, retry, or reversal
  of already dispatched external work. Each executor observes stop intent for its own active work.
- 跨 Peer 的 Job 提交上下文与执行诊断遵守[跨 Peer 可观测性契约](observability-contract.md)。
  观测关联不改变领取、执行、取消、终态或协议准入，也不提供重试与完整性语义。
- An observer's wait budget is separate from the Job execution budget. Ending observation does not
  request cancellation. A final observed record is evidence of that observation, not a claim that
  the database has remained unchanged since it was read.
- A Cron is global command-creation policy, not a hidden execution path or a Source-owned
  schedule. A due occurrence is materialized under database serialization with one
  `scheduled_for` identity and at most one outstanding Job. Missed occurrences remain missed;
  an immediate run is a separately created Job.
- Ordinary source collection and bounded historical backfill are different exact Job
  capabilities. Backfill remains collection, accepts a source-specific range, and is not
  prohibited from Cron merely because recurrence is normally low-value.
- Complexity follows marginal utility: compare unresolved harm, mechanism coverage,
  dependency/obscurity, and maintenance cost. Stop after a weaker explicit mechanism removes
  the important loss; theoretical completeness alone does not justify a stronger identity or
  synchronization subsystem.

## Source-Native Retrieval

- A Source extension may declare a bounded native retrieval capability with typed input.
  `core.source.v1` exposes this capability on a live anchor and uses the Source row binding
  to select the implementation. The caller explicitly names the anchor through an admitted
  entrance. The Source owns its native access scope, provider semantics and credentials.
- Source retrieval returns bounded, live previews with native locators and coverage.
  Existing Block references require evidence of exact correspondence. Search leaves the
  shared graph, collection state, indexes and source-native state untouched. Discovering
  capabilities or reading an anchor does not execute native retrieval.
- Adding a searchable Source uses the same host capability contract without a per-Source Core
  change. When execution is on another Peer, delegation uses a shared capability path and
  the execution Peer enforces the Source's own access context.

## Info-Base Navigation And Solved Content

- Hydrated content is the inline value or Storage-loaded bytes behind one Block. Solved
  content is a Resolver-derived use projection that may combine hydrated content with local
  graph facts and may lazily materialize missing semantic content under its contract.
- `InfoBaseRouter` is an app-supplied, deployment-singleton capability port over stable
  Block/Relation-oriented destinations. It maps domain navigation to the app's existing
  navigation authority; it does not maintain a second history or prescribe Graph as the only
  possible default presentation.
- `InfoBaseView` is a navigation host that realizes those destinations. GraphSurface is the
  first realizer; future list or other surfaces may realize the same domain routes. A route
  destination outlet owns application-like popup composition and navigation semantics.
- Block inspection and solved-content rendering are separate destinations. A Resolver selects
  a presentation-neutral solved-content renderer; the navigation host composes it inside the
  destination container. Destination-owned popups may own their shell because they participate
  in route/history behavior, while reusable renderer content remains independent of popup,
  drawer, card, or page presentation.

## Compatibility And Evolution

- A source product/API version and a canonical or resolver contract version are independent
  axes. A product adapter maps native wire values to an extension-owned canonical version;
  changing one axis does not silently redefine the other.
- Use the conventional word `version` with a qualifier. Do not introduce `generation` as a
  synonym for API, payload, or resolver contract version.
- A new source or product integration starts from its native semantics and proves its graph,
  identity, update, deletion, resolver, and storage contracts vertically.
- Cross-cutting registries or generic binding models require repeated real pressure, unless
  one unit proves the existing contract cannot correctly deliver its minimum behavior.
- A relation payload may carry a contract-owned text or JSON grammar. This does not create a
  universal relation-type registry, and every consumer of that payload must honor the same
  owning contract.

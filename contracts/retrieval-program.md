# 检索程序合同 v1

`core.retrieval_program.v1` 是[检索体系](../20-product-tdd/retrieval-architecture.md)的可执行合同。执行检索程序的 Peer 须通过[语料](retrieval-program.corpus.json)中的全部场景，客户端按本文解析结果。

## 程序

```json
{"version": 1, "steps": [{"id": "s", "op": "seed", "entities": ["block:1"]}], "output": "s"}
```

- 最多 16 个步骤。`id` 在程序内唯一，只能引用排在前面的步骤，所以程序天然无环。多轮检索由编排方逐次提交程序或调用工具完成。
- `output` 必须是已有步骤。未知 `op`、重复 `id`、前向引用、参数越界都使整个程序返回 `invalid_arguments`，不执行任何步骤。
- 实体引用写作 `block:<id>` 或 `relation:<id>`。语料中的 `<id>` 是拓扑别名，测试按建图结果替换为数据库 ID。
- 字段类型：`profile` 为正整数 embedding profile ID；`filters` 为 `{resolver?: {eq: string}, storage?: {eq: integer}}`；filter 步骤的 `resolver` 为非空字符串、`storage` 为正整数，均为精确匹配。
- 校验从严：未知字段、可选字段写成 `null`、类型不符、实体引用格式不符（`block:` 或 `relation:` 后接正整数）都是 `invalid_arguments`。可选字段不需要时省略。`query` 去掉首尾空白后不得为空，各特征和 Source 都使用去空白后的文本。客户端 SDK 不得在发送前静默丢弃未知字段。
- 成员判断类数组（`relation_contents`、`exclude`、`exclude_from`、`features` 以外）允许重复项，按集合处理，任何入口都不得因重复而拒绝；`features` 须不重复。
- 数组与数值上限：`seed.entities` 1..100 项；`fuse.inputs` 1..8 项；`fuse.k` 为 0..1000；`fuse.weights` 每项为 0..100 的有限数，长度与 `inputs` 相同；`relation_weights` 每项为 -100..100 的有限数，小于等于 0 表示该类边不可用（不是参数错误）。

## 步骤结果

每个步骤产出同一种结果：`{status, items}`。`items` 为 `{entity, score, reasons, label?}`，按 `score` 降序排列；分数相同时 Block 在 Relation 之前，同类按 ID 升序。`reasons` 是以下几类：

| kind | 字段 | 含义 |
| --- | --- | --- |
| `seed` | `rank` | 由 seed 步骤给出，或作为传导的种子 |
| `feature` | `feature`, `rank`, `score?`, `profile?`, `excerpt?`, `evidence?` | 特征命中；`evidence` 为 `{kind, entity}`，说明词法命中的是哪种表示、哪份实体 |
| `propagation` | `seed`, `blocks`, `relations`, `contribution` | 贡献最大的一条传导路径 |
| `structure` | `from`, `relation`, `direction` | 一跳结构扩展所经的关系 |

每个条目最多带 8 条理由，按产生顺序保留前 8 条：seed 理由在传导理由之前；expand 按种子顺序、再按关系 ID；fuse 按输入顺序；feature 按请求中的特征顺序，同一特征内按命中名次。

步骤 `status` 为 `found`、`not_found`、`limit_reached` 或 `failed`。按 `limit` 截取前若干条是正常排序，不算 `limit_reached`；只有扩展预算（`max_expansions` 或 `max_edges`）耗尽才是 `limit_reached`。

## 操作

**seed** `{entities}`：去重后保留顺序，跳过不存在或不可读的实体，其余连续排名，第 i 项（从 1 起）得分 `1/i`。

**feature** `{query, features, limit=20 (1..50), filters?, profile?}`：`features` 为非空的 `lexical`、`semantic` 子集；`filters` 与 MCP `query` 相同（`resolver.eq`、`storage.eq`，有过滤时不返回 Relation）。各特征独立排序，再按 RRF（k=60，rank 从 1 起）合并。结果实体与现有词法检索一致：命中的表示件先归到其读取目标，按读取目标排名和截取，每个命中的表示件作为一条带 `evidence` 的 `feature` 理由（受 8 条上限约束）。单个特征失败记入步骤 `errors: [{feature, code, message}]`：特征未配置、profile 不存在、所需索引表或列不存在为 `unavailable`，其余执行错误为 `failed`，`message` 为不含内部细节的通用说明；全部失败时步骤为 `failed`。

**propagate** `{from, seeds_limit=5 (1..20), direction=both, depth=2 (1..3), decay=0.5 (0,1], relation_weights?, relation_contents?, include_seeds=false, limit=20 (1..100), max_expansions=200 (1..1000), max_edges=2000 (1..10000), min_activation=1e-6, query?, similarity=false, profile?, decision=rules, max_model_calls=8 (1..32)}`

1. 种子：依次取 `from` 的条目，Relation 依次展开为 from、to 端点，去重后取前 `seeds_limit` 个。第 i 个种子初始激活 `1/i`。
2. 节点 u 的可用边：与 u 相连、方向符合、内容在 `relation_contents` 允许范围内（若给出）、规则权重 `w = relation_weights[content] ?? 1` 大于 0 的关系，自环除外。平行边分别计数。`n_u` 为可用边数。
3. 按层同步传导。第 0 层增量即种子激活。第 l 层（1..depth）依 Block ID 升序处理上一层增量大于 `min_activation` 的节点，每处理一个节点计一次扩展；每条可用边按关系 ID 升序向邻居累加 `delta(u) * decay * w * f / n_u`。总激活是各层增量之和。按此顺序累加，各实现的浮点结果可逐位一致。
4. 扩展次数达到 `max_expansions` 时立即停止；处理某节点前，若已读可用边数加上 `n_u` 会超过 `max_edges`，也在该节点前停止（该节点不计扩展）。两种情况下已算出的结果照常排序，状态为 `limit_reached`。实现应按剩余边预算限量读取边，以免高扇出节点把全部边读入内存；不得截断 `n_u`。
5. 结果排除种子，除非 `include_seeds`；总激活低于 `min_activation` 的节点丢弃。种子带 `seed` 理由。收到传导的节点都带一条 `propagation` 理由（即使单路径贡献因浮点下溢为 0），取各层中单路径贡献最大的一条；贡献相差不超过 1e-15 时取较短路径，再按关系 ID 序列字典序。
6. 没有条目且未达上限时为 `not_found`。

`f` 默认为 1。`similarity=true` 时须提供 `query`，`f = (1 + cos(query, relation embedding)) / 2`，使用 `profile` 或部署默认 profile；投影缺失或过期时 `f = 1`，`similarity_missing` 按检查过的边累计。

**决策模型**：`decision=model` 时须提供 `query`。依扩展顺序，对有可用边的节点调用部署配置的决策模型，最多 `max_model_calls` 次。输入为 `{query, node: {entity, label}, candidates: [{relation, content, direction, neighbor: {entity, label}}]}`，按关系 ID 取前 16 条候选；输出为 `{weights: [{relation, weight}], stop}`，`weight` 只能是 0、0.5 或 1。模型权重乘到 `f` 上，未列出的候选按 1 计；`n_u` 不变，所以模型只能减弱传导，不能放大。`stop=true` 时该节点本层不向外传导。未配置模型、调用失败、输出不合法或次数用尽时，该节点按规则处理。读取部署配置失败视同未配置，不使程序失败；为模型准备候选（读取标签等）失败时，该节点按规则处理，记为回退。`model_calls` 只计实际发出的调用。步骤记录 `decision` 和 `model_calls`：未请求模型为 `rules`；请求了模型但未配置，或任一节点退回规则，为 `rules_fallback`；其余为 `model`，包括已配置但没有节点需要调用（`model_calls=0`）。只要有模型判断被采纳，步骤和程序的 `deterministic` 即为 false。`deterministic` 只出现在程序结果和 propagate 步骤上。

**expand** `{from, seeds_limit=5, direction=both, relation_contents?, limit=20 (1..100), max_edges=2000 (1..10000)}`：按种子规则取种子，依次列出一跳邻居（种子本身除外）。邻居得分取所连种子中的最高初始激活，每条所经关系记一条 `structure` 理由。若已读边数加上某种子的边数会超过 `max_edges`，在该种子前停止，状态为 `limit_reached`。

**fuse** `{inputs, k=60 (0..1000), weights?, limit=20 (1..100)}`：`score = Σ weight_i / (k + rank_i)`，rank 为该条目在输入中的位置（从 1 起）。按输入顺序合并理由，完全相同的理由只保留一次。

**filter** `{from, entity_type?, resolver?, storage?, exclude?, exclude_from?, limit=20 (1..100)}`：保留原有顺序和分数。

## 程序结果

```json
{"status": "found", "deterministic": true, "items": [], "steps": [{"id": "s", "op": "seed", "status": "found", "count": 1}]}
```

任一步骤为 `limit_reached` 时，程序为 `limit_reached`；否则输出为空且有步骤 `failed` 时为 `failed`；否则输出为空时为 `not_found`；其余为 `found`。输出条目可以附加 `label`。语料只比对 `status`、条目顺序、分数（绝对误差 1e-9）、理由以及步骤的 `id`、`op`、`status`、`count` 和 `decision`。

## 部署与暴露

- 决策模型由部署配置的 `retrieval.decision_model` 指定，值为 AI 执行层可识别的模型标识；为空表示未配置。
- 只读：程序不改写资料、关系、向量或词法投影，也不在查询时修复过期索引。可观测性事件和日志不属于业务写入，可以照常记录。
- HTTP：`POST /retrieval/programs`，请求体为 `{program}`，响应为程序结果；参数错误返回 422。提供该入口的 Peer 在能力快照中公告 `core.retrieval_program.v1`，客户端经现有能力发现选择执行者；对端缺少能力或返回 404、405、501 时，客户端可以退回旧检索。
- MCP Sink：
  - `query` 用 `features` 取代 `modes`，取值仍为 `lexical`、`semantic`，结果按 feature 步骤的规则给出 `score`、`reasons` 和 `label`（词法与语义命中都给出），并保留 Source 结果与词法覆盖信息。同时传 `modes` 与 `features` 是参数错误。`source_scopes` 最多 4 个，按发现 schema 严格校验；Source 结果的状态码沿用现有 Sink 语义（已存在但不是 Source 锚点的 Block 与 Source 执行异常均为 `unavailable`）。每个 Source scope 在 Peer 上实际执行实时搜索，不能只返回占位的不可用。
  - 新增只读工具 `run_retrieval_program`。两个工具只把输入校验失败映射为 `invalid_arguments`，其他失败沿用 Sink 现有的内部错误码；两者可能访问 Source 或外部模型，`openWorldHint` 为 true。
  - `expand_entities`、`find_path` 仍是结构型图检索。
  - `use-inkcre` Skill 说明三层检索，以及代理自己编排多步检索时如何保留每步依据。

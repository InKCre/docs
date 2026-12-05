# Claim Realization Matrix

## Purpose

Map product claims to participating units and clarify each unit's technical responsibility.

## Current Baseline

每一行对应一项[已接受的产品主张](../10-prd/behavior/claims.md)。最后一栏描述需要哪种证据才能验证该主张。查询某个版本是否已通过，需查该实现的发行版本、对应运行记录或任务验收。

| Product claim | Reference realization | Participating units | Evidence boundary |
| --- | --- | --- | --- |
| Organize information in one reusable info-base | Explicit focal-block rumination, system-driven media interpretation, and [video organization](feature-retrieval-and-media-interpretation.md#video-organization) are admitted organization approaches. Agents may add interpretations through ordinary graph authority. | `impl-py`; `impl-ts` as an explicit rumination trigger and retrieval consumer | Real-provider Resolver/Agent/Tool/graph journeys, meaningful no-write outcomes, bounded independent media candidates, and video interpretations traceable to faithful text. Coverage excludes a complete organization taxonomy, replacement, merge, or linking realization. |
| Expose information for retrieval and downstream use | Semantic retrieval ranks existing Blocks/Relations by meaning; lexical feature retrieval recalls existing Blocks from explainable textual clues; graph-navigation returns endpoint-closed neighborhoods and bounded shortest paths; hybrid composition remains independent | `impl-py`; `impl-ts` and future Agent/application consumers | Pinned real multi-source/document/media topology corpus, real embedding and multimodal providers, local/delegated Peer journeys, and browser List/Graph navigation; not answer generation or Chat InKCre |
| Retrieve semantically related info-base entities | Resolver/Relation projections feed profile-scoped derived embeddings; one domain facade executes locally or delegates the exact capability to an eligible Peer | `impl-py`; `impl-ts` Peer consumer | Freshness/invalidation/maintenance checks, global Block/Relation ranking, real provider quality gate, exact-target and failover/outcome-unknown protocol cases |
| Recall blocks from lexical feature evidence | Block-local Resolver labels/text feed one derived record per Block; one facade ranks exact/substring/term evidence locally or through an eligible Peer | `impl-py`; `impl-ts` Peer consumer and InfoBaseListView host | Exact identifiers, Chinese fragments, source metadata, document bodies, real image/audio/video faithful text, Agent interpretation, freshness/Jobs, delegated Peer, and built-browser navigation |

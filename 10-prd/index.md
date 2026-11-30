# InKCre PRD

This PRD follows one-way derivation:

Drivers -> Behavior -> Domain Structure

## Scope Of This PRD Package

This package records shared product truth for InKCre: product purpose, observable behavior, business vocabulary, and derived domain boundaries.

## Files

- glossary: [InKCre Product Glossary](glossary.md)
- drivers:
  - [Market And User Pressures](_drivers/market-and-user-pressures.md)
  - [Business And Service Objectives](_drivers/business-and-service-objectives.md)
  - [Hard Constraints](_drivers/hard-constraints.md)
  - [Operational Realities](_drivers/operational-realities.md)
- behavior:
  - [Product Claims](behavior/claims.md)
  - [Capabilities](behavior/capabilities.md)
  - [Workflows](behavior/workflows.md)
  - [Rules And Invariants](behavior/rules-and-invariants.md)
  - [Scope](behavior/scope.md)
  - [理解运行与诊断问题](behavior/observability.md)
- domain structure:
  - [Derived Boundaries](domain-structure/derived-boundaries.md)
  - [Cross-Domain Interactions](domain-structure/cross-domain-interactions.md)

## Guardrails

- product truth stays here; implementation mechanics stay out
- business vocabulary lives in [InKCre Product Glossary](glossary.md)
- derived boundaries must not push new obligations upstream into drivers or behavior

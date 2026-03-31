# LoopCI Implementation Plan (Phase 0 bootstrap)

This repository now includes a minimal Phase 0 scaffold to support iterative implementation:

- Bun workspace with app/package boundaries
- `apps/cli` scaffold
- `apps/control-plane` scaffold
- `packages/workflow-parser` scaffold
- Example workflow fixtures
- Baseline lint/format/typecheck scripts

## Next milestone (Phase 1)

1. Expand parser coverage for GitHub Actions subset (`jobs`, `needs`, `env`, `working-directory`).
2. Add validation + capability reporting for unsupported features.
3. Add fixtures and parser-focused unit tests.

# LoopCI Implementation Plan Progress

## Phase 0 (completed)

- Bun workspace with app/package boundaries
- `apps/cli` scaffold
- `apps/control-plane` scaffold
- `packages/workflow-parser` scaffold
- Example workflow fixtures

## Phase 1 (in progress)

Implemented parser support for:

- workflow `name`
- `jobs`
- `needs` (string or inline list)
- job-level `env`
- step-level `env`
- job/step `working-directory`
- capability reporting for unsupported fields (`uses`, `if`, `defaults`, etc.)

## Next up

1. Add DAG normalization output for execution planning.
2. Start run-state persistence schema for Phase 2.
3. Implement deterministic run/job/step state transitions.

# LoopCI

> A local, resumable CI runtime for coding agents.

LoopCI runs GitHub Actions-style workflows locally, pauses on failure, exposes structured context to agents, and retries only what broke.

## Current status

This repository currently contains a **Phase 0 bootstrap** of the implementation plan:

- Bun workspace with app/package boundaries
- CLI scaffold (`apps/cli`)
- Control-plane scaffold (`apps/control-plane`)
- Workflow parser package (`packages/workflow-parser`)
- Example fixtures (`examples/workflows`)

## Quick start

```bash
bun run check:deps
bun test
bun run apps/cli/src/index.ts run examples/workflows/node-test.yml
bun run apps/control-plane/src/server.ts
```

## CLI roadmap

```text
loopci run
loopci watch
loopci inspect <run-id>
loopci retry <step-id>
loopci explain <step-id>
```

## License

MIT

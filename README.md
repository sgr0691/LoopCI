# LoopCI

> A local, resumable CI runtime for coding agents.

LoopCI runs GitHub Actions-style workflows locally, pauses on failure, exposes structured context to agents, and retries only what broke.

## Current status

This repository currently contains:

- ✅ Phase 0 bootstrap (workspace, CLI, control-plane, parser package)
- 🚧 Phase 1 parser expansion (`needs`, `env`, `working-directory`, capability report)

## Quick start

```bash
bun run check:deps
bun test
bun run apps/cli/src/index.ts run examples/workflows/phase1-supported.yml
bun run apps/cli/src/index.ts run examples/workflows/phase1-unsupported.yml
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

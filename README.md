# LoopCI

> A local, resumable CI runtime for coding agents.

LoopCI runs GitHub Actions-style workflows locally, pauses on failure, exposes structured context to agents, and retries only what broke.

## Tech Stack

- CLI: CrustJS
- Runtime: Bun
- Server: Fastify/Hono
- Execution: Docker
- Storage: SQLite

## Why LoopCI?

Traditional CI is built for humans:
- Full pipeline reruns
- Expensive logs
- Slow feedback loops

Agents need:
- Fast iteration
- Step-level retries
- Structured failure context
- Persistent workspace state

LoopCI is built for that.

## Features

- Run workflows locally
- Retry failed steps only
- Structured failure output
- Persistent caching
- Docker execution
- Agent-friendly API

## CLI (CrustJS)

```
loopci run
loopci watch
loopci inspect <run-id>
loopci retry <step-id>
loopci explain <step-id>
```

## Install (coming soon)

```
bun install -g loopci
```

## License

MIT

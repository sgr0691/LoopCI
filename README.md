# LoopCI

> A local, resumable CI runtime for coding agents.

LoopCI runs GitHub Actions-style workflows locally, pauses on failure, exposes structured context to agents, and retries only what broke.

## Why LoopCI?

Traditional CI is built for humans:
- Full pipeline reruns
- Expensive logs and artifacts
- Slow feedback loops

Agents need:
- Fast iteration
- Step-level retries
- Structured failure context
- Persistent workspace state

LoopCI is built for that.

## Features

- Run GitHub Actions workflows locally
- Retry only failed steps (not entire pipelines)
- Structured failure output for agents
- Persistent workspace + caching
- Docker-based execution
- Agent-friendly API (CLI + HTTP)

## Example

```
loopci run
loopci watch
loopci retry-step <step-id>
loopci explain <run-id>
```

## How It Works

1. Parses your `.github/workflows/*.yml`
2. Builds a job/step DAG
3. Executes steps in Docker
4. Pauses on failure
5. Exposes failure context
6. Agent fixes code
7. Retries only failed step

## Philosophy

LoopCI is not a CI replacement.

It is:
> A runtime for agent-driven development loops

## Roadmap

- [ ] GitHub Actions subset support
- [ ] Structured failure objects
- [ ] Agent SDK (JS + Python)
- [ ] Workspace snapshotting
- [ ] Remote runners
- [ ] Firecracker backend

## Install (coming soon)

```
bun install -g loopci
```

## License

MIT

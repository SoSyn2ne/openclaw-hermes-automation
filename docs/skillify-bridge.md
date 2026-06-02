# Skillify Bridge

Minimal operator runbook for the combined OpenClaw + Hermes + OMX skill tree.

## What this bridge covers

- workspace skills in `./skills/`
- Hermes/local agent skills in `~/.agents/skills/`
- OMX skills in `./oh-my-codex-src/skills/`
- packaged OpenClaw skills in `~/.npm-global/lib/node_modules/openclaw/skills/`

## Primary files

- Workspace resolver: `skills/RESOLVER.md`
- Workspace audit: `scripts/workspace-skillify-check.mjs`
- Workspace trigger eval: `scripts/workspace-skill-trigger-eval.mjs`
- Workspace trigger fixtures: `scripts/fixtures/workspace-skill-trigger-eval.json`
- Local-agent trigger eval: `scripts/local-agent-skill-trigger-eval.mjs`
- Local-agent trigger fixtures: `scripts/fixtures/local-agent-skill-trigger-eval.json`
- Combined bridge audit: `scripts/skillify-bridge-check.mjs`
- Hermes contract: `HERMES.md`
- OMX resolver: `oh-my-codex-src/skills/RESOLVER.md`
- OMX audit: `oh-my-codex-src/scripts/skillify-check.mjs`
- OMX trigger eval: `oh-my-codex-src/scripts/skill-trigger-eval.mjs`
- OMX trigger fixtures: `oh-my-codex-src/scripts/fixtures/skill-trigger-eval.json`

## When to use which layer

- Put behavior in `./skills/` when it is specific to this workspace or operator setup.
- Put behavior in `~/.agents/skills/` when it is reusable local execution behavior across sessions.
- Put behavior in `oh-my-codex-src/skills/` when it is really a Codex/OMX workflow.
- Use packaged OpenClaw skills when the capability already exists upstream or is platform/tool-integration specific.

## Update flow

1. Change the owning skill.
2. Update the nearest resolver.
3. If the change crosses layers, update the bridge docs too.
4. Run:
   - `node scripts/workspace-skillify-check.mjs`
   - `node scripts/workspace-skill-trigger-eval.mjs`
   - `node scripts/local-agent-skill-trigger-eval.mjs`
   - `node scripts/skillify-bridge-check.mjs`
   - `node scripts/skillify-drift-check.mjs` for the compact scheduled/heartbeat health signal
   - if OMX changed, `cd oh-my-codex-src && npm run skillify:check`
   - if routing changed, `cd oh-my-codex-src && npm run skillify:trigger-eval`

## Drift alert template

Use this fixed DM/operator template when scheduled checks find drift:

```text
Skillify drift alert
- workspace: <errors> errors, <warnings> warnings
- workspace eval: <failed>/<checked> failing
- local-agent eval: <failed>/<checked> failing
- omx: <errors> errors, <warnings> warnings
- omx eval: <failed>/<checked> failing
- next: run `node scripts/skillify-bridge-check.mjs` and fix the latest changed skill/resolver layer first.
```

## Current known warning

- No known workspace Skillify warnings remain.

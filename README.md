# openclaw-hermes-automation

Public automation contract and reusable scripts/docs for the OpenClaw ↔ Hermes execution workflow.

## What is included

- `HERMES.md` — operating contract for Hermes as the automation/execution agent
- `docs/` — runbooks and workflow notes for Codex, browser automation, cron recovery, skill routing, and related operations
- `scripts/` — lightweight local audit/check scripts used by the workspace
- `skills/` — workspace-level skill routing and reusable skill docs

## What is intentionally excluded

This repository is a sanitized public export. It does **not** include local private state, secrets, personal memory, user profile files, nested project repositories, scratch folders, caches, or generated artifacts.

## Quick checks

```bash
npm install
node scripts/workspace-skillify-check.mjs
node scripts/agent-cron-contract-audit.mjs
```

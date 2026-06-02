---
name: workspace-skillify
description: Maintain the combined OpenClaw, Hermes, and OMX skill tree for this workspace. Use when adding a workspace skill, wiring a local skill into the resolver, bridging behavior between Hermes and OMX, or auditing whether the operator-facing skill map is still understandable. Also use for workspace-level 스킬 라우팅 점검, 브리지 문서 정리, and resolver consistency work.
---

# Workspace Skillify

Use this skill when the question is not just "does this skill exist" but "can a future agent or operator actually understand where this behavior lives?"

## Goal

Keep the local skill system legible across four layers:
- workspace skills in `./skills/`
- Hermes/local agent skills in `~/.agents/skills/`
- OMX skills in `./oh-my-codex-src/skills/`
- OpenClaw packaged skills in `~/.npm-global/lib/node_modules/openclaw/skills/`

## Workflow

1. Decide which layer owns the behavior.
   - workspace skill for workspace-specific operating patterns
   - Hermes/local skill for reusable local execution behavior
   - OMX skill for Codex-centric orchestration or coding workflows
   - packaged OpenClaw skill only when contributing to the upstream platform or using an existing packaged integration

2. Update the closest skill package.
   - create or edit `SKILL.md`
   - keep frontmatter simple and trigger-friendly
   - keep the body procedural

3. Update the bridge docs.
   - `skills/RESOLVER.md`
   - `HERMES.md` if operating rules changed
   - `oh-my-codex-src/skills/RESOLVER.md` if OMX routing changed

4. Audit the workspace bridge.
   - run `node scripts/workspace-skillify-check.mjs`
   - run `node scripts/workspace-skill-trigger-eval.mjs` when workspace routing changed
   - run `node scripts/local-agent-skill-trigger-eval.mjs` when Hermes/local agent routing changed
   - if OMX skills changed too, run `cd oh-my-codex-src && node scripts/skillify-check.mjs`

5. Verify the smallest meaningful proof.
   - direct command, focused test, or resolver/audit output

## Verification

Before calling the update complete, run:
- `node scripts/workspace-skillify-check.mjs`
- `node scripts/workspace-skill-trigger-eval.mjs` when workspace trigger behavior changed
- `node scripts/local-agent-skill-trigger-eval.mjs` when Hermes/local agent trigger behavior changed
- if relevant, `cd oh-my-codex-src && npm run skillify:check`

## Files

- Workspace resolver: `skills/RESOLVER.md`
- Workspace audit: `scripts/workspace-skillify-check.mjs`
- Workspace trigger eval: `scripts/workspace-skill-trigger-eval.mjs`
- Workspace trigger fixtures: `scripts/fixtures/workspace-skill-trigger-eval.json`
- Local-agent trigger eval: `scripts/local-agent-skill-trigger-eval.mjs`
- Local-agent trigger fixtures: `scripts/fixtures/local-agent-skill-trigger-eval.json`
- Combined bridge audit: `scripts/skillify-bridge-check.mjs`
- OMX resolver: `oh-my-codex-src/skills/RESOLVER.md`
- Hermes contract: `HERMES.md`
- Operator runbook: `docs/skillify-bridge.md`

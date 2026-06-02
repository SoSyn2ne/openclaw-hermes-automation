# Workspace Skill Resolver

This is the top-level routing map for the current workspace.

Use it to keep three layers understandable together:
- **OpenClaw packaged skills**: platform and tool skills shipped with OpenClaw
- **Hermes / local agent skills**: custom reusable worker skills under `~/.agents/skills/`
- **Workspace skills**: repo-local skills under `./skills/`
- **OMX skills**: codex-centric skills in `./oh-my-codex-src/skills/`

## Routing Order

1. **Workspace-local first** when the request is specific to this operator setup, workspace structure, or project-room orchestration.
2. **Hermes / local agent skills** next when the task is a reusable execution pattern owned by this machine and not tied to one repo.
3. **OMX skills** for Codex-oriented orchestration, team mode, planning modes, or repo-centric coding workflows.
4. **OpenClaw packaged skills** for tool integrations, device/app integrations, weather, GitHub, healthcheck, node connectivity, and similar platform skills.
5. If no skill clearly applies, act normally instead of forcing a weak match.

## Minimal Workspace Skillify Contract

Every workspace-maintained skill should satisfy this minimum bar:

1. `skills/<name>/SKILL.md` exists
2. frontmatter contains `name` and `description`
3. folder name matches `name` when practical; legacy bootstrap-pinned paths may temporarily differ
4. this resolver mentions the skill
5. body explains when and how to use it
6. if the skill changes behavior materially, update the nearest owning docs or runbook

Run `node scripts/workspace-skillify-check.mjs` after changing workspace skills.

## Workspace Skills

### Local workspace skills
- `project-orchestrator`: Organize work across the main orchestrator, project workrooms, and optional role workers.
- `browser`: Browser automation through the local Stagehand-based browser tool setup in this workspace.
- `workspace-skillify`: Keep the combined OpenClaw + Hermes + OMX skill tree legible, resolvable, and minimally auditable.

## Upstream Catalog Pointers

### Hermes / local agent skills
- Path: `/home/sy/.agents/skills/`
- Examples: `autopilot`, `build-fix`, `plan`, `team`, `pipeline`, `git-master`
- Use when the behavior is reusable across sessions but still local to this machine and operator style.

### OMX skills
- Path: `/home/sy/.openclaw/workspace/oh-my-codex-src/skills/`
- Resolver: `/home/sy/.openclaw/workspace/oh-my-codex-src/skills/RESOLVER.md`
- Use for Codex/OMX-specific orchestration, planning modes, worker protocols, and coding workflows.

### OpenClaw packaged skills
- Path: `/home/sy/.npm-global/lib/node_modules/openclaw/skills/`
- Runtime list is also exposed through the `available_skills` prompt section.
- Use for platform capabilities and packaged integrations.

## Change Checklist

When adding or changing a workspace skill:

1. Create or update `skills/<name>/SKILL.md`
2. Update this resolver entry
3. If the skill affects Hermes operating rules, update `HERMES.md` or the nearest runbook
4. If the skill bridges into OMX, update the OMX resolver too
5. Run `node scripts/workspace-skillify-check.mjs`

## Notes

- This resolver is intentionally small. It is a map, not a dump of every upstream skill.
- Upstream catalogs keep their own detailed resolver or inventory files. This file only bridges the layers.

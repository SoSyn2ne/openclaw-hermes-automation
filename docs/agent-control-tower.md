# Dragon Agent Control Tower

Purpose: give the operator fewer things to watch, not more.

## Operating principle

This is **not** another dashboard the operator must check.

It is a read-only control-tower backend that DengDeng_Bot can run during heartbeats, ops checks, or on demand. It should stay quiet when the factory is healthy and only interrupt when action is needed.

## MVP scope

### Inputs
- OpenClaw cron jobs and job state
- Recent cron run summaries
- Subagent run registry
- A small set of known project repos/workrooms

### Outputs
- `ok`: no operator attention needed
- `warnings`: useful to fix soon, but not urgent
- `alerts`: operator or assistant intervention needed
- lane summaries for:
  - main/orchestrator
  - MOM-voice
  - prototype-factory
  - dragon-blog
  - dragon-commerce
  - dragon-build
  - dragon-hq
  - stock-lab / dragon-trader
  - ops/security

## Alert policy

Only notify the operator for:
- failed cron or repeated errors
- stale running jobs
- overdue enabled jobs
- long agent jobs missing timeout/failure alert
- dirty important repos when the dirty state blocks a scheduled job
- manual login/captcha/auth blockers
- cost/time runaway signals

Do **not** notify just because a job is running normally or recently completed.

## MVP command

```bash
node scripts/agent-control-tower-status.mjs
```

Useful variants:

```bash
node scripts/agent-control-tower-status.mjs --json
node scripts/agent-control-tower-status.mjs --write-snapshot
node scripts/agent-control-tower-status.mjs --repo-health
```

## Integration path

1. Read-only script: collect status, alerts, warnings.
2. Heartbeat integration: run the script, report only if alerts exist.
3. Optional Telegram command: `/tower` returns compact status on demand.
4. Later: add safe controls (`retry`, `stop`, `open logs`) only after the read-only layer is stable.

## Non-goals for MVP

- No automatic mutation of cron jobs.
- No killing agents.
- No sending commands to workrooms.
- No web UI requirement.

The first version must reduce attention burden before adding controls.

# Cron Recovery Runbook

## Incident pattern
After a gateway crash/restart, `/home/sy/.openclaw/cron/jobs-state.json` can retain `state.runningAtMs` for jobs that are no longer actually running. On restart, the gateway may try to recover those cron sessions, causing CPU load, slow CLI/WebSocket responses, gateway timeouts, and Telegram silence.

## Fast check
```bash
node scripts/cron-stale-running-check.mjs --max-age-min=30
```

Manual equivalent:
```bash
node -e "const fs=require('fs'); const j=JSON.parse(fs.readFileSync('/home/sy/.openclaw/cron/jobs-state.json','utf8')); for (const [id,v] of Object.entries(j.jobs||{})) if (v?.state?.runningAtMs) console.log(id, v.state.runningAtMs, new Date(v.state.runningAtMs).toISOString())"
```

## Fix only after confirming jobs are not really running
```bash
node scripts/cron-stale-running-check.mjs --max-age-min=30 --fix
openclaw gateway restart
openclaw gateway status
```

The fix command creates a timestamped backup beside `jobs-state.json` before clearing stale `runningAtMs` fields.

## High-risk cron jobs
Keep these disabled unless intentionally re-enabled one at a time:
- DM Daily Ops Brief (PF/MOM/Shorts/Invest)
- daily-storybook-longstory-folktale-creator
- daily-momvoice-to-shorts-package (Flow/Sora)
- OpenClaw scheduled auto-update
- daily-hada-news-brief

## Re-enable policy
1. Confirm no stale lock: `node scripts/cron-stale-running-check.mjs --max-age-min=30`.
2. Re-enable one job only.
3. Restart/check gateway health.
4. Watch CPU and Telegram responsiveness.
5. Stagger long jobs; do not let multiple 5400s+ isolated agent jobs overlap.
6. Keep scheduled auto-update disabled; use manual `openclaw update status` then manually update when safe.

## Long-running agent contract
For active `agentTurn` cron jobs, especially jobs with `timeoutSeconds >= 600`:
- Require explicit `timeoutSeconds`.
- Require announce delivery to the owning room/DM.
- Require `failureAlert` to Dragon DM after the first failure, with cooldown to avoid spam.
- Require the job prompt or project runbook to define resume-safe outputs, review/QC gates, commit/push behavior, and blocker reporting.
- Audit with:
```bash
node scripts/agent-cron-contract-audit.mjs
```

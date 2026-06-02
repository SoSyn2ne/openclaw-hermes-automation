#!/usr/bin/env node
import { spawnSync } from 'node:child_process';

const res = spawnSync('openclaw', ['cron', 'list', '--json', '--timeout', '30000'], {
  encoding: 'utf8',
  maxBuffer: 10 * 1024 * 1024,
});

if (res.status !== 0) {
  process.stderr.write(res.stderr || res.stdout || 'openclaw cron list failed\n');
  process.exit(res.status || 1);
}

let data;
try {
  data = JSON.parse(res.stdout);
} catch (err) {
  console.error('Failed to parse openclaw cron list JSON:', err.message);
  process.exit(1);
}

const jobs = data.jobs || [];
const agentJobs = jobs.filter((j) => j.enabled !== false && j.payload?.kind === 'agentTurn');
const issues = [];

for (const job of agentJobs) {
  const timeout = Number(job.payload?.timeoutSeconds || 0);
  const longRunning = timeout >= 600;
  if (!timeout) issues.push(`${job.id} ${job.name}: missing timeoutSeconds`);
  if (longRunning && !job.failureAlert) issues.push(`${job.id} ${job.name}: long-running job missing failureAlert`);
  if (longRunning && job.delivery?.mode !== 'announce' && job.sessionTarget !== 'current') {
    issues.push(`${job.id} ${job.name}: long-running job has no announce delivery`);
  }
  if (job.state?.runningAtMs) {
    issues.push(`${job.id} ${job.name}: state.runningAtMs present (${new Date(job.state.runningAtMs).toISOString()})`);
  }
}

console.log(`agent-cron-contract-audit: checked ${agentJobs.length} active agentTurn jobs`);
if (issues.length) {
  console.log(`issues: ${issues.length}`);
  for (const issue of issues) console.log(`- ${issue}`);
  process.exit(2);
}

console.log('agent-cron-contract-audit: OK (timeouts + failure alerts + no runningAtMs issues)');

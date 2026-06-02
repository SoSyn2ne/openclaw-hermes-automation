#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';

const HOME = process.env.HOME || '/home/sy';
const OPENCLAW = path.join(HOME, '.openclaw');
const WORKSPACE = path.join(OPENCLAW, 'workspace');
const NOW = Date.now();
const MIN = 60_000;
const HOUR = 60 * MIN;

const args = new Set(process.argv.slice(2));
const asJson = args.has('--json');
const writeSnapshot = args.has('--write-snapshot');
const includeRepoHealth = args.has('--repo-health');

function readJson(file, fallback) {
  try {
    return JSON.parse(fs.readFileSync(file, 'utf8'));
  } catch {
    return fallback;
  }
}

function safeStatMs(file) {
  try { return fs.statSync(file).mtimeMs; } catch { return null; }
}

function fmtAge(ms) {
  if (ms == null) return 'n/a';
  const abs = Math.abs(ms);
  if (abs < MIN) return `${Math.round(abs / 1000)}s`;
  if (abs < HOUR) return `${Math.round(abs / MIN)}m`;
  if (abs < 48 * HOUR) return `${(abs / HOUR).toFixed(1)}h`;
  return `${(abs / (24 * HOUR)).toFixed(1)}d`;
}

function dt(ms) {
  if (!ms) return null;
  return new Date(ms).toISOString();
}

function laneOf(job) {
  const hay = [job.name, job.description, job.sessionKey, job.delivery?.to, job.payload?.message, job.payload?.text]
    .filter(Boolean).join(' ').toLowerCase();
  if (/mom|storybook|shorts/.test(hay)) return 'MOM-voice';
  if (/prototype|pf-|stitch|p001|p004/.test(hay)) return 'prototype-factory';
  if (/dragon-blog|blog/.test(hay)) return 'dragon-blog';
  if (/dragon-commerce|commerce/.test(hay)) return 'dragon-commerce';
  if (/dragon-build|build lane/.test(hay)) return 'dragon-build';
  if (/dragon-hq|side-hustle|router/.test(hay)) return 'dragon-hq';
  if (/trader|stock|hynix|samsung|주식|paper trading/.test(hay)) return 'stock-lab';
  if (/key|security|skillify|drift|ops|heartbeat|hada|lotto|brief/.test(hay)) return 'ops';
  return 'main';
}

function lastRunEvent(jobId) {
  const file = path.join(OPENCLAW, 'cron', 'runs', `${jobId}.jsonl`);
  try {
    const text = fs.readFileSync(file, 'utf8').trim();
    if (!text) return null;
    const last = text.split('\n').at(-1);
    return JSON.parse(last);
  } catch {
    return null;
  }
}

function collectCron() {
  const jobsDoc = readJson(path.join(OPENCLAW, 'cron', 'jobs.json'), { jobs: [] });
  const stateDoc = readJson(path.join(OPENCLAW, 'cron', 'jobs-state.json'), { jobs: {} });
  const jobs = Array.isArray(jobsDoc.jobs) ? jobsDoc.jobs : [];
  const merged = jobs.map(job => {
    const external = stateDoc.jobs?.[job.id]?.state || {};
    const state = { ...(job.state || {}), ...external };
    return { ...job, state, lane: laneOf(job), lastRunEvent: lastRunEvent(job.id) };
  });

  const alerts = [];
  const warnings = [];
  const laneSummary = {};

  for (const job of merged) {
    laneSummary[job.lane] ||= { total: 0, enabled: 0, ok: 0, warn: 0, alert: 0 };
    laneSummary[job.lane].total++;
    if (job.enabled) laneSummary[job.lane].enabled++;

    const state = job.state || {};
    const timeoutSec = job.payload?.timeoutSeconds;
    const isAgent = job.payload?.kind === 'agentTurn';
    const hasFailureAlert = !!job.failureAlert;
    const lastBad = ['error', 'failed', 'timeout'].includes(String(state.lastRunStatus || state.lastStatus || '').toLowerCase());
    const consecutiveErrors = Number(state.consecutiveErrors || 0);
    const runningAt = Number(state.runningAtMs || 0) || null;
    const staleRunning = runningAt && NOW - runningAt > 30 * MIN;
    const overdue = job.enabled && state.nextRunAtMs && Number(state.nextRunAtMs) < NOW - 10 * MIN;
    const longNoTimeout = job.enabled && isAgent && (!timeoutSec || Number(timeoutSec) <= 0);
    const missingFailureAlert = job.enabled && isAgent && !hasFailureAlert && job.delivery?.mode !== 'none';

    const item = {
      id: job.id,
      name: job.name || job.id,
      lane: job.lane,
      enabled: !!job.enabled,
      lastRunStatus: state.lastRunStatus || state.lastStatus || null,
      consecutiveErrors,
      lastRunAt: dt(state.lastRunAtMs),
      nextRunAt: dt(state.nextRunAtMs),
      duration: state.lastDurationMs ? fmtAge(state.lastDurationMs) : null,
    };

    if (lastBad || consecutiveErrors > 0) {
      alerts.push({ ...item, reason: `last run not clean (${item.lastRunStatus || 'unknown'}, errors=${consecutiveErrors})` });
      laneSummary[job.lane].alert++;
    } else if (staleRunning) {
      alerts.push({ ...item, reason: `stale running state (${fmtAge(NOW - runningAt)})` });
      laneSummary[job.lane].alert++;
    } else if (overdue) {
      alerts.push({ ...item, reason: `enabled job overdue by ${fmtAge(NOW - Number(state.nextRunAtMs))}` });
      laneSummary[job.lane].alert++;
    } else if (longNoTimeout || missingFailureAlert) {
      warnings.push({ ...item, reason: `${longNoTimeout ? 'missing timeoutSeconds' : ''}${longNoTimeout && missingFailureAlert ? '; ' : ''}${missingFailureAlert ? 'missing failureAlert' : ''}` });
      laneSummary[job.lane].warn++;
    } else {
      laneSummary[job.lane].ok++;
    }
  }

  return { jobs: merged, alerts, warnings, laneSummary };
}

function collectSubagents() {
  const doc = readJson(path.join(OPENCLAW, 'subagents', 'runs.json'), { runs: {} });
  const runs = Array.isArray(doc.runs) ? doc.runs : Object.entries(doc.runs || {}).map(([id, run]) => ({ id, ...run }));
  return runs.map(run => ({
    id: run.id || run.runId || run.sessionId || 'unknown',
    status: run.status || run.state || 'unknown',
    label: run.label || run.name || null,
    updatedAt: dt(run.updatedAtMs || run.lastUpdatedAtMs || run.finishedAtMs || run.startedAtMs),
  }));
}

function gitStatus(repo) {
  try {
    const out = execFileSync('git', ['status', '--porcelain'], { cwd: repo, encoding: 'utf8', timeout: 8_000 });
    const branch = execFileSync('git', ['branch', '--show-current'], { cwd: repo, encoding: 'utf8', timeout: 8_000 }).trim();
    return { repo, branch, dirty: out.trim().split('\n').filter(Boolean).length, ok: true };
  } catch (error) {
    return { repo, ok: false, error: error.message };
  }
}

function collectRepoHealth() {
  if (!includeRepoHealth) return [];
  const repos = [
    'MOM-voice',
    'prototype-factory',
    'dragon-trader-lab',
    'repos/dragon-blog',
    'side-hustle-factory',
  ].map(p => path.join(WORKSPACE, p)).filter(p => fs.existsSync(path.join(p, '.git')));
  return repos.map(gitStatus);
}

function buildReport() {
  const cron = collectCron();
  const subagents = collectSubagents();
  const repoHealth = collectRepoHealth();
  const repoWarnings = repoHealth.filter(r => !r.ok || r.dirty > 0).map(r => ({
    name: path.relative(WORKSPACE, r.repo),
    reason: r.ok ? `dirty working tree (${r.dirty} entries)` : `git status failed: ${r.error}`,
  }));

  const alerts = [...cron.alerts];
  const warnings = [...cron.warnings, ...repoWarnings.map(w => ({ lane: 'repo', ...w }))];

  return {
    generatedAt: new Date(NOW).toISOString(),
    status: alerts.length ? 'alert' : warnings.length ? 'warn' : 'ok',
    summary: {
      cronJobs: cron.jobs.length,
      alerts: alerts.length,
      warnings: warnings.length,
      subagents: subagents.length,
      reposChecked: repoHealth.length,
    },
    lanes: cron.laneSummary,
    alerts,
    warnings,
    subagents,
    repoHealth,
    sources: {
      jobs: path.join(OPENCLAW, 'cron', 'jobs.json'),
      state: path.join(OPENCLAW, 'cron', 'jobs-state.json'),
      subagents: path.join(OPENCLAW, 'subagents', 'runs.json'),
    },
  };
}

function printMarkdown(report) {
  console.log(`# Dragon Agent Control Tower`);
  console.log(`- generated: ${report.generatedAt}`);
  console.log(`- status: ${report.status}`);
  console.log(`- cron jobs: ${report.summary.cronJobs}`);
  console.log(`- alerts: ${report.summary.alerts}`);
  console.log(`- warnings: ${report.summary.warnings}`);
  console.log('');
  console.log('## Lanes');
  for (const [lane, s] of Object.entries(report.lanes).sort()) {
    console.log(`- ${lane}: ${s.enabled}/${s.total} enabled, ok ${s.ok}, warn ${s.warn}, alert ${s.alert}`);
  }
  console.log('');
  if (report.alerts.length) {
    console.log('## Alerts');
    for (const a of report.alerts) console.log(`- [${a.lane}] ${a.name}: ${a.reason}`);
    console.log('');
  }
  if (report.warnings.length) {
    console.log('## Warnings');
    for (const w of report.warnings.slice(0, 20)) console.log(`- [${w.lane || 'unknown'}] ${w.name}: ${w.reason}`);
    if (report.warnings.length > 20) console.log(`- ... ${report.warnings.length - 20} more`);
    console.log('');
  }
  if (!report.alerts.length && !report.warnings.length) {
    console.log('No operator attention needed.');
  }
}

const report = buildReport();

if (writeSnapshot) {
  const outDir = path.join(WORKSPACE, 'memory', 'agent-control-tower');
  fs.mkdirSync(outDir, { recursive: true });
  fs.writeFileSync(path.join(outDir, 'latest.json'), JSON.stringify(report, null, 2) + '\n');
}

if (asJson) {
  console.log(JSON.stringify(report, null, 2));
} else {
  printMarkdown(report);
}

process.exit(report.alerts.length ? 2 : 0);

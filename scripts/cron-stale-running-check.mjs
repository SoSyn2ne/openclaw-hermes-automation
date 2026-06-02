#!/usr/bin/env node
import fs from 'node:fs'
import path from 'node:path'

const args = new Set(process.argv.slice(2))
const fix = args.has('--fix')
const all = args.has('--all')
const maxAgeArg = process.argv.find((arg) => arg.startsWith('--max-age-min='))
const maxAgeMin = maxAgeArg ? Number(maxAgeArg.split('=')[1]) : 120

if (!Number.isFinite(maxAgeMin) || maxAgeMin < 0) {
  console.error('Invalid --max-age-min value')
  process.exit(2)
}

const statePath = process.env.OPENCLAW_CRON_STATE ?? '/home/sy/.openclaw/cron/jobs-state.json'
const jobsPath = process.env.OPENCLAW_CRON_JOBS ?? '/home/sy/.openclaw/cron/jobs.json'
const now = Date.now()

function readJson(file) {
  if (!fs.existsSync(file)) return null
  return JSON.parse(fs.readFileSync(file, 'utf8'))
}

const stateDoc = readJson(statePath)
if (!stateDoc) {
  console.log(`cron-state: missing (${statePath})`)
  process.exit(0)
}

const jobsDoc = readJson(jobsPath)
const jobs = Array.isArray(jobsDoc) ? jobsDoc : jobsDoc?.jobs ?? []
const jobById = new Map(jobs.map((job) => [job.id ?? job.jobId, job]))

const stale = []
for (const [id, entry] of Object.entries(stateDoc.jobs ?? {})) {
  const state = entry?.state ?? entry
  const runningAtMs = state?.runningAtMs
  if (!runningAtMs) continue

  const ageMs = now - Number(runningAtMs)
  const ageMin = ageMs / 60000
  const job = jobById.get(id)
  const name = job?.name ?? '(unknown job)'
  const enabled = job?.enabled === false ? 'disabled' : 'enabled'
  const line = { id, name, enabled, runningAtMs: Number(runningAtMs), ageMin }
  if (all || ageMin >= maxAgeMin) stale.push(line)
}

if (stale.length === 0) {
  console.log(`cron-stale-running: ok (no runningAtMs older than ${maxAgeMin}m)`)
  process.exit(0)
}

console.log(`cron-stale-running: found ${stale.length} stale running lock(s)`) 
for (const item of stale) {
  console.log(`- ${item.id} | ${item.name} | ${item.enabled} | age=${item.ageMin.toFixed(1)}m | runningAt=${new Date(item.runningAtMs).toISOString()}`)
}

if (!fix) {
  console.log('next: inspect gateway logs; if jobs are not truly running, rerun with --fix to clear stale runningAtMs after backup')
  process.exit(1)
}

const stamp = new Date().toISOString().replace(/[:.]/g, '-')
const backupPath = path.join(path.dirname(statePath), `jobs-state.backup-${stamp}.json`)
fs.copyFileSync(statePath, backupPath)

for (const item of stale) {
  const entry = stateDoc.jobs[item.id]
  const state = entry?.state ?? entry
  delete state.runningAtMs
  delete state.runId
  state.lastStatus = state.lastStatus ?? 'unknown'
  state.lastRunStatus = state.lastRunStatus ?? 'cleared-stale-running-lock'
  state.clearedStaleRunningAtMs = item.runningAtMs
  state.clearedStaleRunningLockAtMs = now
  state.clearedStaleRunningLockReason = `cron-stale-running-check --fix age>${maxAgeMin}m`
}

fs.writeFileSync(statePath, `${JSON.stringify(stateDoc, null, 2)}\n`)
console.log(`fixed: cleared ${stale.length} stale lock(s)`)
console.log(`backup: ${backupPath}`)

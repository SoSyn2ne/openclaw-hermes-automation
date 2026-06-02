#!/usr/bin/env node
import { spawnSync } from 'node:child_process';
import path from 'node:path';
import process from 'node:process';

const workspaceRoot = '/home/sy/.openclaw/workspace';
const bridgeCheck = path.join(workspaceRoot, 'scripts', 'skillify-bridge-check.mjs');
const json = process.argv.includes('--json');

const result = spawnSync('node', [bridgeCheck, '--json'], {
  cwd: workspaceRoot,
  encoding: 'utf8',
});

if (result.status === null) {
  console.error('Skillify drift check failed: bridge check did not complete.');
  process.exit(2);
}

let payload;
try {
  payload = JSON.parse(result.stdout || '{}');
} catch (error) {
  console.error('Skillify drift check failed: could not parse bridge JSON.');
  console.error(error instanceof Error ? error.message : String(error));
  process.exit(2);
}

const summary = payload.summary || {};
const workspace = summary.workspace || {};
const workspaceTriggerEval = summary.workspaceTriggerEval || {};
const localAgentTriggerEval = summary.localAgentTriggerEval || {};
const omx = summary.omx || {};
const triggerEval = summary.triggerEval || {};
const clean =
  (workspace.errors ?? 1) === 0 &&
  (workspace.warnings ?? 1) === 0 &&
  (workspaceTriggerEval.failed ?? 1) === 0 &&
  (localAgentTriggerEval.failed ?? 1) === 0 &&
  (omx.errors ?? 1) === 0 &&
  (omx.warnings ?? 1) === 0 &&
  (triggerEval.failed ?? 1) === 0;

const report = {
  clean,
  summary: {
    workspace: {
      checked: workspace.checked ?? 0,
      errors: workspace.errors ?? 0,
      warnings: workspace.warnings ?? 0,
    },
    workspaceTriggerEval: {
      checked: workspaceTriggerEval.checked ?? 0,
      failed: workspaceTriggerEval.failed ?? 0,
    },
    localAgentTriggerEval: {
      checked: localAgentTriggerEval.checked ?? 0,
      failed: localAgentTriggerEval.failed ?? 0,
    },
    omx: {
      checked: omx.checked ?? 0,
      errors: omx.errors ?? 0,
      warnings: omx.warnings ?? 0,
    },
    triggerEval: {
      checked: triggerEval.checked ?? 0,
      failed: triggerEval.failed ?? 0,
    },
  },
};

const driftAlertLines = [
  'Skillify drift alert',
  `- workspace: ${report.summary.workspace.errors} errors, ${report.summary.workspace.warnings} warnings`,
  `- workspace eval: ${report.summary.workspaceTriggerEval.failed}/${report.summary.workspaceTriggerEval.checked} failing`,
  `- local-agent eval: ${report.summary.localAgentTriggerEval.failed}/${report.summary.localAgentTriggerEval.checked} failing`,
  `- omx: ${report.summary.omx.errors} errors, ${report.summary.omx.warnings} warnings`,
  `- omx eval: ${report.summary.triggerEval.failed}/${report.summary.triggerEval.checked} failing`,
  '- next: run `node scripts/skillify-bridge-check.mjs` and fix the latest changed skill/resolver layer first.',
];

report.alert = clean ? null : driftAlertLines.join('\n');

if (json) {
  console.log(JSON.stringify(report, null, 2));
} else if (clean) {
  console.log(`Skillify drift check: CLEAN | workspace ${report.summary.workspace.checked}/${report.summary.workspace.checked}, local-agent eval ${report.summary.localAgentTriggerEval.checked}/${report.summary.localAgentTriggerEval.checked}, OMX ${report.summary.omx.checked}/${report.summary.omx.checked}, OMX eval ${report.summary.triggerEval.checked}/${report.summary.triggerEval.checked}`);
} else {
  console.log(report.alert);
}

process.exit(clean ? 0 : 1);

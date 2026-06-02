#!/usr/bin/env node
import { spawnSync } from 'node:child_process';
import path from 'node:path';
import process from 'node:process';

const workspaceRoot = '/home/sy/.openclaw/workspace';
const workspaceCheck = path.join(workspaceRoot, 'scripts', 'workspace-skillify-check.mjs');
const workspaceTriggerEval = path.join(workspaceRoot, 'scripts', 'workspace-skill-trigger-eval.mjs');
const localAgentTriggerEval = path.join(workspaceRoot, 'scripts', 'local-agent-skill-trigger-eval.mjs');
const omxRoot = path.join(workspaceRoot, 'oh-my-codex-src');
const omxCheck = path.join(omxRoot, 'scripts', 'skillify-check.mjs');
const omxTriggerEval = path.join(omxRoot, 'scripts', 'skill-trigger-eval.mjs');
const json = process.argv.includes('--json');

function runNode(scriptPath, cwd, extraArgs = []) {
  return spawnSync('node', [scriptPath, ...extraArgs], {
    cwd,
    encoding: 'utf8',
  });
}

const workspaceResult = runNode(workspaceCheck, workspaceRoot, ['--json']);
const workspaceTriggerEvalResult = runNode(workspaceTriggerEval, workspaceRoot, ['--json']);
const localAgentTriggerEvalResult = runNode(localAgentTriggerEval, workspaceRoot, ['--json']);
const omxResult = runNode(omxCheck, omxRoot, ['--json']);
const triggerEvalResult = runNode(omxTriggerEval, omxRoot, ['--json']);

if (workspaceResult.status === null || workspaceTriggerEvalResult.status === null || localAgentTriggerEvalResult.status === null || omxResult.status === null || triggerEvalResult.status === null) {
  console.error('Failed to execute one of the bridge checks.');
  process.exit(2);
}

let workspaceJson;
let workspaceTriggerEvalJson;
let localAgentTriggerEvalJson;
let omxJson;
let triggerEvalJson;
try {
  workspaceJson = JSON.parse(workspaceResult.stdout || '{}');
  workspaceTriggerEvalJson = JSON.parse(workspaceTriggerEvalResult.stdout || '{}');
  localAgentTriggerEvalJson = JSON.parse(localAgentTriggerEvalResult.stdout || '{}');
  omxJson = JSON.parse(omxResult.stdout || '{}');
  triggerEvalJson = JSON.parse(triggerEvalResult.stdout || '{}');
} catch (error) {
  console.error('Could not parse bridge check JSON output.');
  console.error(error instanceof Error ? error.message : String(error));
  process.exit(2);
}

const summary = {
  workspace: workspaceJson.summary,
  workspaceTriggerEval: workspaceTriggerEvalJson.summary,
  localAgentTriggerEval: localAgentTriggerEvalJson.summary,
  omx: omxJson.summary,
  triggerEval: triggerEvalJson.summary,
  ok:
    (workspaceJson.summary?.errors ?? 1) === 0 &&
    (workspaceTriggerEvalJson.summary?.failed ?? 1) === 0 &&
    (localAgentTriggerEvalJson.summary?.failed ?? 1) === 0 &&
    (omxJson.summary?.errors ?? 1) === 0 &&
    (triggerEvalJson.summary?.failed ?? 1) === 0,
};

if (json) {
  console.log(JSON.stringify({ summary, workspace: workspaceJson, workspaceTriggerEval: workspaceTriggerEvalJson, localAgentTriggerEval: localAgentTriggerEvalJson, omx: omxJson, triggerEval: triggerEvalJson }, null, 2));
} else {
  console.log('Skillify bridge check');
  console.log(`- workspace: ${summary.workspace.ok}/${summary.workspace.checked} passing, ${summary.workspace.errors} errors, ${summary.workspace.warnings} warnings`);
  console.log(`- workspace trigger eval: ${summary.workspaceTriggerEval.passed}/${summary.workspaceTriggerEval.checked} passing, ${summary.workspaceTriggerEval.failed} failing`);
  console.log(`- local-agent trigger eval: ${summary.localAgentTriggerEval.passed}/${summary.localAgentTriggerEval.checked} passing, ${summary.localAgentTriggerEval.failed} failing`);
  console.log(`- omx: ${summary.omx.ok}/${summary.omx.checked} passing, ${summary.omx.errors} errors, ${summary.omx.warnings} warnings`);
  console.log(`- trigger eval: ${summary.triggerEval.passed}/${summary.triggerEval.checked} passing, ${summary.triggerEval.failed} failing`);
  if (summary.workspace.bridgeChecks) {
    const b = summary.workspace.bridgeChecks;
    console.log(`- bridge: workspace resolver=${b.workspaceResolverExists ? 'yes' : 'no'}, HERMES=${b.hermesDocExists ? 'yes' : 'no'}, OMX resolver=${b.omxResolverExists ? 'yes' : 'no'}, local-agent skills=${b.localAgentSkillCount}, packaged OpenClaw skills=${b.openclawPackagedSkillCount}`);
  }
}

process.exit(summary.ok ? 0 : 1);

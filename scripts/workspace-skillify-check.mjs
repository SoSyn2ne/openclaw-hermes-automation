#!/usr/bin/env node
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import process from 'node:process';

const workspaceRoot = '/home/sy/.openclaw/workspace';
const skillsRoot = path.join(workspaceRoot, 'skills');
const resolverPath = path.join(skillsRoot, 'RESOLVER.md');
const hermesPath = path.join(workspaceRoot, 'HERMES.md');
const omxResolverPath = path.join(workspaceRoot, 'oh-my-codex-src', 'skills', 'RESOLVER.md');
const localAgentSkillsRoot = path.join(os.homedir(), '.agents', 'skills');
const openclawSkillsRoot = path.join(os.homedir(), '.npm-global', 'lib', 'node_modules', 'openclaw', 'skills');

function stripFrontmatter(text) {
  if (!text.startsWith('---\n')) return { frontmatter: '', body: text };
  const end = text.indexOf('\n---\n', 4);
  if (end === -1) return { frontmatter: '', body: text };
  return { frontmatter: text.slice(4, end), body: text.slice(end + 5) };
}

function parseFrontmatter(frontmatter) {
  const meta = new Map();
  for (const line of frontmatter.split(/\r?\n/)) {
    const match = line.match(/^([A-Za-z0-9_-]+):\s*(.*)$/);
    if (!match) continue;
    meta.set(match[1], match[2].trim().replace(/^"|"$/g, ''));
  }
  return meta;
}

function listWorkspaceSkills() {
  return fs.readdirSync(skillsRoot, { withFileTypes: true })
    .filter((entry) => entry.isDirectory())
    .map((entry) => path.join(skillsRoot, entry.name))
    .filter((dir) => fs.existsSync(path.join(dir, 'SKILL.md')))
    .sort();
}

function inspectWorkspaceSkill(skillDir, resolverText) {
  const skillFile = path.join(skillDir, 'SKILL.md');
  const text = fs.readFileSync(skillFile, 'utf8');
  const { frontmatter, body } = stripFrontmatter(text);
  const meta = parseFrontmatter(frontmatter);
  const folder = path.basename(skillDir);
  const name = meta.get('name') || '';
  const description = meta.get('description') || '';
  const errors = [];
  const warnings = [];

  if (!frontmatter) errors.push('missing_frontmatter');
  if (!name) errors.push('missing_name');
  if (!description) errors.push('missing_description');
  if (name && folder !== name) warnings.push('folder_name_mismatch_legacy_or_alias');
  if (!body.trim()) errors.push('empty_body');
  if (name && !resolverText.includes(`\`${name}\``)) errors.push('missing_resolver_entry');
  if (description && !/use when|when .*use|when .*adding|when .*auditing/i.test(description)) {
    warnings.push('description_may_be_hard_to_route');
  }

  return { skill: folder, name, errors, warnings, ok: errors.length === 0 };
}

function listSkillCount(dir) {
  if (!fs.existsSync(dir)) return 0;
  return fs.readdirSync(dir, { withFileTypes: true })
    .filter((entry) => entry.isDirectory() && fs.existsSync(path.join(dir, entry.name, 'SKILL.md')))
    .length;
}

function main() {
  const json = process.argv.includes('--json');
  const resolverText = fs.existsSync(resolverPath) ? fs.readFileSync(resolverPath, 'utf8') : '';
  const results = listWorkspaceSkills().map((dir) => inspectWorkspaceSkill(dir, resolverText));
  const bridgeChecks = {
    workspaceResolverExists: fs.existsSync(resolverPath),
    hermesDocExists: fs.existsSync(hermesPath),
    omxResolverExists: fs.existsSync(omxResolverPath),
    localAgentSkillCount: listSkillCount(localAgentSkillsRoot),
    openclawPackagedSkillCount: listSkillCount(openclawSkillsRoot),
  };

  const summary = {
    checked: results.length,
    ok: results.filter((item) => item.ok).length,
    errors: results.reduce((sum, item) => sum + item.errors.length, 0),
    warnings: results.reduce((sum, item) => sum + item.warnings.length, 0),
    bridgeChecks,
  };

  if (json) {
    console.log(JSON.stringify({ summary, results }, null, 2));
  } else {
    console.log(`Workspace Skillify check: ${summary.ok}/${summary.checked} workspace skills passing, ${summary.errors} errors, ${summary.warnings} warnings.`);
    console.log(`Bridge checks: workspace resolver=${bridgeChecks.workspaceResolverExists ? 'yes' : 'no'}, HERMES=${bridgeChecks.hermesDocExists ? 'yes' : 'no'}, OMX resolver=${bridgeChecks.omxResolverExists ? 'yes' : 'no'}, local-agent skills=${bridgeChecks.localAgentSkillCount}, packaged OpenClaw skills=${bridgeChecks.openclawPackagedSkillCount}`);
    for (const item of results) {
      if (item.errors.length === 0 && item.warnings.length === 0) continue;
      console.log(`- ${item.skill}`);
      if (item.errors.length) console.log(`    errors: ${item.errors.join(', ')}`);
      if (item.warnings.length) console.log(`    warnings: ${item.warnings.join(', ')}`);
    }
  }

  process.exit(summary.errors === 0 ? 0 : 1);
}

main();

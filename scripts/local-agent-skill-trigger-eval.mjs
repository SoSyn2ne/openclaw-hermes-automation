#!/usr/bin/env node
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import process from 'node:process';

const skillsRoot = path.join(os.homedir(), '.agents', 'skills');
const fixturePath = '/home/sy/.openclaw/workspace/scripts/fixtures/local-agent-skill-trigger-eval.json';

const STOPWORDS = new Set([
  'the','and','for','with','that','this','from','into','then','when','your','you','use','using','used','just','like','want','wants','user','will','have','has','had','are','not','all','can','get','make','does','before','after','into','over','more','than','again','work','works','task'
]);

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

function normalizeText(text) {
  return text.toLowerCase().replace(/[^\p{L}\p{N}\s-]/gu, ' ');
}

function tokenize(text) {
  return [...new Set(
    normalizeText(text)
      .split(/\s+/)
      .map((token) => token.trim())
      .filter((token) => token.length >= 2)
      .filter((token) => !STOPWORDS.has(token))
  )];
}

function phraseWindows(text, min = 2, max = 3) {
  const tokens = normalizeText(text)
    .split(/\s+/)
    .map((token) => token.trim())
    .filter((token) => token.length >= 2)
    .filter((token) => !STOPWORDS.has(token));
  const phrases = [];
  for (let size = min; size <= max; size += 1) {
    for (let i = 0; i <= tokens.length - size; i += 1) phrases.push(tokens.slice(i, i + size).join(' '));
  }
  return [...new Set(phrases)];
}

function extractUseWhen(text) {
  const tagMatch = text.match(/<Use_When>([\s\S]*?)<\/Use_When>/i);
  if (tagMatch) return tagMatch[1];
  const headingMatch = text.match(/##\s+When to Use([\s\S]*?)(?:\n##\s+|$)/i);
  if (headingMatch) return headingMatch[1];
  return '';
}

function loadSkills() {
  return fs.readdirSync(skillsRoot, { withFileTypes: true })
    .filter((entry) => entry.isDirectory())
    .map((entry) => {
      const skillFile = path.join(skillsRoot, entry.name, 'SKILL.md');
      const raw = fs.readFileSync(skillFile, 'utf8');
      const { frontmatter, body } = stripFrontmatter(raw);
      const meta = parseFrontmatter(frontmatter);
      return {
        folder: entry.name,
        name: meta.get('name') || entry.name,
        description: meta.get('description') || '',
        useWhen: extractUseWhen(body),
        body,
      };
    });
}

function scorePrompt(prompt, skill) {
  const promptTokens = tokenize(prompt);
  const promptPhrases = phraseWindows(prompt);
  const metadataTokens = new Set(tokenize(`${skill.name} ${skill.description}`));
  const useWhenTokens = new Set(tokenize(skill.useWhen));
  const bodyTokens = new Set(tokenize(skill.body));
  const corpus = normalizeText(`${skill.name} ${skill.description} ${skill.useWhen} ${skill.body}`);
  let score = 0;
  for (const token of promptTokens) {
    if (metadataTokens.has(token)) score += 3;
    if (useWhenTokens.has(token)) score += 2;
    if (bodyTokens.has(token)) score += 1;
    if (skill.name === token) score += 6;
    if (skill.name.split('-').includes(token)) score += 4;
  }
  for (const phrase of promptPhrases) {
    if (corpus.includes(phrase)) score += phrase.split(' ').length * 4;
  }
  const promptText = ` ${normalizeText(prompt)} `;
  if (promptText.includes(` ${skill.name} `)) score += 8;
  if (promptText.includes(skill.name.replace(/-/g, ' '))) score += 6;
  return score;
}

function rankSkills(prompt, skills) {
  return skills
    .map((skill) => ({ skill: skill.name, score: scorePrompt(prompt, skill) }))
    .sort((a, b) => b.score - a.score || a.skill.localeCompare(b.skill));
}

function main() {
  const json = process.argv.includes('--json');
  const fixtures = JSON.parse(fs.readFileSync(fixturePath, 'utf8'));
  const skills = loadSkills();
  const results = fixtures.cases.map((testCase) => {
    const ranked = rankSkills(testCase.prompt, skills);
    const predicted = ranked[0]?.skill || null;
    const acceptable = Array.isArray(testCase.acceptable) && testCase.acceptable.length > 0 ? testCase.acceptable : [testCase.expected];
    return {
      prompt: testCase.prompt,
      expected: testCase.expected,
      acceptable,
      predicted,
      pass: acceptable.includes(predicted),
      top: ranked.slice(0, 3),
    };
  });
  const summary = {
    checked: results.length,
    passed: results.filter((r) => r.pass).length,
    failed: results.filter((r) => !r.pass).length,
  };
  if (json) {
    console.log(JSON.stringify({ summary, results }, null, 2));
  } else {
    console.log(`Local-agent skill trigger eval: ${summary.passed}/${summary.checked} passing, ${summary.failed} failing.`);
    for (const result of results) {
      if (result.pass) continue;
      console.log(`- FAIL expected=${result.expected} predicted=${result.predicted}`);
      console.log(`  prompt: ${result.prompt}`);
      console.log(`  top: ${result.top.map((item) => `${item.skill}:${item.score}`).join(', ')}`);
    }
  }
  process.exit(summary.failed === 0 ? 0 : 1);
}

main();

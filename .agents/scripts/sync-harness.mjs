#!/usr/bin/env node
// Generates tool-specific agent files from the tool-neutral roles in .agents/agents/.
//   node .agents/scripts/sync-harness.mjs          write .claude/agents/*.md and .codex/agents/*.toml
//   node .agents/scripts/sync-harness.mjs --check  write nothing; exit 1 on drift or broken harness links
// No dependencies: runs before `pnpm install`.

import { existsSync, lstatSync, mkdirSync, readdirSync, readFileSync, readlinkSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..', '..');
const ROLES_DIR = join(ROOT, '.agents', 'agents');
const SKILLS_DIR = join(ROOT, '.agents', 'skills');
const MODELS = JSON.parse(readFileSync(join(ROOT, '.agents', 'models.json'), 'utf8'));
const TARGETS = {
  claude: { dir: join(ROOT, '.claude', 'agents'), ext: '.md', render: renderClaude },
  codex: { dir: join(ROOT, '.codex', 'agents'), ext: '.toml', render: renderCodex },
};
const LINKS = [
  { path: join(ROOT, '.claude', 'rules'), target: '../.agents/rules' },
  { path: join(ROOT, '.claude', 'skills'), target: '../.agents/skills' },
];
const REQUIRED_FIELDS = ['name', 'description', 'tier', 'access'];
const TIERS = Object.keys(MODELS.claude.model);
const ACCESS = Object.keys(MODELS.claude.tools);
const isCheck = process.argv.includes('--check');

main();

function main() {
  const errors = [];
  const roles = loadRoles(errors);
  const expected = new Map();
  for (const role of roles) {
    for (const target of Object.values(TARGETS)) {
      expected.set(join(target.dir, role.name + target.ext), target.render(role));
    }
  }

  if (isCheck) {
    checkGenerated(expected, errors);
  } else {
    writeGenerated(expected);
  }
  checkLinks(errors);

  if (errors.length > 0) {
    console.error(`harness ${isCheck ? 'check' : 'sync'} failed:\n` + errors.map((e) => `  - ${e}`).join('\n'));
    if (isCheck) console.error('Fix the source in .agents/ and run: pnpm harness:sync');
    process.exit(1);
  }
  console.log(`harness ${isCheck ? 'check passed' : 'synced'}: ${roles.length} roles → ${Object.keys(TARGETS).join(', ')}`);
}

function loadRoles(errors) {
  const skills = new Set(existsSync(SKILLS_DIR) ? readdirSync(SKILLS_DIR).filter((d) => existsSync(join(SKILLS_DIR, d, 'SKILL.md'))) : []);
  return readdirSync(ROLES_DIR)
    .filter((file) => file.endsWith('.md') && file !== 'README.md')
    .sort()
    .map((file) => {
      const { meta, body } = parseFrontmatter(readFileSync(join(ROLES_DIR, file), 'utf8'), file);
      const where = `.agents/agents/${file}`;
      for (const field of REQUIRED_FIELDS) if (!meta[field]) errors.push(`${where}: missing "${field}"`);
      if (meta.name && meta.name + '.md' !== file) errors.push(`${where}: name "${meta.name}" does not match the file name`);
      if (meta.tier && !TIERS.includes(meta.tier)) errors.push(`${where}: unknown tier "${meta.tier}" (${TIERS.join(' | ')})`);
      if (meta.access && !ACCESS.includes(meta.access)) errors.push(`${where}: unknown access "${meta.access}" (${ACCESS.join(' | ')})`);
      for (const skill of meta.skills ?? []) if (!skills.has(skill)) errors.push(`${where}: skill "${skill}" not found in .agents/skills`);
      if (body.includes("'''")) errors.push(`${where}: body must not contain ''' (Codex TOML literal string)`);
      return { ...meta, skills: meta.skills ?? [], body, source: where };
    });
}

// Minimal YAML subset: `key: value` and `key: [a, b]`.
function parseFrontmatter(text, file) {
  const match = /^---\n([\s\S]*?)\n---\n([\s\S]*)$/.exec(text);
  if (!match) throw new Error(`.agents/agents/${file}: missing frontmatter`);
  const meta = {};
  for (const line of match[1].split('\n')) {
    if (!line.trim()) continue;
    const pair = /^([a-z_]+):\s*(.*)$/.exec(line);
    if (!pair) throw new Error(`.agents/agents/${file}: cannot parse frontmatter line "${line}"`);
    const [, key, raw] = pair;
    meta[key] = raw.startsWith('[')
      ? raw.slice(1, -1).split(',').map((item) => item.trim()).filter(Boolean)
      : raw.trim();
  }
  return { meta, body: match[2].trim() + '\n' };
}

function generatedNote(role) {
  return `Generated from ${role.source} by .agents/scripts/sync-harness.mjs — do not edit; edit the source and run pnpm harness:sync.`;
}

function renderClaude(role) {
  const tools = MODELS.claude.tools[role.access];
  const lines = ["---", `name: ${role.name}`, `description: ${JSON.stringify(role.description)}`];
  if (tools) lines.push(`tools: ${tools.join(', ')}`);
  lines.push(`model: ${MODELS.claude.model[role.tier]}`);
  if (role.color) lines.push(`color: ${role.color}`);
  if (role.skills.length > 0) lines.push('skills:', ...role.skills.map((skill) => `  - ${skill}`));
  lines.push('---', '', `<!-- ${generatedNote(role)} -->`, '', role.body);
  return lines.join('\n');
}

function renderCodex(role) {
  const skillsLine = role.skills.length > 0
    ? `\nSkills for this role (in .agents/skills/): ${role.skills.join(', ')}.\n`
    : '';
  const accessLine = role.access === 'write'
    ? ''
    : `\nAccess: ${role.access} — you inherit the session sandbox, so this limit is yours to keep: write nothing outside what this role allows.\n`;
  return [
    `# ${generatedNote(role)}`,
    `name = ${tomlString(role.name)}`,
    `description = ${tomlString(role.description)}`,
    `model_reasoning_effort = ${tomlString(MODELS.codex.model_reasoning_effort[role.tier])}`,
    `developer_instructions = '''`,
    role.body + accessLine + skillsLine + `'''`,
    '',
  ].join('\n');
}

function tomlString(value) {
  return JSON.stringify(value);
}

function writeGenerated(expected) {
  for (const target of Object.values(TARGETS)) {
    mkdirSync(target.dir, { recursive: true });
    for (const file of readdirSync(target.dir)) {
      if (file.endsWith(target.ext) && !expected.has(join(target.dir, file))) rmSync(join(target.dir, file));
    }
  }
  for (const [path, content] of expected) {
    const current = existsSync(path) ? readFileSync(path, 'utf8') : null;
    if (current !== content) writeFileSync(path, content);
  }
}

function checkGenerated(expected, errors) {
  for (const [path, content] of expected) {
    const rel = path.slice(ROOT.length + 1);
    if (!existsSync(path)) errors.push(`${rel}: missing`);
    else if (readFileSync(path, 'utf8') !== content) errors.push(`${rel}: out of date`);
  }
  for (const target of Object.values(TARGETS)) {
    if (!existsSync(target.dir)) continue;
    for (const file of readdirSync(target.dir)) {
      const path = join(target.dir, file);
      if (file.endsWith(target.ext) && !expected.has(path)) errors.push(`${path.slice(ROOT.length + 1)}: no source role`);
    }
  }
}

function checkLinks(errors) {
  for (const link of LINKS) {
    const rel = link.path.slice(ROOT.length + 1);
    if (!isSymlink(link.path)) errors.push(`${rel}: must be a symlink to ${link.target} (ln -s ${link.target} ${rel})`);
    else if (readlinkSync(link.path) !== link.target) errors.push(`${rel}: points to ${readlinkSync(link.path)}, expected ${link.target}`);
  }
}

function isSymlink(path) {
  try {
    return lstatSync(path).isSymbolicLink();
  } catch {
    return false;
  }
}

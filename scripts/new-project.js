#!/usr/bin/env node
/**
 * new-project.js
 *
 * Creates a greenfield project from templates/greenfield/: the rules files, the docs
 * skeleton, the CI workflows and the check scripts that put this pack's lifecycle
 * (spec → plan → build → review → ship) into a repository from its first commit.
 *
 *   node scripts/new-project.js <destination> [--name <project name>]
 *
 * What it does, in order:
 *   1. Refuses a destination that exists and is not empty. It never overwrites.
 *   2. Copies templates/greenfield/ there, dotfiles included.
 *   3. Replaces {{PROJECT_NAME}} (default: the destination folder's name) and
 *      {{TODAY}} (UTC date) in every text file, and removes the
 *      <!-- template-note --> … <!-- /template-note --> blocks.
 *   4. Writes scripts/floor-guard.mjs from the fenced `js` block in
 *      skills/constraint-driven-development/references/floor-guard.md, and copies
 *      that skill's scripts/quality-gate.mjs. Both are taken from the skill at
 *      scaffold time, so the template never holds a second copy that could drift.
 *
 * It does not run `git init`, install anything or touch the network.
 *
 * Exit codes: 0 created, 1 refused (bad arguments, destination not empty),
 * 2 the template or a skill source is missing or malformed.
 */

'use strict';

const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');
const TEMPLATE = path.join(ROOT, 'templates', 'greenfield');
const CDD = path.join(ROOT, 'skills', 'constraint-driven-development');
const FLOOR_GUARD_REF = path.join(CDD, 'references', 'floor-guard.md');
const QUALITY_GATE = path.join(CDD, 'scripts', 'quality-gate.mjs');

const TEXT_EXT = new Set(['.md', '.mjs', '.js', '.json', '.yml', '.yaml', '.toml', '.txt', '']);
const NOTE_RE = /<!-- template-note -->[\s\S]*?<!-- \/template-note -->\r?\n?/g;

function parseArgs(argv) {
  const args = { dest: null, name: null };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === '--name') args.name = argv[++i];
    else if (a === '-h' || a === '--help') args.help = true;
    else if (a.startsWith('-')) throw new Error(`unknown option ${a}`);
    else if (args.dest) throw new Error(`unexpected argument ${a}`);
    else args.dest = a;
  }
  if (!args.help && !args.dest) throw new Error('missing <destination>');
  if (args.name !== null && !args.name) throw new Error('--name needs a value');
  return args;
}

/** The single fenced ```js block of the floor-guard reference, unchanged. */
function extractFloorGuard(markdown) {
  const blocks = [...markdown.matchAll(/^```js\r?\n([\s\S]*?)^```\s*$/gm)];
  if (blocks.length !== 1) {
    throw new Error(`expected one \`\`\`js block in floor-guard.md, found ${blocks.length}`);
  }
  return blocks[0][1];
}

function isText(file) {
  return TEXT_EXT.has(path.extname(file)) || path.basename(file).startsWith('.');
}

function render(text, vars) {
  return text
    .replace(NOTE_RE, '')
    .replace(/\{\{PROJECT_NAME\}\}/g, vars.name)
    .replace(/\{\{TODAY\}\}/g, vars.today);
}

function copyTree(src, dest, vars, written) {
  fs.mkdirSync(dest, { recursive: true });
  for (const entry of fs.readdirSync(src, { withFileTypes: true })) {
    const from = path.join(src, entry.name);
    const to = path.join(dest, entry.name);
    if (entry.isDirectory()) {
      copyTree(from, to, vars, written);
    } else if (isText(from)) {
      fs.writeFileSync(to, render(fs.readFileSync(from, 'utf8'), vars));
      written.push(to);
    } else {
      fs.copyFileSync(from, to);
      written.push(to);
    }
  }
}

function scaffold(dest, { name, today = new Date().toISOString().slice(0, 10) } = {}) {
  for (const p of [TEMPLATE, FLOOR_GUARD_REF, QUALITY_GATE]) {
    if (!fs.existsSync(p)) {
      const err = new Error(`missing source: ${path.relative(ROOT, p)}`);
      err.exitCode = 2;
      throw err;
    }
  }
  const target = path.resolve(dest);
  if (fs.existsSync(target) && fs.readdirSync(target).length > 0) {
    const err = new Error(`destination exists and is not empty: ${target}`);
    err.exitCode = 1;
    throw err;
  }
  let floorGuard;
  try {
    floorGuard = extractFloorGuard(fs.readFileSync(FLOOR_GUARD_REF, 'utf8'));
  } catch (e) {
    e.exitCode = 2;
    throw e;
  }
  const vars = { name: name || path.basename(target), today };
  const written = [];
  copyTree(TEMPLATE, target, vars, written);
  const scripts = path.join(target, 'scripts');
  fs.writeFileSync(path.join(scripts, 'floor-guard.mjs'), floorGuard);
  fs.copyFileSync(QUALITY_GATE, path.join(scripts, 'quality-gate.mjs'));
  written.push(path.join(scripts, 'floor-guard.mjs'), path.join(scripts, 'quality-gate.mjs'));
  return { target, name: vars.name, files: written };
}

function main() {
  let args;
  try {
    args = parseArgs(process.argv.slice(2));
  } catch (e) {
    console.error(`new-project: ${e.message}`);
    console.error('usage: node scripts/new-project.js <destination> [--name <project name>]');
    process.exit(1);
  }
  if (args.help) {
    console.log('usage: node scripts/new-project.js <destination> [--name <project name>]');
    return;
  }
  let result;
  try {
    result = scaffold(args.dest, { name: args.name });
  } catch (e) {
    console.error(`new-project: ${e.message}`);
    process.exit(e.exitCode || 2);
  }
  console.log(`Created ${result.name} at ${result.target} (${result.files.length} files).\n`);
  console.log('Next steps (templates/README.md has the full Day 0 checklist):');
  console.log('  1. git init -b main && pip install pre-commit && pre-commit install');
  console.log('     Commit the scaffold straight to main as the first commit, not through a PR:');
  console.log('     it names the markers the floor guard forbids, and the guard judges PRs.');
  console.log('  2. Install the agent-skills plugin (enabled in .claude/settings.json) and run /spec');
  console.log('  3. When the stack is chosen: fill AGENTS.md (stack, commands), run /constraints,');
  console.log('     then mirror its commands in scripts/local-ci.mjs and the "stack" job of ci.yml');
  console.log('  4. node scripts/local-ci.mjs');
}

if (require.main === module) main();

module.exports = { scaffold, extractFloorGuard, render, parseArgs };

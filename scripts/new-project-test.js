#!/usr/bin/env node

'use strict';

// Tests for scripts/new-project.js and the check scripts it puts into a new project
// (templates/greenfield/scripts/). Each test scaffolds into a fresh temp directory and
// runs the generated scripts there, with real git where they need it.

const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { spawnSync } = require('node:child_process');
const { after, test } = require('node:test');

const { scaffold, extractFloorGuard, parseArgs } = require('./new-project.js');

const ROOT = path.resolve(__dirname, '..');
const temps = [];
after(() => { for (const t of temps) fs.rmSync(t, { recursive: true, force: true }); });

function fresh(name = 'demo-app') {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'new-project-'));
  temps.push(dir);
  return path.join(dir, name);
}
function walk(dir) {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) => {
    const p = path.join(dir, e.name);
    return e.isDirectory() ? (e.name === '.git' ? [] : walk(p)) : [p];
  });
}
function run(cwd, cmd, args) {
  return spawnSync(cmd, args, { cwd, encoding: 'utf8' });
}
function git(cwd, ...args) {
  const r = run(cwd, 'git', ['-c', 'user.name=t', '-c', 'user.email=t@example.com', ...args]);
  assert.equal(r.status, 0, r.stderr);
  return r.stdout;
}

test('scaffolds every template file, dotfiles included, and fills the placeholders', () => {
  const dest = fresh();
  const result = scaffold(dest, { name: 'Demo App', today: '2026-01-02' });
  const files = walk(dest).map((f) => path.relative(dest, f).split(path.sep).join('/'));
  for (const f of [
    'AGENTS.md', 'CLAUDE.md', 'CONSTRAINTS.md', '.gitignore', '.env.example',
    '.pre-commit-config.yaml', '.claude/settings.json', '.github/workflows/ci.yml',
    'docs/working-agreements.md', 'docs/spec-template.md', 'docs/decisions/ADR-001-record-architecture-decisions.md',
    'scripts/check-docs.mjs', 'scripts/pr-size.mjs', 'scripts/local-ci.mjs',
    'scripts/floor-guard.mjs', 'scripts/quality-gate.mjs',
  ]) {
    assert.ok(files.includes(f), `missing ${f}`);
  }
  assert.equal(result.files.length, files.length);
  for (const f of walk(dest)) {
    const text = fs.readFileSync(f, 'utf8');
    assert.doesNotMatch(text, /\{\{(PROJECT_NAME|TODAY)\}\}/, f);
    assert.doesNotMatch(text, /template-note/, f);
  }
  assert.match(fs.readFileSync(path.join(dest, 'AGENTS.md'), 'utf8'), /^# Demo App: rules/);
  assert.match(fs.readFileSync(path.join(dest, 'CLAUDE.md'), 'utf8'), /^@AGENTS\.md/);
  assert.match(fs.readFileSync(path.join(dest, 'docs/decisions/ADR-001-record-architecture-decisions.md'), 'utf8'), /2026-01-02/);
  JSON.parse(fs.readFileSync(path.join(dest, '.claude/settings.json'), 'utf8'));
});

test('the project name defaults to the destination folder', () => {
  const dest = fresh('shop-api');
  assert.equal(scaffold(dest).name, 'shop-api');
});

test('refuses a destination that is not empty, and writes nothing', () => {
  const dest = fresh();
  fs.mkdirSync(dest);
  fs.writeFileSync(path.join(dest, 'keep.txt'), 'mine');
  assert.throws(() => scaffold(dest), (e) => e.exitCode === 1);
  assert.deepEqual(fs.readdirSync(dest), ['keep.txt']);
});

test('the floor guard is the skill reference, unchanged, and every script parses', () => {
  const dest = fresh();
  scaffold(dest);
  const ref = fs.readFileSync(path.join(ROOT, 'skills/constraint-driven-development/references/floor-guard.md'), 'utf8');
  assert.equal(fs.readFileSync(path.join(dest, 'scripts/floor-guard.mjs'), 'utf8'), extractFloorGuard(ref));
  assert.equal(
    fs.readFileSync(path.join(dest, 'scripts/quality-gate.mjs'), 'utf8'),
    fs.readFileSync(path.join(ROOT, 'skills/constraint-driven-development/scripts/quality-gate.mjs'), 'utf8'),
  );
  for (const s of fs.readdirSync(path.join(dest, 'scripts'))) {
    const r = run(dest, process.execPath, ['--check', path.join('scripts', s)]);
    assert.equal(r.status, 0, `${s}: ${r.stderr}`);
  }
});

test('extractFloorGuard needs exactly one js block', () => {
  assert.throws(() => extractFloorGuard('no code here'), /found 0/);
  assert.throws(() => extractFloorGuard('```js\na\n```\n```js\nb\n```\n'), /found 2/);
  assert.equal(extractFloorGuard('text\n```js\nconst a = 1;\n```\n'), 'const a = 1;\n');
});

test('parseArgs rejects a missing destination and unknown options', () => {
  assert.throws(() => parseArgs([]), /missing/);
  assert.throws(() => parseArgs(['x', '--bogus']), /unknown option/);
  assert.deepEqual(parseArgs(['x', '--name', 'Y']), { dest: 'x', name: 'Y' });
});

const SPEC = (status, boxes) => `# Spec: login\n\n## Status\n${status}\n\n## Acceptance Criteria\n${boxes}\n\n## Out of Scope\n- [ ] not gated\n`;

test('check-docs: a clean scaffold passes', () => {
  const dest = fresh();
  scaffold(dest);
  const r = run(dest, process.execPath, ['scripts/check-docs.mjs']);
  assert.equal(r.status, 0, r.stdout + r.stderr);
});

test('check-docs: the Done gate fails a bare unticked box and accepts an accounted one', () => {
  const dest = fresh();
  scaffold(dest);
  const done = '[x] Spec  [x] In Progress  [x] Testing  [x] Done  [ ] Cancelled';
  fs.writeFileSync(path.join(dest, 'SPEC-login.md'), SPEC(done, '- [x] signs in\n- [ ] lockout after 5 tries'));
  let r = run(dest, process.execPath, ['scripts/check-docs.mjs']);
  assert.equal(r.status, 1);
  assert.match(r.stdout, /SPEC-login\.md:8: Done is ticked/);
  assert.doesNotMatch(r.stdout, /not gated/);

  fs.writeFileSync(path.join(dest, 'SPEC-login.md'), SPEC(done, '- [x] signs in\n- [ ] lockout\n  not done: moved to open-items, "Lockout"'));
  r = run(dest, process.execPath, ['scripts/check-docs.mjs']);
  assert.equal(r.status, 0, r.stdout);
});

test('check-docs: status order, a cancellation reason and the bare-line format', () => {
  const dest = fresh();
  scaffold(dest);
  const specs = path.join(dest, 'docs/specs');
  fs.writeFileSync(path.join(specs, 'a.md'), SPEC('[ ] Spec  [x] In Progress  [ ] Testing  [ ] Done', ''));
  fs.writeFileSync(path.join(specs, 'b.md'), SPEC('[x] Spec  [ ] In Progress  [ ] Testing  [ ] Done  [x] Cancelled', ''));
  fs.writeFileSync(path.join(specs, 'c.md'), SPEC('- [x] Spec  [ ] In Progress  [ ] Testing  [ ] Done', ''));
  fs.writeFileSync(path.join(specs, 'd.md'), SPEC('[x] Spec  [ ] In Progress  [ ] Testing  [ ] Done  [x] Cancelled', '') + '\n**Cancelled:** superseded by SPEC-sso.md\n');
  const r = run(dest, process.execPath, ['scripts/check-docs.mjs']);
  assert.equal(r.status, 1);
  assert.match(r.stdout, /a\.md:4: "In Progress" is ticked but "Spec" is not/);
  assert.match(r.stdout, /b\.md:4: Cancelled is ticked with no/);
  assert.match(r.stdout, /c\.md:4: the line under "## Status"/);
  assert.doesNotMatch(r.stdout, /d\.md/);
});

test('check-docs: a retired term fails a current-state doc, not a spec or a stale-ok line', () => {
  const dest = fresh();
  scaffold(dest);
  fs.appendFileSync(path.join(dest, 'docs/retired-terms.txt'), '\\bwebpack\\b   # replaced by vite\n');
  fs.appendFileSync(path.join(dest, 'docs/architecture.md'), '\nWe bundle with webpack.\n');
  fs.appendFileSync(path.join(dest, 'docs/coding-style.md'), '\nThe old webpack config is gone. stale-ok: history\n');
  fs.writeFileSync(path.join(dest, 'SPEC-vite.md'), '# Spec: move from webpack to vite\n');
  const r = run(dest, process.execPath, ['scripts/check-docs.mjs']);
  assert.equal(r.status, 1);
  const hits = r.stdout.split('\n').filter((l) => /names a retired term/.test(l));
  assert.equal(hits.length, 1, r.stdout);
  assert.match(hits[0], /docs\/architecture\.md:/);
});

test('pr-size reports over the limit and never fails', () => {
  const dest = fresh();
  scaffold(dest);
  git(dest, 'init', '-q', '-b', 'main');
  git(dest, 'add', '-A');
  git(dest, 'commit', '-qm', 'scaffold');
  git(dest, 'checkout', '-qb', 'feat/x');
  fs.mkdirSync(path.join(dest, 'src'));
  fs.writeFileSync(path.join(dest, 'src/app.js'), Array.from({ length: 320 }, (_, i) => `export const v${i} = ${i};`).join('\n') + '\n');
  fs.mkdirSync(path.join(dest, 'tests'));
  fs.writeFileSync(path.join(dest, 'tests/app.test.js'), 'test();\n');
  const r = run(dest, process.execPath, ['scripts/pr-size.mjs', '--base', 'main']);
  assert.equal(r.status, 0, r.stderr);
  assert.match(r.stdout, /Size: 320 lines of app code/);
  assert.match(r.stdout, /\| tests \| \+1 \|/);
  assert.match(r.stdout, /over 300/);
});

test('pr-size exits 2 when it cannot find a merge base', () => {
  const dest = fresh();
  scaffold(dest);
  git(dest, 'init', '-q', '-b', 'main');
  git(dest, 'add', '-A');
  git(dest, 'commit', '-qm', 'scaffold');
  const r = run(dest, process.execPath, ['scripts/pr-size.mjs', '--base', 'no-such-ref']);
  assert.equal(r.status, 2);
});

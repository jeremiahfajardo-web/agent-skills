#!/usr/bin/env node
// local-ci.mjs: one command that runs every CI check that can run on this machine, and
// prints what it did NOT cover, so nobody assumes a check ran when it did not.
//
// Why: docs/working-agreements.md, "Gates run locally first". CI is the backstop, not
// the feedback loop. A check you can only see in CI is one you learn about too late.
//
// Usage: node scripts/local-ci.mjs [--base <ref>]   (default origin/main)
// Exit: 0 every check that ran passed, 1 a check failed, 2 a check could not run.
//
// ── Fill in STACK_CHECKS when the stack is chosen ────────────────────────────────
// One entry per command in CONSTRAINTS.md's "Checked by" column that runs locally.
// Keep the two in step: CONSTRAINTS.md is the source of truth, this list mirrors it.
const STACK_CHECKS = [
  // ['lint',        'npm', ['run', 'lint']],
  // ['types',       'npx', ['tsc', '--noEmit']],
  // ['unit tests',  'npm', ['test']],
  // ['lint',        'ruff', ['check', '.']],
  // ['format',      'ruff', ['format', '--check', '.']],
  // ['unit tests',  'pytest', ['tests/unit', '-q']],
];
// ─────────────────────────────────────────────────────────────────────────────────

import { spawnSync } from 'node:child_process';
import { existsSync } from 'node:fs';

const base = (() => {
  const i = process.argv.indexOf('--base');
  return i > -1 ? process.argv[i + 1] : 'origin/main';
})();
const onPath = (cmd) => {
  const r = spawnSync(process.platform === 'win32' ? 'where' : 'which', [cmd], { stdio: 'ignore' });
  return r.status === 0;
};

const checks = [
  ['docs (spec status, Done gate, retired terms)', 'node', ['scripts/check-docs.mjs']],
  ...(existsSync('scripts/floor-guard.mjs')
    ? [['floor guard (no weakened bar)', 'node', ['scripts/floor-guard.mjs', '--base', base]]]
    : []),
  ['PR size (report only)', 'node', ['scripts/pr-size.mjs', '--base', base]],
  ...STACK_CHECKS,
];
const notCovered = [
  'the code review itself, and its "## Code review" record in the PR description (CI checks the record exists)',
  'the live smoke test in the spec (by hand, on the running app)',
];
if (!existsSync('scripts/floor-guard.mjs')) notCovered.push('floor guard: scripts/floor-guard.mjs is missing');
if (STACK_CHECKS.length === 0) notCovered.push('lint, types and tests: STACK_CHECKS in this file is empty');
if (onPath('gitleaks')) checks.push(['secret scan', 'gitleaks', ['dir', '.', '--redact', '--no-banner']]);
else notCovered.push('secret scan: gitleaks is not on PATH (the pre-commit hook and CI still run it)');
if (onPath('osv-scanner')) checks.push(['dependency audit', 'osv-scanner', ['scan', 'source', '-r', '.']]);
else notCovered.push('dependency audit: osv-scanner is not on PATH (CI runs it)');
notCovered.push('Semgrep: needs Docker or a Semgrep install and the network (CI runs it on every PR)');

let worst = 0;
const results = [];
for (const [name, cmd, args] of checks) {
  console.log(`\n── ${name}: ${cmd} ${args.join(' ')}`);
  const r = spawnSync(cmd, args, { stdio: 'inherit', shell: process.platform === 'win32' && cmd !== 'node' });
  // Our own scripts exit 2 when they could not judge; another tool's codes are its own,
  // so for those any non-zero is a failure. osv-scanner exits 128 when there is nothing
  // to scan yet (no lockfile), which is not a failure.
  let verdict = 'pass';
  if (r.error || (cmd === 'node' && r.status === 2)) verdict = 'COULD NOT RUN';
  else if (r.status !== 0 && !(cmd === 'osv-scanner' && r.status === 128)) verdict = 'FAIL';
  results.push([name, verdict]);
  if (verdict === 'COULD NOT RUN') worst = 2;
  else if (verdict === 'FAIL') worst = Math.max(worst, 1);
}

console.log('\n══ local-ci summary');
for (const [name, verdict] of results) console.log(`  ${verdict.padEnd(13)} ${name}`);
console.log('\nNot covered by this run:');
for (const n of notCovered) console.log('  - ' + n);
process.exit(worst);

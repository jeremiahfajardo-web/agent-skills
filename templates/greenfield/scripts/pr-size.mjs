#!/usr/bin/env node
// pr-size.mjs: counts the lines a change adds and removes, with app code, tests, docs
// and lockfiles apart. It REPORTS and never fails a change for its size: over the
// limit (default 300 lines of app code) it prints a notice.
//
// Why: docs/working-agreements.md, "PR size". A spec's `## Slices` table estimates
// each PR's app code before the build; this gives the actual count, so the PR's
// `Size:` line can set it beside the estimate. The size is decided when the spec
// divides its slices, so that is where the rule acts, not in CI.
//
// What counts as app code: everything that is not a test, a doc or a lockfile.
// JSON, workflow YAML and migrations count; they are code someone has to review.
//
// Usage: node scripts/pr-size.mjs [--base <ref>] [--limit <n>]
//   --base  defaults to origin/main. The count is from the merge base to the working
//           tree, untracked files included, so it works before the first commit too.
//           In CI on a pull_request, pass --base HEAD^1 (HEAD is the merge commit).
// Exit: 0 reported, 2 could not count.
import { execFileSync } from 'node:child_process';
import { appendFileSync, readFileSync } from 'node:fs';

const arg = (name, dflt) => {
  const i = process.argv.indexOf(name);
  return i > -1 ? process.argv[i + 1] : dflt;
};
const base = arg('--base', 'origin/main');
const limit = Number(arg('--limit', '300'));
const git = (args) => {
  try { return execFileSync('git', args, { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] }); }
  catch { return null; }
};
const bail = (msg) => { console.error('pr-size: ' + msg); process.exit(2); };

const top = git(['rev-parse', '--show-toplevel'])?.trim();
if (!top) bail('not inside a git work tree');
process.chdir(top);
const mergeBase = git(['merge-base', base, 'HEAD'])?.trim();
if (!mergeBase) bail(`no merge base with ${base} (shallow clone, or no such ref?)`);

const TEST = /(^|\/)(tests?|__tests__|spec|e2e|cypress|playwright|browser-checks|fixtures)\/|\.(test|spec)\.[cm]?[jt]sx?$|(^|\/)test_[^/]*\.py$|_test\.(py|go)$|Test\.(java|kt|cs)$/;
const DOC = /\.(md|mdx|rst|txt|adoc)$|(^|\/)docs\//;
const LOCK = /(^|\/)(package-lock\.json|npm-shrinkwrap\.json|pnpm-lock\.yaml|yarn\.lock|bun\.lockb?|poetry\.lock|uv\.lock|Pipfile\.lock|Cargo\.lock|go\.sum|Gemfile\.lock|composer\.lock|packages\.lock\.json)$/;
const kind = (f) => (LOCK.test(f) ? 'lockfiles' : TEST.test(f) ? 'tests' : DOC.test(f) ? 'docs' : 'app code');

const totals = { 'app code': [0, 0], tests: [0, 0], docs: [0, 0], lockfiles: [0, 0] };
const appFiles = [];
// --no-renames: a move counts as the lines it removes and adds, and every path is plain.
const numstat = git(['diff', '--numstat', '--no-renames', mergeBase, '--']);
if (numstat === null) bail('could not diff against ' + mergeBase);
for (const line of numstat.split('\n').filter(Boolean)) {
  const [add, del, ...rest] = line.split('\t');
  if (add === '-') continue; // binary
  const file = rest.join('\t');
  const k = kind(file);
  totals[k][0] += Number(add);
  totals[k][1] += Number(del);
  if (k === 'app code') appFiles.push([file, Number(add) + Number(del)]);
}
const untracked = git(['ls-files', '--others', '--exclude-standard']);
if (untracked === null) bail('could not list untracked files');
for (const file of untracked.split('\n').filter(Boolean)) {
  let n;
  try {
    const text = readFileSync(file, 'utf8');
    if (text.includes('\0')) continue; // binary
    n = text.split('\n').length - (text.endsWith('\n') ? 1 : 0);
  } catch { continue; }
  const k = kind(file);
  totals[k][0] += n;
  if (k === 'app code') appFiles.push([file, n]);
}

const app = totals['app code'][0] + totals['app code'][1];
const rows = Object.entries(totals).map(([k, [a, d]]) => `| ${k} | +${a} | -${d} | ${a + d} |`);
const out = [
  `### Size: ${app} lines of app code (limit ${limit})`,
  '',
  '| Kind | Added | Removed | Total |',
  '|---|---|---|---|',
  ...rows,
  '',
  appFiles.length ? 'App code by file: ' + appFiles.sort((x, y) => y[1] - x[1]).slice(0, 10).map(([f, n]) => `\`${f}\` ${n}`).join(', ') : 'No app code changed.',
].join('\n');
console.log(out);
if (process.env.GITHUB_STEP_SUMMARY) appendFileSync(process.env.GITHUB_STEP_SUMMARY, out + '\n');
if (app > limit) {
  const msg = `${app} lines of app code, over ${limit}. Split it, or say in the spec's Slices row what holds it together.`;
  console.log(process.env.GITHUB_ACTIONS ? `::notice title=PR size::${msg}` : 'pr-size: ' + msg);
}

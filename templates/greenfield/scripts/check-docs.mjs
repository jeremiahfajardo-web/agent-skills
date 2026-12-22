#!/usr/bin/env node
// check-docs.mjs: the documentation gates no test can fail.
//
//   1. Spec status.  A spec's `## Status` line reads
//        [ ] Spec  [ ] In Progress  [ ] Testing  [ ] Done  [ ] Cancelled
//      (Cancelled optional). The four progress boxes tick in order. A ticked
//      Cancelled needs a line starting `**Cancelled:**` with the reason.
//   2. Done gate.  On a spec with Done ticked, every unticked box under Acceptance
//      Criteria, Success Criteria, Open Questions or Security Review carries a written
//      account: `N/A`, `deferred`, `superseded`, `out of scope`, `open-items` or
//      `not done:` on its line or an indented line under it. Checks that a reason was
//      WRITTEN, not that it is a good one: that stays the reviewer's judgment.
//   3. Retired terms.  Each line of docs/retired-terms.txt is a regular expression for
//      a value the project no longer uses. Current-state docs must not name it. Specs
//      and ADRs are historical records and are not read. A line holding `stale-ok:`
//      with a reason is allowed.
//
// Why: docs/working-agreements.md, "Spec status", "Re-review the spec before Done"
// and "Retiring a named value". A stale sentence throws nothing, so nothing else
// catches it.
//
// Usage: node scripts/check-docs.mjs [--root <dir>]
// Exit: 0 clean, 1 at least one finding, 2 could not run. Never read 2 as 0.
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { join, relative, sep } from 'node:path';

const argRoot = (() => {
  const i = process.argv.indexOf('--root');
  return i > -1 ? process.argv[i + 1] : process.cwd();
})();
if (!argRoot || !existsSync(argRoot)) {
  console.error('check-docs: no such root: ' + argRoot);
  process.exit(2);
}
const root = argRoot;
const rel = (p) => relative(root, p).split(sep).join('/');

const walk = (dir) => {
  if (!existsSync(dir)) return [];
  return readdirSync(dir).flatMap((name) => {
    if (name === 'node_modules' || name === '.git') return [];
    const p = join(dir, name);
    return statSync(p).isDirectory() ? walk(p) : [p];
  });
};
const md = (files) => files.filter((f) => f.endsWith('.md'));

// Where specs live: the agent-skills pipeline's paths (SPEC.md, SPEC-<change>.md,
// docs/SPEC.md, spec/) plus the archive of Done specs (docs/specs/).
const rootFiles = readdirSync(root).filter((n) => /^SPEC(-.+)?\.md$/.test(n)).map((n) => join(root, n));
const specFiles = [
  ...rootFiles,
  ...(existsSync(join(root, 'docs', 'SPEC.md')) ? [join(root, 'docs', 'SPEC.md')] : []),
  ...md(walk(join(root, 'spec'))),
  ...md(walk(join(root, 'docs', 'specs'))).filter((f) => !f.endsWith('README.md')),
];

const findings = [];
const report = (file, line, msg) => findings.push(`${rel(file)}:${line}: ${msg}`);

const STAGES = ['Spec', 'In Progress', 'Testing', 'Done'];
const STATUS_RE = /^\[( |x|X)\] Spec\s+\[( |x|X)\] In Progress\s+\[( |x|X)\] Testing\s+\[( |x|X)\] Done(?:\s+\[( |x|X)\] Cancelled)?\s*$/;
const GATED = /^#{2,3}\s+(Acceptance Criteria|Success Criteria|Open Questions|Security Review)\b/i;
const ACCOUNTED = /\bN\/A\b|\bdeferred\b|\bsuperseded\b|\bout of scope\b|open-items|\bnot done:/i;

let specsWithStatus = 0;
for (const file of specFiles) {
  const lines = readFileSync(file, 'utf8').split(/\r?\n/);
  const at = lines.findIndex((l) => /^##\s+Status\s*$/.test(l));
  if (at < 0) continue; // a spec without the lifecycle sections is not linted
  specsWithStatus++;
  let s = at + 1;
  while (s < lines.length && !lines[s].trim()) s++;
  const m = STATUS_RE.exec((lines[s] || '').trim());
  if (!m) {
    report(file, s + 1, 'the line under "## Status" is not "[ ] Spec  [ ] In Progress  [ ] Testing  [ ] Done  [ ] Cancelled" (a bare line, not a list item)');
    continue;
  }
  const ticked = m.slice(1, 5).map((b) => b !== ' ');
  const last = ticked.lastIndexOf(true);
  for (let i = 0; i < last; i++) {
    if (!ticked[i]) report(file, s + 1, `"${STAGES[last]}" is ticked but "${STAGES[i]}" is not: stages tick in order`);
  }
  const cancelled = m[5] !== undefined && m[5] !== ' ';
  if (cancelled && !lines.some((l) => /^\*\*Cancelled:\*\*\s*\S/.test(l))) {
    report(file, s + 1, 'Cancelled is ticked with no "**Cancelled:** <reason>" line');
  }
  if (!ticked[3]) continue;

  // Done gate.
  let inGated = false;
  for (let i = 0; i < lines.length; i++) {
    const l = lines[i];
    if (/^#{1,2}\s/.test(l) || /^###\s/.test(l)) {
      if (GATED.test(l)) inGated = true;
      else if (/^#{1,2}\s/.test(l)) inGated = false; // a ### keeps its ## section
    }
    if (!inGated) continue;
    const box = /^(\s*)[-*] \[ \] (.*)$/.exec(l);
    if (!box) continue;
    let text = box[2];
    for (let j = i + 1; j < lines.length; j++) {
      const next = lines[j];
      if (!next.trim() || !/^\s/.test(next) || /^\s*[-*] \[[ xX]\]/.test(next)) break;
      if (next.match(/^\s*/)[0].length <= box[1].length) break;
      text += ' ' + next.trim();
    }
    if (!ACCOUNTED.test(text)) {
      report(file, i + 1, 'Done is ticked but this box is neither ticked nor accounted for (N/A, deferred, superseded, out of scope, open-items, not done:)');
    }
  }
}

// Retired terms.
const termsFile = join(root, 'docs', 'retired-terms.txt');
let terms = [];
if (existsSync(termsFile)) {
  const raw = readFileSync(termsFile, 'utf8').split(/\r?\n/);
  raw.forEach((line, i) => {
    const t = line.replace(/\s+#\s.*$/, '').trim();
    if (!t || t.startsWith('#')) return;
    try {
      terms.push({ re: new RegExp(t), src: t });
    } catch (e) {
      console.error(`check-docs: docs/retired-terms.txt:${i + 1}: not a valid regular expression: ${t}`);
      process.exit(2);
    }
  });
}
const historical = (p) => /^(docs\/(specs|decisions)\/|spec\/|SPEC(-.+)?\.md$|docs\/SPEC\.md$|docs\/retired-terms\.txt$|CHANGELOG\.md$)/.test(rel(p));
const currentDocs = [
  ...['AGENTS.md', 'CLAUDE.md', 'README.md', 'CONSTRAINTS.md'].map((n) => join(root, n)).filter(existsSync),
  ...md(walk(join(root, 'docs'))),
  ...md(walk(join(root, '.claude'))),
].filter((p) => !historical(p));
for (const file of terms.length ? currentDocs : []) {
  readFileSync(file, 'utf8').split(/\r?\n/).forEach((l, i) => {
    if (/stale-ok:\s*\S/.test(l)) return;
    for (const t of terms) {
      if (t.re.test(l)) report(file, i + 1, `names a retired term (/${t.src}/): state the current value, or mark the line "stale-ok: <why>"`);
    }
  });
}

console.log(`check-docs: ${specsWithStatus} spec(s) with a Status line, ${terms.length} retired term(s) over ${terms.length ? currentDocs.length : 0} current-state doc(s)`);
for (const f of findings) console.log('  ' + f);
if (findings.length) {
  console.log(`check-docs: ${findings.length} finding(s)`);
  process.exit(1);
}
console.log('check-docs: clean');

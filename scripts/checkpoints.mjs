// Shows the result of every checkpoint from a Playwright JSON report
// and compares it with the baseline (27 pass / 5 fail on the unchanged app).
// Usage: node scripts/checkpoints.mjs [path to JSON report] [project]
//   node scripts/checkpoints.mjs results/results.json case1
import { readFileSync } from 'node:fs';

const file = process.argv[2] ?? 'results/results.json';
const project = process.argv[3]; // optional: case1 or case2

// Number of checkpoints per test case (test basis, 32 in total)
const CHECKPOINTS = { 1: 3, 2: 1, 3: 1, 4: 1, 5: 2, 6: 3, 7: 1, 8: 2,
  9: 3, 10: 3, 11: 2, 12: 2, 13: 2, 14: 3, 15: 2, 16: 1 };
// Checkpoints that fail on the unchanged app (known defects)
const KNOWN_DEFECTS = { 'TC-5 CP2': 'DEF-2', 'TC-6 CP1': 'DEF-5', 'TC-8 CP2': 'DEF-3',
  'TC-14 CP3': 'DEF-1', 'TC-16 CP1': 'DEF-4' };

const report = JSON.parse(readFileSync(file, 'utf8'));
const specsOf = (suite) => [...(suite.specs ?? []), ...(suite.suites ?? []).flatMap(specsOf)];

const results = {}; // 'TC-5 CP2' -> { status, error }
const seenTests = new Set();
for (const spec of report.suites.flatMap(specsOf)) {
  const tc = spec.file.match(/tc-0*(\d+)/i)?.[1];   // TC number from the FILE name
  if (!tc) continue;
  for (const t of spec.tests) {
    if (project && t.projectName !== project) continue;
    seenTests.add(Number(tc));
    const run = t.results.at(-1);
    for (const step of run?.steps ?? []) {
      const cp = step.title.match(/^CP\s*(\d+)/i)?.[1];
      if (!cp) continue;
      const firstLine = step.error?.message?.split('\n').find((l) => l.trim()) ?? '';
      results[`TC-${tc} CP${cp}`] = {
        status: step.error ? 'Fail' : 'Pass',
        error: firstLine.replace(/\x1b\[[0-9;]*m/g, '').trim(),
      };
    }
  }
}

const rows = [];
let pass = 0, fail = 0, blocked = 0, unexpected = 0;
for (const [tc, count] of Object.entries(CHECKPOINTS)) {
  for (let cp = 1; cp <= count; cp++) {
    const key = `TC-${tc} CP${cp}`;
    let status = results[key]?.status;
    if (!status) status = seenTests.has(Number(tc)) ? 'Blocked' : 'Not run';
    const expected = KNOWN_DEFECTS[key] ? 'Fail' : 'Pass';
    const ok = status === expected; // the baseline has no blocked checkpoints
    if (status === 'Pass') pass++; else if (status === 'Fail') fail++; else if (status === 'Blocked') blocked++;
    if (!ok) unexpected++;
    rows.push([key, status, expected + (KNOWN_DEFECTS[key] ? ` (${KNOWN_DEFECTS[key]})` : ''),
      ok ? 'OK' : '<-- CHECK', results[key]?.error ?? '']);
  }
}

const widths = [10, 8, 15, 10];
console.log(['Checkpoint', 'Result', 'Expected', 'Match', 'First error line']
  .map((h, i) => h.padEnd(widths[i] ?? 0)).join(' '));
for (const r of rows) console.log(r.map((c, i) => String(c).padEnd(widths[i] ?? 0)).join(' '));
for (const key of Object.keys(results))
  if (!rows.some((r) => r[0] === key)) console.log(`Extra step not in the test basis: ${key}`);
console.log(`\nPass ${pass} | Fail ${fail} | Blocked ${blocked} | Baseline: Pass 27 | Fail 5`);
console.log(unexpected === 0 ? 'All checkpoints match the baseline.'
  : `${unexpected} checkpoint(s) differ from the baseline: look at the rows marked <-- CHECK.`);

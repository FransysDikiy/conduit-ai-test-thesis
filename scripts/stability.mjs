// Stability analysis: reads all JSON reports in a folder (one per run) and shows,
// for every checkpoint, how many runs it passed and failed (blocked counts as fail).
// Usage: node scripts/stability.mjs results/stability/case1
import { readFileSync, readdirSync } from 'node:fs';
import path from 'node:path';

const dir = process.argv[2];
if (!dir) { console.log('Usage: node scripts/stability.mjs results/stability/<case>'); process.exit(1); }

const CHECKPOINTS = { 1: 3, 2: 1, 3: 1, 4: 1, 5: 2, 6: 3, 7: 1, 8: 2,
  9: 3, 10: 3, 11: 2, 12: 2, 13: 2, 14: 3, 15: 2, 16: 1 };
const KNOWN_DEFECTS = { 'TC-5 CP2': 'DEF-2', 'TC-6 CP1': 'DEF-5', 'TC-8 CP2': 'DEF-3',
  'TC-14 CP3': 'DEF-1', 'TC-16 CP1': 'DEF-4' };

const files = readdirSync(dir).filter((f) => f.endsWith('.json')).sort();
const specsOf = (s) => [...(s.specs ?? []), ...(s.suites ?? []).flatMap(specsOf)];

const counts = {};    // 'TC-5 CP2' -> { pass, fail, blocked }
const durations = []; // seconds per run
for (const key of Object.entries(CHECKPOINTS).flatMap(([tc, n]) =>
  Array.from({ length: n }, (_, i) => `TC-${tc} CP${i + 1}`))) counts[key] = { pass: 0, fail: 0, blocked: 0, notrun: 0 };

for (const file of files) {
  const report = JSON.parse(readFileSync(path.join(dir, file), 'utf8'));
  durations.push((report.stats?.duration ?? 0) / 1000);
  const seen = {};
  const testsRun = new Set();
  for (const spec of report.suites.flatMap(specsOf)) {
    const tc = spec.file.match(/tc-0*(\d+)/i)?.[1];
    if (!tc) continue;
    testsRun.add(tc);
    for (const t of spec.tests) {
      const run = t.results.at(-1);
      for (const step of run?.steps ?? []) {
        const cp = step.title.match(/^CP\s*(\d+)/i)?.[1];
        if (cp) seen[`TC-${tc} CP${cp}`] = step.error ? 'fail' : 'pass';
      }
    }
  }
  for (const key of Object.keys(counts)) {
    const tc = key.match(/TC-(\d+)/)[1];
    counts[key][seen[key] ?? (testsRun.has(tc) ? 'blocked' : 'notrun')]++;
  }
}

const runs = files.length;
const groups = { stable: [], knownDefect: [], broken: [], flaky: [] };
console.log(`Runs: ${runs}\n`);
console.log('Checkpoint  Pass  Fail  Blocked  Result');
for (const [key, c] of Object.entries(counts)) {
  const failLike = c.fail + c.blocked;
  let result;
  if (c.notrun === runs) { result = 'not run'; }
  else if (failLike === 0) { result = 'stable pass'; groups.stable.push(key); }
  else if (c.pass === 0 && KNOWN_DEFECTS[key]) { result = `known defect (${KNOWN_DEFECTS[key]})`; groups.knownDefect.push(key); }
  else if (c.pass === 0) { result = 'BROKEN TEST (fails every run)'; groups.broken.push(key); }
  else { result = 'FLAKY'; groups.flaky.push(key); }
  console.log(`${key.padEnd(10)}  ${String(c.pass).padStart(4)}  ${String(c.fail).padStart(4)}  ${String(c.blocked).padStart(7)}  ${result}`);
}

const avg = durations.reduce((a, b) => a + b, 0) / (durations.length || 1);
console.log(`\nStable passes: ${groups.stable.length} | Known defects: ${groups.knownDefect.length} | Broken: ${groups.broken.length} | Flaky: ${groups.flaky.length}`);
if (groups.flaky.length) console.log(`Flaky checkpoints: ${groups.flaky.join(', ')}`);
if (groups.broken.length) console.log(`Broken checkpoints: ${groups.broken.join(', ')}`);
console.log(`Run time: average ${avg.toFixed(1)} s, min ${Math.min(...durations).toFixed(1)} s, max ${Math.max(...durations).toFixed(1)} s`);

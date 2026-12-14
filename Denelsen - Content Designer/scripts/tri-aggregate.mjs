// Turns the public Title II Readiness Index data file into the small aggregate the report page uses.
//
//   node scripts/tri-aggregate.mjs path/to/readiness-results-public.json
//
// Source file: data/cycle-1/readiness-results-public.json in github.com/UncRim/title-ii-readiness-index
// (DOI 10.5281/zenodo.25128354). The maths mirrors that repo's recompute.py, so the numbers match Table 3.1 in the report.
// The page's tiles, chart and table all read src/data/tri-cycle1.json, so they cannot disagree with each other.
// No site names are involved: the public file has none.
import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const src = process.argv[2];
if (!src) { console.error('Usage: node scripts/tri-aggregate.mjs path/to/readiness-results-public.json'); process.exit(1); }
const data = JSON.parse(readFileSync(src, 'utf8'));
const rows = data.results;
const ok = rows.filter((r) => r.status === 'ok');

const GROUPS = [
  ['public_4yr', 'Public four-year colleges', 'Four-year colleges'],
  ['public_2yr', 'Public two-year colleges', 'Two-year colleges'],
  ['city_town', 'Cities and towns', 'Cities and towns'],
  ['county', 'Counties', 'Counties'],
];
const wilson = (k, n, z = 1.959964) => {
  const p = k / n, d = 1 + (z * z) / n, c = (p + (z * z) / (2 * n)) / d;
  const h = (z * Math.sqrt((p * (1 - p)) / n + (z * z) / (4 * n * n))) / d;
  return [c - h, c + h];
};
const pct = (x) => Math.round(100 * x);

const groups = GROUPS.map(([key, label, short]) => {
  const g = ok.filter((r) => r.stratum === key);
  const failing = g.filter((r) => r.violations.length).length, tested = g.length;
  const sampled = rows.filter((r) => r.stratum === key).length, untested = sampled - tested;
  const [lo, hi] = wilson(failing, tested);
  return {
    key, label, short, sampled, tested, untested, failing,
    share: pct(failing / tested), lo: pct(lo), hi: pct(hi),
    // if every untested site had passed / had failed
    floor: pct(failing / (tested + untested)), ceiling: pct((failing + untested) / (tested + untested)),
  };
});

const failingRows = ok.filter((r) => r.violations.length);
const ruleCount = (r) => new Set(r.violations.map((v) => v.id)).size;
const counts = failingRows.map(ruleCount).sort((a, b) => a - b);
const median = counts.length % 2 ? counts[(counts.length - 1) / 2] : (counts[counts.length / 2 - 1] + counts[counts.length / 2]) / 2;
const byRule = new Map();
for (const r of failingRows) for (const id of new Set(r.violations.map((v) => v.id))) byRule.set(id, (byRule.get(id) || 0) + 1);
const topRules = [...byRule.entries()].sort((a, b) => b[1] - a[1]).slice(0, 5).map(([id, pages]) => ({ id, pages }));

const sum = (k) => groups.reduce((s, g) => s + g[k], 0);
const dates = [...new Set(rows.map((r) => r.scanned_on))].sort();
const out = {
  source: 'Title II Readiness Index, Cycle 1 (TRI-2026-01), public data DOI 10.5281/zenodo.25128354',
  scan: { dates, axe: [...new Set(ok.map((r) => r.axe_version))].join(', '), seed: data.meta.params.seed, perGroup: data.meta.params.perStratum },
  totals: { sampled: sum('sampled'), tested: sum('tested'), untested: sum('untested'), failing: sum('failing'), share: pct(sum('failing') / sum('tested')) },
  medianRulesPerFailingPage: median,
  failingWithThreeOrMoreRules: counts.filter((c) => c >= 3).length,
  failingWithSeriousOrCritical: failingRows.filter((r) => r.violations.some((v) => ['serious', 'critical'].includes(v.impact))).length,
  pagesWithReviewItems: ok.filter((r) => r.incomplete.length).length,
  topRules,
  groups,
};

// Guard: these are the figures printed in the report. If the data ever disagrees, stop.
const expect = { 'public_4yr': 55, 'public_2yr': 70, 'city_town': 67, 'county': 73 };
for (const g of groups) if (g.share !== expect[g.key]) { console.error(`Mismatch for ${g.key}: ${g.share}% vs report ${expect[g.key]}%`); process.exit(2); }
if (out.totals.failing !== 233 || out.totals.tested !== 353 || out.totals.share !== 66) { console.error('Totals do not match the report (233 of 353, 66%).'); process.exit(2); }

writeFileSync(join(dirname(fileURLToPath(import.meta.url)), '../src/data/tri-cycle1.json'), JSON.stringify(out, null, 2) + '\n');
console.log(`Wrote src/data/tri-cycle1.json: ${out.totals.failing} of ${out.totals.tested} failing (${out.totals.share}%), median ${median} rules, top rule ${topRules[0].id} (${topRules[0].pages} pages)`);
console.table(groups.map(({ short, tested, failing, share, lo, hi, floor, ceiling }) => ({ short, tested, failing, share, ci: `${lo}-${hi}`, bounds: `${floor}-${ceiling}` })));

// Scans built pages with axe-core in light and dark themes at desktop and phone widths.
//   npm i -D playwright axe-core && npx playwright install chromium   (once)
//   npm run build && npm run preview     (in another terminal)
//   npm run a11y                         (defaults to the Title II report page; pass paths to scan others)
// Prints the axe-core version and every violation. Only write "passed axe-core X with no violations on <date>" when this prints 0 for all four runs,
// and keep the sentence in src/data/cases.js (report.a11y) in step with the version and date.
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
let chromium, axeSrc;
try { ({ chromium } = await import('playwright')); axeSrc = (await import('node:fs')).readFileSync(require.resolve('axe-core/axe.min.js'), 'utf8'); }
catch { console.error('Install the tools first: npm i -D playwright axe-core && npx playwright install chromium'); process.exit(1); }

const base = process.env.BASE_URL || 'http://localhost:4173';
const paths = process.argv.slice(2).length ? process.argv.slice(2) : ['/projects/title-ii-readiness-index/'];
const browser = await chromium.launch();
let bad = 0;
for (const path of paths) for (const theme of ['light', 'dark']) for (const [name, w, h] of [['desktop', 1280, 900], ['phone', 390, 844]]) {
  const ctx = await browser.newContext({ viewport: { width: w, height: h }, colorScheme: theme });
  const page = await ctx.newPage();
  await page.addInitScript(`try{localStorage.setItem('dd-theme','${theme}')}catch(e){}`);
  await page.goto(base + path); await page.waitForTimeout(600);
  await page.addScriptTag({ content: axeSrc });
  const r = await page.evaluate(() => axe.run(document).then((x) => ({ v: x.violations.map((v) => `${v.id} (${v.impact}): ${v.nodes.map((n) => n.target.join(' ')).join(' | ')}`), ver: axe.version })));
  console.log(`${path} ${theme}/${name}: axe-core ${r.ver}, ${r.v.length} violation(s)`); r.v.forEach((l) => console.log('   ' + l)); bad += r.v.length;
  await ctx.close();
}
await browser.close();
process.exit(bad ? 1 : 0);

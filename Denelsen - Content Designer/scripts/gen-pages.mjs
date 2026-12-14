// Writes projects/<slug>/index.html for every case study in src/data/cases.js.
// Runs automatically before `dev` and `build`. Edit the content in src/data/cases.js, not the generated files.
import { mkdirSync, writeFileSync, readdirSync, readFileSync, existsSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { CASES } from '../src/data/cases.js';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const SITE = JSON.parse(readFileSync(join(root, 'site.config.json'), 'utf8'));
// Aggregate numbers for the Title II Readiness Index page (made by scripts/tri-aggregate.mjs).
const TRI = JSON.parse(readFileSync(join(root, 'src/data/tri-cycle1.json'), 'utf8'));
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const slugify = (s) => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
// Looping line-art animations for the Results cards: src/anim/<group>/<group>-result-<n>-*.svg, inlined so they follow the light/dark theme.
const ANIM = { 'katz-master-in-ai-program-page': 'katz', 'tshaped-redesigned': 'tshaped', 'higher-ed-concept': 'chapman' };
const resultArt = (slug) => {
  const group = ANIM[slug], dir = join(root, 'src/anim', group || '');
  if (!group || !existsSync(dir)) return [];
  return readdirSync(dir).filter((f) => f.endsWith('.svg')).sort().map((f) => readFileSync(join(dir, f), 'utf8').trim());
};
const words = (c) => [c.problem.join(' '), (c.results || []).flat().join(' '), c.report ? JSON.stringify(c.report) : '', JSON.stringify(c.sections), c.closing?.p ?? '', c.tagline ?? ''].join(' ').split(/\s+/).length;

const img = (a, extra = '') => `<img src="../../${esc(a.local)}" data-remote="${esc(a.remote)}" alt="${esc(a.alt)}" loading="lazy" decoding="async" onerror="if(this.dataset.remote&&this.src.indexOf(this.dataset.remote)<0)this.src=this.dataset.remote"${extra}>`;

const zoom = (inner, label) => `<button type="button" class="zoom">${inner}<span class="sr">Enlarge image: ${esc(label)}</span></button>`;


const EXT = '<svg class="mark" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6.2 4.2H3.6v8.2h8.2V9.8"/><path d="M8.4 3.6h4v4M12.2 3.8 7.2 8.8"/></svg>';
const extLink = (label, href, primary) => `<a class="btn${primary ? ' primary' : ''}" href="${esc(href)}" target="_blank" rel="noopener noreferrer">${EXT}${esc(label)}<span class="sr"> (opens in a new tab)</span></a>`;

// ---- Title II Readiness Index page: tiles, chart and table all read the same aggregate (TRI) ----
// plain-words version of a percentage, for readers who think in fractions
const plain = (n) => (n > 50 && n <= 58 ? 'just over half' : n >= 59 && n <= 62 ? 'about 3 in 5' : n >= 63 && n <= 68 ? 'about 2 in 3' : n >= 69 && n <= 71 ? '7 in 10' : n >= 72 && n <= 77 ? 'almost 3 in 4' : `${n} in 100`);
const cap1 = (t) => t.charAt(0).toUpperCase() + t.slice(1);
const rangeText = (g) => `${g.lo}% to ${g.hi}%`;
const boundsText = (g) => `${g.floor}% to ${g.ceiling}%`;

function triTiles() {
  return `<ul class="case-results tri-tiles">${TRI.groups.map((g) => `<li class="card tri-tile"><p class="tri-big">${g.share}%</p><p class="tri-plain mono">${esc(plain(g.share))}</p><h3>${esc(g.label)}</h3><p>${g.failing} of ${g.tested} tested home pages failed at least one rule.</p></li>`).join('')}</ul>`;
}

function triChart(c) {
  const cards = TRI.groups.map((g) => {
    const passing = g.tested - g.failing;
    const cells = [...Array(g.failing).fill('f'), ...Array(passing).fill('p'), ...Array(g.untested).fill('u')].map((k, n) => `<i class="${k}" style="--n:${n}"></i>`).join('');
    const sr = `${g.label}: ${g.failing} of the ${g.tested} home pages I could test failed, ${g.share}%. ${passing} passed. ${g.untested} of the ${g.sampled} sampled sites could not be tested. 95% range ${rangeText(g)}.`;
    return `<li class="gc"><p class="sr">${esc(sr)}</p><div aria-hidden="true">` +
      `<div class="gc-head"><h3>${esc(g.label)}</h3><p class="gc-num"><span data-to="${g.share}">${g.share}</span><small>%</small></p></div>` +
      `<p class="gc-plain">${esc(cap1(plain(g.share)))} failed</p>` +
      `<div class="wf-grid">${cells}</div>` +
      `<ul class="gc-stats"><li><i class="f"></i><b>${g.failing}</b> failed</li><li><i class="p"></i><b>${passing}</b> passed</li><li><i class="u"></i><b>${g.untested}</b> not tested</li></ul>` +
      `<p class="gc-range">95% range: <b>${rangeText(g)}</b></p></div></li>`;
  }).join('');
  return `<figure class="tri" id="tri-chart" aria-labelledby="tri-cap">
        <figcaption id="tri-cap"><b>Every site in the sample, one square each</b><span>Each group is 100 randomly drawn sites. A filled square is a home page that failed at least one automated rule. An outlined square passed. A dashed square could not be tested.</span></figcaption>
        <div class="tri-hl" role="group" aria-label="Highlight squares" hidden><span class="tri-hl-lab" aria-hidden="true">Highlight</span><button type="button" data-h="all" aria-pressed="true">All</button><button type="button" data-h="f" aria-pressed="false"><i class="f" aria-hidden="true"></i>Failed</button><button type="button" data-h="p" aria-pressed="false"><i class="p" aria-hidden="true"></i>Passed</button><button type="button" data-h="u" aria-pressed="false"><i class="u" aria-hidden="true"></i>Not tested</button></div>
        <ul class="gc-grid" role="list">${cards}</ul>
        <p class="gc-note">The 95% range is the plausible spread for every site in that group, since I tested a sample and not all of them. The full numbers are in the table below.</p>
      </figure>`;
}

function triTable() {
  const body = TRI.groups.map((g) => `<tr><th scope="row">${esc(g.label)}</th><td>${g.tested}</td><td>${g.failing}</td><td class="tri-share" style="--v:${g.share}">${g.share}%</td><td>${rangeText(g)}</td><td>${boundsText(g)}</td></tr>`).join('');
  const t = TRI.totals;
  return `<div class="tri-scroll" role="region" aria-label="Table of the numbers behind the chart" tabindex="0"><table class="tri-table">
        <caption>Table 3.1 in the report: tested home pages with at least one automated failure. The chart above draws exactly these numbers. The last column is the range if every site that could not be tested had passed, or had failed.</caption>
        <thead><tr><th scope="col">Group</th><th scope="col">Tested</th><th scope="col">Failing</th><th scope="col">Share failing</th><th scope="col">95% range</th><th scope="col">Range counting untested sites</th></tr></thead>
        <tbody>${body}</tbody>
        <tfoot><tr><th scope="row">All four groups</th><td>${t.tested}</td><td>${t.failing}</td><td>${t.share}%</td><td>not shown</td><td>not shown</td></tr></tfoot>
      </table></div>`;
}


function startSec(c) {
  const st = c.report.start;
  return { id: 'start-here', h: st.h, html: `<section class="case-sec" id="start-here"><h2>${esc(st.h)}</h2><ul class="start-list">${st.items.map(([t, d], k) => `<li class="card start-item"><span class="where mono">${k + 1}</span><h3>${esc(t)}</h3><p>${esc(d)}${k === st.items.length - 1 ? ` <a href="${esc(st.src[1])}" target="_blank" rel="noopener noreferrer">${esc(st.src[0])}<span class="sr"> (opens in a new tab)</span></a>.` : ''}</p></li>`).join('')}</ul></section>` };
}

function rulesSec(c) {
  const r = c.report.rulesSection;
  const items = TRI.topRules.map((x) => {
    const [name, text] = r.rules[x.id] || [x.id, ''];
    const pct = Math.round((100 * x.pages) / TRI.totals.tested);
    return `<li class="rule"><div class="rule-top"><h3>${esc(name)}</h3><span class="mono">${pct}% of pages</span></div><div class="rule-bar" aria-hidden="true"><i style="--v:${pct}"></i></div><p>${esc(text)}</p><p class="rule-id mono">${x.pages} of ${TRI.totals.tested} tested pages · axe rule: ${esc(x.id)}</p></li>`;
  }).join('');
  const d = r.demo;
  return { id: 'what-failing-looks-like', h: r.h, html: `<section class="case-sec" id="what-failing-looks-like"><h2>${esc(r.h)}</h2><p class="tri-sum">${esc(r.intro)}</p><ol class="rules">${items}</ol>
      <div class="cdemo" id="cdemo" hidden><p class="cdemo-lead"><b>${esc(d.lead.split('. ')[0])}.</b> ${esc(d.lead.split('. ').slice(1).join('. '))}</p>
        <div class="cdemo-sample" aria-hidden="true"><span id="cdemo-text">${esc(d.sample)}</span></div>
        <div class="cdemo-ctl"><label for="cdemo-range">Text color, from black to light gray</label><input type="range" id="cdemo-range" min="0" max="200" value="70"></div>
        <p class="cdemo-out" role="status"><output id="cdemo-ratio" for="cdemo-range">Contrast 7.9 to 1</output> <span class="cdemo-verdict" id="cdemo-verdict">Passes</span></p></div></section>` };
}

function tableNote() {
  const g = TRI.groups.find((x) => x.key === 'county');
  return `<div class="readbox tri-how"><p><b>Table 3.1 in plain words.</b> Take counties. I could test ${g.tested} of the ${g.sampled} counties in the sample, and ${g.failing} of those failed: ${g.share}%.</p><p>Two more columns say how far to trust that. The 95% range, ${rangeText(g)}, is where the true share for all counties in the list I drew from plausibly sits, because I tested a sample and not every county. The last column asks: what if the ${g.untested} I could not test had all passed, or all failed? That gives ${boundsText(g)}.</p></div>`;
}

function reportSecs(c) {
  const r = c.report, [didSec, ...restSecs] = c.sections;
  const out = [
    startSec(c),
    { id: 'problem', h: 'Problem', html: `<section class="case-sec" id="problem"><h2>Problem</h2>${c.problem.map((t, k) => `<p${k === 0 ? ' class="lede"' : ''}>${esc(t)}</p>`).join('')}</section>` },
    section(didSec),
    { id: 'results', h: 'Results', html: `<section class="case-sec" id="results"><h2>Results</h2>${triTiles()}<p class="tri-findings">${esc(r.findings)}</p></section>` },
    rulesSec(c),
    { id: 'how-to-read-this', h: r.read.h, html: `<section class="case-sec" id="how-to-read-this"><h2>${esc(r.read.h)}</h2><div class="readbox">${r.read.p.map((t) => `<p>${esc(t)}</p>`).join('')}</div></section>` },
    { id: 'by-group', h: r.chart.h, html: `<section class="case-sec" id="by-group"><h2>${esc(r.chart.h)}</h2><p class="tri-sum">${esc(r.chart.summary)}</p>${triChart(c)}${tableNote()}${triTable()}</section>` },
    ...restSecs.map(section),
    { id: 'downloads-and-links', h: 'Downloads and links', html: `<section class="case-sec" id="downloads-and-links"><h2>Downloads and links</h2>
      <p class="tri-pre"><span class="badge">${esc(r.badge)}</span> ${esc(r.version)}. Report and data are CC BY 4.0.</p>
      <ul class="dl-list">${r.downloads.map((d) => `<li class="card"><div><h3>${esc(d.t)}</h3><p>${esc(d.d)}</p><p class="mono dl-ref">${esc(d.label)}</p></div>${extLink(d.primary ? 'Open the report' : 'Open', d.href, d.primary)}</li>`).join('')}</ul>
      <h3 class="tri-h3">Cite this</h3><p class="cite">${esc(r.cite)}</p></section>` },
    { id: 'accessibility-of-this-page', h: 'Accessibility of this page', html: `<section class="case-sec" id="accessibility-of-this-page"><h2>Accessibility of this page</h2><p>${esc(r.a11y.text.replace('{axe}', r.a11y.axe).replace('{date}', r.a11y.dateLong))}</p></section>` },
  ];
  return out;
}

function hook(c) {
  const r = c.report;
  return `<div class="hook-wrap"><p class="hook">${esc(r.hook)}</p><p class="hook-by mono">${esc(c.role)} · ${esc(r.version)}</p></div>`;
}

function hero(c) {
  const h = c.hero;
  if (h.video) {
    return `<figure class="case-hero"><video controls muted playsinline preload="metadata" poster="../../${esc(h.poster.local)}"><source src="../../${esc(h.video.local)}" type="video/mp4"><source src="${esc(h.video.remote)}" type="video/mp4"></video></figure>`;
  }
  return `<figure class="case-hero">${zoom(img(h.image, ' fetchpriority="high" loading="eager"'), h.image.alt)}</figure>`;
}

function section(s) {
  const id = slugify(s.h);
  let body = '';
  if (s.p) body += s.p.map((t) => `<p>${esc(t)}</p>`).join('');
  if (s.steps) body += `<ol class="steps">${s.steps.map(([t, d]) => `<li><b>${esc(t)}</b><span>${esc(d)}</span></li>`).join('')}</ol>`;
  if (s.list) body += `<ul class="ticks">${s.list.map((t) => `<li>${esc(t)}</li>`).join('')}</ul>`;
  if (s.defs) body += `<dl class="defs">${s.defs.map(([t, d]) => `<div><dt>${esc(t)}</dt><dd>${esc(d)}</dd></div>`).join('')}</dl>`;
  if (s.iterations) body += `<div class="iters">${s.iterations.map((it) => `<article class="card iter"><span class="where mono">Iteration ${it.n}</span><h3>${esc(it.t)}</h3><dl class="defs">${it.parts.map(([t, d]) => `<div><dt>${esc(t)}</dt><dd>${esc(d)}</dd></div>`).join('')}</dl></article>`).join('')}</div>`;
  return { id, h: s.h, html: `<section class="case-sec" id="${id}"><h2>${esc(s.h)}</h2>${body}</section>` };
}

function page(c, i) {
  const prev = CASES[(i + CASES.length - 1) % CASES.length], next = CASES[(i + 1) % CASES.length];
  const secs = c.report ? reportSecs(c) : [
    { id: 'problem', h: 'Problem', html: `<section class="case-sec" id="problem"><h2>Problem</h2>${c.problem.map((t, k) => `<p${k === 0 ? ' class="lede"' : ''}>${esc(t)}</p>`).join('')}</section>` },
    { id: 'results', h: 'Results', html: `<section class="case-sec" id="results"><h2>Results</h2><ul class="case-results">${c.results.map(([a, b], k) => { const art = resultArt(c.slug)[k]; return `<li class="card">${art ? `<div class="res-art">${art}</div>` : ''}<h3>${esc(a)}</h3><p>${esc(b)}</p></li>`; }).join('')}</ul></section>` },
    ...c.sections.map(section),
  ];
  if (c.closing) secs.push({ id: slugify(c.closing.h), h: c.closing.h, html: `<section class="case-sec" id="${slugify(c.closing.h)}"><h2>${esc(c.closing.h)}</h2><p>${esc(c.closing.p)}</p></section>` });
  if (c.gallery?.length) secs.push({ id: 'visuals', h: 'Visuals', html: `<section class="case-sec" id="visuals"><h2>Visuals</h2><div class="gallery">${c.gallery.map((g) => `<figure>${zoom(img(g), g.alt)}</figure>`).join('')}</div>${c.tagline ? `<p class="tagline">${esc(c.tagline)}</p>` : ''}</section>` });
  if (c.quote) secs.push({ id: 'kind-words', h: 'Kind words', html: `<section class="case-sec" id="kind-words"><h2>Kind words</h2><blockquote class="quote">${esc(c.quote)}</blockquote></section>` });

    return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(c.seoTitle)}</title>
<meta name="description" content="${esc(c.seoDesc)}">
<meta name="keywords" content="${esc(c.keywords)}">
<meta name="author" content="Denelsen Dandi">
<meta name="robots" content="index, follow, max-image-preview:large">
<meta name="theme-color" content="#e9ede7" media="(prefers-color-scheme: light)">
<meta name="theme-color" content="#0d1310" media="(prefers-color-scheme: dark)">
<link rel="canonical" href="__SITE_URL__/projects/${c.slug}/">
<meta property="og:type" content="article">
<meta property="og:site_name" content="Denelsen Dandi">
<meta property="og:locale" content="en_US">
<meta property="og:title" content="${esc(c.seoTitle)}">
<meta property="og:description" content="${esc(c.seoDesc)}">
<meta property="og:url" content="__SITE_URL__/projects/${c.slug}/">
<meta property="og:image" content="__SITE_URL__/og/${c.slug}.png">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="${esc(c.title)}: a case study by Denelsen Dandi, with a line-art illustration.">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:site" content="__TWITTER__">
<meta name="twitter:creator" content="__TWITTER__">
<meta name="twitter:title" content="${esc(c.seoTitle)}">
<meta name="twitter:description" content="${esc(c.seoDesc)}">
<meta name="twitter:image" content="__SITE_URL__/og/${c.slug}.png">
${c.report && SITE.analytics?.plausibleDomain ? `<script defer data-domain="${esc(SITE.analytics.plausibleDomain)}" src="https://plausible.io/js/script.js"></script>\n` : ''}<link rel="icon" href="/favicon.png" type="image/png">
<link rel="apple-touch-icon" href="/favicon.png">
<link rel="stylesheet" href="/src/style.css">
<script>try{var t=localStorage.getItem('dd-theme');if(t)document.documentElement.dataset.theme=t}catch(e){}</script>
<script type="application/ld+json">${JSON.stringify({ '@context': 'https://schema.org', '@graph': [
  c.report
    ? { '@type': 'Report', '@id': `__SITE_URL__/projects/${c.slug}/#work`, name: c.report.reportTitle, headline: c.title, description: c.seoDesc, datePublished: '2026-12-12', keywords: c.keywords, url: `__SITE_URL__/projects/${c.slug}/`, image: `__SITE_URL__/og/${c.slug}.png`, inLanguage: 'en', isAccessibleForFree: true, license: 'https://creativecommons.org/licenses/by/4.0/', identifier: 'https://doi.org/10.5281/zenodo.25128729', sameAs: c.report.downloads.map((d) => d.href), author: { '@type': 'Person', name: 'Denelsen T Dandi', jobTitle: 'Independent researcher', url: '__SITE_URL__/' } }
    : { '@type': 'CreativeWork', '@id': `__SITE_URL__/projects/${c.slug}/#work`, name: c.title, headline: c.title, description: c.seoDesc, datePublished: c.year, keywords: c.keywords, url: `__SITE_URL__/projects/${c.slug}/`, image: `__SITE_URL__/og/${c.slug}.png`, inLanguage: 'en', author: { '@id': '__SITE_URL__/#person' }, creator: { '@id': '__SITE_URL__/#person' } },
  { '@type': 'BreadcrumbList', itemListElement: [ { '@type': 'ListItem', position: 1, name: 'Home', item: '__SITE_URL__/' }, { '@type': 'ListItem', position: 2, name: 'Case studies', item: '__SITE_URL__/#library' }, { '@type': 'ListItem', position: 3, name: c.title, item: `__SITE_URL__/projects/${c.slug}/` } ] },
] })}</script>
</head>
<body id="top" data-words="${words(c)}">
<a class="skip" href="#content">Skip to content</a>
<div class="progress" aria-hidden="true"><i id="bar"></i></div>
<header class="top">
  <div class="shell">
    <a class="brand" href="../../" aria-label="denelsen/docs, home">
      <span class="logo-flip" aria-hidden="true"><span class="logo-flip-inner"><span class="logo-flip-face front"><img class="logo-mark" src="/logo.png" alt="" width="32" height="32" draggable="false"></span><span class="logo-flip-face back"><img class="logo-mark" src="/logo-portrait.webp" alt="" width="32" height="32" draggable="false"></span></span></span>
      <span>denelsen<small>/docs</small></span>
    </a>
    <nav class="main" aria-label="Sections">
      <a href="../../#practice">Practice</a><a href="../../#library" aria-current="true">Library</a><a href="../../#lab">Lab</a><a href="../../#about">About</a><a href="../../#contact">Contact</a>
    </nav>
    <span class="grow"></span>
    <button class="rope" id="theme" type="button" aria-label="Switch between light and dark. Pull the cord, or press Enter." title="Pull to switch light and dark"><span id="ropeSvg"></span></button>
  </div>
</header>

<div class="shell docs">
  <aside class="side" aria-label="Case studies">
    <p class="side-label">Library</p>
    <a href="../../#library">← All case studies</a>
    <div class="sub">${CASES.map((o) => `<a href="../${o.slug}/"${o.slug === c.slug ? ' aria-current="true"' : ''}><span>${o.id.slice(4)}</span>${esc(o.title)}</a>`).join('')}</div>
  </aside>

  <main id="content">
    <article class="case">
      <a class="case-back" href="../../#library">← All case studies</a>
      <div class="crumbs"><svg class="ic ic-folder" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M1.8 4.4a1 1 0 0 1 1-1h3l1.5 1.7h6a1 1 0 0 1 1 1v5.9a1 1 0 0 1-1 1H2.8a1 1 0 0 1-1-1z"/></svg>docs <span aria-hidden="true">/</span> <svg class="ic ic-folder" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M1.8 4.4a1 1 0 0 1 1-1h3l1.5 1.7h6a1 1 0 0 1 1 1v5.9a1 1 0 0 1-1 1H2.8a1 1 0 0 1-1-1z"/></svg>library <span aria-hidden="true">/</span> <svg class="ic ic-file" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3.8 1.8h5.4l3 3v8.6a1 1 0 0 1-1 1H3.8a1 1 0 0 1-1-1v-10.6a1 1 0 0 1 1-1z"/><path d="M9 1.9v3.2h3.1M5.2 8.2h5.6M5.2 10.8h3.6"/></svg><b>${c.id.toLowerCase()}</b></div>
      <div class="case-head">
        <div class="case-head-text">
          <p class="eyebrow">${esc(c.kind)} · ${esc(c.year)}</p>
          <h1>${esc(c.title)}</h1>
          <p class="case-summary">${esc(c.summary)}</p>${c.report ? `<p class="badge-row"><span class="badge">${esc(c.report.badge)}</span></p>` : ''}
        </div>
        <div class="vig big" data-vig="${c.slug}"></div>
      </div>
      <dl class="case-facts">
        <div><dt>Role</dt><dd>${esc(c.role)}</dd></div>
        <div><dt>Tools</dt><dd><ul class="chips">${c.tools.map((t) => `<li class="chip">${esc(t)}</li>`).join('')}</ul></dd></div>
        <div><dt>Type</dt><dd>${esc(c.kind)} · ${esc(c.year)}</dd></div>
      </dl>
      ${c.links ? `<p class="case-links">${c.links.map(([l, h]) => `<a class="btn primary" href="${esc(h)}" target="_blank" rel="noopener noreferrer"><svg class="mark" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6.2 4.2H3.6v8.2h8.2V9.8"/><path d="M8.4 3.6h4v4M12.2 3.8 7.2 8.8"/></svg>${esc(l)}<span class="sr"> (opens in a new tab)</span></a>`).join('')}</p>` : ''}
      ${c.report ? hook(c) : hero(c)}
      ${secs.map((s) => s.html).join('\n      ')}
      <nav class="case-pager" aria-label="More case studies">
        <a href="../${prev.slug}/"><span class="mono">← Previous</span><b>${esc(prev.title)}</b></a>
        <a href="../${next.slug}/"><span class="mono">Next →</span><b>${esc(next.title)}</b></a>
      </nav>
      <p class="case-cta">Working on something similar? <a href="../../#contact">Open an issue</a>.</p>
    </article>
  </main>

  <aside class="toc" aria-label="On this page">
    <p class="side-label">On this page</p>
    ${secs.map((s) => `<a href="#${s.id}" data-spy="${s.id}">${esc(s.h)}</a>`).join('')}
    <p class="side-label">Reading time</p>
    <span class="mono" id="rt" style="font-size:13px;color:var(--muted)"></span>
  </aside>
</div>

<footer><div class="shell">
  <span class="f-note">Set in Bricolage Grotesque and Space Grotesk. Drawn with one pen.</span>
  <span class="f-copy">© 2026 Denelsen Dandi · Austin, TX</span>
</div></footer>

<dialog class="lightbox" id="lightbox" aria-label="Image viewer"><button type="button" class="btn" id="lbClose">Close</button><img alt=""></dialog>
<script type="module" src="/src/case.ts"></script>
</body>
</html>
`;
}

CASES.forEach((c, i) => {
  const dir = join(root, 'projects', c.slug);
  mkdirSync(dir, { recursive: true });
  writeFileSync(join(dir, 'index.html'), page(c, i));
});
console.log(`generated ${CASES.length} case study pages`);

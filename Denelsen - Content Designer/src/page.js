(function () {
  var $ = function (s, r) { return (r || document).querySelector(s); }, $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };

  /* ---------- data (swap in real briefs and outcomes here) ---------- */
  var DOCS = [
    { id: 'DOC-001', slug: 'title-ii-readiness-index', title: 'Are public websites accessible? I tested 353 to find out.', ctx: 'Research · Accessibility · 2026', tags: ['Research', 'Accessibility'], role: 'Independent researcher', workLabel: 'Research work', brief: 'A federal rule sets web accessibility deadlines for public colleges and local governments: April 26, 2027 and April 26, 2028. I could not find an open, repeatable measure of how far they are.', work: ['A random sample of 400 public sites, tested once with axe-core 4.14.0', 'Results published in aggregate, with no institution named', 'Open data and code, so every figure can be re-created'], results: [['233 of 353 failed', 'Home pages with at least one automated failure (66%).'], ['55% to 73%', 'Share failing across four groups: four-year colleges, two-year colleges, cities and counties.'], ['Preprint', 'Not peer reviewed. Report, data and code are open.']], live: ['https://doi.org/10.5281/zenodo.25128729', 'Read the report'] },
    { id: 'DOC-002', slug: 'tshaped-redesigned', title: 'From a strategy website to a conversion system', ctx: 'Web redesign · 2025', tags: ['Web redesign', 'IA and content'], role: 'Lead UX/UI Designer · HubSpot CMS · Analytics (GA4/Hotjar)', brief: 'Prospects could not answer three questions: what do you do, does it work, and what is my next step? Calls to action were buried and pages loaded slowly.', work: ['Story and information architecture rebuilt around the questions prospects actually ask', 'Outcome-led headlines, plain-language FAQs and social-proof pull-quotes', 'One unmissable next step on every page'], results: [['−19 pts bounce rate', 'Home page bounce rate dropped after the rebuild.'], ['+22% primary CTA clicks', 'Call-to-action engagement increased post-launch.'], ['+34% newsletter open rate', 'Email performance lift in the first 30 days.'], ['0 post-launch 404s', 'Clean migration with redirects and QA complete.']] },
    { id: 'DOC-003', slug: 'katz-master-in-ai-program-page', title: 'Master in AI (Katz School) Page Redesign', ctx: 'Web design · Drupal · 2025', tags: ['Web redesign', 'IA and content'], role: 'Web Designer (UX/UI) · IA · Content Strategy · A11y', brief: 'Prospective students could not quickly understand the program\'s value, outcomes or next steps. The page felt dense and brochure-like.', work: ['Headers rewritten in user language, copy trimmed into scannable chunks', 'Linear flow: hero, outcomes, projects and faculty, admissions and FAQ', 'Analytics events and test ideas for hero copy and CTA labels'], results: [['1-scroll value + proof', 'Outcomes, credibility and actions visible above the fold.'], ['1-tap admissions path', 'Simplified IA and sticky mobile CTAs reduce decision friction.'], ['↑ time on outcomes', 'Visitors spend more time with program results and projects.'], ['0-dev content updates', 'Modular sections marketing can reorder without breaking UX.']] },
    { id: 'DOC-004', slug: 'higher-ed-concept', title: 'The Chapman Alumni Innovation Vault', ctx: 'Concept · WebGL · 2025', tags: ['Concept', 'Spatial UX'], role: 'Product Designer (UX/UI and WebGL prototype)', brief: 'Universities share campus advances with alumni through passive 2D newsletters and flat portals. The concept locks high-value data inside an authenticated spatial vault, so readers become insiders.', work: ['Four iterations, from a sci-fi void to an architectural exhibition', 'A guided tour path so non-gamers never have to pan the camera', 'One in-flow action: become a research mentor'], results: [['0 installs · instant access', 'Browser-based spatial environment with no download required.'], ['100% guided tour path', 'Automatic camera path without manual panning.'], ['1-click virtual tour dive', 'Cinematic camera dive into architectural models.'], ['1 in-flow mentor CTA', 'Conversion action embedded within the immersive experience.']], live: ['https://the-chapman-alumni-vault-concept.netlify.app/', 'Explore the Alumni Innovation Vault'] },
    { id: 'DOC-005', slug: 'ticketmaster-spatial-seat-selection', title: 'Ticketmaster Spatial Seat Selection Concept', ctx: 'Concept · Spatial UX · 2025', tags: ['Concept', 'Spatial UX'], role: 'Spatial UX Designer · 3D interaction design · WebGL prototyping', brief: 'Fans toggle between abstract seating charts, dense price lists and tiny previews. That causes anxiety about buying a bad seat, and cart abandonment.', work: ['Seating chart reframed around the buyer\'s checklist: view, price, action', 'One flow: orbit, click a seat, see view and price, add to cart', 'Documented mesh hit zones and animation logic for handoff'], results: [['100% sightline preview', '3D spatial previews show exact stage angle and distance before buying.'], ['1-window seat + checkout', 'Seat selection, detail viewing and pricing in one unified flow.'], ['−3 disconnected UI tabs', 'A glassmorphic side panel keeps focus on the venue and the ticket.'], ['60fps · instant WebGL load', 'React Three Fiber canvas loads without tanking framerates.']], live: ['https://ticketmaster-concept.netlify.app/', 'Test the spatial seat selector'] },
    { id: 'DOC-006', slug: 'safescroll', title: 'Safescroll for doomscrolling', ctx: 'Concept · Mobile · 2025', tags: ['Concept'], role: 'Product Designer', brief: '53% of Gen Z and 46% of millennials admit to doomscrolling regularly. Current wellness apps focus on blocking or mindfulness, not integrated, psychologically informed solutions.', work: ['An intervention that does not lecture: friction at the right moment', 'Onboarding, session tracker, mood check-in and an exit ramp screen', '8 screens prototyped in Figma with motion'], results: [['+40% weekly active users', 'Active user growth within 3 months of launch.'], ['−35% average task time', 'Faster completion across key intervention workflows.'], ['4.7/5 user satisfaction', 'Post-launch feedback score from early adopters.'], ['0 surveillance · humane guardrails', 'Attention stewardship without shame or blocking.']] }
  ];

  function toast(m) { var t = $('#toast'); t.textContent = m; t.dataset.show = 'true'; clearTimeout(toast.h); toast.h = setTimeout(function () { t.dataset.show = 'false'; }, 1800); }

  /* ---------- theme ---------- */
  var root = document.documentElement;
  try { var st = localStorage.getItem('dd-theme'); if (st) root.dataset.theme = st; } catch (e) {}
  function toggleTheme() { var dark = root.dataset.theme ? root.dataset.theme === 'dark' : matchMedia('(prefers-color-scheme: dark)').matches; root.dataset.theme = dark ? 'light' : 'dark'; try { localStorage.setItem('dd-theme', root.dataset.theme); } catch (e) {} window.dispatchEvent(new CustomEvent('rope:theme', { detail: { dark: root.dataset.theme === 'dark' } })); }
  window.addEventListener('rope:pull', toggleTheme);

  /* ---------- local time ---------- */
  function tick() { try { $('#localtime').textContent = new Intl.DateTimeFormat('en-US', { hour: 'numeric', minute: '2-digit', timeZone: 'America/Chicago', timeZoneName: 'short' }).format(new Date()); } catch (e) { $('#localtime').textContent = 'Central time'; } }
  tick(); setInterval(tick, 30000);

  /* ---------- library ---------- */
  var tags = ['All']; DOCS.forEach(function (d) { d.tags.forEach(function (t) { if (tags.indexOf(t) < 0) tags.push(t); }); });
  var active = 'All', lib = $('#lib'), filters = $('#filters');
  var chev = '<svg class="chev" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m9 6 6 6-6 6"/></svg>';
  function renderFilters() { filters.innerHTML = tags.map(function (t) { return '<button type="button" class="chip" aria-pressed="' + (t === active) + '" data-tag="' + t + '">' + t + '</button>'; }).join(''); }
  function renderLib() {
    lib.innerHTML = DOCS.filter(function (d) { return active === 'All' || d.tags.indexOf(active) > -1; }).map(function (d, i) {
      var res = d.results.map(function (r) { return '<li><b>' + r[0] + '</b><span>' + r[1] + '</span></li>'; }).join('');
      var book = '<svg class="mark" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2.2 3.4c1.8-.9 3.4-.5 5.8.9 2.4-1.4 4-1.8 5.8-.9v9c-1.8-.9-3.4-.5-5.8.9-2.4-1.4-4-1.8-5.8-.9z"/><path d="M8 4.4v8.8"/></svg>';
      var ext = '<svg class="mark" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6.2 4.2H3.6v8.2h8.2V9.8"/><path d="M8.4 3.6h4v4M12.2 3.8 7.2 8.8"/></svg>';
      var links = '<a class="btn" href="./projects/' + d.slug + '/">' + book + 'Read the full case study</a>' + (d.live ? '<a class="btn" href="' + d.live[0] + '" rel="noopener">' + ext + d.live[1] + '</a>' : '');
      return '<div class="row" data-open="false" id="' + d.id.toLowerCase() + '"><button type="button" aria-expanded="false" aria-controls="p' + i + '"><span class="id">' + d.id + '</span><span class="thumb vig" data-vig="' + d.slug + '"></span><span class="title">' + d.title + '</span><span class="ctx">' + d.ctx + '</span>' + chev + '</button>' +
        '<div class="panel" id="p' + i + '"><div><div class="facts"><div><span class="kicker">Brief</span><p>' + d.brief + '</p><span class="kicker">Role</span><p>' + d.role + '</p></div><div><span class="kicker">' + (d.workLabel || 'Content work') + '</span><ul>' + d.work.map(function (w) { return '<li>' + w + '</li>'; }).join('') + '</ul></div><div><span class="kicker">Results</span><ul class="res">' + res + '</ul></div></div><div class="links">' + links + '</div></div></div></div>';
    }).join('');
    if (window.__mountVig) window.__mountVig(lib);
  }
  filters.addEventListener('click', function (e) { var b = e.target.closest('[data-tag]'); if (!b) return; active = b.dataset.tag; renderFilters(); renderLib(); });
  lib.addEventListener('click', function (e) { var b = e.target.closest('.row > button'); if (!b) return; var r = b.parentNode, o = r.dataset.open !== 'true'; r.dataset.open = o; b.setAttribute('aria-expanded', o); });
  function openDoc(id) { active = 'All'; renderFilters(); renderLib(); var r = $('#' + id.toLowerCase()); if (!r) return; r.dataset.open = 'true'; $('button', r).setAttribute('aria-expanded', 'true'); r.scrollIntoView({ block: 'center' }); }
  renderFilters(); renderLib();
  $('#sideLib').innerHTML = '<a href="#now"><span>NOW</span>MCSP onboarding</a>' + DOCS.map(function (d) { return '<a href="#' + d.id.toLowerCase() + '" data-doc="' + d.id + '"><span>' + d.id.slice(4) + '</span>' + d.title + '</a>'; }).join('');
  $('#sideLib').addEventListener('click', function (e) { var a = e.target.closest('[data-doc]'); if (!a) return; e.preventDefault(); openDoc(a.dataset.doc); });

  /* ---------- Out loud: tap out what the reader does not need, then send it before they give up ---------- */
  // Each message is a list of phrases: [text, kind]
  //   'fluff' = safe to cut, 'need' = the reader needs it to follow, 'next' = the step they have to reach.
  // Words after the last 'next' phrase cost the reader no patience.
  var WPS = 2.6;   // words a reader gets through per second
  var SPEED = 2.2; // the read-through plays this much faster than real time
  var SCN = [
    { secs: 8, ph: [
      ['Hello, and thank you so much for submitting your listing!', 'fluff'],
      ['Unfortunately,', 'fluff'],
      ['after a thorough review of all of the information that was provided,', 'fluff'],
      ['we were unable to approve it', 'need'],
      ['at this time.', 'fluff'],
      ['In order to move forward, you will need to', 'fluff'],
      ['add a support contact', 'next'],
      ['and then submit the listing again.', 'next'],
      ['Thank you for your patience.', 'fluff']] },
    { secs: 9, ph: [
      ['We regret to inform you that', 'fluff'],
      ['today’s backup failed', 'need'],
      ['because the storage connection dropped.', 'need'],
      ['Please be advised that', 'fluff'],
      ['nothing new is saved.', 'need'],
      ['As soon as possible, you should', 'fluff'],
      ['check your storage, then run it again.', 'next'],
      ['We apologize for any inconvenience.', 'fluff']] },
    { secs: 7, ph: [
      ['We wanted to let you know that', 'fluff'],
      ['you were signed out.', 'need'],
      ['As a result of a period of inactivity, and for your security,', 'fluff'],
      ['your draft is saved.', 'need'],
      ['In order to continue working on it, please make sure that you', 'fluff'],
      ['sign in again.', 'next'],
      ['Thank you for your understanding.', 'fluff']] },
    { secs: 8, ph: [
      ['Hi there, we hope you’re doing well!', 'fluff'],
      ['We are writing to let you know that', 'fluff'],
      ['your payment didn’t go through', 'need'],
      ['because your card expired.', 'need'],
      ['To avoid any interruption to your service, we kindly ask that you', 'fluff'],
      ['update your card', 'next'],
      ['before Friday.', 'need'],
      ['Thanks so much for being a valued customer!', 'fluff']] },
    { secs: 6, ph: [
      ['Heads up!', 'fluff'],
      ['Your order #4821 is late', 'need'],
      ['because of the weather.', 'need'],
      ['We are very sorry for the inconvenience this may cause.', 'fluff'],
      ['If you would like to change your delivery slot, please open the app and', 'fluff'],
      ['tap Reschedule.', 'next']] }
  ];
  // split each phrase into its words and closing punctuation, and note which sentence it belongs to
  SCN.forEach(function (s) {
    var sid = 0;
    s.ph = s.ph.map(function (p) {
      var m = p[0].match(/^([\s\S]*?)([,;:.!?])?$/), c = { text: p[0], body: m[1], e: m[2] || '', k: p[1], sid: sid };
      if (/[.!?]/.test(c.e)) sid++; return c;
    });
    s.last = 0; s.ph.forEach(function (c, i) { if (c.k === 'next') s.last = i; });
  });
  var G = { sc: 0, cut: [], phase: 'edit', solved: [], timer: 0 };
  var mtText = $('#mtText'), mtBar = $('#mtBar'), mtRes = $('#mtResult'), mtState = $('#mtState'), mtActs = $('#mtActs');
  var REDUCED = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function words(t) { return t.split(/\s+/).filter(Boolean).length; }
  function cap(t) { return t.charAt(0).toUpperCase() + t.slice(1); }
  // the phrases you kept, joined back into clean sentences (through phrase number "upTo" when given)
  function build(s, cut, upTo) {
    var out = '', prev = null;
    s.ph.forEach(function (c, i) {
      if (cut[i] || (upTo !== undefined && i > upTo)) return;
      if (!prev) out = cap(c.body);
      else if (c.sid !== prev.sid) out += (/[!?]/.test(prev.e) ? prev.e : '.') + ' ' + cap(c.body);
      else out += (prev.e === ',' || prev.e === ';' || prev.e === ':' ? prev.e : '') + ' ' + c.body;
      prev = c;
    });
    return prev ? out + (/[.!?]/.test(prev.e) ? prev.e : '.') : '';
  }
  function calc() {
    var s = SCN[G.sc], nextKept = true, miss = null;
    s.ph.forEach(function (c, i) { if (G.cut[i]) { if (c.k === 'next') nextKept = false; if (c.k === 'need' && !miss) miss = c; } });
    var w = nextKept ? words(build(s, G.cut, s.last)) : 0, t = w / WPS;
    return { nextKept: nextKept, miss: miss, words: w, t: t, left: nextKept ? Math.max(0, 100 * (1 - t / s.secs)) : 0 };
  }
  function setPat(p) {
    mtBar.style.width = p + '%'; $('#mtPat').textContent = Math.round(p); mtBar.parentNode.parentNode.classList.toggle('low', p < 30);
    var q = p / 100; $('#rdHead').setAttribute('transform', 'rotate(' + ((1 - q) * 26).toFixed(1) + ' 24 28) translate(0 ' + ((1 - q) * 2.5).toFixed(1) + ')'); $('#rdSweat').setAttribute('opacity', q < 0.4 ? 1 : 0);
  }
  var ACT = {
    send: ['Send it', 'primary', '<path d="M2.6 8 13.4 3 10 13 7.6 8.8z"/>'],
    next: ['Next message', 'primary', '<path d="M3 8h9M8.5 4.2 12.3 8l-3.8 3.8"/>'],
    retry: ['Try again', 'primary', '<path d="M13.2 8a5.2 5.2 0 1 1-1.4-3.5"/><path d="M13.4 2.8v3.2H10.2"/>'],
    again: ['Play again', '', '<path d="M13.2 8a5.2 5.2 0 1 1-1.4-3.5"/><path d="M13.4 2.8v3.2H10.2"/>']
  };
  function acts(list) {
    mtActs.innerHTML = list.map(function (a) { var d = ACT[a]; return '<button type="button" class="btn' + (d[1] ? ' ' + d[1] : '') + '" data-act="' + a + '"><svg class="mark" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + d[2] + '</svg>' + d[0] + '</button>'; }).join('');
  }
  function drawProgress() {
    $('#mtRoundLbl').innerHTML = '<span class="mt-dots" aria-hidden="true">' + SCN.map(function (s, i) { return '<i class="' + (G.solved[i] ? 'done' : i === G.sc ? 'cur' : '') + '"></i>'; }).join('') + '</span><span>' + (G.sc + 1) + ' of ' + SCN.length + '</span>';
  }
  // the message as tappable phrases
  function renderText() {
    var s = SCN[G.sc];
    mtText.setAttribute('role', 'group'); mtText.setAttribute('aria-label', 'The message. Tap a phrase to cut it.');
    mtText.innerHTML = s.ph.map(function (c, i) {
      var cls = 'ph' + (c.k === 'next' ? ' next' : '') + (G.cut[i] ? ' cut' : '');
      return '<span role="button" class="' + cls + '" data-i="' + i + '" aria-pressed="' + !!G.cut[i] + '" tabindex="0">' + esc(c.text) + (c.k === 'next' ? '<span class="sr"> (the next step)</span>' : '') + '<span class="sr">' + (G.cut[i] ? ' (cut)' : '') + '</span></span> ';
    }).join('');
  }
  function updateLive() {
    var s = SCN[G.sc], m = calc(); setPat(m.left);
    mtState.textContent = !m.nextKept ? 'The next step is cut' : 'Reads in ' + m.t.toFixed(1) + ' s · they leave at ' + s.secs + ' s';
  }
  function setPhase(p) { G.phase = p; $('#midtask').setAttribute('data-phase', p); }
  function mtLoad(sc) {
    clearInterval(G.timer); G.sc = sc; G.cut = SCN[sc].ph.map(function () { return false; });
    setPhase('edit'); mtRes.hidden = true; mtRes.className = 'alert mt-result';
    $('#mtHelp').textContent = 'Tap anything that doesn’t help. The underlined words are where they need to get to.';
    drawProgress(); renderText(); updateLive(); acts(['send']);
  }
  // Send: play a read-through. The reader gets through the words at a steady pace until they reach the next step or run out of patience.
  function send() {
    var s = SCN[G.sc], m = calc(), full = build(s, G.cut).split(' ').filter(Boolean);
    var enough = m.nextKept && m.t <= s.secs;
    var stop = !m.nextKept ? full.length : enough ? m.words : Math.min(full.length, Math.floor(s.secs * WPS));
    var verdict;
    if (!m.nextKept) verdict = { ok: false, h: 'They had nowhere to go.', p: 'You cut the step they came to take.' };
    else if (!enough) verdict = { ok: false, h: 'They left.', p: 'They gave up after ' + s.secs + ' s, before the next step. Cut about ' + Math.max(1, Math.ceil(m.words - s.secs * WPS)) + ' more words.' };
    else if (m.miss) verdict = { ok: false, h: 'They got there, but lost.', p: 'You cut something they needed: “' + m.miss.text + '”' };
    else verdict = { ok: true, h: 'They got there.', p: 'The next step took ' + m.t.toFixed(1) + ' s of their ' + s.secs + '.' };
    setPhase('read'); mtRes.hidden = true; mtActs.innerHTML = '';
    mtText.setAttribute('aria-label', 'Your message, being read.');
    mtText.innerHTML = '<span class="rd">' + full.map(function (w, i) { return '<span class="w" data-i="' + i + '">' + esc(w) + '</span>'; }).join(' ') + '</span>';
    var ws = $$('.w', mtText), i = 0;
    function finish() {
      clearInterval(G.timer); setPhase('done');
      ws.forEach(function (w, k) { w.className = 'w' + (k < stop ? ' read' : ' unread'); });
      if (enough || !m.nextKept) setPat(m.nextKept ? m.left : 0); else setPat(0);
      mtState.textContent = verdict.ok ? 'Got there in ' + m.t.toFixed(1) + ' s' : enough ? 'Lost on the way' : 'Gone';
      if (verdict.ok) G.solved[G.sc] = true; drawProgress();
      mtRes.className = 'alert mt-result' + (verdict.ok ? ' ok' : ''); mtRes.hidden = false;
      var last = verdict.ok && G.sc === SCN.length - 1;
      mtRes.innerHTML = '<p><b>' + verdict.h + '</b> ' + esc(verdict.p) + '</p>' + (last ? '<p>That is all five. Cut it before they leave.</p>' : '');
      acts(verdict.ok ? [last ? 'again' : 'next'] : ['retry']);
      var b = $('button', mtActs); if (b) b.focus({ preventScroll: true });
    }
    if (REDUCED) { finish(); return; }
    setPat(100); mtState.textContent = 'Reading…';
    G.timer = setInterval(function () {
      if (i < stop) { ws[i].className = 'w read now'; if (i) ws[i - 1].className = 'w read'; i++; setPat(Math.max(0, 100 * (1 - (i / WPS) / s.secs))); }
      else finish();
    }, 1000 / WPS / SPEED);
  }
  function toggle(el) {
    var i = +el.dataset.i; if (G.phase !== 'edit' || isNaN(i)) return;
    G.cut[i] = !G.cut[i]; el.classList.toggle('cut', G.cut[i]); el.setAttribute('aria-pressed', G.cut[i]);
    var st = el.lastChild; st.textContent = G.cut[i] ? ' (cut)' : ''; updateLive();
  }
  mtText.addEventListener('click', function (e) { var el = e.target.closest('.ph'); if (el) toggle(el); });
  mtText.addEventListener('keydown', function (e) { if (e.key !== 'Enter' && e.key !== ' ') return; var el = e.target.closest('.ph'); if (!el) return; e.preventDefault(); toggle(el); });
  mtActs.addEventListener('click', function (e) {
    var b = e.target.closest('[data-act]'); if (!b) return; var a = b.dataset.act;
    if (a === 'send') send();
    else if (a === 'retry') { setPhase('edit'); mtRes.hidden = true; renderText(); updateLive(); acts(['send']); }
    else if (a === 'next') mtLoad(G.sc + 1);
    else if (a === 'again') { G.solved = []; mtLoad(0); }
  });
  mtLoad(0);

  /* ---------- contact ---------- */
  $('#copy').addEventListener('click', function () { try { navigator.clipboard.writeText('denelsen.dandi363@gmail.com').then(function () { toast('Address copied'); }, function () { toast('Copy blocked here. The address is on the page.'); }); } catch (e) { toast('Copy blocked here. The address is on the page.'); } });

  /* ---------- scene -> page ---------- */
  var tabs = $$('.ftab'), sheets = $$('.sheet'), fcount = $('#fcount');
  function openFile(id, focus) {
    tabs.forEach(function (t, i) { var on = t.dataset.bld === id; t.setAttribute('aria-selected', on); t.tabIndex = on ? 0 : -1; if (on) { if (fcount) fcount.textContent = 'File ' + (i + 1) + ' of 4'; if (focus) t.focus(); } });
    sheets.forEach(function (s) { var on = s.dataset.bld === id; s.classList.toggle('on', on); if (on) { s.removeAttribute('inert'); s.removeAttribute('aria-hidden'); } else { s.setAttribute('inert', ''); s.setAttribute('aria-hidden', 'true'); } });
  }
  tabs.forEach(function (t, i) {
    t.addEventListener('click', function () { openFile(t.dataset.bld); });
    t.addEventListener('keydown', function (e) { var k = e.key, n = k === 'ArrowRight' ? i + 1 : k === 'ArrowLeft' ? i - 1 : k === 'Home' ? 0 : k === 'End' ? 3 : -1; if (n < 0) return; e.preventDefault(); openFile(tabs[(n + 4) % 4].dataset.bld, true); });
    t.addEventListener('mouseenter', function () { var b = window.__quarter && window.__quarter.blds[t.dataset.bld]; if (b) b.hover = true; });
    t.addEventListener('mouseleave', function () { var b = window.__quarter && window.__quarter.blds[t.dataset.bld]; if (b) b.hover = false; });
  });
  window.addEventListener('quarter:open', function (e) { var s = $('#p-' + e.detail.id); if (!s) return; openFile(e.detail.id); $('#folder').scrollIntoView({ block: 'center' }); s.classList.remove('flash'); void s.offsetWidth; s.classList.add('flash'); });


  /* ---------- scrollspy + progress ---------- */
  var ids = ['practice', 'library', 'lab', 'about', 'contact'];
  function spy() {
    var y = window.scrollY + 140, cur = null; ids.forEach(function (id) { var el = document.getElementById(id); if (el && el.offsetTop <= y) cur = id; });
    function mark(a, on) { if (on) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current'); }
    $$('[data-spy]').forEach(function (a) { mark(a, a.dataset.spy === cur); });
    $$('nav.main a').forEach(function (a) { mark(a, a.getAttribute('href') === '#' + cur); });
    var h = document.documentElement; $('#bar').style.transform = 'scaleX(' + Math.min(1, window.scrollY / Math.max(1, h.scrollHeight - h.clientHeight)) + ')';
  }
  window.addEventListener('scroll', spy, { passive: true }); spy();
  $('#rt').textContent = Math.max(2, Math.round(document.querySelector('main').innerText.split(/\s+/).length / 200)) + ' min';

  /* ---------- command palette ---------- */
  var pal = $('#pal'), q = $('#palq'), list = $('#pall'), sel = 0, items = [];
  var ALL = [
    { t: 'Practice', s: 'Section', go: function () { location.hash = 'practice'; } }, { t: 'Library', s: 'Section', go: function () { location.hash = 'library'; } }, { t: 'Writing lab', s: 'Section', go: function () { location.hash = 'lab'; } }, { t: 'About', s: 'Section', go: function () { location.hash = 'about'; } }, { t: 'Contact', s: 'Section', go: function () { location.hash = 'contact'; } }
  ].concat(DOCS.map(function (d) { return { t: d.title, s: d.id, go: function () { openDoc(d.id); } }; })).concat([
    { t: 'Pull the cord (light and dark)', s: 'Action', go: function () { window.dispatchEvent(new CustomEvent('rope:tug')); } },
    { t: 'Copy email address', s: 'Action', go: function () { $('#copy').click(); } },
    { t: 'Set the scene to night', s: 'Action', go: function () { window.__quarter && window.__quarter.setTau(0.88); } },
    { t: 'Set the scene to morning', s: 'Action', go: function () { window.__quarter && window.__quarter.setTau(0.3); } }
  ]);
  function draw() { var v = q.value.toLowerCase(); items = ALL.filter(function (a) { return !v || (a.t + ' ' + a.s).toLowerCase().indexOf(v) > -1; }); sel = Math.min(sel, Math.max(0, items.length - 1));
    list.innerHTML = items.length ? items.map(function (a, i) { return '<li><button type="button" class="' + (i === sel ? 'is-on' : '') + '" data-i="' + i + '">' + a.t + '<span>' + a.s + '</span></button></li>'; }).join('') : '<li class="none">No match. Try a case study name.</li>'; }
  var returnFocus = null;
  function setBehind(on) { Array.prototype.forEach.call(document.body.children, function (el) { if (el === pal || el.id === 'toast') return; if (on) el.setAttribute('inert', ''); else el.removeAttribute('inert'); }); }
  function openPal() { returnFocus = document.activeElement; pal.dataset.open = 'true'; setBehind(true); q.value = ''; sel = 0; draw(); setTimeout(function () { q.focus(); }, 0); }
  function closePal() { pal.dataset.open = 'false'; setBehind(false); if (returnFocus && returnFocus.focus) returnFocus.focus(); }
  function run(i) { var a = items[i]; if (!a) return; closePal(); setTimeout(a.go, 30); }
  /* ---------- commencement speech: play in a popup, stay on the page ---------- */
  var speechBtn = $('#openSpeech'), speechDlg = $('#speechPlayer');
  if (speechBtn && speechDlg && typeof speechDlg.showModal === 'function') {
    var speechFrame = speechDlg.querySelector('iframe');
    var speechSrc = 'https://www.youtube-nocookie.com/embed/jqx_WQXyJdg?start=2&autoplay=1&rel=0&cc_load_policy=1&cc_lang_pref=en';
    speechBtn.addEventListener('click', function () { speechFrame.src = speechSrc; speechDlg.showModal(); });
    speechDlg.addEventListener('close', function () { speechFrame.removeAttribute('src'); });
    speechDlg.addEventListener('click', function (e) { if (e.target === speechDlg || e.target.id === 'speechClose') speechDlg.close(); });
  }

  var flowerBtns = $$('.open-flowers'), flowerDlg = $('#flowerPlayer');
  if (flowerBtns.length && flowerDlg && typeof flowerDlg.showModal === 'function') {
    var flowerVid = flowerDlg.querySelector('video');
    flowerBtns.forEach(function (b) {
      b.addEventListener('click', function () {
        flowerDlg.showModal();
        var play = flowerVid.play();
        if (play && play.catch) play.catch(function () {});
      });
    });
    flowerDlg.addEventListener('close', function () { flowerVid.pause(); try { flowerVid.currentTime = 0; } catch (e) {} });
    flowerDlg.addEventListener('click', function (e) { if (e.target === flowerDlg || e.target.id === 'flowerClose') flowerDlg.close(); });
  }

  $('#openPal').addEventListener('click', openPal);
  pal.addEventListener('click', function (e) { if (e.target === pal) closePal(); var b = e.target.closest('[data-i]'); if (b) run(+b.dataset.i); });
  q.addEventListener('input', function () { sel = 0; draw(); });
  q.addEventListener('keydown', function (e) { if (e.key === 'ArrowDown') { sel = Math.min(items.length - 1, sel + 1); draw(); e.preventDefault(); } else if (e.key === 'ArrowUp') { sel = Math.max(0, sel - 1); draw(); e.preventDefault(); } else if (e.key === 'Enter') { run(sel); } });
  document.addEventListener('keydown', function (e) {
    var typing = /INPUT|TEXTAREA|SELECT/.test((document.activeElement || {}).tagName || '');
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); pal.dataset.open === 'true' ? closePal() : openPal(); }
    else if (e.key === '/' && !typing && pal.dataset.open !== 'true') { e.preventDefault(); openPal(); }
    else if (e.key === 'Escape' && pal.dataset.open === 'true') closePal();
  });
})();

/* ---------- changelog: line draws as you scroll, entries rise in ---------- */
(function () {
  var log = document.querySelector('.log'); if (!log) return;
  var arts = Array.prototype.slice.call(log.querySelectorAll('article'));
  if (matchMedia('(prefers-reduced-motion: reduce)').matches || !('IntersectionObserver' in window)) return;
  log.classList.add('anim');
  var io = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }); }, { rootMargin: '0px 0px -12% 0px', threshold: 0.12 });
  arts.forEach(function (a) { io.observe(a); });
  var queued = false;
  function upd() { queued = false; var r = log.getBoundingClientRect(); var last = arts[arts.length - 1].getBoundingClientRect(); var p = (innerHeight * 0.7 - r.top) / Math.max(1, last.top - r.top + 14); log.style.setProperty('--p', Math.max(0, Math.min(1, p)).toFixed(3)); log.style.setProperty('--lh', Math.round(last.top - r.top + 2) + 'px'); }
  addEventListener('scroll', function () { if (!queued) { queued = true; requestAnimationFrame(upd); } }, { passive: true });
  addEventListener('resize', upd); upd();
})();

/* ---------- folder-style sections: scroll-linked, so scrolling back up tucks them behind again ---------- */
(function () {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  var secs = Array.prototype.slice.call(document.querySelectorAll('section.doc')).slice(1), queued = false;
  function upd() {
    queued = false; var vh = innerHeight;
    secs.forEach(function (s) {
      var p = Math.max(0, Math.min(1, (vh * 0.97 - s.getBoundingClientRect().top) / (vh * 0.36)));
      if (p >= 1) { if (s.classList.contains('rv')) { s.classList.remove('rv'); s.style.removeProperty('--r'); } }
      else { s.classList.add('rv'); s.style.setProperty('--r', p.toFixed(3)); }
    });
  }
  addEventListener('scroll', function () { if (!queued) { queued = true; requestAnimationFrame(upd); } }, { passive: true });
  addEventListener('resize', upd); upd();
})();

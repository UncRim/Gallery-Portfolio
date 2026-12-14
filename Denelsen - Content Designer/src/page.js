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

  /* ---------- Out loud: cut the message, then say it before the reader's patience runs out ---------- */
  // Each message is a list of phrases: [text, kind, label, shorter wording?]
  //   kind 'fluff' = safe to cut, 'need' = the reader needs it (cut or shorten it, but keep the meaning), 'next' = the step they must reach.
  // A phrase with a shorter wording can be tapped once to swap, again to cut. Words after the last 'next' phrase do not use up patience.
  var WPS = 2.6; // words a reader gets through per second when saying it out loud
  var SCN = [
    { name: 'Listing needs a fix', secs: 8, model: 'Your listing needs one fix. Add a support contact, then submit it again.', ph: [
      ['Hello, and thank you so much for submitting your listing!', 'fluff', 'Greeting'],
      ['Unfortunately,', 'fluff', 'Softener'],
      ['after a thorough review of all of the information that was provided,', 'fluff', 'Throat-clearing'],
      ['we were unable to approve it', 'need', 'What happened'],
      ['at this time.', 'fluff', 'Filler'],
      ['In order to move forward,', 'fluff', 'Wordy lead-in'],
      ['you will need to', 'fluff', 'Wordy lead-in'],
      ['add a support contact', 'next'],
      ['and then submit the listing again.', 'next'],
      ['Thank you for your patience.', 'fluff', 'Sign-off']] },
    { name: 'Backup failed', secs: 9, model: 'Today’s backup failed, so nothing new is saved. Check your storage connection, then run the backup again.', ph: [
      ['We regret to inform you that', 'fluff', 'Throat-clearing'],
      ['today’s backup', 'need', 'What failed'],
      ['was not able to be completed successfully,', 'need', 'What happened', 'failed,'],
      ['due to a problem with the connection to your storage.', 'need', 'Why', 'because of a storage problem.'],
      ['Please be advised that', 'fluff', 'Throat-clearing'],
      ['none of today’s changes have been saved.', 'need', 'What it costs them', 'nothing new is saved.'],
      ['As soon as possible, you should', 'fluff', 'Wordy lead-in'],
      ['check the storage connection and try the backup again.', 'next', '', 'check your storage, then retry.'],
      ['We apologize for any inconvenience.', 'fluff', 'Apology']] },
    { name: 'Session expired', secs: 8, model: 'You were signed out after a while. Your draft is saved. Sign in to keep writing.', ph: [
      ['For your security, and as a result of a period of inactivity,', 'need', 'Why', 'After a while,'],
      ['you have been signed out of your account.', 'need', 'What happened', 'you were signed out.'],
      ['We would like to let you know that', 'fluff', 'Throat-clearing'],
      ['your draft has been saved.', 'need', 'Reassurance', 'your draft is saved.'],
      ['In order to continue working on it, please make sure that you', 'fluff', 'Wordy lead-in'],
      ['sign in again.', 'next'],
      ['Thank you for your understanding.', 'fluff', 'Sign-off']] },
    { name: 'Permission denied', secs: 8, model: 'You don’t have access to this report yet. Ask a workspace admin for access.', ph: [
      ['We’re sorry, but it appears that', 'fluff', 'Apology'],
      ['you do not currently have access to the Finance workspace report that you have attempted to open.', 'need', 'What happened', 'you don’t have access to this report yet.'],
      ['Access to this area is restricted to approved members only.', 'fluff', 'Says it twice'],
      ['To get in, you will need to', 'fluff', 'Wordy lead-in'],
      ['ask a workspace admin for access', 'next'],
      ['and then reload the report.', 'fluff', 'Obvious follow-up']] },
    { name: 'Card expired', secs: 9, model: 'Your payment didn’t go through because your card expired. Update your card before Friday.', ph: [
      ['Hi there, we hope you’re doing well!', 'fluff', 'Greeting'],
      ['We are writing to let you know that', 'fluff', 'Throat-clearing'],
      ['we were not able to process the payment for your subscription,', 'need', 'What happened', 'your payment didn’t go through,'],
      ['because the card on file has expired.', 'need', 'Why', 'because your card expired.'],
      ['To avoid any interruption to your service, we kindly ask that you', 'fluff', 'Wordy lead-in'],
      ['update your payment method', 'next', '', 'update your card'],
      ['before Friday.', 'need', 'The deadline'],
      ['Thanks so much for being a valued customer!', 'fluff', 'Sign-off']] },
    { name: 'Order delayed', secs: 6, model: 'Order #4821 is late because of weather. Tap Reschedule to pick a new slot.', ph: [
      ['Heads up!', 'fluff', 'Filler'],
      ['Your order #4821 has unfortunately been delayed', 'need', 'What happened', 'Order #4821 is late'],
      ['due to unexpected weather conditions in your area.', 'need', 'Why', 'because of weather.'],
      ['We are very sorry for the inconvenience this may cause.', 'fluff', 'Apology'],
      ['If you would like to change your delivery slot, please open the app and', 'fluff', 'Wordy lead-in'],
      ['tap Reschedule.', 'next']] }
  ];
  // split each phrase into its words and its closing punctuation, and note which sentence it belongs to
  SCN.forEach(function (s) {
    var sid = 0;
    s.ph = s.ph.map(function (p) {
      var m = p[0].match(/^([\s\S]*?)([,;:.!?])?$/), c = { text: p[0], body: m[1], e: m[2] || '', k: p[1], tag: p[2] || '', alt: p[3] ? p[3].replace(/[,;:.!?]$/, '') : null, sid: sid };
      if (/[.!?]/.test(c.e)) sid++; return c;
    });
    s.last = 0; s.ph.forEach(function (c, i) { if (c.k === 'next') s.last = i; });
  });
  var SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  var G = { sc: 0, cut: [], phase: 'edit', best: [], mode: SR ? 'mic' : 'tap', state: 'idle', toks: [], els: [], lastKey: 0, pos: 0, started: 0, raf: 0, rec: null, idle: 0, restarts: [], secs: 8, text: '' };
  var mtText = $('#mtText'), mtBar = $('#mtBar'), mtRes = $('#mtResult'), mtState = $('#mtState'), mtActs = $('#mtActs'), mtPrev = $('#mtPrev'), mtRounds = $('#mtRounds'), mtHelp = $('#mtHelp');
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function words(t) { return t.split(/\s+/).filter(Boolean).length; }
  function norm(w) { return w.toLowerCase().replace(/[’]/g, "'").replace(/[^a-z0-9']/g, ''); }
  function lev(a, b) { var m = a.length, n = b.length, d = [], i, j; for (i = 0; i <= m; i++) { d[i] = [i]; } for (j = 1; j <= n; j++) d[0][j] = j; for (i = 1; i <= m; i++) for (j = 1; j <= n; j++) d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)); return d[m][n]; }
  function same(a, b) { if (a === b) return true; if (a.length < 4 || b.length < 4) return false; if (a.length >= 5 && b.length >= 5 && lev(a, b) <= 1) return true; return a.indexOf(b) === 0 || b.indexOf(a) === 0; }
  // Match what was heard to what should come next. A heard word may skip up to 3 target words, so a stumble does not stall the reader.
  function align(start, heard) { var pos = start; heard.forEach(function (h) { for (var k = 0; k < 4 && pos + k < G.toks.length; k++) { if (same(h, G.toks[pos + k].n)) { pos = pos + k + 1; return; } } }); return pos; }
  function cap(t) { return t.charAt(0).toUpperCase() + t.slice(1); }
  // the phrases you kept, joined back into clean sentences (through phrase number "upTo" when given)
  function build(s, cut, upTo) {
    var out = '', prev = null;
    s.ph.forEach(function (c, i) {
      if (cut[i] === 2 || (upTo !== undefined && i > upTo)) return;
      var t = cut[i] === 1 ? c.alt : c.body;
      if (!prev) out = cap(t);
      else if (c.sid !== prev.sid) out += (/[!?]/.test(prev.e) ? prev.e : '.') + ' ' + cap(t);
      else out += (prev.e === ',' || prev.e === ';' || prev.e === ':' ? prev.e : '') + ' ' + t;
      prev = c;
    });
    return prev ? out + (/[.!?]/.test(prev.e) ? prev.e : '.') : '';
  }
  function calc() {
    var s = SCN[G.sc], toNext = 0, total = 0, nextKept = true;
    s.ph.forEach(function (c, i) {
      var st = G.cut[i]; if (c.k === 'next' && st === 2) nextKept = false; if (st === 2) return;
      var n = words(st === 1 ? c.alt : c.body); total += n; if (i <= s.last) toNext += n;
    });
    var t = toNext / WPS; return { words: toNext, total: total, t: t, left: nextKept ? Math.max(0, 100 * (1 - t / s.secs)) : 0, nextKept: nextKept };
  }
  function setPat(p) {
    mtBar.style.width = p + '%'; $('#mtPat').textContent = Math.round(p); mtBar.parentNode.parentNode.classList.toggle('low', p < 30);
    var q = p / 100; $('#rdHead').setAttribute('transform', 'rotate(' + ((1 - q) * 26).toFixed(1) + ' 24 28) translate(0 ' + ((1 - q) * 2.5).toFixed(1) + ')'); $('#rdSweat').setAttribute('opacity', q < 0.4 ? 1 : 0);
  }
  var ST = '★', STO = '☆';
  function stars(n) { return ST.repeat(n) + STO.repeat(3 - n); }
  function drawRounds() {
    var tot = 0; G.best.forEach(function (b) { tot += b || 0; });
    mtRounds.innerHTML = SCN.map(function (s, i) { return '<button type="button" class="mt-round" data-i="' + i + '" aria-pressed="' + (i === G.sc) + '"><span class="n">' + (i + 1) + '</span><span class="nm">' + esc(s.name) + '</span><span class="st" aria-hidden="true">' + stars(G.best[i] || 0) + '</span><span class="sr">, ' + (G.best[i] || 0) + ' of 3 stars</span></button>'; }).join('');
    $('#mtRoundLbl').innerHTML = '<span class="gold" aria-hidden="true">' + ST + '</span> ' + tot + ' / ' + SCN.length * 3 + '<span class="sr"> stars</span>';
  }
  var ACT = {
    check: ['Check my cut', 'primary', '<path d="M3.2 8.4 6.4 11.6 12.8 4.4"/>'],
    reset: ['Start over', 'ghost', '<path d="M13.2 8a5.2 5.2 0 1 1-1.4-3.5"/><path d="M13.4 2.8v3.2H10.2"/>'],
    say: ['Say it out loud', 'primary', '<rect x="6.2" y="2.2" width="3.6" height="6.4" rx="1.8"/><path d="M4.2 7.4a3.8 3.8 0 0 0 7.6 0M8 11.2v2.2"/>'],
    next: ['Next message', '', '<path d="M3 8h9M8.5 4.2 12.3 8l-3.8 3.8"/>'],
    improve: ['Improve my cut', '', '<path d="M9.4 3.1 12.9 6.6"/><path d="M2.8 13.2 3.5 10.6 11.2 2.9a1.2 1.2 0 0 1 1.7 0l.2.2a1.2 1.2 0 0 1 0 1.7L5.4 12.5z"/>'],
    keep: ['Keep cutting', 'primary', '<path d="M9.4 3.1 12.9 6.6"/><path d="M2.8 13.2 3.5 10.6 11.2 2.9a1.2 1.2 0 0 1 1.7 0l.2.2a1.2 1.2 0 0 1 0 1.7L5.4 12.5z"/>'],
    reached: ['I reached the next step', 'primary', '<path d="M3.2 8.4 6.4 11.6 12.8 4.4"/>'],
    stop: ['Stop', 'ghost', '<path d="M4 4l8 8M12 4l-8 8"/>'],
    again: ['Say it again', '', '<path d="M13.2 8a5.2 5.2 0 1 1-1.4-3.5"/><path d="M13.4 2.8v3.2H10.2"/>'],
    back: ['Back to my cut', 'ghost', '<path d="M13 8H4M7.5 4.2 3.7 8l3.8 3.8"/>']
  };
  function acts(list) {
    mtActs.innerHTML = list.map(function (a) { var d = ACT[a]; return '<button type="button" class="btn' + (d[1] ? ' ' + d[1] : '') + '" data-act="' + a + '"><svg class="mark" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + d[2] + '</svg>' + d[0] + '</button>'; }).join('');
  }
  // the message as tappable phrases. verdict (after "Check my cut") marks what you got right and what you missed
  function renderText(verdict) {
    var s = SCN[G.sc];
    mtText.removeAttribute('aria-label'); mtText.setAttribute('role', 'group'); mtText.setAttribute('aria-label', 'The message. Tap a phrase to cut it.');
    mtText.innerHTML = s.ph.map(function (c, i) { return phraseHTML(c, i, verdict) + ' '; }).join('');
  }
  function phraseState(c, i, verdict) {
    var st = G.cut[i], cls = ['ph'], sr = '';
    if (c.k === 'next') cls.push('next');
    if (c.alt && st !== 1) cls.push('swap');
    if (st === 1) { cls.push('alt'); sr = ' (shortened)'; } else if (st === 2) { cls.push('cut'); sr = ' (cut)'; }
    if (verdict) { if (c.k === 'need' && st === 2) { cls.push('miss'); sr += ' (the reader needed this)'; } if (c.k === 'fluff' && st !== 2) { cls.push('extra'); sr += ' (could go)'; } }
    return { cls: cls.join(' '), sr: sr, label: (st === 1 ? c.alt + c.e : c.text) };
  }
  function phraseHTML(c, i, verdict) {
    var p = phraseState(c, i, verdict), nx = c.k === 'next' ? '<span class="sr"> (the next step)</span>' : '';
    return '<span role="button" class="' + p.cls + '" data-i="' + i + '" aria-pressed="' + (G.cut[i] === 2) + '" tabindex="' + (G.phase === 'edit' ? '0' : '-1') + '"><span class="t">' + esc(p.label) + '</span>' + nx + '<span class="sr">' + p.sr + '</span></span>';
  }
  function updateLive() {
    var s = SCN[G.sc], m = calc(); setPat(m.left);
    mtState.textContent = !m.nextKept ? 'The next step is cut' : '≈ ' + m.t.toFixed(1) + ' s to the next step · reader gives up at ' + s.secs + ' s';
    mtPrev.textContent = build(s, G.cut) || 'Nothing left. Put something back.';
  }
  function setPhase(p) { G.phase = p; $('#midtask').setAttribute('data-phase', p); }
  function mtLoad(sc) {
    clearTimeout(G.idle); cancelAnimationFrame(G.raf); stopRec(); G.state = 'idle';
    if (sc !== undefined) G.sc = sc;
    var s = SCN[G.sc]; G.secs = s.secs; G.cut = s.ph.map(function () { return 0; });
    setPhase('edit'); mtRes.hidden = true; $('#mtPreviewWrap').hidden = false; $('#midtask').classList.remove('playing');
    mtHelp.textContent = 'This message loses the reader before the next step. Tap the phrases that do not help them get there. Phrases marked ✎ have a shorter way to say it: tap again to swap, once more to cut. The underlined words are the next step.';
    renderText(); updateLive(); acts(['check', 'reset']); drawRounds();
  }
  function stopRec() { if (G.rec) { var r = G.rec; G.rec = null; try { r.abort(); } catch (_) {} } }
  mtText.addEventListener('click', function (e) {
    var b = e.target.closest('.ph'); if (!b || G.phase !== 'edit') return;
    var i = +b.dataset.i, c = SCN[G.sc].ph[i], st = G.cut[i];
    G.cut[i] = c.alt ? (st + 1) % 3 : (st === 2 ? 0 : 2);
    var p = phraseState(c, i, false); b.className = p.cls; b.setAttribute('aria-pressed', G.cut[i] === 2); b.querySelector('.t').textContent = p.label; b.lastElementChild.textContent = p.sr;
    updateLive();
  });
  mtText.addEventListener('keydown', function (e) { var b = e.target.closest && e.target.closest('.ph'); if (b && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); b.click(); } });
  function check() {
    var s = SCN[G.sc], m = calc(), missing = [], extra = [];
    s.ph.forEach(function (c, i) { if (c.k === 'need' && G.cut[i] === 2) missing.push(c); if (c.k === 'fluff' && G.cut[i] !== 2) extra.push(c); });
    var ok = m.nextKept && m.t <= s.secs, n = ok ? 1 + (!missing.length ? 1 : 0) + (!missing.length && !extra.length ? 1 : 0) : 0, html;
    setPhase('checked'); renderText(true); mtPrev.textContent = build(s, G.cut) || '';
    var quote = function (c) { var w = c.body.split(/\s+/); return '“' + esc(w.length > 7 ? w.slice(0, 7).join(' ') + '…' : c.body) + '”'; };
    if (!m.nextKept) {
      html = '<strong>The reader has nowhere to go.</strong><p>You cut the next step. Keep the underlined words, then cut around them.</p>'; acts(['keep']);
    } else if (!ok) {
      var over = Math.ceil(m.words - s.secs * WPS);
      html = '<strong>The reader gave up.</strong><p>It takes about ' + m.t.toFixed(1) + ' s to reach the next step and they only give you ' + s.secs + ' s. Cut or shorten about ' + over + ' more word' + (over > 1 ? 's' : '') + '.</p>'; acts(['keep']);
    } else {
      G.best[G.sc] = Math.max(G.best[G.sc] || 0, n);
      html = '<strong><span class="gold" aria-hidden="true">' + stars(n) + '</span> The reader got there in ' + m.t.toFixed(1) + ' s.<span class="sr"> ' + n + ' of 3 stars.</span></strong>';
      if (missing.length) html += '<p>You cut something they needed: ' + missing.slice(0, 2).map(function (c) { return quote(c) + ' (' + esc(c.tag.toLowerCase()) + ')'; }).join(', ') + '. Keep the point, say it shorter.</p>';
      if (extra.length) html += '<p>Still hanging on: ' + extra.slice(0, 2).map(function (c) { return quote(c) + ' (' + esc(c.tag.toLowerCase()) + ')'; }).join(', ') + '.</p>';
      if (n === 3) html += '<p>Nothing left to cut. That is the edit.</p>';
      html += '<p class="mt-model"><b>How I’d cut it</b> “' + esc(s.model) + '”</p>';
      acts(n < 3 ? ['say', 'improve', 'next'] : ['say', 'next']); drawRounds();
    }
    mtRes.className = 'alert mt-result' + (ok ? ' ok' : ''); mtRes.innerHTML = html; mtRes.hidden = false; mtHelp.textContent = ok ? 'Now say your version out loud. The reader’s patience is real this time.' : 'Not yet.';
  }
  // ---- say it out loud: the same timer, on your own cut ----
  function readTokens() {
    var s = SCN[G.sc], full = build(s, G.cut), upTo = build(s, G.cut, s.last);
    G.text = full; G.toks = []; full.split(/\s+/).filter(Boolean).forEach(function (w) { var n = norm(w); if (n) G.toks.push({ w: w, n: n }); });
    var k = 0; upTo.split(/\s+/).filter(Boolean).forEach(function (w) { if (norm(w)) k++; }); G.lastKey = Math.max(0, k - 1);
    mtText.setAttribute('role', 'group'); mtText.setAttribute('aria-label', 'Your version, to say out loud.');
    mtText.innerHTML = G.toks.map(function (t, i) { return '<span class="w" data-i="' + i + '">' + esc(t.w) + '</span>'; }).join(' '); G.els = Array.prototype.slice.call(mtText.querySelectorAll('.w'));
  }
  function paint() { G.els.forEach(function (el, i) { el.classList.toggle('said', i < G.pos); el.classList.toggle('now', G.state === 'run' && i === G.pos); }); }
  function begin() {
    G.started = performance.now(); clearTimeout(G.idle);
    (function tick() { if (G.state !== 'run') return; var el = (performance.now() - G.started) / 1000, p = Math.max(0, 100 * (1 - el / G.secs)); setPat(p); mtState.textContent = 'Reading · ' + Math.max(0, G.secs - el).toFixed(1) + ' s left'; if (p <= 0) return finish(false); G.raf = requestAnimationFrame(tick); })();
  }
  function sayStart() {
    setPhase('read'); readTokens(); mtRes.hidden = true; $('#mtPreviewWrap').hidden = true; G.state = 'run'; G.pos = 0; G.started = 0; G.restarts = []; $('#midtask').classList.add('playing'); paint(); setPat(100);
    mtHelp.textContent = 'Say it out loud, like you are telling a person standing next to you.';
    if (G.mode === 'tap') { acts(['reached', 'stop']); begin(); return; }
    acts(['stop']); mtState.textContent = 'Listening… start reading'; listen();
    G.idle = setTimeout(function () { if (G.state === 'run' && !G.started) micFail('no-speech'); }, 20000);
  }
  function listen() {
    var rec = new SR(), base = G.pos; G.rec = rec; rec.lang = 'en-US'; rec.continuous = true; rec.interimResults = true;
    rec.onresult = function (e) {
      if (G.state !== 'run' || G.rec !== rec) return; var t = ''; for (var i = 0; i < e.results.length; i++) t += ' ' + e.results[i][0].transcript;
      var heard = t.trim().split(/\s+/).map(norm).filter(Boolean); if (!heard.length) return;
      if (!G.started) begin(); var np = align(base, heard); if (np > G.pos) { G.pos = np; paint(); } if (G.pos > G.lastKey) finish(true);
    };
    rec.onerror = function (e) { if (G.state === 'run' && G.rec === rec && /not-allowed|service-not-allowed|audio-capture|network|language-not-supported/.test(e.error)) micFail(e.error); };
    rec.onend = function () { if (G.state !== 'run' || G.rec !== rec) return; var now = Date.now(); G.restarts = G.restarts.filter(function (x) { return now - x < 3000; }); G.restarts.push(now); if (G.restarts.length > 4) return micFail('network'); try { listen(); } catch (_) { micFail('audio-capture'); } };
    try { rec.start(); } catch (_) { micFail('audio-capture'); }
  }
  function micFail() {
    G.mode = 'tap'; $('#mtNote').hidden = true; sayStart(); mtRes.className = 'alert mt-result'; mtRes.innerHTML = '<strong>I couldn’t hear you.</strong><p>Read your version, then tap the button when you reach the next step.</p>'; mtRes.hidden = false;
  }
  function finish(ok) {
    if (G.state !== 'run') return; G.state = 'done'; cancelAnimationFrame(G.raf); clearTimeout(G.idle); stopRec(); $('#midtask').classList.remove('playing');
    var el = G.started ? (performance.now() - G.started) / 1000 : 0, left = Math.max(0, 100 * (1 - el / G.secs)), total = G.lastKey + 1;
    if (G.mode === 'tap' && ok) G.pos = total;
    G.els.forEach(function (e, i) { e.classList.remove('now'); e.classList.toggle('said', i < G.pos); });
    setPat(ok ? left : 0); mtState.textContent = ok ? 'Reached the next step' : 'Reader gave up'; setPhase('done');
    var head = ok ? 'You got there in ' + el.toFixed(1) + ' s.' : 'The reader gave up.', body = ok ? 'The reader still had ' + Math.round(left) + '% of their patience. That is what a clear message buys you.' : (G.mode === 'tap' ? 'Out of patience before the next step. Cut a little more, or read faster.' : (total - Math.min(G.pos, total)) + ' words short of the next step. Say it a little faster, or cut a little more.');
    mtRes.className = 'alert mt-result' + (ok ? ' ok' : ''); mtRes.innerHTML = '<strong>' + head + '</strong><p>' + body + '</p>'; mtRes.hidden = false; mtHelp.textContent = ok ? 'Nicely done.' : 'So close.';
    acts(ok ? ['next', 'again', 'back'] : ['again', 'back']);
  }
  function backToCut() {
    clearTimeout(G.idle); cancelAnimationFrame(G.raf); stopRec(); G.state = 'idle'; $('#midtask').classList.remove('playing');
    setPhase('edit'); renderText(); $('#mtPreviewWrap').hidden = false; mtRes.hidden = true; updateLive(); acts(['check', 'reset']);
    mtHelp.textContent = 'Keep editing. Tap a phrase to cut it, tap again to bring it back.';
  }
  mtActs.addEventListener('click', function (e) {
    var b = e.target.closest('[data-act]'); if (!b) return; var a = b.dataset.act;
    if (a === 'check') check();
    else if (a === 'reset') { G.cut = SCN[G.sc].ph.map(function () { return 0; }); renderText(); updateLive(); }
    else if (a === 'keep' || a === 'improve' || a === 'back') backToCut();
    else if (a === 'say' || a === 'again') sayStart();
    else if (a === 'next') mtLoad((G.sc + 1) % SCN.length);
    else if (a === 'reached') { if (G.state === 'run' && G.started) finish(true); }
    else if (a === 'stop') { backToCut(); }
  });
  mtRounds.addEventListener('click', function (e) { var b = e.target.closest('.mt-round'); if (!b) return; mtLoad(+b.dataset.i); });
  if (!SR) $('#mtNote').hidden = true;
  G.best = SCN.map(function () { return 0; });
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

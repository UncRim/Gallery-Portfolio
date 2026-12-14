// Interactive layer for the Title II Readiness Index page. Tiles, squares and table are rendered at build time from one data file
// (src/data/tri-cycle1.json), so without this script you still get every number.
// Adds: a highlight switch for the squares, and a one-time count-up and sweep when the squares scroll into view.
export function mountTriChart() {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const canIO = 'IntersectionObserver' in window;

  const fig = document.getElementById('tri-chart');
  if (!fig) return;

  // highlight switch: dims every square that is not in the chosen kind
  const hl = fig.querySelector<HTMLElement>('.tri-hl');
  if (hl) {
    hl.hidden = false;
    const btns = Array.from(hl.querySelectorAll<HTMLButtonElement>('button'));
    btns.forEach((b) => b.addEventListener('click', () => {
      const v = b.dataset.h || 'all';
      btns.forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
      if (v === 'all') fig.removeAttribute('data-hl'); else fig.setAttribute('data-hl', v);
    }));
  }

  // squares sweep in and the percentages count up, once, when the chart first scrolls into view
  if (reduce || !canIO) return;
  const nums = Array.from(fig.querySelectorAll<HTMLElement>('.gc-num span[data-to]'));
  nums.forEach((n) => { n.textContent = '0'; });
  fig.setAttribute('data-ready', '');
  const run = () => {
    fig.setAttribute('data-in', '');
    const t0 = performance.now(), dur = 1100;
    const tick = (now: number) => {
      const k = Math.min(1, (now - t0) / dur), e = 1 - Math.pow(1 - k, 3);
      nums.forEach((n) => { n.textContent = String(Math.round(Number(n.dataset.to) * e)); });
      if (k < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  };
  const io = new IntersectionObserver((es) => { if (es.some((e) => e.isIntersecting)) { run(); io.disconnect(); } }, { threshold: 0.25 });
  io.observe(fig);
}

// "Try it" on the rules section: fade the text until it fails the WCAG contrast minimum (4.5 to 1 for normal-size text)
export function mountContrastDemo() {
  const box = document.getElementById('cdemo');
  const range = document.getElementById('cdemo-range') as HTMLInputElement | null;
  const text = document.getElementById('cdemo-text');
  const out = document.getElementById('cdemo-ratio');
  const verdict = document.getElementById('cdemo-verdict');
  if (!box || !range || !text || !out || !verdict) return;
  const lum = (v: number) => { const c = v / 255; return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4); };
  const update = () => {
    const v = Number(range.value);
    const ratio = 1.05 / (lum(v) + 0.05); // against a white background
    const ok = ratio >= 4.5;
    (text.parentElement as HTMLElement).style.color = `rgb(${v}, ${v}, ${v})`;
    out.textContent = `Contrast ${ratio.toFixed(2)} to 1`;
    verdict.textContent = ok ? '✓ Passes' : '✗ Fails';
    verdict.dataset.ok = String(ok);
    range.setAttribute('aria-valuetext', `Gray level ${v}. Contrast ${ratio.toFixed(2)} to 1. ${ok ? 'Passes' : 'Fails'}.`);
  };
  range.addEventListener('input', update);
  update();
  box.hidden = false;
}

// The accessibility button has one home (a bottom corner) and steps aside while a link, button, field or picture
// is under it (seo-forge build-templates 7 "Floating buttons"). Checked on scroll, resize and layout changes,
// and again 150, 450 and 900 ms later. No transform: it only fades, so it never measures as moved.
const UNDER = 'a, button, input, select, textarea, label, summary, [role="button"], img, picture, video, iframe';
const fab = document.querySelector<HTMLElement>('.a11y-fab');
if (fab) {
  const fixedOf = (el: Element | null) => { for (let e = el; e && e !== document.body; e = e.parentElement) if (getComputedStyle(e).position === 'fixed') return e; return null; };
  const check = () => {
    const was = fab.classList.contains('is-aside');
    fab.classList.remove('is-aside');
    const r = fab.getBoundingClientRect();
    if (was) fab.classList.add('is-aside');
    let hit = false;
    for (const fx of [0, 0.5, 1]) for (const fy of [0, 0.5, 1]) {
      const x = Math.min(innerWidth - 1, Math.max(0, r.left + r.width * fx)), y = Math.min(innerHeight - 1, Math.max(0, r.top + r.height * fy));
      for (const el of document.elementsFromPoint(x, y)) {
        if (fab.contains(el) || el.contains(fab) || fixedOf(el)) continue;
        const t = el.closest(UNDER);
        if (!t) continue;
        if (/^(IMG|PICTURE|VIDEO)$/.test(t.tagName) && t.getBoundingClientRect().width >= innerWidth * 0.6) continue;
        hit = true; break;
      }
      if (hit) break;
    }
    fab.classList.toggle('is-aside', hit);
  };
  let raf = 0, timers: number[] = [];
  const soon = () => {
    cancelAnimationFrame(raf); raf = requestAnimationFrame(check);
    timers.forEach(clearTimeout); timers = [150, 450, 900].map((ms) => window.setTimeout(check, ms));
  };
  addEventListener('scroll', soon, { passive: true });
  addEventListener('resize', soon);
  new ResizeObserver(soon).observe(document.body);
  soon();
}
export {};

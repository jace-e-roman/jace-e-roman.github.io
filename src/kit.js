// Small helpers shared by the site script and the homepage script.
export const $ = (s, el = document) => el.querySelector(s);
export const $$ = (s, el = document) => [...el.querySelectorAll(s)];
export const reduced = matchMedia('(prefers-reduced-motion: reduce)');
export const still = () => reduced.matches || document.documentElement.classList.contains('motion-paused');
export const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
export const css = name => getComputedStyle(document.documentElement).getPropertyValue(name).trim();
export const wait = ms => new Promise(r => setTimeout(r, ms));

// Text for scripts lives in <template> elements, already translated by the build.
export function texts(id) {
  const t = document.getElementById(id), out = {};
  if (t) $$('[data-k]', t.content).forEach(n => { out[n.dataset.k] = n.textContent; });
  return (key, vars = {}) => (out[key] || '').replace(/\{(\w+)\}/g, (m, k) => (k in vars ? vars[k] : m));
}

export function rng(seed) { let s = seed >>> 0; return () => { s = (s + 0x6D2B79F5) >>> 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }

// Sizes a canvas to its box at the screen's sharpness, and calls draw again whenever the box changes.
export function fit(canvas, draw) {
  const ctx = canvas.getContext('2d');
  const box = { w: 0, h: 0, ctx };
  const measure = () => {
    const r = canvas.getBoundingClientRect(), k = Math.min(devicePixelRatio || 1, 2);
    if (!r.width || !r.height) return;
    if (Math.abs(r.width - box.w) < .5 && Math.abs(r.height - box.h) < .5) return;
    box.w = r.width; box.h = r.height;
    canvas.width = Math.round(r.width * k); canvas.height = Math.round(r.height * k);
    ctx.setTransform(k, 0, 0, k, 0, 0); ctx.imageSmoothingEnabled = false;
    draw(box);
  };
  new ResizeObserver(measure).observe(canvas); measure();
  return box;
}

export function onScreen(el, fn, margin = '0px') {
  const state = { visible: false };
  new IntersectionObserver(es => { const v = es[es.length - 1].isIntersecting; if (v !== state.visible) { state.visible = v; fn(v); } }, { rootMargin: margin }).observe(el);
  return state;
}

// A loop that only runs while its element is on screen and step() returns true.
export function loop(el, step) {
  let frame = 0, last = 0;
  const tick = now => { frame = 0; if (!seen.visible || document.hidden) { last = 0; return; } const dt = last ? Math.min(40, now - last) : 16; last = now; if (step(dt, now) !== false) frame = requestAnimationFrame(tick); else last = 0; };
  const run = () => { if (!frame) frame = requestAnimationFrame(tick); };
  const seen = onScreen(el, v => { if (v) run(); });
  document.addEventListener('visibilitychange', run); document.addEventListener('qevora:motion', run); document.addEventListener('qevora:theme', run);
  return run;
}

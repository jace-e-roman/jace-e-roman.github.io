// Runs on every page: menus, the command menu, themes, Pause motion, mosaics and the dig site in the footer.
import { $, $$, clamp, fit, loop, onScreen, reduced, rng, still, texts, css } from './kit.js';
import { paint, size } from './sprites.js';

const root = document.documentElement;
const T = texts('site-text');

// ---- Top bar
const menu = $('.menu-toggle'), navigation = $('#navigation');
const drops = $$('.has-drop');
const setDrop = (d, open) => { d.classList.toggle('is-open', open); $('.drop-toggle', d).setAttribute('aria-expanded', String(open)); };
const closeDrops = except => drops.forEach(d => d !== except && setDrop(d, false));
const setMenu = open => { menu.setAttribute('aria-expanded', String(open)); navigation.classList.toggle('open', open); menu.textContent = open ? T('close') : T('menu'); };
menu.addEventListener('click', () => setMenu(menu.getAttribute('aria-expanded') !== 'true'));
drops.forEach(d => {
  let byHover = false;
  $('.drop-toggle', d).addEventListener('click', () => { const open = byHover || !d.classList.contains('is-open'); byHover = false; closeDrops(d); setDrop(d, open); });
  d.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse' && innerWidth > 1180 && !d.classList.contains('is-open')) { byHover = true; closeDrops(d); setDrop(d, true); } });
  d.addEventListener('pointerleave', e => { if (e.pointerType === 'mouse' && innerWidth > 1180) { byHover = false; setDrop(d, false); } });
  d.addEventListener('focusout', e => { if (innerWidth > 1180 && !d.contains(e.relatedTarget)) setDrop(d, false); });
});
navigation.addEventListener('click', e => { if (e.target.closest('a')) { setMenu(false); closeDrops(); } });
document.addEventListener('click', e => { if (!e.target.closest('.header')) { setMenu(false); closeDrops(); } });
document.addEventListener('keydown', e => {
  if (e.key !== 'Escape') return;
  const open = drops.find(d => d.classList.contains('is-open'));
  if (open && open.contains(document.activeElement)) $('.drop-toggle', open).focus();
  closeDrops();
  if (navigation.classList.contains('open')) { setMenu(false); menu.focus(); }
});
$('#year').textContent = new Date().getFullYear();

// The section you are reading gets an orange underline in the bar.
const sections = $$('[data-section]', navigation).map(link => [link, document.getElementById(link.dataset.section)]).filter(([, s]) => s);
if (sections.length) {
  const mark = () => {
    const y = innerHeight * .35;
    sections.forEach(([link, s]) => { const r = s.getBoundingClientRect(); link.classList.toggle('is-here', r.top <= y && r.bottom > y); });
  };
  let queued = false;
  addEventListener('scroll', () => { if (!queued) { queued = true; requestAnimationFrame(() => { queued = false; mark(); }); } }, { passive: true });
  mark();
}

// ---- Pause or resume every animation on the page (WCAG 2.2.2)
const motionButtons = $$('.motion-toggle');
function setMotion(paused) {
  root.classList.toggle('motion-paused', paused);
  motionButtons.forEach(b => { b.setAttribute('aria-pressed', String(paused)); b.textContent = T(paused ? 'resume' : 'pause'); });
  const act = $('[data-act=motion] span'); if (act) act.textContent = T(paused ? 'resume' : 'pause');
  document.dispatchEvent(new CustomEvent('qevora:motion', { detail: { paused } }));
}
const toggleMotion = () => setMotion(!root.classList.contains('motion-paused'));
motionButtons.forEach(b => b.addEventListener('click', toggleMotion));

// ---- Surface and Underground
const isDark = () => root.dataset.theme === 'dark';
function applyTheme(dark) {
  if (dark) root.dataset.theme = 'dark'; else delete root.dataset.theme;
  try { localStorage.setItem('qevora-theme', dark ? 'dark' : 'light'); } catch {}
  showTheme(); document.dispatchEvent(new Event('qevora:theme'));
}
function showTheme() {
  $$('[data-theme-set]').forEach(b => b.setAttribute('aria-pressed', String((b.dataset.themeSet === 'dark') === isDark())));
  $('meta[name=theme-color]')?.setAttribute('content', isDark() ? '#1C0E07' : '#FFFAF5');
}
let wiping = false;
function setTheme(dark) {
  if (dark === isDark() || wiping) return;
  if (still()) return applyTheme(dark);
  // Square tiles of the new theme cover the page, the colours change underneath, and the tiles lift away.
  wiping = true;
  const c = document.createElement('canvas'); c.className = 'tile-wipe'; c.width = innerWidth; c.height = innerHeight;
  document.body.append(c);
  const g = c.getContext('2d'), s = Math.max(48, Math.round(innerWidth / 22)), r = rng(Date.now());
  const shades = dark ? ['#1C0E07', '#211109', '#24140A'] : ['#FFFAF5', '#FDF0E4', '#F9DFC8'];
  const cells = [];
  for (let y = 0; y < innerHeight; y += s) for (let x = 0; x < innerWidth; x += s) cells.push([x, y, clamp(r() * .6 + .4 * (1 - y / innerHeight)), shades[Math.floor(r() * 3)]]);
  const T1 = 320, T2 = 340; let t0 = 0, swapped = false;
  const step = now => {
    t0 ||= now; const t = now - t0; g.clearRect(0, 0, c.width, c.height);
    for (const [x, y, k, col] of cells) { const on = t < T1 ? k < t / T1 : k > (t - T1) / T2; if (on || (!swapped && t >= T1)) { g.fillStyle = col; g.fillRect(x, y, s, s); } }
    if (t >= T1 && !swapped) { swapped = true; applyTheme(dark); }
    if (t < T1 + T2) requestAnimationFrame(step); else { c.remove(); wiping = false; }
  };
  requestAnimationFrame(step);
}
$$('[data-theme-set]').forEach(b => b.addEventListener('click', () => setTheme(b.dataset.themeSet === 'dark')));
showTheme();

// ---- Command menu
const command = $('#command');
if (command) {
  const input = $('#command-input'), rows = $$('.command-list li', command), none = $('.command-none', command);
  let at = 0;
  const shown = () => rows.filter(r => !r.hidden);
  const mark = i => { const list = shown(); at = list.length ? (i + list.length) % list.length : 0; rows.forEach(r => r.classList.remove('is-on')); list[at]?.classList.add('is-on'); list[at]?.scrollIntoView({ block: 'nearest' }); };
  const filter = () => { const q = input.value.trim().toLocaleLowerCase(); rows.forEach(r => { r.hidden = !!q && !r.textContent.toLocaleLowerCase().includes(q); }); none.hidden = shown().length > 0; none.textContent = T('none'); mark(0); };
  const open = () => { if (command.open) return; closeDrops(); setMenu(false); command.showModal(); input.value = ''; filter(); input.focus(); };
  $$('[data-command]').forEach(b => b.addEventListener('click', open));
  $('[data-command-close]', command).addEventListener('click', () => command.close());
  command.addEventListener('click', e => { if (e.target === command) command.close(); });
  input.addEventListener('input', filter);
  input.addEventListener('keydown', e => {
    if (e.isComposing) return;
    if (e.key === 'ArrowDown') { e.preventDefault(); mark(at + 1); }
    if (e.key === 'ArrowUp') { e.preventDefault(); mark(at - 1); }
    if (e.key === 'Enter') { e.preventDefault(); $('a,button', shown()[at] || document.createElement('i'))?.click(); }
  });
  command.addEventListener('click', e => {
    const act = e.target.closest('[data-act]');
    if (act) { command.close(); if (act.dataset.act === 'theme') setTheme(!isDark()); else toggleMotion(); }
    else if (e.target.closest('.command-list a')) command.close();
  });
  document.addEventListener('keydown', e => { if ((e.metaKey || e.ctrlKey) && !e.altKey && !e.shiftKey && e.key.toLowerCase() === 'k') { e.preventDefault(); command.open ? command.close() : open(); } });
}

// ---- The cookie notice, in the corner until it is closed once
const notice = $('.notice');
if (notice) {
  let seen = false; try { seen = localStorage.getItem('qevora-notice') === 'seen'; } catch {}
  notice.hidden = seen;
  $('[data-notice-close]', notice).addEventListener('click', () => { notice.hidden = true; try { localStorage.setItem('qevora-notice', 'seen'); } catch {} });
}

// ---- Mosaics: square tiles in one colour family, a few of them knocked loose
const FAMILIES = {
  ember: ['#FF9A3D', '#FF8A20', '#FFAB57', '#FF7A14', '#FFC485', '#FF7A14', '#FFB35C', '#E85A00'],
  gold: ['#FFC83D', '#FFBE2E', '#FFD15C', '#FFB01F', '#FFDC85', '#FFA414'],
  rust: ['#D14E00', '#C24600', '#E05A08', '#B33E00', '#EB6A1A', '#A33600'],
  soil: ['#8A2E00', '#7A2800', '#9D3600', '#6B2200', '#A84000'],
  violet: ['#B3A0FB', '#A692F8', '#C0B0FC', '#9A84F5', '#CDC0FD', '#8F78F9'],
  pink: ['#FFB3D1', '#FFA3C7', '#FFC4DB', '#FF94BD', '#FFD3E4', '#FF87B7'],
  blue: ['#8FCDF8', '#7CC2F6', '#A4D8FA', '#65B4F4', '#B9E3FC', '#4FA5F1'],
  orange: ['#FFB27A', '#FFA463', '#FFC194', '#FF954A', '#FFD0AD', '#FF8630'],
};
$$('[data-mosaic]').forEach((el, n) => {
  const family = FAMILIES[el.dataset.mosaic]; if (!family || el.dataset.mosaic === 'soil') return;
  const canvas = document.createElement('canvas'); canvas.className = 'tiles-bg'; canvas.setAttribute('aria-hidden', 'true'); el.prepend(canvas);
  let cells = [], loose = [], s = 40, cols = 0;
  const draw = b => {
    const g = b.ctx, r = rng(n * 97 + 11);
    s = b.w > 900 ? 48 : 30; cols = Math.ceil(b.w / s); const rowsN = Math.ceil(b.h / s);
    cells = Array.from({ length: cols * rowsN }, () => family[Math.floor(r() ** 1.5 * family.length)]);
    loose = Array.from({ length: Math.round(cells.length / 45) + 1 }, () => [r() * b.w, r() * b.h, s * (.4 + r() * .4), r() * 1.2 - .6, family[Math.floor(r() * family.length)]]);
    cells.forEach((c, i) => { g.fillStyle = c; g.fillRect((i % cols) * s, Math.floor(i / cols) * s, s + .5, s + .5); });
    loose.forEach(l => stray(g, l));
  };
  const box = fit(canvas, draw);
  function stray(g, [x, y, w, a, c]) { g.save(); g.translate(x, y); g.rotate(a); g.fillStyle = c; g.fillRect(-w / 2, -w / 2, w, w); g.restore(); }
  // Now and then a tile changes its mind; the tiles under the pointer light up.
  const swap = i => { if (i < 0 || i >= cells.length) return; cells[i] = family[Math.floor(Math.random() * family.length)]; const g = box.ctx; g.fillStyle = cells[i]; g.fillRect((i % cols) * s, Math.floor(i / cols) * s, s, s); loose.forEach(l => stray(g, l)); };
  let timer = 0;
  onScreen(el, v => { clearInterval(timer); if (v) timer = setInterval(() => { if (!still() && !document.hidden) for (let k = 0; k < 3; k++) swap(Math.floor(Math.random() * cells.length)); }, 260); });
  let lastCell = -1;
  el.addEventListener('pointermove', e => { if (still() || e.pointerType !== 'mouse') return; const r = canvas.getBoundingClientRect(); const i = Math.floor((e.clientY - r.top) / s) * cols + Math.floor((e.clientX - r.left) / s); if (i !== lastCell) { lastCell = i; swap(i); } }, { passive: true });
});

// ---- The dig site: the ball tunnels after the pointer and turns up seven buried things
const dig = $('#dig-canvas');
if (dig) {
  const LAYERS = [[0, '#FFB35C', '#FFA640'], [.12, '#FF7A14', '#F56A00'], [.3, '#D14E00', '#C04600'], [.54, '#8A2E00', '#7A2800'], [.78, '#3D1503', '#4A1A05']];
  const THINGS = ['worm', 'key', 'chest', 'boot', 'bone', 'gem', 'floppy'];
  const SPOTS = [[.1, .66], [.27, .84], [.36, .4], [.6, .8], [.71, .5], [.83, .84], [.93, .42]];
  const note = $('.dig-text'), count = $('.dig-count');
  let cell = 10, cols = 0, rowsN = 0, dug, soil, items = [], bits = [], pos = { x: 0, y: -1 }, target = null, W = 0, H = 0, face = 0, chain = 0;
  const tunnel = () => css('--ink') === '#1a0f08' ? '#1A0F08' : '#FDF0E4';
  function paintSoil(b) {
    soil = document.createElement('canvas'); soil.width = Math.round(b.w); soil.height = Math.round(b.h);
    const g = soil.getContext('2d'), r = rng(7);
    for (let y = 0; y < rowsN; y++) {
      const f = y / rowsN, layer = LAYERS.filter(l => l[0] <= f).pop();
      for (let x = 0; x < cols; x++) { g.fillStyle = r() < .1 ? layer[2] : layer[1]; g.fillRect(x * cell, y * cell, cell, cell); }
    }
  }
  function reset() {
    dug = new Uint8Array(cols * rowsN); bits = [];
    items = THINGS.map((name, i) => ({ name, x: SPOTS[i][0] * W, y: SPOTS[i][1] * H, found: false }));
    pos = { x: W / 2, y: -cell }; target = null; count.textContent = '0/7'; note.textContent = T('dig');
  }
  function carve(x, y) {
    const cx = Math.floor(x / cell), cy = Math.floor(y / cell);
    for (let j = -2; j <= 2; j++) for (let i = -2; i <= 2; i++) {
      if (i * i + j * j > 5) continue;
      const a = cx + i, b = cy + j;
      if (a < 0 || b < 0 || a >= cols || b >= rowsN || dug[b * cols + a]) continue;
      dug[b * cols + a] = 1;
      if (bits.length < 90 && Math.random() < .5) bits.push({ x: a * cell, y: b * cell, vx: (Math.random() - .5) * .25, vy: -Math.random() * .22, t: 420, c: LAYERS.filter(l => l[0] <= b / rowsN).pop()[1] });
    }
  }
  function draw() {
    const g = box.ctx; if (!soil) return;
    g.drawImage(soil, 0, 0, box.w, box.h);
    g.fillStyle = tunnel();
    for (let y = 0; y < rowsN; y++) for (let x = 0; x < cols;) { if (!dug[y * cols + x]) { x++; continue; } let n = 1; while (x + n < cols && dug[y * cols + x + n]) n++; g.fillRect(x * cell, y * cell, n * cell, cell); x += n; }
    const s = Math.max(2, Math.round(cell / 4));
    items.forEach(it => { if (!it.found) return; const z = size(it.name); paint(g, it.name, it.x - z.w * s / 2, it.y - z.h * s / 2, s); });
    bits.forEach(p => { g.fillStyle = p.c; g.fillRect(p.x, p.y, cell * .6, cell * .6); });
    const bs = Math.max(2, Math.round(cell * 3.2 / 16));
    if (pos.y > -cell) paint(g, face < 0 ? 'left' : 'ball', pos.x - 8 * bs, pos.y - 8 * bs, bs, { edge: '#FFFAF5' });
  }
  function step(dt) {
    let busy = false;
    if (target) {
      const dx = target.x - pos.x, dy = target.y - pos.y, d = Math.hypot(dx, dy), go = Math.min(d, dt * .42 * (W > 800 ? 1.3 : 1));
      if (d > 1.5) {
        busy = true; if (Math.abs(dx) > 4) face = Math.sign(dx);
        for (let k = 0; k < go; k += cell / 2) carve(pos.x + dx / d * k, pos.y + dy / d * k);
        pos.x += dx / d * go; pos.y += dy / d * go;
      } else target = null;
      for (const it of items) if (!it.found && Math.hypot(it.x - pos.x, it.y - pos.y) < cell * 4) {
        it.found = true; chain = items.filter(i => i.found).length;
        for (let j = -4; j <= 4; j += 2) for (let i = -4; i <= 4; i += 2) if (i * i + j * j < 20) carve(it.x + i * cell, it.y + j * cell);
        note.textContent = T(chain === 7 ? 'all' : it.name); count.textContent = `${chain}/7`;
      }
    }
    bits = bits.filter(p => { p.t -= dt; p.vy += dt * .0012; p.x += p.vx * dt; p.y += p.vy * dt; return p.t > 0; });
    draw(); return busy || bits.length > 0;
  }
  const box = fit(dig, b => { W = b.w; H = b.h; cell = b.w > 900 ? 10 : 7; cols = Math.ceil(b.w / cell); rowsN = Math.ceil(b.h / cell); paintSoil(b); reset(); requestAnimationFrame(draw); });
  const run = loop(dig, step);
  document.addEventListener('qevora:theme', () => requestAnimationFrame(draw));
  const aim = e => {
    const r = dig.getBoundingClientRect(), x = clamp(e.clientX - r.left, 0, W), y = clamp(e.clientY - r.top, cell, H - cell);
    if (pos.y < 0) pos = { x: e.pointerType === 'mouse' ? clamp(x, 0, W) : W / 2, y: 0 };
    target = { x, y }; run();
  };
  dig.addEventListener('pointermove', aim); dig.addEventListener('pointerdown', aim);
  dig.addEventListener('keydown', e => {
    const by = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key]; if (!by) return;
    e.preventDefault(); if (pos.y < 0) pos.y = 0;
    const from = target || pos; target = { x: clamp(from.x + by[0] * cell * 4, 0, W), y: clamp(from.y + by[1] * cell * 4, cell, H - cell) }; run();
  });
  $('.dig-reset').addEventListener('click', () => { reset(); draw(); });
}

// Exposed for the homepage script.
window.qevora = { setTheme, setMotion, reduced };

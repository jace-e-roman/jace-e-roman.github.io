// The shared qevora.dev behaviour (menu, themes, mosaics, command menu, dig site), plus the news-only parts.
import './site.js';
import { $, $$ } from './kit.js';
import { firstDraws } from './random.js';

// Seed demo in the random numbers story
const demo = $('.seed');
if (demo) {
  const input = $('input', demo), cells = $$('.seed-out li', demo), status = $('.seed-status', demo);
  const show = raw => {
    const seed = Number(raw), ok = /^\d{1,9}$/.test(String(raw).trim());
    input.setAttribute('aria-invalid', String(!ok));
    if (!ok) { status.textContent = 'Use a whole number from 0 to 999999999.'; return; }
    firstDraws(seed, cells.length).forEach((v, i) => { $('b', cells[i]).textContent = v.toFixed(4); $('rect', cells[i]).setAttribute('height', v * 100); $('rect', cells[i]).setAttribute('y', 100 - v * 100); });
    status.textContent = `Seed ${seed} gives these eight numbers every time.`;
    $$('[data-seed]', demo).forEach(b => b.setAttribute('aria-pressed', String(Number(b.dataset.seed) === seed)));
  };
  input.addEventListener('input', () => show(input.value));
  $$('[data-seed]', demo).forEach(b => b.addEventListener('click', () => { input.value = b.dataset.seed; show(b.dataset.seed); }));
}

// Topic filter in the archive
const topics = $$('[data-topic]');
if (topics.length) {
  const rows = $$('[data-row]');
  topics.forEach(b => b.addEventListener('click', () => {
    topics.forEach(t => t.setAttribute('aria-pressed', String(t === b)));
    rows.forEach(r => { r.hidden = !!b.dataset.topic && r.dataset.row !== b.dataset.topic; });
  }));
}

// Copy a link to a story
$$('[data-copy]').forEach(b => b.addEventListener('click', async () => {
  const label = $('span', b);
  try { await navigator.clipboard.writeText(b.dataset.copy); label.textContent = 'Link copied'; } catch { label.textContent = 'Copy failed'; }
  setTimeout(() => { label.textContent = 'Copy link'; }, 1800);
}));

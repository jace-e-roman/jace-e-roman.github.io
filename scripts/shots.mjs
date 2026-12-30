// Checks every page at several widths in both themes, and saves screenshots to $S/news. Needs PLAYWRIGHT and CHROME.
import { createRequire } from 'module'; import http from 'http'; import fs from 'fs'; import path from 'path';
const { chromium } = createRequire(import.meta.url)(process.env.PLAYWRIGHT);
const T = { '.html': 'text/html', '.css': 'text/css', '.js': 'text/javascript', '.svg': 'image/svg+xml', '.png': 'image/png', '.woff2': 'font/woff2', '.ico': 'image/x-icon', '.xml': 'text/xml' };
const csp = fs.readFileSync('public/_headers', 'utf8').match(/Content-Security-Policy: (.*)/)[1].replace('; upgrade-insecure-requests', '');
const s = http.createServer((q, r) => { let f = 'public' + q.url.split('?')[0]; if (f.endsWith('/')) f += 'index.html'; fs.readFile(f, (e, d) => { r.writeHead(e ? 404 : 200, { 'content-type': T[path.extname(f)] || 'text/plain', 'content-security-policy': csp }); r.end(d); }); }).listen(0);
const base = `http://localhost:${s.address().port}`, out = `${process.env.S}/news`; fs.mkdirSync(out, { recursive: true });
const b = await chromium.launch({ executablePath: process.env.CHROME });
const pages = ['/', '/archive/', '/about/', '/404.html', ...fs.readdirSync('posts').map(f => `/${f.slice(0, -3)}/`)];
let n = 0; const bad = [], links = new Set();
const visit = async (u, w, dark, shot) => {
  const p = await b.newPage({ viewport: { width: w, height: 900 } }); const at = `${u} ${w} ${dark ? 'dark' : 'light'}`;
  p.on('console', m => m.type() === 'error' && bad.push(`${at}: ${m.text()}`)); p.on('pageerror', e => bad.push(`${at}: ${e}`)); p.on('response', r => r.status() >= 400 && bad.push(`${at}: ${r.status()} ${r.url()}`));
  await p.emulateMedia({ reducedMotion: 'reduce' }); if (dark) await p.addInitScript(() => localStorage.setItem('qevora-theme', 'dark'));
  await p.goto(base + u); await p.waitForTimeout(250); n++;
  const r = await p.evaluate(() => ({ over: document.documentElement.scrollWidth - innerWidth, wide: [...document.querySelectorAll('main *,header *')].filter(e => { const q = e.getBoundingClientRect(); return q.width && q.right > innerWidth + 1 && !e.closest('pre,.table'); }).map(e => e.className || e.tagName).slice(0, 3), h1: document.querySelectorAll('h1').length, links: [...document.querySelectorAll('a[href^="/"],a[href^="#"]')].map(a => a.pathname + a.hash) }));
  if (r.over > 0 || r.wide.length || r.h1 !== 1) bad.push(`${at}: ${JSON.stringify({ ...r, links: 0 })}`);
  r.links.forEach(l => links.add(l));
  if (shot) { const h = await p.evaluate(() => document.querySelector('footer').offsetTop); await p.screenshot({ path: `${out}/${shot}.png`, fullPage: true, clip: { x: 0, y: 0, width: w, height: h } }); }
  await p.close();
};
const jobs = []; for (const u of pages) for (const w of [320, 390, 768, 1024, 1200, 1440, 1920]) for (const d of [false, true]) { const name = (u.replace(/\W/g, '') || 'home') + '-' + w + (d ? '-dark' : ''); jobs.push(() => visit(u, w, d, w === 390 && !d || w === 1440 ? name : '')); }
await Promise.all(Array.from({ length: 6 }, async () => { while (jobs.length) await jobs.pop()(); }));
for (const l of links) { const [f, h] = l.split('#'), file = 'public' + (f.endsWith('/') ? f + 'index.html' : f); if (!fs.existsSync(file) || (h && h !== 'main' && !fs.readFileSync(file, 'utf8').includes(`id="${h}"`))) bad.push(`broken link ${l}`); }
// The parts people click
const p = await b.newPage({ viewport: { width: 1440, height: 900 } }); await p.goto(base + '/random-numbers-as-data/');
await p.click('[data-seed="2026"]'); if (await p.textContent('.seed-out b') !== '0.1191') bad.push('seed button');
await p.fill('.seed input', 'abc'); if (!(await p.textContent('.seed-status')).startsWith('Use a whole')) bad.push('seed error');
await p.keyboard.press('Meta+k'); await p.fill('#command-input', 'toxic'); await p.fill('#command-input', 'took'); await p.keyboard.press('Enter'); await p.waitForURL('**/the-result-i-took-back/');
await p.goto(base + '/archive/'); await p.click('[data-topic="AI agents"]'); if (await p.locator('[data-row]:visible').count() !== 1) bad.push('filter');
await p.click('[data-theme-set=dark]'); await p.waitForTimeout(900); if (await p.getAttribute('html', 'data-theme') !== 'dark') bad.push('theme');
// Social image
const o = await b.newPage({ viewport: { width: 1200, height: 630 } }); await o.goto(base + '/');
await o.evaluate(() => { const m = document.querySelector('.lead-art').cloneNode(); m.className = 'og'; m.removeAttribute('data-mosaic'); const svg = document.querySelector('.brand-ball').cloneNode(true); document.body.replaceChildren(m); m.append(svg); const h = document.createElement('h1'); h.innerHTML = 'qevora<br><span class="period">.</span>news'; m.append(h);
  const sh = new CSSStyleSheet(); sh.replaceSync('.og{position:fixed;inset:0;display:flex;align-items:center;gap:60px;padding:0 90px;color:#1a0f08;background:#fffaf5;border-bottom:26px solid #ff6a00}.og svg{width:330px;height:auto;flex:none;filter:drop-shadow(12px 12px 0 #1a0f0830)}.og h1{font-size:170px;font-weight:600;line-height:.95;letter-spacing:-.06em}'); document.adoptedStyleSheets = [sh]; });
if (process.argv.includes('--social')) await o.screenshot({ path: 'public/og-image.png' });
await b.close(); s.close(); console.log(`${n} page views, ${links.size} links, ${bad.length} problems`); bad.slice(0, 25).forEach(l => console.log(l));

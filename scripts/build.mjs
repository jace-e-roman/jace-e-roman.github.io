// Turns posts/*.md into the whole site in public/. Add a post, run `npm run build`.
import fs from 'node:fs';
import { marked } from 'marked';
import { svg, silhouette } from '../src/sprites.js';
import { FIGURES } from './figures.mjs';

export const SITE = 'https://jace-e-roman.github.io';   // change this one line to move the site to another address
const V = 2, MAIL = 'jace@qevora.dev', AUTHOR = 'Jace E. Roman', ISSUE = 1;
const DESC = 'Short, plain stories about research, AI, medicine and software from qevora, with the sources and the limits.';
const SUBSCRIBE = `mailto:${MAIL}?subject=${encodeURIComponent('Subscribe to qevora.news')}`;
const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const day = d => new Date(`${d}T12:00:00Z`).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric', timeZone: 'UTC' });
const line = d => `<svg class="ico" viewBox="0 0 16 16" width="16" height="16" aria-hidden="true" focusable="false"><path d="${d}" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="square"/></svg>`;
const ICO = { find: line('M10.2 10.2L14 14M11.5 7a4.5 4.5 0 1 1-9 0 4.5 4.5 0 0 1 9 0z'), cross: line('M4 4l8 8M12 4l-8 8'), back: line('M5.5 3L2.5 6l3 3M3 6h6a4 4 0 0 1 0 8H6'), arrow: line('M2.5 8h10M9 4.5L12.5 8 9 11.5'), mail: line('M2 4h12v8.5H2zM2.5 4.5L8 9l5.5-4.5'), sun: line('M8 1v2M8 13v2M1 8h2M13 8h2M5.5 5.5h5v5h-5z'), moon: line('M12.5 10A5.5 5.5 0 0 1 6 3.5a5 5 0 1 0 6.5 6.5z') };

// ---- Posts
// Curly quotes in text, never in tags or code.
const smart = h => h.split(/(<pre[\s\S]*?<\/pre>|<code[\s\S]*?<\/code>|<[^>]+>)/).map((t, i) => (i % 2 ? t : t.replace(/&#39;/g, "'").replace(/&quot;/g, '"').replace(/(^|[\s(])"/g, '$1“').replace(/"/g, '”').replace(/(^|[\s(])'/g, '$1‘').replace(/'/g, '’'))).join('');
marked.use({ renderer: {
  table(t) { return `<div class="table" tabindex="0" role="region" aria-label="Table">${marked.Renderer.prototype.table.call(this, t)}</div>`; },
  code({ text }) { return `<pre tabindex="0"><code>${esc(text)}</code></pre>`; },
} });
const NEED = ['title', 'summary', 'topic', 'date', 'sprite', 'mosaic'];
const posts = fs.readdirSync('posts').filter(f => f.endsWith('.md')).map(f => {
  const [, head, body] = fs.readFileSync(`posts/${f}`, 'utf8').match(/^---\n([\s\S]*?)\n---\n([\s\S]*)$/) || [];
  if (!head) throw new Error(`${f}: no front matter`);
  const p = Object.fromEntries(head.split('\n').map(l => [l.slice(0, l.indexOf(':')).trim(), l.slice(l.indexOf(':') + 1).trim()]));
  for (const k of NEED) if (!p[k]) throw new Error(`${f}: missing ${k}`);
  p.title = smart(p.title); p.summary = smart(p.summary);
  p.slug = f.slice(0, -3); p.path = `/${p.slug}/`; p.minutes = Math.max(1, Math.round(body.split(/\s+/).length / 220));
  p.plain = smart(marked.parse(body.replace(/^\{\{\w+\}\}$/gm, '*See the figure on the site.*')));
  p.html = smart(marked.parse(body)).replace(/<p>\{\{(\w+)\}\}<\/p>/g, (_, k) => { if (!FIGURES[k]) throw new Error(`${f}: no figure ${k}`); return FIGURES[k](); });
  return p;
}).sort((a, b) => b.date.localeCompare(a.date) || !!b.lead - !!a.lead || (a.order || 99) - (b.order || 99) || a.slug.localeCompare(b.slug));
const lead = posts.find(p => p.lead) || posts[0];
const TOPICS = [...new Set(posts.map(p => p.topic))];

// ---- Parts every page shares
const ball = svg('ball', { cls: 'brand-ball' });
const header = active => {
  const link = (href, name, key) => `<a class="nav-link" href="${href}"${key === active ? ' aria-current="page"' : ''}>${name}</a>`;
  return `<div class="globalnav"><header class="header"><a class="brand" href="/" aria-label="qevora.news home">${ball}<span>qevora<span class="period">.</span>news</span></a><button class="menu-toggle" type="button" aria-expanded="false" aria-controls="navigation">Menu</button>
<nav id="navigation" aria-label="Main navigation">${link('/', 'Latest', 'home')}${link('/archive/', 'All stories', 'archive')}${link('/about/', 'About', 'about')}<span class="nav-gap"></span><button class="nav-link nav-find" type="button" data-command aria-label="Open the command menu">${ICO.find}</button><a class="nav-link" href="https://qevora.dev/">qevora.dev</a><a class="nav-get" href="#subscribe">Get the newsletter</a></nav></header></div>`;
};
const TEXT = { menu: 'Menu', close: 'Close', pause: 'Pause motion', resume: 'Resume motion', worm: 'You found an outlier. Keep it in.', key: 'You found a key finding.', chest: 'You found the supplementary data.', boot: 'You found a boot, for strapping.', bone: 'You found a bone to pick with reviewer 2.', gem: 'You found a result that replicates.', floppy: 'You found the original raw data.', all: 'All seven. That is a full dataset.', dig: 'Something is buried down here. Move to dig.', none: 'No story on that yet.' };
const row = (href, s, t) => `<li><a href="${href}">${svg(s)}<span>${t}</span></a></li>`;
const act = (k, s, t) => `<li><button type="button" data-act="${k}">${svg(s)}<span>${t}</span></button></li>`;
const col = (t, l) => `<div class="foot-col"><h2>${t}</h2>${l.map(([h, n]) => `<a href="${h}">${n}</a>`).join('')}</div>`;
const subscribe = `<section class="closing" id="subscribe"><div class="container"><h2 class="section-title">Get the next one.</h2><p class="lead">Send us an email and we’ll add you to the list. You can also follow the feed in any RSS reader.</p><div class="actions"><a class="button" href="${SUBSCRIBE}">${ICO.mail}Subscribe by email</a><a class="text-link" href="/feed.xml">RSS feed</a></div><p class="small">We only use your address to send you stories. Reply any time to leave the list.</p></div></section>`;
const footer = `<footer><nav class="foot-cols" aria-label="Footer navigation">${col('Stories', posts.slice(0, 6).map(p => [p.path, p.title]))}${col('Read', [['/', 'Latest'], ['/archive/', 'All stories'], ['/feed.xml', 'RSS feed'], ['#dig', 'Dig for treasure']])}${col('qevora.news', [['/about/', 'About'], ['/about/#corrections', 'Corrections'], ['/about/#privacy', 'Privacy'], [`mailto:${MAIL}`, 'Contact']])}${col('More from qevora', [['https://qevora.dev/', 'qevora.dev'], ['https://qevora.dev/integrity/', 'Research integrity'], ['https://qevora.dev/download/', 'qevora Studio'], ['https://qevora.dev/about/', 'Founder page'], ['https://jace.qevora.dev/', 'Portfolio'], ['https://www.linkedin.com/in/jace-e-roman-707403344/', 'LinkedIn']])}</nav>
<div class="foot-stage">${silhouette('foot-ball')}<div class="footer-bottom"><p>© <span id="year">2026</span> qevora. All rights reserved.</p><div class="footer-end"><button class="chip-button" type="button" data-command>Command menu <kbd>⌘K</kbd></button><div class="theme-switch" role="group" aria-label="Theme"><button type="button" data-theme-set="light" aria-pressed="true">${ICO.sun}<span>Surface</span></button><button type="button" data-theme-set="dark" aria-pressed="false">${ICO.moon}<span>Underground</span></button></div><button class="motion-toggle" type="button" aria-pressed="false">Pause motion</button></div></div></div>
<div class="dig" id="dig"><canvas id="dig-canvas" tabindex="0" role="img" aria-label="A patch of soil. Move the pointer or use the arrow keys to dig for seven buried things."></canvas><p class="dig-note" role="status"><span class="dig-text">${TEXT.dig}</span> <span class="dig-count">0/7</span><button type="button" class="dig-reset" aria-label="Fill the tunnels back in">${ICO.back}</button></p></div></footer>
<dialog class="command" id="command" aria-label="Command menu"><div class="command-box"><div class="command-top">${ICO.find}<input type="text" id="command-input" placeholder="Find a story" aria-label="Search the site" autocomplete="off" spellcheck="false"><button class="command-close" type="button" data-command-close aria-label="Close">${ICO.cross}</button></div><ul class="command-list">${posts.map(p => row(p.path, p.sprite, p.title)).join('')}${row('/archive/', 'book', 'All stories')}${row('/about/', 'happy', 'About')}${act('theme', 'lab', 'Switch between Surface and Underground')}${act('motion', 'ball', 'Pause motion')}</ul><p class="command-none" hidden></p></div></dialog>
<template id="site-text">${Object.entries(TEXT).map(([k, v]) => `<i data-k="${k}">${v}</i>`).join('')}</template>`;

const urls = [];
function page(path, { title, desc, active = '', main, post = null, index = true }) {
  const url = SITE + path, image = `${SITE}/og-image.png`;
  const ld = post ? { '@context': 'https://schema.org', '@type': 'BlogPosting', headline: post.title, description: post.summary, datePublished: post.date, dateModified: post.updated || post.date, articleSection: post.topic, mainEntityOfPage: url, image, author: { '@type': 'Person', name: AUTHOR, url: 'https://jace.qevora.dev/' }, publisher: { '@type': 'Organization', name: 'qevora', url: 'https://qevora.dev/' } }
    : path === '/' ? { '@context': 'https://schema.org', '@type': 'Blog', name: 'qevora.news', url, description: DESC, publisher: { '@type': 'Organization', name: 'qevora', url: 'https://qevora.dev/' } } : null;
  const html = `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${esc(title)}</title><meta name="description" content="${esc(desc)}">${index ? `<link rel="canonical" href="${url}">` : '<meta name="robots" content="noindex">'}<meta name="theme-color" content="#FFFAF5"><meta property="og:site_name" content="qevora.news"><meta property="og:type" content="${post ? 'article' : 'website'}"><meta property="og:title" content="${esc(post ? post.title : title)}"><meta property="og:description" content="${esc(desc)}"><meta property="og:url" content="${url}"><meta property="og:image" content="${image}"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630"><meta property="og:image:alt" content="qevora.news, with the orange qevora ball"><meta name="twitter:card" content="summary_large_image"><link rel="icon" href="/favicon.ico" sizes="32x32"><link rel="icon" href="/assets/ball.svg" type="image/svg+xml"><link rel="icon" href="/favicon-192.png" sizes="192x192" type="image/png"><link rel="apple-touch-icon" href="/apple-touch-icon.png"><link rel="alternate" type="application/rss+xml" title="qevora.news" href="/feed.xml"><script src="/theme.js?v=${V}"></script><link rel="preload" href="/assets/fonts/host-grotesk.woff2" as="font" type="font/woff2" crossorigin><link rel="stylesheet" href="/styles.css?v=${V}"><script src="/app.js?v=${V}" defer></script>${ld ? `<script type="application/ld+json">${JSON.stringify(ld).replace(/</g, '\\u003c')}</script>` : ''}</head>
<body><a class="skip" href="#main">Skip to content</a>${header(active)}
<main id="main">${main}${subscribe}</main>
${footer}</body></html>`;
  const out = path.endsWith('.html') ? `public${path}` : `public${path}index.html`;
  fs.mkdirSync(out.slice(0, out.lastIndexOf('/')), { recursive: true }); fs.writeFileSync(out, html);
  if (index) urls.push([url, post ? post.updated || post.date : posts[0].date]);
}

const kicker = p => `<span class="kicker">${p.topic}</span>`;
const tile = p => `<li class="tile"><div class="tile-art mosaic" data-mosaic="${p.mosaic}">${svg(p.sprite)}</div>${kicker(p)}<h3 class="tile-title"><a class="tile-link" href="${p.path}">${p.title}</a></h3><p>${p.summary}</p><p class="meta">${p.minutes} min read</p></li>`;
const more = (title, list) => list.length ? `<section class="more"><div class="more-head"><h2>${title}</h2><a class="text-link" href="/archive/">All stories</a></div><ul class="tiles${list.length === 5 ? ' is-five' : ''}">${list.map(tile).join('')}</ul></section>` : '';

// ---- Pages
page('/', { title: 'qevora.news: research, AI and medicine', desc: DESC, active: 'home', main: `<div class="masthead"><h1>qevora<span class="period">.</span>news</h1><div class="strip"><span>Issue ${ISSUE}</span><span>${day(posts[0].date)}</span><span>Research, AI and medicine</span></div></div>
<article class="lead-story"><div class="lead-art mosaic" data-mosaic="${lead.mosaic}">${svg(lead.sprite)}</div><div class="lead-copy">${kicker(lead)}<h2><a class="tile-link" href="${lead.path}">${lead.title}</a></h2><p class="lead">${lead.summary}</p><p class="meta">${lead.minutes} min read</p></div></article>
${more('Also in this issue', posts.filter(p => p !== lead).slice(0, 5))}` });

for (const p of posts) page(p.path, { title: `${p.title} | qevora.news`, desc: p.summary, post: p, main: `<article><div class="story-top"><div class="story-copy">${kicker(p)}<h1>${p.title}</h1><p class="lead">${p.summary}</p><p class="meta"><span>By ${AUTHOR}</span> · <span><time datetime="${p.date}">${day(p.date)}</time></span> · <span>${p.minutes} min read</span></p></div><div class="story-art mosaic" data-mosaic="${p.mosaic}">${svg(p.sprite)}</div></div>
<div class="story">${p.html}<div class="story-end"><button class="btn btn-peach btn-small" type="button" data-copy="${SITE + p.path}"><span aria-live="polite">Copy link</span></button><a class="btn btn-peach btn-small" href="mailto:${MAIL}?subject=${encodeURIComponent(`Correction: ${p.title}`)}">Report a mistake</a></div></div></article>
${more('Read next', posts.filter(q => q !== p).slice(0, 3))}` });

page('/archive/', { title: 'All stories | qevora.news', desc: 'Every story on qevora.news, newest first.', active: 'archive', main: `<div class="container page-top"><h1 class="display">All stories</h1></div><div class="container filters" role="group" aria-label="Filter by topic"><button class="chip-button" type="button" data-topic="" aria-pressed="true">Everything</button>${TOPICS.map(t => `<button class="chip-button" type="button" data-topic="${t}" aria-pressed="false">${t}</button>`).join('')}</div>
<div class="rows">${posts.map(p => `<article class="row" data-row="${p.topic}"><div class="row-art mosaic" data-mosaic="${p.mosaic}">${svg(p.sprite)}</div><div><h2><a class="tile-link" href="${p.path}">${p.title}</a></h2><p>${p.summary}</p></div><p class="meta">${p.topic}<br>${day(p.date)}</p></article>`).join('')}</div>` });

page('/about/', { title: 'About | qevora.news', desc: 'Who writes qevora.news, how stories are checked and how to report a mistake.', active: 'about', main: `<div class="container page-top"><h1 class="display">About qevora.news</h1><p class="lead">Short stories about research, AI, medicine and software, in plain words. It’s written by ${AUTHOR}, who runs qevora.</p></div>
<div class="container about"><div class="legal"><h2>How stories are made</h2><p>Every number links to where it came from. When a story covers our own work, it says so, and it includes what the work doesn’t show.</p><p>AI tools help with drafting and code. ${AUTHOR} is responsible for what gets published.</p><p>Health stories explain research. They aren’t medical advice.</p><h2>Our interest</h2><p>qevora makes qevora Studio, a Mac app for checking research. Some stories cover the same problems the app works on.</p><h2 id="corrections">Corrections</h2><p>If something is wrong, email <a href="mailto:${MAIL}">${MAIL}</a>. We’ll fix the story and say what changed at the bottom of it.</p><h2 id="privacy">Privacy</h2><p>This site doesn’t set cookies or track you. If you change the theme, that choice is saved in your own browser and never sent to us. If you subscribe by email, we use your address only to send you stories.</p></div></div>` });

page('/404.html', { title: 'Page not found | qevora.news', desc: 'This page does not exist.', index: false, main: `<div class="lost">${svg('blink')}<h1 class="display">Nothing buried here.</h1><p class="lead">That page doesn’t exist, or it moved.</p><a class="btn" href="/">Go to the latest stories</a></div>` });

// ---- Files for readers and search engines
const x = esc, abs = h => h.replace(/href="\//g, `href="${SITE}/`);
fs.writeFileSync('public/feed.xml', `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom" xmlns:content="http://purl.org/rss/1.0/modules/content/"><channel><title>qevora.news</title><link>${SITE}/</link><description>${x(DESC)}</description><language>en</language><atom:link href="${SITE}/feed.xml" rel="self" type="application/rss+xml"/>
${posts.map(p => `<item><title>${x(p.title)}</title><link>${SITE + p.path}</link><guid>${SITE + p.path}</guid><pubDate>${new Date(`${p.date}T12:00:00Z`).toUTCString()}</pubDate><category>${x(p.topic)}</category><description>${x(p.summary)}</description><content:encoded>${x(abs(p.plain))}</content:encoded></item>`).join('\n')}
</channel></rss>\n`);
fs.writeFileSync('public/sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.map(([u, d]) => `<url><loc>${u}</loc><lastmod>${d}</lastmod></url>`).join('\n')}\n</urlset>\n`);
fs.writeFileSync('public/robots.txt', `User-agent: *\nAllow: /\nSitemap: ${SITE}/sitemap.xml\n`);
fs.writeFileSync('public/styles.css', fs.readFileSync('src/theme.css', 'utf8') + fs.readFileSync('src/news.css', 'utf8'));
console.log(`${posts.length} posts, ${urls.length} pages`);

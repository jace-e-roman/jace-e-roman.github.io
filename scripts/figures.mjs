// Figures that stories pull in with {{name}}. Numbers come from the sources each story links to.
import { firstDraws } from '../src/random.js';

const box = c => `<svg viewBox="0 0 12 12" aria-hidden="true"><rect class="${c}" width="12" height="12"/></svg>`;
const figure = (title, key, body, note, cls = '') => `<figure class="figure ${cls}"><div class="figure-top"><b>${title}</b>${key}</div>${body}<figcaption>${note}</figcaption></figure>`;

const bar = (cls, name, n, total) => `<div class="bar"><svg role="img" aria-label="${name}: ${n} of ${total}"><title>${name}: ${n} of ${total}</title><rect class="track" width="100%" height="100%"/><rect class="${cls}" width="${n / total * 100}%" height="100%"/></svg><b>${n} <small>${+(n / total * 100).toFixed(1)}%</small></b></div>`;
const aegis = () => figure('200 test cases, one model', `<div class="key"><span>${box('s2')}Agent alone</span><span>${box('s1')}With organized evidence</span></div>`,
  `<div class="bars">${[['Correct calls, including passing a case on', 81, 134], ['Cases it answered itself', 35, 56], ['Serious errors', 12, 0]].map(([t, a, b]) => `<div class="bars-row"><h4>${t}</h4>${bar('s2', 'Agent alone', a, 200)}${bar('s1', 'With organized evidence', b, 200)}</div>`).join('')}</div>`,
  'Held-out synthetic scenarios, Qwen3 4B. Source: AEGIS manuscript, confirmatory results.');

const MAX = 0.7, at = v => `${v / MAX * 100}%`;
const range = (name, was, lo, mean, hi) => `<div class="bars-row range"><h4>${name}</h4><svg role="img" aria-label="${name}: first result ${was}; 21 reruns from ${lo} to ${hi}, average ${mean}"><title>First result ${was}. Reruns ${lo} to ${hi}, average ${mean}.</title><rect class="track" y="20" width="100%" height="4"/><rect class="s1" x="${at(lo)}" y="14" width="${at(hi - lo)}" height="16"/><line class="tick" x1="${at(mean)}" x2="${at(mean)}" y1="8" y2="36"/><circle class="ring" cx="${at(was)}" cy="22" r="8"/></svg><div class="scale"><span>0</span><span>${MAX}</span></div><p>First result ${was}. Reruns ran from ${lo} to ${hi}, with an average of ${mean}.</p></div>`;
const clintox = () => figure('One neural network, 21 reruns', `<div class="key"><span><svg viewBox="0 0 12 12" aria-hidden="true"><circle class="s2" cx="6" cy="6" r="6"/></svg>First result</span><span>${box('s1')}Range of reruns</span><span><svg viewBox="0 0 12 12" aria-hidden="true"><path class="tick" d="M6 0v12"/></svg>Average</span></div>`,
  `<div class="bars">${range('Random split', '0.064', '0.140', '0.365', '0.632')}${range('Harder split, with unfamiliar molecules', '0.150', '0.097', '0.267', '0.479')}</div>`,
  'Average precision on ClinTox. Only the training seed changed between reruns.');

const tests = () => figure('Three groups of test columns', '',
  `<div class="counts"><div><b>15<small> of 15</small></b><span>planted columns found. We made these with common generators and seeds.</span></div><div><b>0<small> of 1,092</small></b><span>columns flagged in the example datasets that come with R.</span></div><div><b>0<small> of 239</small></b><span>random columns flagged that didn’t use a common seed.</span></div></div>`,
  'Our own tests of the version in qevora Studio 0.5.1. Your data may behave differently.');

const seed = () => figure('Pick a seed', '',
  `<div class="seed-bar"><label>Seed<input type="text" inputmode="numeric" maxlength="9" value="42" autocomplete="off"></label>${[0, 1, 42, 123, 2026].map(s => `<button class="chip-button" type="button" data-seed="${s}" aria-pressed="${s === 42}">${s}</button>`).join('')}</div><ul class="seed-out">${firstDraws(42).map(v => `<li><svg viewBox="0 0 10 100" preserveAspectRatio="none" aria-hidden="true"><rect class="s1" y="${100 - v * 100}" width="10" height="${v * 100}"/></svg><b>${v.toFixed(4)}</b></li>`).join('')}</ul>`,
  '<span class="seed-status" role="status">Seed 42 gives these eight numbers every time.</span> To check it, run <code>random.seed(42)</code> and then <code>random.random()</code> in Python.', 'seed');

const pct = (cls, name, v) => `<div class="bar"><svg role="img" aria-label="${name}: ${v}%"><title>${name}: ${v}%</title><rect class="track" width="100%" height="100%"/><rect class="${cls}" width="${v}%" height="100%"/></svg><b>${v}%</b></div>`;
const radar = () => figure('Doctors with and without the AI', `<div class="key"><span>${box('s2')}Internet only</span><span>${box('s1')}Internet and RaDaR</span></div>`,
  `<div class="bars">${[['Found the right disease', 28.0, 49.4], ['Felt confident when they were wrong', 27.1, 65.9]].map(([t, a, b]) => `<div class="bars-row"><h4>${t}</h4>${pct('s2', 'Internet only', a.toFixed(1))}${pct('s1', 'Internet and RaDaR', b.toFixed(1))}</div>`).join('')}</div>`,
  '76 doctors, five cases each. “Confident” means 4 or 5 on a 5-point scale. Source: Chen and others, Nature Medicine, 2026.');

const LO = -150, HI = 200, ml = v => `${(v - LO) / (HI - LO) * 100}%`, signed = v => (v < 0 ? '−' : '+') + Math.abs(v);
const dose = (name, n, cls, lo, mean, hi) => `<div class="bars-row range"><h4>${name} <small>(${n} people)</small></h4><svg role="img" aria-label="${name}: average change ${signed(mean)} milliliters, likely range ${signed(lo)} to ${signed(hi)}"><title>${name}: ${signed(mean)} mL, from ${signed(lo)} to ${signed(hi)}</title><rect class="track" y="20" width="100%" height="4"/><line class="zero" x1="${ml(0)}" x2="${ml(0)}" y1="2" y2="42"/><rect class="${cls}" x="${ml(lo)}" y="20" width="${(hi - lo) / (HI - LO) * 100}%" height="4"/><circle class="${cls} dot-ring" cx="${ml(mean)}" cy="22" r="8"/></svg><p>Average ${signed(mean)} mL. Likely range ${signed(lo)} to ${signed(hi)}.</p></div>`;
const lungs = () => figure('Change in lung capacity after 12 weeks', '',
  `<div class="bars">${dose('Placebo', 17, 's2', -116.1, -20.3, 75.6)}${dose('Highest dose', 18, 's1', 10.9, 98.4, 185.9)}<div class="scale"><span>−150 mL</span><span>+200 mL</span></div></div>`,
  'Dots are averages, lines are 95% confidence intervals, and the upright line marks no change. Two lower doses aren’t shown. Source: Phase 2a trial, Nature Medicine, 2025.');

export const FIGURES = { aegis, clintox, tests, seed, radar, lungs };

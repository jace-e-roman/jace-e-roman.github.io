// The seed demo must match real Python, for many seeds.
import { execFileSync } from 'node:child_process';
import { firstDraws } from '../src/random.js';
const seeds = [0, 1, 42, 123, 2026, 65535, 999999999, ...Array.from({ length: 200 }, (_, i) => i * 4999993 % 1e9)];
const py = JSON.parse(execFileSync('python3', ['-c', `import random,json,sys\nout=[]\nfor s in ${JSON.stringify(seeds)}:\n random.seed(s); out.append([random.random() for _ in range(700)])\nprint(json.dumps(out))`], { maxBuffer: 1e8 }));
const bad = seeds.filter((s, i) => firstDraws(s, 700).some((v, k) => v !== py[i][k]));
console.log(`${seeds.length} seeds, ${bad.length} differ from Python`); process.exit(bad.length ? 1 : 0);

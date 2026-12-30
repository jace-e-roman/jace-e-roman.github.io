// Python's random.random(): MT19937 seeded the way CPython seeds an integer below 2^32. Checked against python3 in scripts/check.mjs.
export function pythonRandom(seed) {
  const N = 624, mt = new Uint32Array(N);
  mt[0] = 19650218;
  for (let i = 1; i < N; i++) mt[i] = Math.imul(1812433253, mt[i - 1] ^ (mt[i - 1] >>> 30)) + i;
  let i = 1;
  for (let k = 0; k < N; k++) { mt[i] = (mt[i] ^ Math.imul(mt[i - 1] ^ (mt[i - 1] >>> 30), 1664525)) + seed; if (++i >= N) { mt[0] = mt[N - 1]; i = 1; } }
  for (let k = 0; k < N - 1; k++) { mt[i] = (mt[i] ^ Math.imul(mt[i - 1] ^ (mt[i - 1] >>> 30), 1566083941)) - i; if (++i >= N) { mt[0] = mt[N - 1]; i = 1; } }
  mt[0] = 0x80000000;
  let at = N;
  const next = () => {
    if (at >= N) {
      for (let k = 0; k < N; k++) { const y = (mt[k] & 0x80000000) | (mt[(k + 1) % N] & 0x7fffffff); mt[k] = mt[(k + 397) % N] ^ (y >>> 1) ^ (y & 1 ? 0x9908b0df : 0); }
      at = 0;
    }
    let y = mt[at++]; y ^= y >>> 11; y ^= (y << 7) & 0x9d2c5680; y ^= (y << 15) & 0xefc60000; y ^= y >>> 18;
    return y >>> 0;
  };
  return () => ((next() >>> 5) * 67108864 + (next() >>> 6)) / 9007199254740992;
}
export const firstDraws = (seed, n = 8) => { const r = pythonRandom(seed); return Array.from({ length: n }, r); };

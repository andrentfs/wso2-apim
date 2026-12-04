// Sorteio de questões. Funções puras, testadas em tests/pick.test.js.
import { DOMAINS } from './domains.js';

export const shuffle = (a, rnd = Math.random) => {
  const b = [...a];
  for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; }
  return b;
};

/** Quantas questões de cada domínio numa prova de n questões, pelo peso `key` (maior resto; soma exata = n). */
export function quotas(n, key = 'dev', domains = DOMAINS) {
  const ds = domains.filter((d) => d[key] > 0);
  const total = ds.reduce((s, d) => s + d[key], 0);
  const raw = ds.map((d) => ({ id: d.id, exact: (d[key] / total) * n }));
  const out = Object.fromEntries(raw.map((r) => [r.id, Math.floor(r.exact)]));
  let left = n - Object.values(out).reduce((s, v) => s + v, 0);
  [...raw].sort((a, b) => (b.exact % 1) - (a.exact % 1)).forEach((r) => { if (left > 0) { out[r.id]++; left--; } });
  return out;
}

/** Sorteia n questões seguindo os pesos da prova; se faltar questão num domínio, completa com as demais. */
export function weightedPick(pool, n, key = 'dev', rnd = Math.random) {
  const q = quotas(n, key);
  const picked = [];
  const rest = [];
  for (const d of DOMAINS) {
    const mix = shuffle(pool.filter((x) => x.d === d.id), rnd);
    const k = q[d.id] || 0;
    picked.push(...mix.slice(0, k));
    rest.push(...mix.slice(k));
  }
  picked.push(...shuffle(rest, rnd).slice(0, Math.max(0, n - picked.length)));
  return shuffle(picked, rnd).slice(0, n);
}

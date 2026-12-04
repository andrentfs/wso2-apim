import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync } from 'node:fs';
import { QUESTIONS } from '../assets/js/exam/questions.js';
import { HARD_QUESTIONS } from '../assets/js/exam/hard/index.js';
import { DOMAINS, EXAMS } from '../assets/js/exam/domains.js';

const both = (o) => typeof o === 'string' || (typeof o?.pt === 'string' && typeof o?.en === 'string' && o.pt.trim() && o.en.trim());
const files = readdirSync(new URL('../assets/js/lessons/', import.meta.url)).filter((f) => f.endsWith('.js'));
const lessons = await Promise.all(files.map(async (f) => (await import(`../assets/js/lessons/${f}`)).default));
const LESSON_IDS = new Set(lessons.map((l) => l.id));

test('pesos de cada prova somam 100%', () => {
  for (const ex of Object.values(EXAMS)) assert.equal(DOMAINS.reduce((s, d) => s + d[ex.key], 0), 100, ex.full);
});

test('12 lições com id único, título e resumo bilíngues e domínio válido', () => {
  assert.equal(lessons.length, 12);
  assert.equal(LESSON_IDS.size, 12);
  for (const l of lessons) {
    assert.ok(both(l.title) && both(l.summary), l.id);
    assert.ok(DOMAINS.some((d) => d.id === l.domain), `${l.id}: domínio ${l.domain}`);
    assert.equal(typeof l.render, 'function');
  }
});

for (const [name, bank, size] of [['base', QUESTIONS, 72], ['difícil', HARD_QUESTIONS, 200]]) {
  test(`banco ${name}: ${size} questões bilíngues com gabarito válido`, () => {
    assert.equal(bank.length, size);
    for (const q of bank) {
      const tag = String(q.q.pt).slice(0, 70);
      assert.ok(both(q.q) && both(q.e), `texto bilíngue: ${tag}`);
      assert.ok(q.o.length >= 3 && q.o.every(both), `opções: ${tag}`);
      assert.ok(q.a.length >= 1 && q.a.every((i) => Number.isInteger(i) && i >= 0 && i < q.o.length), `gabarito: ${tag}`);
      assert.equal(new Set(q.a).size, q.a.length, `gabarito repetido: ${tag}`);
      if (q.multi) assert.ok(q.a.length >= 2, `multi com 2+ respostas: ${tag}`); else assert.equal(q.a.length, 1, `simples: ${tag}`);
      assert.ok(DOMAINS.some((d) => d.id === q.d), `domínio: ${tag}`);
      assert.ok(LESSON_IDS.has(q.l), `lição ${q.l}: ${tag}`);
      const opts = q.o.map((o) => (typeof o === 'string' ? o : o.pt));
      assert.equal(new Set(opts).size, opts.length, `opções repetidas: ${tag}`);
      for (const o of q.o) if (typeof o === 'string') assert.doesNotMatch(o, /\s(e|ou)\s/, `opção em português sem tradução: ${o}`);
    }
  });
}

test('ids da revisão espaçada são únicos entre base e difíceis', () => {
  const ids = [...QUESTIONS, ...HARD_QUESTIONS].map((q) => q.q.pt);
  assert.equal(new Set(ids).size, ids.length);
});

test('cada lição tem pelo menos 3 questões base para o "Confira se ficou"', () => {
  for (const id of LESSON_IDS) assert.ok(QUESTIONS.filter((q) => q.l === id).length >= 3, id);
});

test('todo domínio com peso em alguma prova tem questões', () => {
  for (const d of DOMAINS) if (d.dev || d.prac) assert.ok([...QUESTIONS, ...HARD_QUESTIONS].some((q) => q.d === d.id), d.id);
});

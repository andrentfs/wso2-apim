import { test } from 'node:test';
import assert from 'node:assert/strict';
import { QUESTIONS } from '../assets/js/exam/questions.js';
import { HARD_QUESTIONS } from '../assets/js/exam/hard/index.js';
import { DOMAINS, EXAMS } from '../assets/js/exam/domains.js';
import { quotas, weightedPick } from '../assets/js/exam/pick.js';

const ALL = [...QUESTIONS, ...HARD_QUESTIONS];

test('cotas somam exatamente n e ignoram domínios com peso 0', () => {
  for (const ex of Object.values(EXAMS)) for (const n of [10, 20, ex.n]) {
    const q = quotas(n, ex.key);
    assert.equal(Object.values(q).reduce((s, v) => s + v, 0), n);
    for (const d of DOMAINS) if (!d[ex.key]) assert.equal(q[d.id], undefined, `${ex.key}: ${d.id}`);
  }
  assert.equal(quotas(50, 'dev').apis, 20);
  assert.equal(quotas(30, 'prac').security, 6);
});

for (const ex of Object.values(EXAMS)) {
  test(`prova ${ex.full}: ${ex.n} questões distintas na proporção oficial`, () => {
    const exam = weightedPick(ALL, ex.n, ex.key);
    assert.equal(exam.length, ex.n);
    assert.equal(new Set(exam).size, ex.n);
    const q = quotas(ex.n, ex.key);
    for (const d of DOMAINS) assert.equal(exam.filter((x) => x.d === d.id).length, q[d.id] || 0, d.id);
  });
}

test('sorteio completa com outros domínios quando falta questão', () => {
  const exam = weightedPick(QUESTIONS.slice(0, 40), 30, 'prac');
  assert.equal(exam.length, 30);
  assert.equal(new Set(exam).size, 30);
});

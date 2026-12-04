import { test } from 'node:test';
import assert from 'node:assert/strict';
import { STATES, TRANSITIONS, apply, shortestPath, EFFECTS } from '../assets/js/labs/lifecycle.js';
import { evaluate, RATE_ORDER } from '../assets/js/labs/gateway.js';
import { outcome, apiCompliant, canBlock } from '../assets/js/labs/governance.js';

test('ciclo de vida padrão (JSON oficial)', () => {
  assert.equal(STATES.length, 6);
  assert.equal(apply('BLOCKED', 'Retire'), null);
  assert.equal(apply('DEPRECATED', 'Retire'), 'RETIRED');
  assert.equal(apply('BLOCKED', 'Re-Publish'), 'PUBLISHED');
  assert.deepEqual(TRANSITIONS.RETIRED, []);
  assert.deepEqual(shortestPath('PUBLISHED', 'RETIRED'), ['Deprecate', 'Retire']);
  assert.deepEqual(shortestPath('CREATED', 'RETIRED'), ['Publish', 'Deprecate', 'Retire']);
  assert.equal(shortestPath('RETIRED', 'PUBLISHED'), null);
  // só DEPRECATED leva a RETIRED
  for (const s of STATES) if (s !== 'DEPRECATED') assert.ok(!TRANSITIONS[s].some(([, to]) => to === 'RETIRED'), s);
  assert.equal(EFFECTS.DEPRECATED.newSubs, false);
  assert.equal(EFFECTS.PUBLISHED.newSubs, true);
});

const api = () => ({ state: 'PUBLISHED', deployed: true, security: { oauth: true, apiKey: false, basic: false, mtls: false }, resources: ['GET /menu'] });
const req = (x = {}) => ({ resource: 'GET /menu', token: 'valid', apiKey: false, cert: false, scopes: [], denied: false, ...x });

test('gateway: códigos de erro oficiais', () => {
  assert.equal(evaluate(api(), req()).http, 200);
  assert.deepEqual(['http', 'code'].map((k) => evaluate({ ...api(), state: 'BLOCKED' }, req())[k]), [401, 900907]);
  assert.equal(evaluate(api(), req({ token: 'none' })).code, 900902);
  assert.equal(evaluate(api(), req({ token: 'expired' })).code, 900901);
  const r = evaluate(api(), req({ resource: 'POST /x' }));
  assert.deepEqual([r.http, r.code], [403, 900906]);
  const s = evaluate({ ...api(), scope: 'admin' }, req());
  assert.deepEqual([s.http, s.code], [403, 900910]);
  assert.equal(evaluate({ ...api(), deployed: false }, req()).http, 404);
  const mtls = { ...api(), security: { mtls: true } };
  assert.equal(evaluate(mtls, req({ cert: false })).http, 401);
  assert.equal(evaluate(mtls, req({ cert: true, token: 'none' })).http, 200);
});

test('gateway: ordem dos limites e o 503 do hard limit', () => {
  assert.deepEqual(RATE_ORDER.map((l) => l.id), ['deny', 'resource', 'subscription', 'subBurst', 'application', 'appBurst', 'custom', 'backend']);
  const lim = { subscription: 5, application: 5, backend: 3 };
  const both = evaluate(api(), req(), { subscription: 5, application: 5 }, lim);
  assert.deepEqual([both.http, both.code, both.level], [429, 900804, 'subscription']);
  const deny = evaluate(api(), req({ denied: true }), { subscription: 5 }, lim);
  assert.equal(deny.code, 900805);
  const back = evaluate(api(), req(), { backend: 3 }, lim);
  assert.deepEqual([back.http, back.code], [503, 900801]);
});

test('governança: Block só em Publish e Deploy; qualquer severidade viola por padrão', () => {
  assert.ok(canBlock('Publish') && canBlock('Deploy') && !canBlock('Create') && !canBlock('Update'));
  assert.equal(outcome({ found: ['Info'], stage: 'Publish', action: 'Block' }), 'blocked');
  assert.equal(outcome({ found: ['Info'], counted: ['Error', 'Warn'], stage: 'Publish', action: 'Block' }), 'proceed');
  assert.equal(outcome({ found: ['Error'], stage: 'Create', action: 'Block' }), 'notified');
  assert.equal(apiCompliant([{ found: ['Info'], counted: ['Error', 'Warn'] }, { found: ['Info'] }]), false);
});

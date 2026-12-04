// Modelo didático do caminho de uma requisição no Classic Gateway do API Manager 4.7.
// Ordem dos handlers: reference/customize-product/extending-api-manager/extending-gateway/writing-custom-handlers.md
// Ordem dos limites: api-gateway/rate-limiting/understand-rate-limit-enforcement.md
// Códigos de erro e status HTTP: reference/troubleshooting/error-handling.md
// Simplificação: os contadores aqui são exatos; no produto real o Traffic Manager decide de forma
// assíncrona e pode deixar passar algumas requisições a mais numa rajada.

/** Ordem de avaliação dos limites (o primeiro excedido responde e os demais nem são olhados). */
export const RATE_ORDER = [
  { id: 'deny', code: 900805, http: 429, pt: 'Deny policy', en: 'Deny policy' },
  { id: 'resource', code: 900802, http: 429, pt: 'Resource/API level (advanced)', en: 'Resource/API level (advanced)' },
  { id: 'subscription', code: 900804, http: 429, pt: 'Subscription', en: 'Subscription' },
  { id: 'subBurst', code: 900807, http: 429, pt: 'Burst da subscription', en: 'Subscription burst' },
  { id: 'application', code: 900803, http: 429, pt: 'Application', en: 'Application' },
  { id: 'appBurst', code: null, http: 429, pt: 'Burst da application', en: 'Application burst' },
  { id: 'custom', code: 900806, http: 429, pt: 'Custom (Siddhi)', en: 'Custom (Siddhi)' },
  { id: 'backend', code: 900801, http: 503, pt: 'Backend throughput (hard limit)', en: 'Backend throughput (hard limit)' },
];

/**
 * Decide o que o gateway responde.
 * api:  { state, deployed, security: { oauth, apiKey, basic, mtls }, scope?, resources: ['GET /pizzas', ...] }
 * req:  { resource, token: 'valid'|'expired'|'none', apiKey: bool, cert: bool, scopes: [], denied: bool }
 * used: contadores já consumidos na janela { resource, subscription, application, custom, backend, subBurst, appBurst }
 * limits: limite de cada nível (Infinity = sem limite)
 */
export function evaluate(api, req, used = {}, limits = {}) {
  const steps = [];
  const stop = (http, code, why) => ({ http, code, why, steps });

  // 1. APIStatusHandler: API bloqueada ou fora do gateway
  if (api.state === 'BLOCKED') { steps.push('status'); return stop(401, 900907, 'blocked'); }
  if (api.state === 'RETIRED' || !api.deployed) { steps.push('status'); return stop(404, null, 'notDeployed'); }
  steps.push('status');

  // 2. APIAuthenticationHandler (transporte + aplicação)
  const s = api.security;
  if (s.mtls && !req.cert) { steps.push('auth'); return stop(401, 900901, 'noCert'); }
  const appSecurity = s.oauth || s.apiKey || s.basic;
  if (appSecurity) {
    const viaToken = s.oauth && req.token === 'valid';
    const viaKey = s.apiKey && req.apiKey;
    if (!viaToken && !viaKey) {
      steps.push('auth');
      if (req.token === 'expired') return stop(401, 900901, 'invalidToken');
      return stop(401, 900902, 'missing');
    }
  }
  steps.push('auth');

  // 3. Recurso existe? Scope dá acesso?
  if (!api.resources.includes(req.resource)) return stop(403, 900906, 'noResource');
  if (api.scope && req.token === 'valid' && !req.scopes.includes(api.scope)) return stop(403, 900910, 'scope');
  steps.push('resource');

  // 4. ThrottleHandler: deny primeiro, depois cada limite na ordem oficial
  for (const lvl of RATE_ORDER) {
    const over = lvl.id === 'deny' ? req.denied : (used[lvl.id] || 0) >= (limits[lvl.id] ?? Infinity);
    if (over) { steps.push('throttle'); return { ...stop(lvl.http, lvl.code, 'throttled'), level: lvl.id }; }
  }
  steps.push('throttle', 'backend');
  return { http: 200, code: null, why: 'ok', steps };
}

import { h, L, P, lab, examTip, note } from '../ui.js';
import { evaluate, RATE_ORDER } from '../labs/gateway.js';

// Fontes: api-gateway/rate-limiting/understand-rate-limit-enforcement.md, administer/rate-limiting/*.md,
// api-design-manage/design/rate-limiting/*.md, api-developer-portal/rate-limiting/*.md

export default {
  id: 'rate-limiting',
  domain: 'ratelimit',
  title: { pt: 'Rate limiting', en: 'Rate limiting' },
  summary: { pt: 'Os níveis de limite, a ordem em que o gateway avalia, tiers padrão, burst e contadores no cluster.', en: 'The limit levels, the order the gateway evaluates them, default tiers, burst and cluster counters.' },
  render(root) {
    root.append(
      P({ pt: 'Rate limiting (throttling) protege contra ataques como DoS, regula o tráfego conforme a capacidade e cria níveis de serviço para monetizar. No API Manager vários limites valem ao mesmo tempo, e quem manda é o <b>mais restritivo</b>. Estourou um, a resposta é <b>HTTP 429</b> e os demais nem são avaliados.', en: 'Rate limiting (throttling) protects against attacks such as DoS, regulates traffic according to capacity and creates service levels to monetize. In API Manager several limits apply at once, and the <b>most restrictive</b> one wins. Exceed one and the answer is <b>HTTP 429</b>; the rest are not even evaluated.' }),
      h('h2', L({ pt: 'Os níveis', en: 'The levels' })),
      h('table.t',
        h('thead', h('tr', h('th', L({ pt: 'Nível', en: 'Level' })), h('th', L({ pt: 'Quem define', en: 'Defined by' })), h('th', L({ pt: 'O que limita', en: 'What it limits' })), h('th', L({ pt: 'Tiers padrão', en: 'Default tiers' })))),
        h('tbody', [
          ['Subscription', { pt: 'Admin cria; publisher escolhe quais a API oferece', en: 'Admin creates; publisher picks which the API offers' }, { pt: 'Uma aplicação numa API. A cota é <b>compartilhada</b> por todos os usuários da aplicação naquela API.', en: 'One application on one API. The quota is <b>shared</b> by all users of the application on that API.' }, 'Bronze 1000/min, Silver 2000/min, Gold 5000/min, Unlimited'],
          ['Application', { pt: 'Admin; o desenvolvedor escolhe ao criar a aplicação', en: 'Admin; the developer picks it when creating the application' }, { pt: 'O total da aplicação em <b>todas</b> as APIs; contado <b>por usuário final</b> (token).', en: 'The application total across <b>all</b> APIs; counted <b>per end user</b> (token).' }, '10PerMin, 20PerMin, 50PerMin, Unlimited'],
          ['Advanced (API / resource)', { pt: 'Admin cria; publisher aplica na API inteira <b>ou</b> por recurso, nunca nos dois', en: 'Admin creates; publisher applies it to the whole API <b>or</b> per resource, never both' }, { pt: 'Todo o tráfego da API ou do recurso; aceita condições por IP ou faixa, header, claim do JWT e query parameter.', en: 'All traffic to the API or resource; accepts conditions by IP or range, header, JWT claim and query parameter.' }, '10KPerMin, 20KPerMin, 50KPerMin, Unlimited'],
          ['Custom', { pt: 'Admin, com uma query Siddhi; vale para todos os tenants', en: 'Admin, with a Siddhi query; applies across all tenants' }, { pt: 'Regras livres sobre um <b>key template</b> (ex.: <code>$userId:$apiContext:$apiVersion</code>).', en: 'Free-form rules over a <b>key template</b> (e.g. <code>$userId:$apiContext:$apiVersion</code>).' }, '—'],
          ['Backend throughput', { pt: 'Publisher (Runtime → Backend Throughput → Specify)', en: 'Publisher (Runtime → Backend Throughput → Specify)' }, { pt: 'O total que chega ao backend, separado para produção e sandbox. Teto que protege o backend.', en: 'The total reaching the backend, separate for production and sandbox. A ceiling that protects the backend.' }, '—'],
          ['Deny policies', { pt: 'Admin (Admin Portal)', en: 'Admin (Admin Portal)' }, { pt: 'Bloqueio total por <b>API context</b> (com versão), <b>aplicação</b>, <b>IP</b> ou <b>usuário</b>; liga e desliga sem apagar.', en: 'Full block by <b>API context</b> (with version), <b>application</b>, <b>IP</b> or <b>user</b>; can be toggled without deleting.' }, '—'],
        ].map(([a, b, c, d]) => h('tr', h('td', h('b', a)), h('td.small', { html: L(b) }), h('td.small', { html: L(c) }), h('td.small.mono', d))))),
      note({ pt: 'Existe ainda o tier de subscription <b>Unauthenticated</b> (500 requisições), aplicado sozinho quando o recurso tem autenticação <b>None</b>. E o <b>burst control</b>: um limite curto (por segundo ou minuto) dentro do tier de subscription ou de aplicação, para ninguém gastar a cota inteira num pico. Burst conta só requisições, nunca banda.', en: 'There is also the <b>Unauthenticated</b> subscription tier (500 requests), applied automatically when the resource has <b>None</b> authentication. And <b>burst control</b>: a short limit (per second or minute) inside the subscription or application tier, so nobody burns the whole quota in a spike. Burst counts requests only, never bandwidth.' }),
    );

    // ---------- simulador ----------
    const LEVELS = RATE_ORDER.filter((l) => l.id !== 'deny');
    const limits = { resource: 20, subscription: 10, subBurst: 6, application: 15, appBurst: Infinity, custom: Infinity, backend: 12 };
    const used = Object.fromEntries(LEVELS.map((l) => [l.id, 0]));
    const api = { state: 'PUBLISHED', deployed: true, security: { oauth: true }, resources: ['GET /menu'] };
    const req = { resource: 'GET /menu', token: 'valid', scopes: [], denied: false };
    const rows = h('tbody');
    const log = h('div.logbox', { style: { maxHeight: '180px', marginTop: '10px' } }, h('div.muted', L({ pt: 'As respostas aparecem aqui, da mais nova para a mais antiga.', en: 'Responses show up here, newest first.' })));
    function paint(hit) {
      rows.replaceChildren(...[RATE_ORDER[0], ...LEVELS].map((l, i) => {
        const lim = l.id === 'deny' ? null : limits[l.id];
        const full = l.id !== 'deny' && used[l.id] >= lim;
        return h('tr', { style: hit === l.id ? { background: 'color-mix(in srgb, var(--bad) 14%, transparent)' } : {} },
          h('td.mono', String(i + 1)), h('td', L(l)),
          h('td.mono', l.id === 'deny' ? (req.denied ? 'ON' : 'off') : `${used[l.id]} / ${lim === Infinity ? '∞' : lim}`),
          h('td', { style: { minWidth: '110px', width: '22%' } }, l.id === 'deny' ? null : h('div.bar', h('i', { style: { width: `${lim === Infinity ? 0 : Math.min(100, (used[l.id] / lim) * 100)}%`, background: full ? 'var(--bad)' : 'var(--accent)' } }))),
          h('td.mono.small', `${l.http}${l.code ? ` · ${l.code}` : ''}`));
      }));
    }
    function send() {
      log.querySelector('.muted')?.remove();
      const r = evaluate(api, req, used, limits);
      if (r.http === 200) { LEVELS.forEach((l) => { used[l.id]++; }); log.prepend(h('div.lv-INFO', `200 OK`)); paint(); }
      else { log.prepend(h('div.lv-ERROR', `${r.http} · ${r.code ?? ''} · ${L(RATE_ORDER.find((x) => x.id === r.level))}`)); paint(r.level); }
    }
    const reset = (ids) => { ids.forEach((k) => { used[k] = 0; }); paint(); };
    paint();
    root.append(lab({ pt: 'Simulador: qual limite estoura primeiro?', en: 'Simulator: which limit trips first?' },
      h('p.small.muted', L({ pt: 'Contadores na mesma janela. Burst é uma janela curta, então zera antes das outras.', en: 'Counters in the same window. Burst is a short window, so it resets before the others.' })),
      h('table.t', h('thead', h('tr', h('th', '#'), h('th', L({ pt: 'Nível (ordem de avaliação)', en: 'Level (evaluation order)' })), h('th', L({ pt: 'Usado / limite', en: 'Used / limit' })), h('th', ''), h('th', L({ pt: 'Resposta', en: 'Response' })))), rows),
      h('div.row', { style: { marginTop: '8px' } },
        h('button.btn.primary', { onclick: send }, L({ pt: 'Enviar requisição', en: 'Send request' })),
        h('button.btn', { onclick: () => { for (let k = 0; k < 5; k++) send(); } }, L({ pt: 'Rajada de 5', en: 'Burst of 5' })),
        h('button.btn', { onclick: () => reset(['subBurst', 'appBurst']) }, L({ pt: '⏱ Passou 1 segundo (zera burst)', en: '⏱ 1 second later (reset burst)' })),
        h('button.btn', { onclick: () => reset(LEVELS.map((l) => l.id)) }, L({ pt: '⏱ Nova janela (zera tudo)', en: '⏱ New window (reset all)' })),
        h('button.pill', { 'aria-pressed': false, onclick: (e) => { req.denied = !req.denied; e.currentTarget.setAttribute('aria-pressed', String(req.denied)); paint(); } }, L({ pt: 'Deny policy no IP', en: 'Deny policy on IP' }))),
      log));

    root.append(
      examTip({ pt: 'Ordem oficial: <b>deny → resource/API → subscription → burst da subscription → application → burst da application → custom → backend throughput</b>. Códigos: 900805 deny, 900802 resource, 900804 subscription, 900807 burst da subscription, 900803 application, 900806 custom (todos <b>429</b>); 900801 hard limit do backend vem como <b>503</b>.', en: 'Official order: <b>deny → resource/API → subscription → subscription burst → application → application burst → custom → backend throughput</b>. Codes: 900805 deny, 900802 resource, 900804 subscription, 900807 subscription burst, 900803 application, 900806 custom (all <b>429</b>); 900801 backend hard limit comes as <b>503</b>.' }),
      h('h2', L({ pt: 'Contadores num cluster', en: 'Counters in a cluster' })),
      P({ pt: 'Subscription, application, resource/API e custom são contados no <b>Traffic Manager</b>, que soma todos os gateways: o limite vale para o cluster inteiro. Já <b>burst control</b> e <b>backend throughput</b> são contados <b>localmente em cada nó</b>: com 3 gateways e 10 req/s, o backend pode receber até 30 req/s. Para um contador único, use <b>Redis</b> (distributed throttling).', en: 'Subscription, application, resource/API and custom are counted in the <b>Traffic Manager</b>, which adds up every gateway: the limit holds for the whole cluster. <b>Burst control</b> and <b>backend throughput</b> are counted <b>locally on each node</b>: with 3 gateways and 10 req/s, the backend can get up to 30 req/s. For a single counter, use <b>Redis</b> (distributed throttling).' }),
    );
    let nodes = 3; const per = 10;
    const outN = h('b'); const eff = h('div.card');
    const paintN = () => { outN.textContent = String(nodes); eff.replaceChildren(h('div', { html: L({ pt: `Backend throughput configurado: <b>${per} req/s</b>. Sem Redis, cada nó conta sozinho: o backend pode receber até <b>${per * nodes} req/s</b>. Com Redis: <b>${per} req/s</b>.`, en: `Configured backend throughput: <b>${per} req/s</b>. Without Redis, each node counts alone: the backend may get up to <b>${per * nodes} req/s</b>. With Redis: <b>${per} req/s</b>.` }) })); };
    paintN();
    root.append(lab({ pt: 'Contador local × nós', en: 'Local counter × nodes' }, h('label.ctl', h('span', L({ pt: 'Gateways no cluster: ', en: 'Gateways in the cluster: ' }), outN), h('input', { type: 'range', min: 1, max: 8, value: nodes, oninput: (e) => { nodes = +e.target.value; paintN(); } })), eff));

    root.append(
      h('h2', L({ pt: 'Detalhes da política de subscription', en: 'Subscription policy details' })),
      h('ul',
        h('li', { html: L({ pt: 'Tipo de cota: <b>Request Count</b>, <b>Request Bandwidth</b> ou <b>Event Count</b> (este para APIs de streaming: WebSocket, SSE e WebSub). Tiers padrão de eventos incluem AsyncGold (50000 eventos/dia) e AsyncSilver (25000/dia).', en: 'Quota type: <b>Request Count</b>, <b>Request Bandwidth</b> or <b>Event Count</b> (the latter for streaming APIs: WebSocket, SSE and WebSub). Default event tiers include AsyncGold (50000 events/day) and AsyncSilver (25000/day).' }) }),
        h('li', { html: L({ pt: '<b>Stop On Quota Reach</b>: marcado, quem passa da cota recebe 429; desmarcado, as requisições continuam passando.', en: '<b>Stop On Quota Reach</b>: checked, anyone over the quota gets 429; unchecked, requests keep flowing.' }) }),
        h('li', { html: L({ pt: 'Para GraphQL: <b>max depth</b> (profundidade) e <b>max complexity</b> (custo) da query.', en: 'For GraphQL: query <b>max depth</b> and <b>max complexity</b>.' }) }),
        h('li', { html: L({ pt: '<b>Billing plan</b> Free, Commercial ou Freemium (rótulos Free, Paid e Freemium no Developer Portal), atributos customizados e permissões por papel (um papel negado não vê o tier).', en: '<b>Billing plan</b> Free, Commercial or Freemium (labels Free, Paid and Freemium in the Developer Portal), custom attributes and per-role permissions (a denied role does not see the tier).' }) }),
        h('li', { html: L({ pt: 'Para AI APIs há políticas próprias, por <b>Request Count</b>, <b>Total Token Count</b>, <b>Prompt Token Count</b> e <b>Completion Token Count</b>.', en: 'AI APIs have their own policies, by <b>Request Count</b>, <b>Total Token Count</b>, <b>Prompt Token Count</b> and <b>Completion Token Count</b>.' }) }),
      ),
      note({ pt: 'Como o Traffic Manager decide de forma assíncrona, numa rajada podem passar algumas requisições além do limite (o documento chama de <i>slippage</i>). O simulador acima conta de forma exata.', en: 'Since the Traffic Manager decides asynchronously, a few requests may slip past the limit in a burst (the docs call it <i>slippage</i>). The simulator above counts exactly.' }),
    );
  },
};

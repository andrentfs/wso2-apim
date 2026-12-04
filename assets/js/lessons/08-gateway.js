import { h, L, P, lab, examTip, note, sleep, reduced } from '../ui.js';

// Fontes: api-gateway/overview-of-the-api-gateway.md, reference/customize-product/extending-api-manager/extending-gateway/writing-custom-handlers.md,
// api-gateway/response-caching.md, api-gateway/threat-protectors/*.md, administer/multiple-gateways/*.md,
// api-gateway/federated-gateways/overview.md, get-started/about-this-release.md

// Cadeia didática: transporte → builder → handlers (na ordem da documentação) → backend → formatter.
const CHAIN = [
  { id: 'transport', name: 'HTTP/S transport', pt: 'Recebe a requisição na 8243/8280.', en: 'Receives the request on 8243/8280.' },
  { id: 'builder', name: 'Message builder', pt: 'Escolhido pelo content type; converte o payload para o XML interno, quando preciso.', en: 'Picked by content type; converts the payload to the internal XML when needed.' },
  { id: 'latency', name: 'APIMgtLatencyStatsHandler', pt: 'Mede latências para analytics.', en: 'Measures latencies for analytics.' },
  { id: 'cors', name: 'CORSRequestHandler', pt: 'Responde ou repassa os headers de CORS.', en: 'Answers or forwards the CORS headers.' },
  { id: 'status', name: 'APIStatusHandler', pt: 'Trata APIs bloqueadas.', en: 'Handles blocked APIs.' },
  { id: 'auth', name: 'APIAuthenticationHandler', pt: 'Valida token, API key, Basic ou certificado, a subscription e o scope.', en: 'Validates token, API key, Basic or certificate, the subscription and the scope.' },
  { id: 'throttle', name: 'ThrottleHandler', pt: 'Aplica deny policies e os limites de rate limiting.', en: 'Enforces deny policies and the rate limits.' },
  { id: 'ext', name: 'APIManagerExtensionHandler', pt: 'Roda as extensões (políticas customizadas). É o último, e o único cuja posição muda (pode ir para o topo).', en: 'Runs extensions (custom policies). It is last, and the only one whose position can change (it can go to the top).' },
  { id: 'cache', name: 'Response cache', pt: 'Se o cache de resposta está ligado e há resposta guardada, devolve sem chamar o backend.', en: 'If response caching is on and a stored response exists, returns it without calling the backend.' },
  { id: 'backend', name: 'Backend', pt: 'O serviço real.', en: 'The real service.' },
  { id: 'formatter', name: 'Message formatter', pt: 'Monta a resposta no formato de saída, pelo content type.', en: 'Builds the response in the outgoing format, by content type.' },
];

const CASES = [
  { id: 'ok', pt: 'Tudo certo', en: 'All good', stop: null, result: '200 OK' },
  { id: 'blocked', pt: 'API em BLOCKED', en: 'API is BLOCKED', stop: 'status', result: '401 · 900907' },
  { id: 'notoken', pt: 'Sem token', en: 'No token', stop: 'auth', result: '401 · 900902' },
  { id: 'quota', pt: 'Cota da subscription esgotada', en: 'Subscription quota used up', stop: 'throttle', result: '429 · 900804' },
  { id: 'cached', pt: 'Resposta em cache', en: 'Cached response', stop: 'cache', result: '200 OK (cache)' },
];

export default {
  id: 'gateway',
  domain: 'gateway',
  title: { pt: 'O gateway por dentro', en: 'Inside the gateway' },
  summary: { pt: 'Handlers e sua ordem, cache de resposta, proteção contra ameaças, ambientes de gateway e gateways federados.', en: 'Handlers and their order, response caching, threat protection, gateway environments and federated gateways.' },
  render(root) {
    root.append(P({ pt: 'O <b>Classic Gateway (Universal)</b> é o runtime: intercepta cada chamada, aplica segurança e throttling por meio de <b>handlers</b>, coleta estatísticas e só então encaminha ao backend. Ele valida a subscription no <b>mapa em memória</b>, sem depender do Key Manager a cada chamada, e pode gerar um JWT para o backend. Pedidos de token passam direto ao Key Manager.', en: 'The <b>Classic Gateway (Universal)</b> is the runtime: it intercepts each call, applies security and throttling through <b>handlers</b>, collects statistics and only then forwards to the backend. It validates the subscription against the <b>in-memory map</b>, without depending on the Key Manager on each call, and can generate a JWT for the backend. Token requests go straight to the Key Manager.' }));

    // ---------- cadeia animada ----------
    const items = CHAIN.map((c) => h('div.card', { style: { padding: '8px 12px', margin: '4px 0', transition: 'border-color 150ms ease, opacity 150ms ease' } }, h('div.row', h('b.mono', { style: { fontSize: '0.9375rem' } }, c.name), h('span.small.muted', L(c)))));
    const result = h('div.row', { style: { marginTop: '8px' } });
    let busy = false;
    async function run(cs) {
      if (busy) return; busy = true;
      result.replaceChildren();
      items.forEach((el) => { el.style.borderColor = 'var(--line)'; el.style.opacity = '1'; });
      const stopAt = cs.stop ? CHAIN.findIndex((c) => c.id === cs.stop) : CHAIN.length - 1;
      for (let i = 0; i < CHAIN.length; i++) {
        const skipped = i > stopAt && !(cs.stop === 'cache' && CHAIN[i].id === 'formatter');
        if (skipped) { items[i].style.opacity = '0.35'; continue; }
        items[i].style.borderColor = i === stopAt && cs.stop && cs.stop !== 'cache' ? 'var(--bad)' : 'var(--ok)';
        if (!reduced()) await sleep(160);
      }
      const bad = cs.result.startsWith('4');
      result.replaceChildren(h('span.tag', { style: { color: bad ? 'var(--bad)' : 'var(--ok)', borderColor: bad ? 'var(--bad)' : 'var(--ok)', fontSize: '1rem' } }, cs.result),
        h('span.small.muted', cs.stop && cs.stop !== 'cache' ? L({ pt: 'Os passos seguintes nem rodam.', en: 'The following steps do not even run.' }) : cs.stop === 'cache' ? L({ pt: 'O backend não foi chamado.', en: 'The backend was not called.' }) : ''));
      busy = false;
    }
    root.append(lab({ pt: 'A requisição passando pelos handlers', en: 'The request going through the handlers' },
      h('div.row', CASES.map((c) => h('button.btn', { onclick: () => run(c) }, L(c)))), h('div', { style: { marginTop: '10px' } }, items), result));

    root.append(
      note({ pt: 'A documentação recomenda <b>não</b> usar o gateway para lógica de integração (chamar SAP, orquestrar serviços): para isso, use um cluster separado do <b>Micro Integrator</b>.', en: 'The docs recommend <b>not</b> using the gateway for integration logic (calling SAP, orchestrating services): for that, use a separate <b>Micro Integrator</b> cluster.' }),
      h('h2', L({ pt: 'Handlers customizados', en: 'Custom handlers' })),
      P({ pt: 'Um handler customizado estende <code>org.apache.synapse.rest.AbstractHandler</code> e implementa <code>handleRequest()</code> e <code>handleResponse()</code>. O JAR vai em <code>repository/components/lib</code> (não OSGi) ou <code>repository/components/dropins</code> (OSGi). Para engajar, edite o template <code>repository/resources/api_templates/velocity_template.xml</code>: para todas as APIs ou, com uma condição, só para algumas. Cuidado: esse template customizado precisa ser mesclado à mão nas atualizações.', en: 'A custom handler extends <code>org.apache.synapse.rest.AbstractHandler</code> and implements <code>handleRequest()</code> and <code>handleResponse()</code>. The JAR goes in <code>repository/components/lib</code> (non-OSGi) or <code>repository/components/dropins</code> (OSGi). To engage it, edit the <code>repository/resources/api_templates/velocity_template.xml</code> template: for all APIs or, with a condition, only some. Careful: that customized template must be merged by hand on upgrades.' }),
      h('h2', L({ pt: 'Cache de resposta', en: 'Response caching' })),
      P({ pt: 'Ligado por API em <b>Runtime → Response caching</b>, com um timeout. Usa o Cache mediator; a chave é um hash da URI, dos headers de transporte e do payload (classe <code>HttpRequestHashGenerator</code>, método <code>getDigest()</code>, que você pode estender). Ajustes finos, como <code>maxMessageSize</code> (padrão: sem limite) e <code>maxSize</code>, ficam no <code>velocity_template.xml</code>.', en: 'Turned on per API in <b>Runtime → Response caching</b>, with a timeout. It uses the Cache mediator; the key is a hash of the URI, transport headers and payload (<code>HttpRequestHashGenerator</code> class, <code>getDigest()</code> method, which you can extend). Fine tuning such as <code>maxMessageSize</code> (default: unlimited) and <code>maxSize</code> lives in <code>velocity_template.xml</code>.' }),
      h('h2', L({ pt: 'Proteção contra ameaças', en: 'Threat protection' })),
      P({ pt: 'Políticas de <b>JSON</b>, <b>XML</b> e <b>regex</b> (por exemplo, contra SQL injection) e detecção de bots. O JSON threat protector limita, por padrão em <b>100</b> cada: <code>maxPropertyCount</code>, <code>maxStringLength</code>, <code>maxArrayElementCount</code>, <code>maxKeyLength</code> e <code>maxJsonDepth</code>.', en: '<b>JSON</b>, <b>XML</b> and <b>regex</b> policies (for example against SQL injection) plus bot detection. The JSON threat protector limits, by default to <b>100</b> each: <code>maxPropertyCount</code>, <code>maxStringLength</code>, <code>maxArrayElementCount</code>, <code>maxKeyLength</code> and <code>maxJsonDepth</code>.' }),
      h('h2', L({ pt: 'Ambientes de gateway', en: 'Gateway environments' })),
      P({ pt: 'Você pode ter vários gateways (por região, por tenant, produção e sandbox separados). Em <b>Admin Portal → Gateways → Add Gateway Environment</b> informe nome, nome de exibição, visibilidade e o <b>virtual host</b>, que é <b>obrigatório</b>. A visibilidade por papel usa <b>ALLOW</b> (só esses papéis usam) ou <b>DENY</b> (esses papéis não usam). Ambientes declarados no <code>deployment.toml</code> aparecem no Admin Portal em modo somente leitura.', en: 'You can have several gateways (per region, per tenant, separate production and sandbox). In <b>Admin Portal → Gateways → Add Gateway Environment</b> enter name, display name, visibility and the <b>virtual host</b>, which is <b>mandatory</b>. Role visibility uses <b>ALLOW</b> (only these roles use it) or <b>DENY</b> (these roles cannot). Environments declared in <code>deployment.toml</code> show up in the Admin Portal as read-only.' }),
      h('h2', L({ pt: 'Gateways federados e o Platform Gateway', en: 'Federated gateways and the Platform Gateway' })),
      h('table.t', h('tbody', [
        ['AWS API Gateway', { pt: 'Connector já incluído; implanta e descobre APIs; OAuth 2.0 via Lambda Authorizer.', en: 'Connector included; deploys and discovers APIs; OAuth 2.0 via Lambda Authorizer.' }],
        ['Azure API Management', { pt: 'Implanta e descobre APIs.', en: 'Deploys and discovers APIs.' }],
        ['Kong', { pt: 'Descobre APIs (Kong Kubernetes e standalone).', en: 'Discovers APIs (Kong Kubernetes and standalone).' }],
        ['Envoy Gateway', { pt: 'Descobre APIs em Kubernetes.', en: 'Discovers APIs on Kubernetes.' }],
        [L({ pt: 'Agente customizado', en: 'Custom agent' }), { pt: 'Para qualquer outro gateway.', en: 'For any other gateway.' }],
      ].map(([a, b]) => h('tr', h('td', h('b', a)), h('td', L(b)))))),
      P({ pt: 'Modos: <b>Read-Only</b> (só descobre e importa APIs do gateway externo) e <b>Read-Write</b> (implanta e descobre). Novo no 4.7, o <b>Platform Gateway</b>, baseado em Envoy, com HTTP/2 e HTTP/3, usa o API Manager como control plane para registro, implantação e políticas.', en: 'Modes: <b>Read-Only</b> (only discovers and imports APIs from the external gateway) and <b>Read-Write</b> (deploys and discovers). New in 4.7, the Envoy-based <b>Platform Gateway</b>, with HTTP/2 and HTTP/3, uses API Manager as the control plane for registration, deployment and policies.' }),
      examTip({ pt: 'Se a questão falar de executar algo <b>antes</b> da segurança padrão (por exemplo, verificar uma assinatura extra), a resposta é a extensão no topo da cadeia: só o <code>APIManagerExtensionHandler</code> muda de posição. Para todos os outros handlers, a ordem é fixa.', en: 'If a question talks about running something <b>before</b> the default security (for example, checking an extra signature), the answer is the extension at the top of the chain: only <code>APIManagerExtensionHandler</code> can move. All other handlers have a fixed order.' }),
    );
  },
};

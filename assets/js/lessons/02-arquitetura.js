import { h, L, P, lab, examTip, note } from '../ui.js';

// Fontes: get-started/apim-architecture.md, get-started/deployment-patterns.md, reference/default-product-ports.md,
// install-and-setup/setup/deployment-best-practices/changing-the-default-ports-with-offset.md

export const PORTS = [
  { port: 9443, pt: 'HTTPS dos portais e da Management Console (/publisher, /devportal, /admin, /carbon); também /oauth2/token', en: 'HTTPS for the portals and Management Console (/publisher, /devportal, /admin, /carbon); also /oauth2/token' },
  { port: 9763, pt: 'HTTP dos portais (servlet)', en: 'HTTP for the portals (servlet)' },
  { port: 8243, pt: 'HTTPS do Gateway (passthrough/NIO): onde as APIs são chamadas', en: 'Gateway HTTPS (passthrough/NIO): where APIs are called' },
  { port: 8280, pt: 'HTTP do Gateway', en: 'Gateway HTTP' },
  { port: 9099, pt: 'WebSocket', en: 'WebSocket' },
  { port: 5672, pt: 'Broker interno (JMS): eventos de throttling e de artefatos', en: 'Internal broker (JMS): throttling and artifact events' },
  { port: 9611, pt: 'TCP para eventos de throttling (binary publisher)', en: 'TCP for throttling events (binary publisher)' },
  { port: 9711, pt: 'SSL para eventos de throttling (binary publisher)', en: 'SSL for throttling events (binary publisher)' },
  { port: 10389, pt: 'LDAP embutido', en: 'Embedded LDAP' },
];
export const withOffset = (port, offset) => port + offset;

const PATTERNS = [
  { n: 0, nodes: [['all', 1]], pt: 'Single node: um único API Manager com tudo (control plane, gateway, Key Manager, Traffic Manager). Para desenvolvimento e testes.', en: 'Single node: one API Manager with everything (control plane, gateway, Key Manager, Traffic Manager). For development and tests.' },
  { n: 1, nodes: [['all', 2]], pt: 'All-in-one HA: dois ou mais nós iguais em active-active atrás de um load balancer. Produção pequena com alta disponibilidade.', en: 'All-in-one HA: two or more identical nodes, active-active behind a load balancer. Small production with high availability.' },
  { n: 2, nodes: [['cpall', 1], ['gw', 2]], pt: 'Simple scalable: o gateway sai do nó all-in-one e escala sozinho. Quando o gargalo é o tráfego das APIs.', en: 'Simple scalable: the gateway leaves the all-in-one node and scales on its own. When API traffic is the bottleneck.' },
  { n: 3, nodes: [['cp', 2], ['tm', 2], ['gw', 2]], pt: 'Distribuído recomendado: control plane, Traffic Manager e gateway em camadas separadas. O padrão para a maioria das produções.', en: 'Recommended distributed: control plane, Traffic Manager and gateway in separate layers. The default for most production setups.' },
  { n: 4, nodes: [['cpnokm', 2], ['km', 2], ['tm', 2], ['gw', 2]], pt: 'Totalmente distribuído: o padrão 3 com o Key Manager também separado. Isolamento máximo.', en: 'Fully distributed: pattern 3 with the Key Manager also separated. Maximum isolation.' },
  { n: 5, nodes: [['cpall', 1], ['km', 1], ['gw', 2]], pt: 'Variação do padrão 2 com Key Manager separado (a documentação traz guia só para Kubernetes).', en: 'Pattern 2 variation with a separate Key Manager (the docs only have a Kubernetes guide).' },
  { n: 6, nodes: [['all', 1], ['is', 1]], pt: 'API Manager com o WSO2 Identity Server como Key Manager.', en: 'API Manager with WSO2 Identity Server as Key Manager.' },
];
const NODE = {
  all: { pt: 'All-in-one', en: 'All-in-one', color: 'var(--accent)' },
  cpall: { pt: 'All-in-one (sem gateway)', en: 'All-in-one (no gateway)', color: 'var(--accent)' },
  cp: { pt: 'Control plane (com KM)', en: 'Control plane (with KM)', color: 'var(--accent2)' },
  cpnokm: { pt: 'Control plane', en: 'Control plane', color: 'var(--accent2)' },
  km: { pt: 'Key Manager', en: 'Key Manager', color: 'var(--model)' },
  tm: { pt: 'Traffic Manager', en: 'Traffic Manager', color: 'var(--warn)' },
  gw: { pt: 'Gateway', en: 'Gateway', color: 'var(--ok)' },
  is: { pt: 'WSO2 Identity Server', en: 'WSO2 Identity Server', color: 'var(--model)' },
};

export default {
  id: 'arquitetura',
  domain: 'architecture',
  title: { pt: 'Arquitetura e padrões de deploy', en: 'Architecture and deployment patterns' },
  summary: { pt: 'Control plane, data plane e Traffic Manager conversando; perfis, portas e os padrões 0 a 6.', en: 'Control plane, data plane and Traffic Manager talking; profiles, ports and patterns 0 to 6.' },
  render(root) {
    root.append(
      P({
        pt: 'O mesmo binário do API Manager pode rodar tudo junto ou só uma parte. As três <b>distribuições</b> recomendadas para produção são: <b>API Control Plane</b> (Publisher, Developer Portal e Key Manager), <b>Classic Gateway (Universal)</b> e <b>Traffic Manager</b>. Cada uma sobe só os componentes do seu papel.',
        en: 'The same API Manager binary can run everything together or just one part. The three <b>distributions</b> recommended for production are: <b>API Control Plane</b> (Publisher, Developer Portal and Key Manager), <b>Classic Gateway (Universal)</b> and <b>Traffic Manager</b>. Each one starts only the components for its role.',
      }),
      h('h2', L({ pt: 'Como as partes conversam', en: 'How the parts talk' })),
      h('ol',
        h('li', { html: L({ pt: 'No <b>control plane</b>, o publisher cria uma <b>revisão</b> e a implanta num ambiente de gateway.', en: 'In the <b>control plane</b>, the publisher creates a <b>revision</b> and deploys it to a gateway environment.' }) }),
        h('li', { html: L({ pt: 'Mudanças em APIs e aplicações feitas no Publisher e no Developer Portal viram eventos que o <b>Traffic Manager</b> publica num <b>tópico JMS</b>. O <b>gateway</b> escuta esse tópico e atualiza seu <b>mapa em memória</b> de APIs, aplicações e subscriptions. Por isso ele valida subscription sem perguntar ao Key Manager a cada chamada.', en: 'Changes to APIs and applications made in the Publisher and Developer Portal become events that the <b>Traffic Manager</b> publishes on a <b>JMS topic</b>. The <b>gateway</b> listens to that topic and updates its <b>in-memory map</b> of APIs, applications and subscriptions. That is why it validates subscriptions without asking the Key Manager on every call.' }) }),
        h('li', { html: L({ pt: 'A cada requisição, o gateway valida o JWT (assinatura, emissor, validade, subscription), aplica as políticas e manda um evento assíncrono para o <b>Traffic Manager</b>.', en: 'On each request, the gateway validates the JWT (signature, issuer, expiry, subscription), applies the policies and sends an asynchronous event to the <b>Traffic Manager</b>.' }) }),
        h('li', { html: L({ pt: 'O Traffic Manager soma os contadores de todos os gateways (motor Siddhi) e, quando um limite estoura, publica um <b>throttle event</b> por <b>tópico JMS</b>. Os gateways guardam a condição e passam a responder 429 sem consultar ninguém.', en: 'The Traffic Manager adds up the counters from all gateways (Siddhi engine) and, when a limit is exceeded, publishes a <b>throttle event</b> on a <b>JMS topic</b>. The gateways keep the condition and start answering 429 without asking anyone.' }) }),
      ),
      note({ pt: 'Pedidos de token que chegam ao gateway são repassados direto ao Key Manager. O endpoint de token padrão é <code>https://localhost:9443/oauth2/token</code>.', en: 'Token requests reaching the gateway are passed straight to the Key Manager. The default token endpoint is <code>https://localhost:9443/oauth2/token</code>.' }),
      h('h2', L({ pt: 'Perfis', en: 'Profiles' })),
      P({ pt: 'Para um nó rodar só uma parte, ele sobe com um perfil: <code>-Dprofile=control-plane</code>, <code>-Dprofile=gateway-worker</code>, <code>-Dprofile=traffic-manager</code> ou <code>-Dprofile=key-manager</code>. O script <code>profileSetup.sh</code> (ou <code>.bat</code>) otimiza a distribuição para o perfil, removendo o que ele não usa.', en: 'For a node to run only one part, it starts with a profile: <code>-Dprofile=control-plane</code>, <code>-Dprofile=gateway-worker</code>, <code>-Dprofile=traffic-manager</code> or <code>-Dprofile=key-manager</code>. The <code>profileSetup.sh</code> (or <code>.bat</code>) script optimizes the distribution for the profile, removing what it does not use.' }),
    );

    // ---------- laboratório de padrões ----------
    const view = h('div');
    const btns = PATTERNS.map((p) => h('button.pill', { onclick: () => show(p) }, `${L({ pt: 'Padrão', en: 'Pattern' })} ${p.n}`));
    function show(p) {
      btns.forEach((b, i) => b.setAttribute('aria-pressed', String(PATTERNS[i] === p)));
      view.replaceChildren(
        h('p', { html: L(p) }),
        h('div.row', { style: { alignItems: 'stretch' } }, p.nodes.flatMap(([k, count]) => Array.from({ length: count }, (_, i) =>
          h('div.card', { style: { borderColor: NODE[k].color, borderWidth: '2px', minWidth: '130px', textAlign: 'center', padding: '12px' } },
            h('b', L(NODE[k])), count > 1 ? h('div.small.muted', `#${i + 1}`) : null)))),
      );
    }
    show(PATTERNS[3]);
    root.append(lab({ pt: 'Padrões de deploy', en: 'Deployment patterns' }, h('div.row', btns), h('div', { style: { marginTop: '10px' } }, view)),
      P({ pt: 'Para várias regiões há os padrões <b>multi-datacenter</b>: <b>active-active</b> (cada região com um API Manager completo e sincronizado) e <b>active-passive</b> com control plane central e gateways em cada região.', en: 'For several regions there are <b>multi-datacenter</b> patterns: <b>active-active</b> (each region with a complete, synchronized API Manager) and <b>active-passive</b> with a central control plane and gateways in each region.' }),
      h('h2', L({ pt: 'Bancos de dados', en: 'Databases' })),
      P({ pt: 'Dois bancos principais: <code>WSO2AM_DB</code> (APIs, aplicações, subscriptions, políticas) e <code>WSO2_SHARED_DB</code> (registry e usuários). O nó de gateway quase não precisa do shared DB, mas a documentação avisa: <b>não remova</b> totalmente a configuração de registry dele, porque o user core e o registry dependem dela na inicialização. Em produção, troque o H2 padrão por um banco real.', en: 'Two main databases: <code>WSO2AM_DB</code> (APIs, applications, subscriptions, policies) and <code>WSO2_SHARED_DB</code> (registry and users). The gateway node barely needs the shared DB, but the docs warn: <b>do not remove</b> its registry configuration entirely, because the user core and registry rely on it at startup. In production, replace the default H2 with a real database.' }),
    );

    // ---------- portas com offset ----------
    let offset = 0;
    const out = h('b', '0');
    const body = h('tbody');
    const paint = () => { out.textContent = String(offset); body.replaceChildren(...PORTS.map((p) => h('tr', h('td.mono', String(p.port)), h('td.mono', h('b', String(withOffset(p.port, offset)))), h('td', L(p))))); };
    paint();
    root.append(lab({ pt: 'Portas e offset', en: 'Ports and offset' },
      h('label.ctl', h('span', h('code', '[server] offset'), ' = ', out), h('input', { type: 'range', min: 0, max: 10, value: 0, oninput: (e) => { offset = +e.target.value; paint(); } })),
      h('table.t', h('thead', h('tr', h('th', L({ pt: 'Padrão', en: 'Default' })), h('th', L({ pt: 'Com offset', en: 'With offset' })), h('th', L({ pt: 'Para quê', en: 'What for' })))), body),
      h('p.small.muted', { html: L({ pt: 'O offset entra em <code>[server] offset</code> no <code>deployment.toml</code> ou na inicialização com <code>-DportOffset</code>, e desloca todas as portas. Precisa reiniciar.', en: 'The offset goes in <code>[server] offset</code> in <code>deployment.toml</code> or at startup with <code>-DportOffset</code>, and shifts every port. It needs a restart.' }) })));

    root.append(examTip({ pt: 'Decore três números: <b>9443</b> (portais e token), <b>8243</b> (HTTPS do gateway, onde a API é chamada) e <b>8280</b> (HTTP do gateway). Uma pegadinha comum é chamar a API na 9443. E lembre: o <b>Traffic Manager</b> é quem soma os contadores do cluster; o gateway só aplica o resultado.', en: 'Memorize three numbers: <b>9443</b> (portals and token), <b>8243</b> (gateway HTTPS, where the API is called) and <b>8280</b> (gateway HTTP). A common trap is calling the API on 9443. And remember: the <b>Traffic Manager</b> adds up the cluster counters; the gateway only applies the result.' }));
  },
};

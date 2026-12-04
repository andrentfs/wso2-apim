import { h, L, P, lab, examTip, note } from '../ui.js';

// Fonte: get-started/apim-architecture.md, get-started/key-concepts.md, administer/managing-users-and-roles/managing-user-roles.md
const COMPONENTS = [
  { id: 'publisher', plane: 'cp', name: 'Publisher Portal', url: '/publisher',
    pt: 'Onde o <b>creator</b> desenha, documenta, testa e versiona APIs, e o <b>publisher</b> cuida do ciclo de vida, das subscriptions e da monetização.',
    en: 'Where the <b>creator</b> designs, documents, tests and versions APIs, and the <b>publisher</b> manages lifecycle, subscriptions and monetization.' },
  { id: 'devportal', plane: 'cp', name: 'Developer Portal', url: '/devportal',
    pt: 'Vitrine para quem consome: descobrir, avaliar, assinar APIs, criar aplicações, gerar chaves e testar. <b>Não é runtime</b>: fica no control plane.',
    en: 'Storefront for consumers: discover, evaluate, subscribe to APIs, create applications, generate keys and test. <b>Not a runtime</b>: it lives in the control plane.' },
  { id: 'admin', plane: 'cp', name: 'Admin Portal', url: '/admin',
    pt: 'Do <b>admin</b>: políticas de rate limiting, Key Managers, ambientes de gateway, tarefas de workflow (aprovar/rejeitar) e configurações avançadas.',
    en: 'For the <b>admin</b>: rate limiting policies, Key Managers, gateway environments, workflow tasks (approve/reject) and advanced settings.' },
  { id: 'catalog', plane: 'cp', name: 'Service Catalog',
    pt: 'Registro dos serviços de integração (por exemplo, do Micro Integrator ao exportar uma CApp) para criar APIs direto a partir deles: integração API-first.',
    en: 'Registry of integration services (for example from Micro Integrator when exporting a CApp) so you can create APIs straight from them: API-first integration.' },
  { id: 'km', plane: 'cp', name: 'Key Manager',
    pt: 'O provedor de identidade e STS: emite e revoga tokens, valida scopes e pode gerar o JWT para o backend. Suporta OAuth 2.0, Basic Auth, Mutual SSL e API key; pode ser trocado por um terceiro (IS, Keycloak, Okta, Auth0...).',
    en: 'The identity provider and STS: issues and revokes tokens, validates scopes and can generate the backend JWT. Supports OAuth 2.0, Basic Auth, Mutual SSL and API key; can be replaced by a third party (IS, Keycloak, Okta, Auth0...).' },
  { id: 'gw', plane: 'dp', name: 'API Gateway',
    pt: 'O <b>runtime</b>: recebe as chamadas, valida o token (assinatura, emissor, validade e subscription num mapa em memória), aplica segurança, rate limiting e políticas e encaminha ao backend.',
    en: 'The <b>runtime</b>: receives calls, validates the token (signature, issuer, expiry and subscription in an in-memory map), applies security, rate limiting and policies, and forwards to the backend.' },
  { id: 'tm', plane: 'tm', name: 'Traffic Manager',
    pt: 'Motor de throttling dinâmico: soma os contadores de todos os gateways e devolve eventos de bloqueio. Também mantém atualizado o mapa em memória do gateway publicando eventos de API e aplicação num tópico JMS.',
    en: 'Dynamic throttling engine: adds up counters from every gateway and sends back throttle events. It also keeps the gateway in-memory map up to date by publishing API and application events on a JMS topic.' },
];

const PLANE = {
  cp: { pt: 'Control plane', en: 'Control plane' },
  dp: { pt: 'Data plane (runtime)', en: 'Data plane (runtime)' },
  tm: { pt: 'Traffic Manager', en: 'Traffic Manager' },
};

const SCENARIOS = [
  { pt: 'Um desenvolvedor de app quer achar uma API de pagamentos e gerar um token.', en: 'An app developer wants to find a payments API and generate a token.', a: 'devportal' },
  { pt: 'A chamada <code>GET /pizzas</code> precisa ter o JWT validado antes de ir ao backend.', en: 'The <code>GET /pizzas</code> call needs its JWT validated before reaching the backend.', a: 'gw' },
  { pt: 'Três gateways recebem tráfego e a cota Gold (5000/min) precisa valer para o cluster inteiro.', en: 'Three gateways get traffic and the Gold quota (5000/min) must hold across the whole cluster.', a: 'tm' },
  { pt: 'O time quer trocar o servidor de tokens pelo Keycloak que a empresa já usa.', en: 'The team wants to swap the token server for the Keycloak the company already uses.', a: 'km' },
  { pt: 'Criar uma nova versão da API e mudar o estado para DEPRECATED na antiga.', en: 'Create a new API version and move the old one to DEPRECATED.', a: 'publisher' },
  { pt: 'Aprovar uma subscription que ficou ON_HOLD por causa de um workflow.', en: 'Approve a subscription left ON_HOLD by a workflow.', a: 'admin' },
  { pt: 'Um serviço do Micro Integrator deve aparecer para virar API sem copiar a definição à mão.', en: 'A Micro Integrator service should show up to become an API without copying the definition by hand.', a: 'catalog' },
];

export default {
  id: 'componentes',
  domain: 'components',
  title: { pt: 'API management e os componentes', en: 'API management and the components' },
  summary: { pt: 'Para que serve um API Manager e quem faz o quê: portais, gateway, Key Manager e Traffic Manager.', en: 'What an API Manager is for and who does what: portals, gateway, Key Manager and Traffic Manager.' },
  render(root) {
    root.append(
      P({
        pt: 'Uma <b>API</b> é a camada que fica entre quem consome e o serviço real (o <b>backend</b>), escondendo detalhes de implementação. <b>API management</b> é cuidar dessa camada: publicar e documentar, controlar quem pode chamar, limitar o tráfego, versionar, medir o uso e até cobrar por ele. O WSO2 API Manager faz isso dividindo o trabalho em duas partes:',
        en: 'An <b>API</b> is the layer between whoever consumes it and the real service (the <b>backend</b>), hiding implementation details. <b>API management</b> means taking care of that layer: publishing and documenting, controlling who may call, limiting traffic, versioning, measuring usage and even charging for it. WSO2 API Manager splits the work in two:',
      }),
      h('div.grid.g2',
        h('div.card', h('h3', { style: { marginTop: 0 } }, L(PLANE.cp)), P({ pt: 'Onde as APIs são <b>criadas e administradas</b>: Publisher, Developer Portal, Admin Portal, Service Catalog e Key Manager.', en: 'Where APIs are <b>created and managed</b>: Publisher, Developer Portal, Admin Portal, Service Catalog and Key Manager.' })),
        h('div.card', h('h3', { style: { marginTop: 0 } }, L(PLANE.dp)), P({ pt: 'Onde as chamadas <b>acontecem</b>: o Gateway recebe cada requisição e aplica as regras. O Traffic Manager trabalha ao lado dele, contando o tráfego.', en: 'Where calls <b>happen</b>: the Gateway receives each request and enforces the rules. The Traffic Manager works next to it, counting traffic.' })),
      ),
    );

    // ---------- mapa clicável dos componentes ----------
    const detail = h('div.card', { style: { minHeight: '120px' } });
    const btns = COMPONENTS.map((c) => h('button.pill', { 'aria-pressed': false, onclick: () => show(c) }, c.name));
    function show(c) {
      btns.forEach((b, i) => b.setAttribute('aria-pressed', String(COMPONENTS[i] === c)));
      detail.replaceChildren(
        h('div.row', h('h3', { style: { margin: 0 } }, c.name), h('span.tag', L(PLANE[c.plane])), c.url ? h('span.tag', `https://localhost:9443${c.url}`) : null),
        h('p', { html: L(c) }));
    }
    show(COMPONENTS[0]);
    root.append(lab({ pt: 'Mapa dos componentes', en: 'Component map' }, h('div.row', btns), h('div', { style: { marginTop: '12px' } }, detail)));

    root.append(
      h('h2', L({ pt: 'Os papéis', en: 'The roles' })),
      h('table.t', h('tbody', [
        ['creator', { pt: 'Perfil técnico: entende interfaces, documentação e versões; cria as APIs no Publisher.', en: 'Technical role: understands interfaces, docs and versions; creates APIs in the Publisher.' }],
        ['publisher', { pt: 'Perfil gerencial: controla ciclo de vida, subscriptions e monetização; vê as estatísticas.', en: 'Managerial role: controls lifecycle, subscriptions and monetization; sees statistics.' }],
        ['subscriber', { pt: 'Quem consome: descobre APIs no Developer Portal, assina, gera tokens e chama.', en: 'The consumer: discovers APIs in the Developer Portal, subscribes, gets tokens and calls.' }],
        ['admin', { pt: 'Cuida do Admin Portal (políticas, workflows, Key Managers) e da administração geral: usuários, papéis, bancos.', en: 'Runs the Admin Portal (policies, workflows, Key Managers) and general administration: users, roles, databases.' }],
      ].map(([r, d]) => h('tr', h('td', h('code', r)), h('td', L(d)))))),
      note({ pt: 'Por baixo, os portais usam as REST APIs do produto, e o acesso depende do mapeamento <b>scope → role</b>. Os papéis internos padrão são <code>Internal/creator</code>, <code>Internal/publisher</code>, <code>Internal/subscriber</code>, <code>Internal/analytics</code> e <code>Internal/devops</code>. Para um papel novo, mapeie em <b>Admin Portal → Settings → Scope Assignments</b>.', en: 'Underneath, the portals use the product REST APIs, and access depends on the <b>scope → role</b> mapping. The default internal roles are <code>Internal/creator</code>, <code>Internal/publisher</code>, <code>Internal/subscriber</code>, <code>Internal/analytics</code> and <code>Internal/devops</code>. For a new role, map it in <b>Admin Portal → Settings → Scope Assignments</b>.' }),
    );

    // ---------- quem resolve? ----------
    let i = 0; let right = 0;
    const box = h('div');
    const score = h('span.tag');
    function draw() {
      score.textContent = `${right}/${SCENARIOS.length}`;
      if (i >= SCENARIOS.length) { box.replaceChildren(h('p', h('b', L({ pt: `Fim! ${right} de ${SCENARIOS.length}.`, en: `Done! ${right} of ${SCENARIOS.length}.` }))), h('button.btn', { onclick: () => { i = 0; right = 0; draw(); } }, L({ pt: 'De novo', en: 'Again' }))); return; }
      const s = SCENARIOS[i];
      const fb = h('p.small');
      const opts = COMPONENTS.map((c) => h('button.pill', { onclick: () => {
        if (fb.textContent) return;
        const ok = c.id === s.a;
        if (ok) right++;
        fb.innerHTML = (ok ? '✅ ' : `❌ ${L({ pt: 'É o', en: 'It is the' })} <b>${COMPONENTS.find((x) => x.id === s.a).name}</b>. `) + L(COMPONENTS.find((x) => x.id === s.a));
        score.textContent = `${right}/${SCENARIOS.length}`;
        box.append(h('button.btn.small', { onclick: () => { i++; draw(); } }, L({ pt: 'Próximo →', en: 'Next →' })));
      } }, c.name));
      box.replaceChildren(h('p', { html: `<b>${i + 1}.</b> ${L(s)}` }), h('div.row', opts), fb);
    }
    draw();
    root.append(lab({ pt: 'Quem resolve?', en: 'Who handles it?' }, h('div.row', h('span.small.muted', L({ pt: 'Escolha o componente responsável.', en: 'Pick the responsible component.' })), h('span.spacer'), score), box));

    root.append(
      examTip({ pt: 'Questão oficial de amostra: “qual afirmação está INCORRETA sobre os componentes?”. A resposta é “o Developer Portal é um componente de runtime”. O runtime é o <b>Gateway</b>; os portais são control plane.', en: 'Official sample question: “which statement is INCORRECT about the components?”. The answer is “the Developer Portal is a runtime component”. The runtime is the <b>Gateway</b>; the portals are control plane.' }),
      h('h2', L({ pt: 'Conceitos que aparecem em toda a prova', en: 'Concepts that show up all over the exam' })),
      h('table.t', h('tbody', [
        [{ pt: 'Aplicação', en: 'Application' }, { pt: 'Representa o app real (web, mobile, dispositivo). Para chamar uma API, a aplicação assina a API num <b>business plan</b> (tier) que define a cota.', en: 'Represents the real app (web, mobile, device). To call an API, the application subscribes to it on a <b>business plan</b> (tier) that sets the quota.' }],
        [{ pt: 'Subscription', en: 'Subscription' }, { pt: 'O vínculo aplicação ↔ API com um tier (Bronze, Silver, Gold, Unlimited...).', en: 'The application ↔ API link with a tier (Bronze, Silver, Gold, Unlimited...).' }],
        [{ pt: 'Formato da API', en: 'API format' }, { pt: 'Por baixo, toda API REST é representada em <b>OpenAPI</b> (Swagger): dá para importar, editar e baixar a definição.', en: 'Underneath, every REST API is represented in <b>OpenAPI</b> (Swagger): you can import, edit and download the definition.' }],
        [{ pt: 'Visibilidade', en: 'Visibility' }, { pt: '<b>Public</b>, <b>Restricted by role</b> ou <b>Visible to my domain</b> (tenant): decide quem vê a API no Developer Portal.', en: '<b>Public</b>, <b>Restricted by role</b> or <b>Visible to my domain</b> (tenant): decides who sees the API in the Developer Portal.' }],
        [{ pt: 'Tenant', en: 'Tenant' }, { pt: 'Uma organização isolada dentro do mesmo servidor, com usuários, APIs e políticas próprias. O tenant raiz é o <b>super tenant</b> (<code>carbon.super</code>).', en: 'An isolated organization inside the same server, with its own users, APIs and policies. The root tenant is the <b>super tenant</b> (<code>carbon.super</code>).' }],
      ].map(([a, b]) => h('tr', h('td', h('b', L(a))), h('td', { html: L(b) }))))),
    );
  },
};

import { h, L, P, lab, examTip, note } from '../ui.js';

// Fontes: api-developer-portal/** (create-application, sharing-applications, generate-keys, subscribe-to-an-api,
// generating-sdks, discover-apis/marketplace-assistant.md, invoke-apis/**), get-started/about-this-release.md,
// api-developer-portal/manage-subscription/advanced-topics/adding-an-api-subscription-workflow.md

export default {
  id: 'developer-portal',
  domain: 'devportal',
  title: { pt: 'Developer Portal: do cadastro à chamada', en: 'Developer Portal: from sign-up to the call' },
  summary: { pt: 'Aplicações, subscriptions, chaves de produção e sandbox, tokens, SDKs e as ferramentas para testar.', en: 'Applications, subscriptions, production and sandbox keys, tokens, SDKs and the tools to test.' },
  render(root) {
    root.append(
      P({ pt: 'O <b>Developer Portal</b> (<code>https://localhost:9443/devportal</code>) é a vitrine para quem consome. Lá o desenvolvedor descobre APIs (busca, tags, documentação, avaliações e comentários), cria <b>aplicações</b>, assina APIs e gera credenciais. Ele só vê o que a <b>visibilidade</b> da API permite: pública, restrita por papel ou visível só para o próprio tenant.', en: 'The <b>Developer Portal</b> (<code>https://localhost:9443/devportal</code>) is the storefront for consumers. There the developer discovers APIs (search, tags, documentation, ratings and comments), creates <b>applications</b>, subscribes to APIs and generates credentials. They only see what the API <b>visibility</b> allows: public, restricted by role, or visible to their own tenant only.' }),
    );

    // ---------- passo a passo ----------
    const st = { app: false, sub: null, workflow: false, keys: { PRODUCTION: false, SANDBOX: false }, token: null };
    const out = h('div');
    const log = h('div.logbox', { style: { maxHeight: '200px', marginTop: '10px' } });
    const say = (t, cls = '') => { log.append(h(`div${cls}`, t)); log.scrollTop = log.scrollHeight; };
    function paint() {
      const steps = [
        [L({ pt: '1. Criar aplicação', en: '1. Create application' }), st.app, () => { st.app = true; say(L({ pt: '✓ Aplicação "PizzaApp" criada com Per Token Quota 10PerMin (o tier de aplicação).', en: '✓ Application "PizzaApp" created with Per Token Quota 10PerMin (the application tier).' })); }],
        [L({ pt: '2. Assinar a PizzaShackAPI (tier Gold)', en: '2. Subscribe to PizzaShackAPI (Gold tier)' }), st.sub === 'UNBLOCKED', () => {
          if (!st.app) return say(L({ pt: '✗ Primeiro crie uma aplicação: quem assina é a aplicação.', en: '✗ Create an application first: the application is what subscribes.' }), '.lv-ERROR');
          st.sub = st.workflow ? 'ON_HOLD' : 'UNBLOCKED';
          say(st.workflow ? L({ pt: '⏳ Subscription em ON_HOLD: o workflow de aprovação está ligado. Um admin aprova em Admin Portal → Tasks → Subscription Creation (o publisher da API também pode).', en: '⏳ Subscription ON_HOLD: the approval workflow is on. An admin approves in Admin Portal → Tasks → Subscription Creation (the API publisher can too).' }) : L({ pt: '✓ Subscription ativa no tier Gold (5000 req/min, compartilhados por todos os usuários da aplicação nesta API).', en: '✓ Subscription active on the Gold tier (5000 req/min, shared by all users of the application on this API).' }), st.workflow ? '.lv-WARN' : '');
        }],
        [L({ pt: '3. Gerar chaves de PRODUÇÃO', en: '3. Generate PRODUCTION keys' }), st.keys.PRODUCTION, () => { if (!st.app) return say('✗ ' + L({ pt: 'Sem aplicação.', en: 'No application.' }), '.lv-ERROR'); st.keys.PRODUCTION = true; say(L({ pt: '✓ consumer key + consumer secret de produção (o Key Manager criou o cliente OAuth). Grant types escolhidos: client_credentials, password, refresh_token.', en: '✓ production consumer key + consumer secret (the Key Manager created the OAuth client). Grant types chosen: client_credentials, password, refresh_token.' })); }],
        [L({ pt: '4. Pedir um token (client_credentials)', en: '4. Request a token (client_credentials)' }), !!st.token, () => {
          if (!st.keys.PRODUCTION) return say('✗ ' + L({ pt: 'Gere as chaves antes.', en: 'Generate keys first.' }), '.lv-ERROR');
          st.token = 'PRODUCTION';
          say('curl -k -d "grant_type=client_credentials" -H "Authorization: Basic base64(key:secret)" https://localhost:9443/oauth2/token', '.wire');
          say(L({ pt: '✓ access_token (JWT) válido por 3600 s (60 min, padrão).', en: '✓ access_token (JWT) valid for 3600 s (60 min, default).' }));
        }],
        [L({ pt: '5. Chamar a API', en: '5. Call the API' }), false, () => {
          if (!st.token) return say('401 · 900902 Missing Credentials', '.lv-ERROR');
          if (st.sub !== 'UNBLOCKED') return say(L({ pt: '401 · 900909: a subscription não está ativa (ON_HOLD ou inexistente).', en: '401 · 900909: the subscription is not active (ON_HOLD or missing).' }), '.lv-ERROR');
          say('curl -k -H "Authorization: Bearer eyJ..." https://localhost:8243/pizzashack/1.0.0/menu', '.wire');
          say(L({ pt: '200 OK · chave de produção → endpoint de produção.', en: '200 OK · production key → production endpoint.' }), '.lv-INFO');
        }],
      ];
      out.replaceChildren(...steps.map(([label, done, fn]) => h('div.row', { style: { margin: '6px 0' } }, h('button.btn', { onclick: () => { fn(); paint(); } }, label), done ? h('span.tag.ok', '✓') : null)),
        h('div.row', { style: { marginTop: '8px' } },
          h('button.pill', { 'aria-pressed': st.workflow, onclick: () => { st.workflow = !st.workflow; paint(); } }, L({ pt: 'Workflow de aprovação de subscription', en: 'Subscription approval workflow' })),
          st.sub === 'ON_HOLD' ? h('button.btn.small', { onclick: () => { st.sub = 'UNBLOCKED'; say(L({ pt: '✓ Admin aprovou: subscription ativa.', en: '✓ Admin approved: subscription active.' })); paint(); } }, L({ pt: 'Aprovar como admin', en: 'Approve as admin' })) : null,
          h('button.btn.small', { onclick: () => { Object.assign(st, { app: false, sub: null, keys: { PRODUCTION: false, SANDBOX: false }, token: null }); log.replaceChildren(); paint(); } }, L({ pt: 'Recomeçar', en: 'Start over' }))));
    }
    paint();
    root.append(lab({ pt: 'Do zero à primeira chamada', en: 'From zero to the first call' }, out, log));

    root.append(
      h('h2', L({ pt: 'Aplicações', en: 'Applications' })),
      h('ul',
        h('li', { html: L({ pt: 'O produto já cria uma <b>DefaultApplication</b>, com acesso ilimitado. Para não criar: <code>"DisableDefaultApplicationCreation": true</code> em <b>Admin Portal → Settings → Advanced Configurations</b>.', en: 'The product already creates a <b>DefaultApplication</b>, with unlimited access. To skip it: <code>"DisableDefaultApplicationCreation": true</code> in <b>Admin Portal → Settings → Advanced Configurations</b>.' }) }),
        h('li', { html: L({ pt: 'Cada aplicação tem um <b>tier de aplicação</b> (cota total para todas as APIs que ela usa) e, em cada subscription, um <b>tier de subscription</b>.', en: 'Each application has an <b>application tier</b> (total quota for all APIs it uses) and, on each subscription, a <b>subscription tier</b>.' }) }),
        h('li', { html: L({ pt: 'Chaves separadas para <b>produção</b> e <b>sandbox</b>: a chave usada decide qual endpoint do backend recebe a chamada. Uma chave de sandbox numa API sem endpoint de sandbox recebe o erro 900901.', en: 'Separate keys for <b>production</b> and <b>sandbox</b>: the key used decides which backend endpoint gets the call. A sandbox key on an API with no sandbox endpoint gets error 900901.' }) }),
        h('li', { html: L({ pt: 'Novo no 4.7: <b>vários client secrets</b> por aplicação; cada secret aparece só na criação e depois fica mascarado. Qualquer secret válido gera token.', en: 'New in 4.7: <b>multiple client secrets</b> per application; each secret is shown only at creation and masked afterwards. Any valid secret can generate tokens.' }) }),
        h('li', { html: L({ pt: '<b>Compartilhar aplicações</b>: o group ID é a organização informada no cadastro; usuários do mesmo grupo veem as aplicações e subscriptions uns dos outros, mas só o <b>dono</b> edita ou apaga. Dá para transferir a posse.', en: '<b>Sharing applications</b>: the group ID is the organization entered at sign-up; users in the same group see each other’s applications and subscriptions, but only the <b>owner</b> edits or deletes. Ownership can be transferred.' }) }),
      ),
      h('h2', L({ pt: 'Testar e integrar', en: 'Test and integrate' })),
      h('table.t', h('tbody', [
        [{ pt: 'API Console', en: 'API Console' }, { pt: 'Testa os recursos dentro do portal (aba Try Out), com headers extras se precisar. GraphQL tem um console próprio.', en: 'Tests resources inside the portal (Try Out tab), with extra headers if needed. GraphQL has its own console.' }],
        ['Postman', { pt: 'Baixa a coleção para testar fora do portal.', en: 'Downloads a collection to test outside the portal.' }],
        ['SDKs', { pt: 'Gera SDK cliente na aba SDKs, nas linguagens listadas em <code>supported_languages</code>.', en: 'Generates a client SDK in the SDKs tab, in the languages listed in <code>supported_languages</code>.' }],
        ['API Chat', { pt: 'Testa os recursos conversando em linguagem natural (assistente de IA).', en: 'Tests resources by chatting in natural language (AI assistant).' }],
        ['Marketplace Assistant', { pt: 'Acha APIs descrevendo o que precisa, respeitando a visibilidade de cada uma.', en: 'Finds APIs by describing what you need, honoring each API’s visibility.' }],
        ['SOAP', { pt: 'No 4.7, WSDL acessível por URL (bom para o SoapUI) e operações SOAP listadas na aba de documentos.', en: 'In 4.7, the WSDL is reachable by URL (good for SoapUI) and SOAP operations are listed in the documents tab.' }],
      ].map(([a, b]) => h('tr', h('td', h('b', L(a))), h('td', { html: L(b) }))))),
      note({ pt: 'Quando o token expira, o app gera outro (ou usa o refresh token). A cota de aplicação tem um contador por usuário final no Traffic Manager; se um usuário esgotar a dele, o <b>dono da aplicação</b> pode <b>resetar</b> a cota daquele usuário no Developer Portal, sem esperar a janela acabar.', en: 'When the token expires, the app gets another (or uses the refresh token). The application quota has a per-end-user counter in the Traffic Manager; if a user exhausts theirs, the <b>application owner</b> can <b>reset</b> that user’s quota in the Developer Portal, without waiting for the window to end.' }),
      examTip({ pt: 'Lembre a cadeia: <b>aplicação → subscription (tier) → chaves (produção/sandbox) → token → chamada</b>. Questões costumam quebrar um elo: sem subscription ativa (ON_HOLD) dá <b>900909</b>; sem token, <b>900902</b>; token inválido ou expirado, <b>900901</b>. Todos são HTTP 401.', en: 'Remember the chain: <b>application → subscription (tier) → keys (production/sandbox) → token → call</b>. Questions often break one link: no active subscription (ON_HOLD) gives <b>900909</b>; no token, <b>900902</b>; invalid or expired token, <b>900901</b>. All are HTTP 401.' }),
    );
  },
};

import { h, L, P, lab, examTip, note } from '../ui.js';
import { evaluate } from '../labs/gateway.js';
import { scenarioLab } from '../labs/scenario.js';

// Fontes: api-security/runtime/api-authentication/*.md, api-security/key-management/**,
// api-security/runtime/authorization/oauth2-scopes/*.md, api-gateway/passing-enduser-attributes-to-the-backend-via-api-gateway.md,
// reference/troubleshooting/error-handling.md, get-started/about-this-release.md

const WHY = {
  ok: { pt: 'Passou por todas as etapas e foi ao backend.', en: 'Passed every step and went to the backend.' },
  noCert: { pt: 'Mutual SSL obrigatório e o cliente não apresentou certificado.', en: 'Mutual SSL is mandatory and the client presented no certificate.' },
  missing: { pt: 'Nenhuma credencial aceita pela API foi enviada.', en: 'No credential accepted by the API was sent.' },
  invalidToken: { pt: 'Token inválido ou expirado (900901 também cobre token inativo).', en: 'Invalid or expired token (900901 also covers an inactive token).' },
  scope: { pt: 'Token válido, mas sem o scope exigido pelo recurso.', en: 'Valid token, but without the scope the resource requires.' },
  noResource: { pt: 'O recurso chamado não existe na API (sim, a documentação mapeia 900906 para 403).', en: 'The called resource does not exist in the API (yes, the docs map 900906 to 403).' },
  blocked: { pt: 'API em BLOCKED: chamadas recusadas.', en: 'API is BLOCKED: calls are refused.' },
};

export default {
  id: 'seguranca',
  domain: 'security',
  title: { pt: 'Segurança: autenticação, tokens e scopes', en: 'Security: authentication, tokens and scopes' },
  summary: { pt: 'OAuth2 e JWT, API keys do 4.7, Mutual SSL, Basic Auth, grant types, Key Managers e scopes.', en: 'OAuth2 and JWT, 4.7 API keys, Mutual SSL, Basic Auth, grant types, Key Managers and scopes.' },
  render(root) {
    root.append(
      P({ pt: 'A segurança de uma API tem duas camadas, configuradas em <b>Publisher → API Configurations → Runtime</b>:', en: 'API security has two layers, configured in <b>Publisher → API Configurations → Runtime</b>:' }),
      h('div.grid.g2',
        h('div.card', h('h3', { style: { marginTop: 0 } }, L({ pt: 'Transporte', en: 'Transport level' })), P({ pt: '<b>Mutual SSL</b> (mTLS): o cliente apresenta um certificado. Ligar mTLS desliga o HTTP daquela API. Cada certificado enviado tem um alias e um tier de throttling, e vale para produção ou sandbox.', en: '<b>Mutual SSL</b> (mTLS): the client presents a certificate. Turning mTLS on disables HTTP for that API. Each uploaded certificate has an alias and a throttling tier, and applies to production or sandbox.' })),
        h('div.card', h('h3', { style: { marginTop: 0 } }, L({ pt: 'Aplicação', en: 'Application level' })), P({ pt: '<b>OAuth2</b> (token JWT, ou opaco em aplicações migradas), <b>API Key</b> e <b>Basic Auth</b>. Com OAuth2 e Basic juntos, se o OAuth2 falhar, tenta o Basic.', en: '<b>OAuth2</b> (JWT token, or opaque for migrated applications), <b>API Key</b> and <b>Basic Auth</b>. With OAuth2 and Basic together, if OAuth2 fails, Basic is tried.' })),
      ),
      note({ pt: 'Cada camada é marcada como <b>mandatory</b> ou <b>optional</b>. É preciso que pelo menos uma seja mandatory; se nada for mandatory, a autenticação é pulada.', en: 'Each layer is marked <b>mandatory</b> or <b>optional</b>. At least one must be mandatory; if nothing is mandatory, authentication is skipped.' }),
    );

    // ---------- simulador de autenticação ----------
    const api = { state: 'PUBLISHED', deployed: true, security: { oauth: true, apiKey: false, basic: false, mtls: false }, scope: 'menu_admin', resources: ['GET /menu', 'POST /order'] };
    const req = { resource: 'GET /menu', token: 'valid', apiKey: false, cert: false, scopes: ['menu_admin'], denied: false };
    const result = h('div.card');
    const pill = (label, get, set) => h('button.pill', { 'aria-pressed': get(), onclick: (e) => { set(!get()); e.currentTarget.setAttribute('aria-pressed', String(get())); run(); } }, label);
    function run() {
      const r = evaluate(api, req);
      const color = r.http === 200 ? 'var(--ok)' : 'var(--bad)';
      result.replaceChildren(h('div.row', h('span.tag', { style: { color, borderColor: color, fontSize: '1rem' } }, `HTTP ${r.http}`), r.code ? h('span.tag', String(r.code)) : null, h('span', L(WHY[r.why] || { pt: '', en: '' }))),
        h('div.small.muted', { style: { marginTop: '6px' } }, `${L({ pt: 'Etapas', en: 'Steps' })}: ${r.steps.join(' → ')}`));
      result.style.borderColor = color;
    }
    const tokenSel = h('select', { onchange: (e) => { req.token = e.target.value; run(); } }, ['valid', 'expired', 'none'].map((v) => h('option', { value: v }, v)));
    const resSel = h('select', { onchange: (e) => { req.resource = e.target.value; run(); } }, ['GET /menu', 'POST /order', 'DELETE /menu'].map((v) => h('option', { value: v }, v)));
    root.append(lab({ pt: 'O que o gateway responde?', en: 'What does the gateway answer?' },
      h('p.small.muted', { html: L({ pt: 'A API exige o scope <code>menu_admin</code> em todos os recursos. Mexa na configuração da API e na requisição.', en: 'The API requires the <code>menu_admin</code> scope on every resource. Change the API settings and the request.' }) }),
      h('div.row', h('b', 'API:'), pill('OAuth2', () => api.security.oauth, (v) => { api.security.oauth = v; }), pill('API Key', () => api.security.apiKey, (v) => { api.security.apiKey = v; }), pill(L({ pt: 'mTLS obrigatório', en: 'mTLS mandatory' }), () => api.security.mtls, (v) => { api.security.mtls = v; }), pill('BLOCKED', () => api.state === 'BLOCKED', (v) => { api.state = v ? 'BLOCKED' : 'PUBLISHED'; })),
      h('div.row', { style: { marginTop: '8px' } }, h('b', L({ pt: 'Requisição:', en: 'Request:' })), h('label.ctl', 'token', tokenSel), h('label.ctl', L({ pt: 'recurso', en: 'resource' }), resSel),
        pill('apikey', () => req.apiKey, (v) => { req.apiKey = v; }), pill(L({ pt: 'certificado', en: 'certificate' }), () => req.cert, (v) => { req.cert = v; }), pill('scope menu_admin', () => req.scopes.includes('menu_admin'), (v) => { req.scopes = v ? ['menu_admin'] : []; })),
      h('div', { style: { marginTop: '10px' } }, result)));
    run();

    root.append(
      h('h2', L({ pt: 'API keys no 4.7', en: 'API keys in 4.7' })),
      P({ pt: 'No 4.7 a API key passou a ser <b>vinculada a uma API</b> (API-bound): é um token <b>opaco</b> que só vale para a API em que foi gerado. É gerada no Developer Portal <b>sem falar com o Key Manager</b>, para produção ou sandbox, com validade e restrição por <b>IP</b> ou <b>HTTP referrer</b>. Vai no header <code>apikey</code> ou como query parameter. O gateway valida subscription (se a API exige) e as restrições. Regenerar revoga a chave anterior na hora; revogar pode ser feito pelo consumidor (Developer Portal) ou pelo admin (Admin Portal). As API keys antigas, agora <b>Legacy API Keys</b>, estão <b>depreciadas</b> no 4.7.', en: 'In 4.7 the API key became <b>bound to one API</b> (API-bound): an <b>opaque</b> token valid only for the API it was generated for. It is generated in the Developer Portal <b>without talking to the Key Manager</b>, for production or sandbox, with an expiry and <b>IP</b> or <b>HTTP referrer</b> restrictions. It goes in the <code>apikey</code> header or as a query parameter. The gateway validates the subscription (if the API requires one) and the restrictions. Regenerating revokes the previous key at once; revoking can be done by the consumer (Developer Portal) or the admin (Admin Portal). The old API keys, now <b>Legacy API Keys</b>, are <b>deprecated</b> in 4.7.' }),
      note({ pt: 'A API key não é repassada ao backend. Para o backend saber quem chamou, ligue o <b>backend JWT</b>: o gateway envia um JWT assinado com claims do usuário e da aplicação no header <code>X-JWT-Assertion</code> (configuração <code>[apim.jwt]</code>).', en: 'The API key is not forwarded to the backend. For the backend to know who called, enable the <b>backend JWT</b>: the gateway sends a signed JWT with user and application claims in the <code>X-JWT-Assertion</code> header (<code>[apim.jwt]</code> setting).' }),
      h('h2', 'Mutual SSL'),
      P({ pt: 'API protegida <b>só</b> com mTLS não aceita subscription; portanto não há throttling de aplicação nem de subscription, nem throttling por recurso, nem scopes. Quando o TLS termina num load balancer, ele repassa o certificado no header <code>X-WSO2-CLIENT-CERTIFICATE</code>. Com <code>enable_client_validation = true</code> (padrão, em <code>[apimgt.mutual_ssl]</code>), o gateway só confia nesse header se o próprio load balancer chegar por mTLS com um certificado confiável.', en: 'An API protected <b>only</b> by mTLS accepts no subscriptions; so there is no application or subscription throttling, no per-resource throttling, and no scopes. When TLS ends at a load balancer, it forwards the certificate in the <code>X-WSO2-CLIENT-CERTIFICATE</code> header. With <code>enable_client_validation = true</code> (default, in <code>[apimgt.mutual_ssl]</code>), the gateway only trusts that header if the load balancer itself connects over mTLS with a trusted certificate.' }),
    );

    // ---------- grant types ----------
    root.append(h('h2', 'Grant types'),
      P({ pt: 'Grant type é o jeito de a aplicação obter o token. O API Manager suporta: <b>Password</b>, <b>Client Credentials</b>, <b>Authorization Code</b>, <b>Refresh Token</b>, <b>JWT</b>, <b>SAML Extension</b>, <b>Kerberos OAuth2</b> e <b>NTLM</b>.', en: 'A grant type is how the application gets the token. API Manager supports: <b>Password</b>, <b>Client Credentials</b>, <b>Authorization Code</b>, <b>Refresh Token</b>, <b>JWT</b>, <b>SAML Extension</b>, <b>Kerberos OAuth2</b> and <b>NTLM</b>.' }),
      scenarioLab({ pt: 'Qual grant type?', en: 'Which grant type?' }, { pt: 'Escolha o grant mais adequado.', en: 'Pick the best-fitting grant.' },
        [{ id: 'cc', label: 'Client Credentials' }, { id: 'code', label: 'Authorization Code' }, { id: 'pwd', label: 'Password' }, { id: 'refresh', label: 'Refresh Token' }, { id: 'jwt', label: 'JWT' }, { id: 'saml', label: 'SAML Extension' }, { id: 'ntlm', label: 'NTLM' }],
        [
          { pt: 'Um job noturno chama a API em nome do próprio sistema, sem usuário.', en: 'A nightly job calls the API on behalf of the system itself, with no user.', a: 'cc', why: { pt: 'Só a aplicação se autentica (consumer key e secret).', en: 'Only the application authenticates (consumer key and secret).' } },
          { pt: 'Um site de terceiros quer agir em nome do usuário, que faz login e consente numa página do provedor; depois o navegador volta para a callback URL.', en: 'A third-party website wants to act for the user, who logs in and consents on the provider page; then the browser returns to the callback URL.', a: 'code', why: { pt: 'Authorization Code: redirecionamento, consentimento e callback; a senha nunca passa pelo app.', en: 'Authorization Code: redirect, consent and callback; the password never goes through the app.' } },
          { pt: 'O app mobile oficial da empresa, totalmente confiável, recebe usuário e senha e troca por um token.', en: 'The company’s own fully trusted mobile app takes username and password and exchanges them for a token.', a: 'pwd', why: { pt: 'Password grant: só para apps de alta confiança, porque o app vê a senha.', en: 'Password grant: only for highly trusted apps, since the app sees the password.' } },
          { pt: 'O token expirou e o app quer outro sem pedir a senha de novo.', en: 'The token expired and the app wants another without asking for the password again.', a: 'refresh', why: { pt: 'Refresh Token renova sem as credenciais do usuário.', en: 'Refresh Token renews without the user’s credentials.' } },
          { pt: 'O usuário já tem um JWT emitido por um IdP confiável e o app quer trocá-lo por um token do API Manager.', en: 'The user already has a JWT issued by a trusted IdP and the app wants to exchange it for an API Manager token.', a: 'jwt', why: { pt: 'JWT grant troca uma asserção JWT confiável por um access token.', en: 'The JWT grant exchanges a trusted JWT assertion for an access token.' } },
          { pt: 'O login corporativo usa SSO com SAML 2.0 e o app quer reaproveitar a asserção.', en: 'Corporate login uses SAML 2.0 SSO and the app wants to reuse the assertion.', a: 'saml', why: { pt: 'SAML Extension grant troca a asserção SAML por token.', en: 'The SAML Extension grant exchanges the SAML assertion for a token.' } },
          { pt: 'Uma aplicação Windows legada autentica com o protocolo do próprio Windows.', en: 'A legacy Windows app authenticates with Windows’ own protocol.', a: 'ntlm', why: { pt: 'NTLM grant.', en: 'NTLM grant.' } },
        ]));

    root.append(
      h('h2', L({ pt: 'Tokens', en: 'Tokens' })),
      h('ul',
        h('li', { html: L({ pt: 'Endpoints: <code>https://localhost:9443/oauth2/token</code> e <code>/oauth2/revoke</code> (<code>token_type_hint</code> é opcional; sem ele, procura em access e refresh tokens).', en: 'Endpoints: <code>https://localhost:9443/oauth2/token</code> and <code>/oauth2/revoke</code> (<code>token_type_hint</code> is optional; without it, both access and refresh tokens are searched).' }) }),
        h('li', { html: L({ pt: 'Validade padrão do access token de aplicação: <b>60 minutos</b> (3600 s). O <code>timestamp_skew</code> compensa diferença de relógio entre servidores; com relógios sincronizados, a recomendação é 0.', en: 'Default application access token lifetime: <b>60 minutes</b> (3600 s). <code>timestamp_skew</code> covers clock differences between servers; with synchronized clocks, the recommendation is 0.' }) }),
        h('li', { html: L({ pt: 'Persistência: tokens <b>JWT não são gravados no banco</b> por padrão (otimização ligada); cada pedido gera um novo par access/refresh. Tokens opacos continuam persistidos.', en: 'Persistence: <b>JWT tokens are not stored in the database</b> by default (optimization on); each request issues a new access/refresh pair. Opaque tokens are still persisted.' }) }),
        h('li', { html: L({ pt: 'Revogação imediata no cache dos gateways já funciona com o Key Manager residente ou o WSO2 IS; com outro Key Manager, é preciso um listener do lado dele.', en: 'Immediate revocation in gateway caches works with the resident Key Manager or WSO2 IS; with another Key Manager, a listener on its side is needed.' }) }),
      ),
      h('h2', L({ pt: 'Key Managers', en: 'Key Managers' })),
      P({ pt: 'Um tenant pode ter <b>vários</b> Key Managers, configurados pelo admin no <b>Admin Portal</b>; cada API pode desligar os que não aceita. Prontos para uso: <b>WSO2 IS 7</b>, <b>Keycloak</b>, <b>Asgardeo</b> (novo no 4.7), <b>Okta</b>, <b>Auth0</b>, <b>Azure AD</b>, <b>PingFederate</b> e <b>ForgeRock</b>, além de conectores customizados. O <b>Global Key Manager</b> (só um, criado no Admin Portal do super tenant) emite tokens que valem entre tenants.', en: 'A tenant can have <b>several</b> Key Managers, configured by the admin in the <b>Admin Portal</b>; each API can turn off the ones it does not accept. Ready to use: <b>WSO2 IS 7</b>, <b>Keycloak</b>, <b>Asgardeo</b> (new in 4.7), <b>Okta</b>, <b>Auth0</b>, <b>Azure AD</b>, <b>PingFederate</b> and <b>ForgeRock</b>, plus custom connectors. The <b>Global Key Manager</b> (only one, created in the super tenant Admin Portal) issues tokens that work across tenants.' }),
      h('h2', 'Scopes'),
      P({ pt: 'Scopes ligam <b>papéis</b> a <b>recursos</b>: o token só acessa o que seus scopes permitem (senão, <b>900910</b>, HTTP 403). <b>Shared scopes</b> são criados antes e usados por várias APIs do tenant; por padrão só o admin cria, edita e apaga (scope <code>apim:shared_scope_manage</code>). Papel de user store secundário entra como <code>USERSTORE/papel</code>. Scopes sem papel, como <code>openid</code>, podem ser liberados de validação em <code>allowed_scopes</code> (scope allowlisting).', en: 'Scopes tie <b>roles</b> to <b>resources</b>: the token only reaches what its scopes allow (otherwise <b>900910</b>, HTTP 403). <b>Shared scopes</b> are created ahead and used by several APIs in the tenant; by default only the admin creates, edits and deletes them (<code>apim:shared_scope_manage</code> scope). A role from a secondary user store is written <code>USERSTORE/role</code>. Role-less scopes such as <code>openid</code> can skip validation via <code>allowed_scopes</code> (scope allowlisting).' }),
      examTip({ pt: 'No 4.7 a criptografia padrão de dados sensíveis passou a ser <b>simétrica, AES-256 em modo GCM</b> (credenciais de backend, API keys, tokens, segredos), inclusive no Cipher Tool, no Secure Vault e no apictl. É uma das novidades que mais têm cara de questão.', en: 'In 4.7 the default encryption for sensitive data became <b>symmetric, AES-256 in GCM mode</b> (backend credentials, API keys, tokens, secrets), including the Cipher Tool, Secure Vault and apictl. It is one of the novelties most likely to become a question.' }),
    );
  },
};

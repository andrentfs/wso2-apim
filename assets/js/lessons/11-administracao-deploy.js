import { h, L, P, lab, examTip, note } from '../ui.js';

// Fontes: administer/**, install-and-setup/** (deployment-best-practices, configure-userstores), get-started/deployment-platforms.md,
// apiops/cli/**, monitoring/** (api-analytics, observability), get-started/about-this-release.md

export default {
  id: 'administracao-deploy',
  domain: 'admin',
  title: { pt: 'Administração, deploy, observabilidade e CI/CD', en: 'Administration, deployment, observability and CI/CD' },
  summary: { pt: 'deployment.toml, usuários e tenants, Docker e Kubernetes, logs e analytics, e o apictl movendo APIs entre ambientes.', en: 'deployment.toml, users and tenants, Docker and Kubernetes, logs and analytics, and apictl moving APIs between environments.' },
  render(root) {
    root.append(
      h('h2', L({ pt: 'Onde se configura', en: 'Where things are configured' })),
      h('table.t', h('tbody', [
        [h('code', 'repository/conf/deployment.toml'), { pt: 'O arquivo central do servidor: portas e offset, bancos, Key Manager, gateways, throttling, CORS, JWT do backend... Quase toda mudança nele exige reiniciar.', en: 'The central server file: ports and offset, databases, Key Manager, gateways, throttling, CORS, backend JWT... Almost every change there needs a restart.' }],
        ['Admin Portal (/admin)', { pt: 'Políticas de rate limiting, deny policies, Key Managers, ambientes de gateway, tarefas de workflow, mapeamento de scopes para papéis, configurações avançadas (JSON) e categorias de API.', en: 'Rate limiting policies, deny policies, Key Managers, gateway environments, workflow tasks, scope-to-role mapping, advanced settings (JSON) and API categories.' }],
        ['Management Console (/carbon)', { pt: 'Usuários, papéis e user stores; registry (por exemplo <code>workflow-extensions.xml</code>); tenants.', en: 'Users, roles and user stores; registry (for example <code>workflow-extensions.xml</code>); tenants.' }],
      ].map(([a, b]) => h('tr', h('td', typeof a === 'string' ? h('b', a) : a), h('td', { html: L(b) }))))),
      h('h2', L({ pt: 'Usuários, user stores e tenants', en: 'Users, user stores and tenants' })),
      P({ pt: 'Por padrão, usuários e papéis ficam num <b>H2 embutido</b> (o login padrão é <code>admin</code>/<code>admin</code>); em produção você liga um user store externo (LDAP, Active Directory ou JDBC). Um user store em modo <b>somente leitura</b> só fornece usuários e papéis; papéis e permissões extras ficam num banco separado.', en: 'By default, users and roles live in an <b>embedded H2</b> (default login <code>admin</code>/<code>admin</code>); in production you connect an external user store (LDAP, Active Directory or JDBC). A <b>read-only</b> user store only supplies users and roles; extra roles and permissions live in a separate database.' }),
      P({ pt: '<b>Multitenancy</b>: o <b>super tenant</b> (<code>carbon.super</code>) é o único que cria, vê e apaga tenants. Cada tenant tem URL própria com <code>/t/&lt;domínio&gt;/</code>. Os tenants carregam sob demanda (<b>lazy loading</b>, padrão) e são descarregados após <b>30 minutos</b> parados (<code>-Dtenant.idle.time</code> muda isso).', en: '<b>Multitenancy</b>: the <b>super tenant</b> (<code>carbon.super</code>) is the only one that creates, views and deletes tenants. Each tenant has its own URL with <code>/t/&lt;domain&gt;/</code>. Tenants load on demand (<b>lazy loading</b>, default) and are unloaded after <b>30 minutes</b> idle (<code>-Dtenant.idle.time</code> changes it).' }),
      h('h2', L({ pt: 'Deploy', en: 'Deployment' })),
      h('ul',
        h('li', { html: L({ pt: 'O 4.7 roda só em <b>JDK 21 ou 25</b>; 11 e 17 não funcionam mais.', en: '4.7 runs only on <b>JDK 21 or 25</b>; 11 and 17 no longer work.' }) }),
        h('li', { html: L({ pt: 'Em VMs, todos os padrões são possíveis; em <b>Kubernetes</b>, a forma recomendada é com <b>Helm charts</b>, que empacotam os recursos de cada padrão de deploy.', en: 'On VMs every pattern is possible; on <b>Kubernetes</b>, the recommended way is <b>Helm charts</b>, which package the resources for each deployment pattern.' }) }),
        h('li', { html: L({ pt: 'Health check simples: as portas de cada componente (gateway 9763/9443; Traffic Manager 5672/9611; Key Manager 9443) e, para checar o serviço de fato, o serviço <code>Version</code>: <code>curl http://localhost:9763/services/Version</code> responde <code>WSO2 API Manager-4.7.0</code>.', en: 'Simple health check: each component’s ports (gateway 9763/9443; Traffic Manager 5672/9611; Key Manager 9443) and, to really check the service, the <code>Version</code> service: <code>curl http://localhost:9763/services/Version</code> answers <code>WSO2 API Manager-4.7.0</code>.' }) }),
        h('li', { html: L({ pt: 'Segredos do <code>deployment.toml</code> são cifrados com o <b>Cipher Tool</b> e lidos pelo <b>Secure Vault</b>; no 4.7, com criptografia simétrica AES-256 GCM por padrão.', en: '<code>deployment.toml</code> secrets are encrypted with the <b>Cipher Tool</b> and read through <b>Secure Vault</b>; in 4.7, with symmetric AES-256 GCM encryption by default.' }) }),
      ),
      h('h2', L({ pt: 'Observabilidade e analytics', en: 'Observability and analytics' })),
      h('table.t', h('tbody', [
        ['API logs', { pt: 'Leves, por API, sem reiniciar. Níveis: <b>OFF</b>, <b>BASIC</b> (context, recurso, correlation ID, fluxo, IP, método, status), <b>STANDARD</b> (+ headers) e <b>FULL</b> (+ payload). Desligados por padrão.', en: 'Lightweight, per API, no restart. Levels: <b>OFF</b>, <b>BASIC</b> (context, resource, correlation ID, flow, IP, method, status), <b>STANDARD</b> (+ headers) and <b>FULL</b> (+ payload). Off by default.' }],
        ['Correlation logs', { pt: 'Medem o tempo de métodos internos; pesados. Desligados por padrão; ligue com <code>-DenableCorrelationLogs=true</code> na partida ou pela <b>DevOps REST API</b> em tempo de execução (se ligou pela propriedade, a API não desliga). Vão para <code>repository/logs/correlation.log</code>; o ID vem do header <code>activityID</code> ou é gerado.', en: 'Measure internal method timing; heavy. Off by default; turn on with <code>-DenableCorrelationLogs=true</code> at startup or through the <b>DevOps REST API</b> at runtime (if turned on by the property, the API cannot turn it off). They go to <code>repository/logs/correlation.log</code>; the ID comes from the <code>activityID</code> header or is generated.' }],
        [L({ pt: 'Outros logs', en: 'Other logs' }), { pt: 'HTTP access logs, audit logs e logs de WebSocket.', en: 'HTTP access logs, audit logs and WebSocket logs.' }],
        ['Traces', { pt: '<b>OpenTelemetry</b> e OpenTracing.', en: '<b>OpenTelemetry</b> and OpenTracing.' }],
        [L({ pt: 'Métricas', en: 'Metrics' }), { pt: 'JMX (JConsole).', en: 'JMX (JConsole).' }],
        ['Analytics', { pt: '<b>Moesif</b> é a plataforma padrão; também <b>ELK</b>, <b>OpenSearch</b> e <b>Datadog</b>. Dados <i>inbound</i> (cliente ↔ gateway), <i>outbound</i> (gateway ↔ backend: <code>backendLatency</code>, <code>targetResponseCode</code>) e de IA (tokens, modelo). No 4.7, analytics de MCP.', en: '<b>Moesif</b> is the default platform; also <b>ELK</b>, <b>OpenSearch</b> and <b>Datadog</b>. <i>Inbound</i> data (client ↔ gateway), <i>outbound</i> (gateway ↔ backend: <code>backendLatency</code>, <code>targetResponseCode</code>) and AI (tokens, model). In 4.7, MCP analytics.' }],
      ].map(([a, b]) => h('tr', h('td', h('b', a)), h('td', { html: L(b) }))))),
    );

    // ---------- apictl ----------
    root.append(h('h2', L({ pt: 'CI/CD com o apictl', en: 'CI/CD with apictl' })),
      P({ pt: 'O <b>apictl</b> (API Controller) move APIs, API Products, aplicações, MCP servers, políticas comuns e de rate limiting entre ambientes, e também opera Micro Integrator (<code>--mi</code>) e Kubernetes (<code>apictl k8s ...</code>; a flag <code>--mode</code> foi depreciada no 4.0). A configuração fica em <code>~/.wso2apictl/main_config.yaml</code> (mude o local com <code>APICTL_CONFIG_DIR</code>).', en: '<b>apictl</b> (API Controller) moves APIs, API Products, applications, MCP servers, common and rate limiting policies between environments, and also handles Micro Integrator (<code>--mi</code>) and Kubernetes (<code>apictl k8s ...</code>; the <code>--mode</code> flag was deprecated in 4.0). The config lives in <code>~/.wso2apictl/main_config.yaml</code> (change the location with <code>APICTL_CONFIG_DIR</code>).' }));
    const o = { update: true, preserve: false, rotate: true, params: true, skip: false };
    const cmd = h('pre.logbox', { style: { whiteSpace: 'pre-wrap' } });
    const expl = h('ul.small');
    const flags = [
      ['update', '--update', { pt: 'Atualiza a API se já existir no destino (padrão false: tentaria criar e falharia).', en: 'Updates the API if it already exists in the target (default false: it would try to create and fail).' }],
      ['preserve', '--preserve-provider=false', { pt: 'Troca o provider pelo usuário que importa (padrão true: mantém o original, que pode não existir no destino).', en: 'Replaces the provider with the importing user (default true: keeps the original, which may not exist in the target).' }],
      ['rotate', '--rotate-revision', { pt: 'Se bater o limite de 5 revisões, apaga a mais antiga para criar a nova.', en: 'If the 5-revision limit is hit, deletes the oldest to create the new one.' }],
      ['params', '--params prod_params.yaml', { pt: 'Troca endpoints, certificados e ambientes de deploy por ambiente, sem mexer no projeto.', en: 'Swaps endpoints, certificates and deployment environments per environment, without touching the project.' }],
      ['skip', '--skip-deployments', { pt: 'Só atualiza o working copy, sem criar revisão nem implantar.', en: 'Only updates the working copy, without creating a revision or deploying.' }],
    ];
    function paint() {
      cmd.textContent = ['apictl add env prod --apim https://prod.apim:9443', 'apictl login prod -u admin', 'apictl export api -n PizzaShackAPI -v 1.0.0 -e dev --latest',
        `apictl import api -f PizzaShackAPI_1.0.0.zip -e prod${flags.filter(([k]) => o[k]).map(([, f]) => ' ' + f).join('')}`].join('\n');
      expl.replaceChildren(...flags.map(([k, f, d]) => h('li', h('button.pill', { 'aria-pressed': o[k], onclick: () => { o[k] = !o[k]; paint(); } }, f), ' ', L(d))));
    }
    paint();
    root.append(lab({ pt: 'Montando a promoção dev → prod', en: 'Building the dev → prod promotion' }, cmd, expl,
      h('p.small.muted', { html: L({ pt: 'Se o projeto tem <code>deployment_environments.yaml</code>, o import cria uma revisão e a implanta nesses gateways; sem ele, só atualiza o working copy. No export, <code>--preserve-status</code> (padrão true) mantém o estado; sem ele, a API vai em CREATED.', en: 'If the project has <code>deployment_environments.yaml</code>, import creates a revision and deploys it to those gateways; without it, it only updates the working copy. On export, <code>--preserve-status</code> (default true) keeps the state; without it, the API goes as CREATED.' }) })));

    root.append(
      note({ pt: 'Outros comandos úteis: <code>apictl init Projeto --oas spec.yaml</code> (projeto a partir do OpenAPI), <code>apictl export apis</code> / <code>export apps</code> (em lote), <code>apictl vcs init</code>, <code>vcs status</code> e <code>vcs deploy</code> (estilo GitOps), <code>apictl set api-logging</code> e <code>apictl set correlation-logging</code>, <code>apictl get keys</code> (gera token para testar).', en: 'Other useful commands: <code>apictl init Project --oas spec.yaml</code> (project from OpenAPI), <code>apictl export apis</code> / <code>export apps</code> (bulk), <code>apictl vcs init</code>, <code>vcs status</code> and <code>vcs deploy</code> (GitOps style), <code>apictl set api-logging</code> and <code>apictl set correlation-logging</code>, <code>apictl get keys</code> (gets a token for testing).' }),
      examTip({ pt: 'Na Developer, administração e configuração valem <b>11%</b>, perto de 6 questões. Os favoritos: o que fica no <code>deployment.toml</code> × no Admin Portal, os níveis de API log, como ligar correlation logs, Moesif como analytics padrão e as flags do <code>apictl import</code>.', en: 'In the Developer exam, administration and configuration are worth <b>11%</b>, about 6 questions. Favorites: what lives in <code>deployment.toml</code> × the Admin Portal, the API log levels, how to turn on correlation logs, Moesif as default analytics and the <code>apictl import</code> flags.' }),
    );
  },
};

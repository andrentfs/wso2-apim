import { h, L, P, lab, examTip, note } from '../ui.js';
import { scenarioLab } from '../labs/scenario.js';

// Fontes: reference/customize-product/extending-api-manager/** (extending-workflows, extending-gateway, extending-key-management),
// reference/customize-product/customizations/**, api-developer-portal/manage-*/advanced-topics/*workflow*.md,
// api-design-manage/**/revision-deployment-workflow.md, sample questions da Practitioner V4 (wso2.com)

export const WORKFLOWS = [
  { id: 'signup', pt: 'Cadastro de usuário (user signup)', en: 'User signup', real: true },
  { id: 'appCreate', pt: 'Criação de aplicação', en: 'Application creation', real: true },
  { id: 'appUpdate', pt: 'Atualização de aplicação', en: 'Application update', real: true },
  { id: 'appKeys', pt: 'Geração de chaves da aplicação (registro)', en: 'Application key generation (registration)', real: true },
  { id: 'subCreate', pt: 'Criação de subscription', en: 'Subscription creation', real: true },
  { id: 'subDelete', pt: 'Remoção de subscription', en: 'Subscription deletion', real: true },
  { id: 'subTier', pt: 'Troca de tier da subscription', en: 'Subscription tier update', real: true },
  { id: 'state', pt: 'Mudança de estado da API', en: 'API state change', real: true },
  { id: 'revision', pt: 'Implantação de revisão', en: 'Revision deployment', real: true },
  { id: 'apiUpdate', pt: 'Atualização da API (API update)', en: 'API update', real: false },
  { id: 'docUpdate', pt: 'Edição de documentação da API', en: 'API documentation edit', real: false },
];

export default {
  id: 'extensoes',
  domain: 'extending',
  title: { pt: 'Extensões e workflows', en: 'Extensions and workflows' },
  summary: { pt: 'Workflows de aprovação, handlers, Key Manager e grant types customizados, e a personalização dos portais.', en: 'Approval workflows, handlers, custom Key Manager and grant types, and portal customization.' },
  render(root) {
    root.append(
      h('h2', 'Workflows'),
      P({ pt: 'Workflows controlam ações nos portais, normalmente com <b>aprovação humana</b>. Também servem para validações customizadas ou para avisar sistemas externos. Para ligar um workflow, você troca o executor no recurso <code>/_system/governance/apimgt/applicationdata/workflow-extensions.xml</code> do registry (pela Management Console, <code>/carbon</code>): desliga o executor simples e liga o de aprovação. As tarefas pendentes aparecem em <b>Admin Portal → Tasks</b>.', en: 'Workflows control actions in the portals, usually with <b>human approval</b>. They also serve for custom validations or to notify external systems. To turn one on, you swap the executor in the registry resource <code>/_system/governance/apimgt/applicationdata/workflow-extensions.xml</code> (through the Management Console, <code>/carbon</code>): disable the simple executor and enable the approval one. Pending tasks show up in <b>Admin Portal → Tasks</b>.' }),
    );

    // ---------- quais workflows existem ----------
    const chosen = new Set();
    const box = h('div');
    const fb = h('p.small');
    let checked = false;
    function paint() {
      box.replaceChildren(...WORKFLOWS.map((w) => {
        const b = h('button.opt', { onclick: () => { if (checked) return; chosen.has(w.id) ? chosen.delete(w.id) : chosen.add(w.id); paint(); } }, h('span', L(w)));
        if (chosen.has(w.id)) b.classList.add('sel');
        if (checked) b.classList.add(w.real ? 'right' : chosen.has(w.id) ? 'wrong' : 'x');
        return b;
      }));
    }
    paint();
    root.append(lab({ pt: 'Quais workflows existem?', en: 'Which workflows exist?' },
      h('p.small.muted', L({ pt: 'Marque todos os que o API Manager oferece e confira.', en: 'Select every one API Manager offers, then check.' })), box,
      h('div.row', h('button.btn.primary', { onclick: () => {
        checked = true; paint();
        const ok = WORKFLOWS.every((w) => w.real === chosen.has(w.id));
        fb.innerHTML = (ok ? '✅ ' : '❌ ') + L({ pt: 'Os verdes existem. <b>Não há</b> workflow de “API update” nem de edição de documentação; a questão oficial de amostra da Practitioner usa exatamente “API update workflow” como a opção não suportada.', en: 'The green ones exist. There is <b>no</b> “API update” workflow nor a documentation-edit one; the official Practitioner sample question uses exactly “API update workflow” as the unsupported option.' });
      } }, L({ pt: 'Conferir', en: 'Check' })), h('button.btn', { onclick: () => { checked = false; chosen.clear(); fb.textContent = ''; paint(); } }, L({ pt: 'Limpar', en: 'Clear' }))), fb));

    root.append(
      h('ul',
        h('li', { html: L({ pt: 'Com o workflow de <b>subscription</b> ligado, a subscription nasce <b>ON_HOLD</b> e só fica ativa depois da aprovação. O <b>publisher</b> da API também pode aprovar ou rejeitar subscriptions pelo Publisher, sem depender do admin.', en: 'With the <b>subscription</b> workflow on, the subscription starts <b>ON_HOLD</b> and only becomes active after approval. The API <b>publisher</b> can also approve or reject subscriptions from the Publisher, without relying on the admin.' }) }),
        h('li', { html: L({ pt: 'Workflow customizado: estenda <code>org.wso2.carbon.apimgt.impl.workflow.WorkflowExecutor</code> e implemente <code>execute()</code> (inicia; chama o <code>execute()</code> da classe mãe para registrar a referência no banco) e <code>complete()</code> (conclui, por exemplo ativando a subscription). Se a conclusão é assíncrona, não chame <code>complete()</code> dentro do <code>execute()</code>. Lançar <code>WorkflowException</code> desfaz a operação.', en: 'Custom workflow: extend <code>org.wso2.carbon.apimgt.impl.workflow.WorkflowExecutor</code> and implement <code>execute()</code> (starts; calls the parent <code>execute()</code> to store the reference in the database) and <code>complete()</code> (finishes, for example activating the subscription). If completion is asynchronous, do not call <code>complete()</code> inside <code>execute()</code>. Throwing <code>WorkflowException</code> rolls the operation back.' }) }),
        h('li', { html: L({ pt: 'O JAR vai em <code>repository/components/lib</code>. Em deploy distribuído, workflows customizados vão no nó do <b>Developer Portal</b>.', en: 'The JAR goes in <code>repository/components/lib</code>. In a distributed deployment, custom workflows go on the <b>Developer Portal</b> node.' }) }),
      ),
      h('h2', L({ pt: 'Outros pontos de extensão', en: 'Other extension points' })),
      h('table.t', h('tbody', [
        [{ pt: 'Handler do gateway', en: 'Gateway handler' }, { pt: 'Estende <code>AbstractHandler</code>; engajado pelo <code>velocity_template.xml</code> (ver a lição do gateway).', en: 'Extends <code>AbstractHandler</code>; engaged through <code>velocity_template.xml</code> (see the gateway lesson).' }],
        [{ pt: 'Políticas customizadas', en: 'Custom policies' }, { pt: 'Common ou API specific, com arquivo <code>.j2</code> ou <code>.xml</code>; podem chamar um Class mediator.', en: 'Common or API specific, with a <code>.j2</code> or <code>.xml</code> file; they can call a Class mediator.' }],
        ['Key Manager', { pt: 'Interface <code>KeyManager</code>: o Developer Portal a usa para criar o cliente OAuth e o gateway para validar tokens. Para um servidor OAuth próprio, escreva um <b>Key Manager connector</b>.', en: '<code>KeyManager</code> interface: the Developer Portal uses it to create the OAuth client and the gateway to validate tokens. For your own OAuth server, write a <b>Key Manager connector</b>.' }],
        [{ pt: 'Grant type e validação', en: 'Grant type and validation' }, { pt: 'Grant types customizados e extensão da validação de chave e de scope.', en: 'Custom grant types and extending key and scope validation.' }],
        [{ pt: 'Throttling customizado', en: 'Custom throttling' }, { pt: 'Políticas em Siddhi no Admin Portal (lição de rate limiting).', en: 'Siddhi policies in the Admin Portal (rate limiting lesson).' }],
        [{ pt: 'Portais', en: 'Portals' }, { pt: 'Temas do Developer Portal e do Publisher, páginas de login, internacionalização, ligar ou desligar self-signup, banner, rodapé, home, avaliações e nuvem de tags; reCAPTCHA no cadastro; aplicações compartilhadas com um extrator de grupo próprio (<code>NewPostLoginExecutor</code>).', en: 'Developer Portal and Publisher themes, login pages, internationalization, toggling self-signup, banner, footer, home, ratings and tag cloud; reCAPTCHA on sign-up; shared applications with a custom group extractor (<code>NewPostLoginExecutor</code>).' }],
        [{ pt: 'Governança e linters', en: 'Governance and linters' }, { pt: 'Rulesets próprios, linters customizados para definições e um motor de validação customizado.', en: 'Custom rulesets, custom linters for definitions and a custom validation engine.' }],
        [{ pt: 'Integrações', en: 'Integrations' }, { pt: 'Motor de cobrança próprio (interface de monetização), agente de gateway federado customizado, provedor de IA customizado e publicação de dados de analytics para sistemas externos.', en: 'Own billing engine (monetization interface), custom federated gateway agent, custom AI provider and publishing analytics data to external systems.' }],
      ].map(([a, b]) => h('tr', h('td', h('b', L(a))), h('td', { html: L(b) }))))),
    );

    root.append(scenarioLab({ pt: 'Qual extensão usar?', en: 'Which extension to use?' }, { pt: 'Escolha o mecanismo.', en: 'Pick the mechanism.' },
      [{ id: 'wf', label: 'Workflow' }, { id: 'handler', label: L({ pt: 'Handler', en: 'Handler' }) }, { id: 'policy', label: L({ pt: 'Política', en: 'Policy' }) }, { id: 'km', label: 'Key Manager connector' }, { id: 'theme', label: L({ pt: 'Tema do portal', en: 'Portal theme' }) }, { id: 'custom', label: 'Custom throttling' }],
      [
        { pt: 'Toda nova aplicação criada no Developer Portal precisa de aprovação do time de segurança.', en: 'Every new application created in the Developer Portal needs approval from the security team.', a: 'wf', why: { pt: 'Application creation workflow.', en: 'Application creation workflow.' } },
        { pt: 'Verificar uma assinatura extra no token antes da autenticação padrão, em todas as APIs.', en: 'Check an extra signature on the token before the default authentication, on every API.', a: 'handler', why: { pt: 'Handler customizado no template de todas as APIs (ou a extensão no topo da cadeia).', en: 'Custom handler in the template for all APIs (or the extension at the top of the chain).' } },
        { pt: 'Só a operação POST /orders deve ganhar um header extra antes de ir ao backend.', en: 'Only the POST /orders operation should get an extra header before reaching the backend.', a: 'policy', why: { pt: 'Política no fluxo de request daquela operação.', en: 'A policy on that operation’s request flow.' } },
        { pt: 'A empresa usa um servidor OAuth próprio, que não está na lista de suportados.', en: 'The company uses its own OAuth server, not on the supported list.', a: 'km', why: { pt: 'Escreva um Key Manager connector customizado.', en: 'Write a custom Key Manager connector.' } },
        { pt: 'O Developer Portal precisa das cores e do logo da empresa.', en: 'The Developer Portal needs the company colors and logo.', a: 'theme', why: { pt: 'Sobrescreva o tema do Developer Portal.', en: 'Override the Developer Portal theme.' } },
        { pt: 'Limitar cada usuário a 5 req/min só numa API específica, para todos os tenants.', en: 'Limit each user to 5 req/min on one specific API, across all tenants.', a: 'custom', why: { pt: 'Custom throttling em Siddhi, com key template $userId:$apiContext:$apiVersion.', en: 'Siddhi custom throttling, with key template $userId:$apiContext:$apiVersion.' } },
      ]));

    root.append(examTip({ pt: 'Na prova, extensão costuma ser “qual mecanismo”: aprovar algo → <b>workflow</b>; algo em todas as chamadas → <b>handler</b>; algo numa API ou operação → <b>política</b>; outro servidor OAuth → <b>Key Manager connector</b>. E lembre do workflow que <b>não</b> existe: API update.', en: 'In the exam, extending is usually “which mechanism”: approve something → <b>workflow</b>; something on every call → <b>handler</b>; something on one API or operation → <b>policy</b>; another OAuth server → <b>Key Manager connector</b>. And remember the workflow that does <b>not</b> exist: API update.' }));
  },
};

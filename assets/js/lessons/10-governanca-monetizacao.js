import { h, L, P, lab, examTip, note } from '../ui.js';
import { SEVERITIES, STAGES, ACTIONS, canBlock, outcome } from '../labs/governance.js';

// Fontes: administer/governance/*.md, api-design-manage/governance/*.md, reference/governance/*.md,
// monitoring/api-monetization/monetizing-an-api.md, administer/rate-limiting/manage-subscription-policies.md

export default {
  id: 'governanca-monetizacao',
  domain: 'governance',
  title: { pt: 'Governança e monetização', en: 'Governance and monetization' },
  summary: { pt: 'Rulesets, policies, labels, severidades, bloquear ou notificar; e como cobrar pelas APIs com Stripe.', en: 'Rulesets, policies, labels, severities, block or notify; and how to charge for APIs with Stripe.' },
  render(root) {
    root.append(
      P({ pt: 'Governança garante que as APIs sigam as regras da empresa (segurança, padrões de design, documentação) de forma automática. No 4.7, os <b>artefatos</b> governados são <b>APIs</b> e <b>MCP servers</b>.', en: 'Governance makes APIs follow company rules (security, design standards, documentation) automatically. In 4.7, the governed <b>artifacts</b> are <b>APIs</b> and <b>MCP servers</b>.' }),
      h('table.t', h('tbody', [
        ['Ruleset', { pt: 'Coleção de regras, com nome único, ligada a <b>um tipo</b> de artefato (REST, Async ou MCP). Valida uma de três coisas: a <b>definição</b> (OpenAPI/AsyncAPI), os <b>metadados</b> (o que o API Manager sabe da API: segurança, business plans...) ou a <b>documentação</b>. Escrito em formato parecido com o <b>Spectral</b> (YAML ou JSON).', en: 'A collection of rules, uniquely named, bound to <b>one</b> artifact type (REST, Async or MCP). It validates one of three things: the <b>definition</b> (OpenAPI/AsyncAPI), the <b>metadata</b> (what API Manager knows about the API: security, business plans...) or the <b>documentation</b>. Written in a <b>Spectral</b>-like format (YAML or JSON).' }],
        ['Policy', { pt: 'Coleção de rulesets, com nome único. Diz <b>quando</b> aplicar (Create, Update, Deploy, Publish) e <b>o que fazer</b> numa violação: <b>Block</b> ou <b>Notify</b>.', en: 'A collection of rulesets, uniquely named. It says <b>when</b> to apply (Create, Update, Deploy, Publish) and <b>what to do</b> on a violation: <b>Block</b> or <b>Notify</b>.' }],
        ['Label', { pt: 'Etiqueta que liga policies a artefatos: a policy com uma label vale para todos os artefatos com aquela label.', en: 'A tag linking policies to artifacts: a policy with a label applies to every artifact with that label.' }],
        [L({ pt: 'Severidade', en: 'Severity' }), { pt: 'Cada regra é <b>Error</b>, <b>Warn</b> ou <b>Info</b>.', en: 'Each rule is <b>Error</b>, <b>Warn</b> or <b>Info</b>.' }],
      ].map(([a, b]) => h('tr', h('td', h('b', a)), h('td', { html: L(b) }))))),
      h('h2', L({ pt: 'Rulesets que já vêm prontos', en: 'Built-in rulesets' })),
      h('ul',
        h('li', { html: L({ pt: '<b>WSO2 API Management Guidelines</b>: metadados de APIs REST.', en: '<b>WSO2 API Management Guidelines</b>: REST API metadata.' }) }),
        h('li', { html: L({ pt: '<b>WSO2 REST API Design Guidelines</b>: definição de APIs REST (boas práticas de design).', en: '<b>WSO2 REST API Design Guidelines</b>: REST API definition (design best practices).' }) }),
        h('li', { html: L({ pt: '<b>OWASP Top 10</b>: definição de APIs REST (segurança).', en: '<b>OWASP Top 10</b>: REST API definition (security).' }) }),
        h('li', { html: L({ pt: '<b>WSO2 MCP Server Management Guidelines</b>: metadados de MCP servers.', en: '<b>WSO2 MCP Server Management Guidelines</b>: MCP server metadata.' }) }),
      ),
      note({ pt: 'Apagar um ruleset padrão pela interface não basta: também é preciso remover o arquivo em <code>repository/resources/governance/default-rulesets</code>, senão ele volta.', en: 'Deleting a default ruleset in the UI is not enough: you must also remove the file in <code>repository/resources/governance/default-rulesets</code>, or it comes back.' }),
    );

    // ---------- laboratório de compliance ----------
    const st = { found: new Set(['Info']), counted: null, stage: 'Publish', action: 'Block' };
    const out = h('div.card');
    const row = (label, values, get, set, multi = false) => h('div.row', { style: { margin: '6px 0' } }, h('b', { style: { minWidth: '150px' } }, label),
      ...values.map((v) => h('button.pill', { 'aria-pressed': multi ? get().has(v) : get() === v, onclick: () => { set(v); paint(); } }, v)));
    const controls = h('div');
    function paint() {
      controls.replaceChildren(
        row(L({ pt: 'Violações achadas', en: 'Violations found' }), SEVERITIES, () => st.found, (v) => { st.found.has(v) ? st.found.delete(v) : st.found.add(v); }, true),
        h('div.row', { style: { margin: '6px 0' } }, h('b', { style: { minWidth: '150px' } }, L({ pt: 'A policy conta', en: 'Policy counts' })),
          h('button.pill', { 'aria-pressed': st.counted === null, onclick: () => { st.counted = null; paint(); } }, L({ pt: 'todas (padrão)', en: 'all (default)' })),
          h('button.pill', { 'aria-pressed': st.counted !== null, onclick: () => { st.counted = ['Error', 'Warn']; paint(); } }, 'Error + Warn')),
        row(L({ pt: 'Estágio', en: 'Stage' }), STAGES, () => st.stage, (v) => { st.stage = v; }),
        row(L({ pt: 'Ação', en: 'Action' }), ACTIONS, () => st.action, (v) => { st.action = v; }));
      const r = outcome({ found: [...st.found], counted: st.counted, stage: st.stage, action: st.action });
      const txt = {
        proceed: { pt: '✅ Compliant: a operação segue normalmente.', en: '✅ Compliant: the operation proceeds.' },
        blocked: { pt: `⛔ Bloqueado: a operação ${st.stage} não acontece até corrigir.`, en: `⛔ Blocked: the ${st.stage} operation does not happen until fixed.` },
        notified: { pt: st.action === 'Block' && !canBlock(st.stage) ? `⚠️ Violou, mas Block só vale em Publish e Deploy. Em ${st.stage}, vira notificação no dashboard de compliance.` : '⚠️ Violou: a operação segue e a violação aparece no dashboard de compliance.', en: st.action === 'Block' && !canBlock(st.stage) ? `⚠️ Violated, but Block only works on Publish and Deploy. On ${st.stage}, it becomes a notification on the compliance dashboard.` : '⚠️ Violated: the operation proceeds and the violation shows on the compliance dashboard.' },
      }[r];
      out.replaceChildren(h('b', L(txt)));
    }
    paint();
    root.append(lab({ pt: 'A API passa na governança?', en: 'Does the API pass governance?' }, controls, h('div', { style: { marginTop: '10px' } }, out)),
      examTip({ pt: 'Três regras que viram questão: (1) por padrão, <b>qualquer</b> severidade viola, até um único <b>Info</b>; a contagem por severidade (<i>severity-based compliance</i>) vem <b>desligada</b> e precisa de configuração do admin. (2) <b>Block</b> só existe em <b>Publish</b> e <b>Deploy</b>. (3) A API só é compliant se <b>todas</b> as policies que a governam forem satisfeitas.', en: 'Three rules that become questions: (1) by default, <b>any</b> severity violates, even a single <b>Info</b>; per-severity counting (<i>severity-based compliance</i>) is <b>off</b> and needs admin configuration. (2) <b>Block</b> only exists on <b>Publish</b> and <b>Deploy</b>. (3) The API is compliant only if <b>every</b> policy governing it is satisfied.' }),
      P({ pt: 'Governança também roda fora do portal: há um <b>CLI de governança</b> para validar no CI/CD antes de importar, e as validações aparecem para o creator no Publisher.', en: 'Governance also runs outside the portal: there is a <b>governance CLI</b> to validate in CI/CD before importing, and the results show up for the creator in the Publisher.' }),
    );

    root.append(
      h('h2', L({ pt: 'Monetização', en: 'Monetization' })),
      P({ pt: 'O API Manager tem uma <b>interface extensível</b> de monetização para qualquer motor de cobrança; a implementação de exemplo é a <b>Stripe</b> (<code>wso2-am-stripe-plugin</code>). O admin do tenant tem a conta Stripe principal e cria <b>connected accounts</b> para os publishers; as tabelas da monetização vão no <code>WSO2AM_DB</code>. Quando o assinante escolhe um tier pago, é levado a um <b>Checkout hospedado na Stripe</b>; confirmado o pagamento, a subscription é ativada.', en: 'API Manager has an <b>extensible</b> monetization interface for any billing engine; the sample implementation is <b>Stripe</b> (<code>wso2-am-stripe-plugin</code>). The tenant admin holds the main Stripe account and creates <b>connected accounts</b> for publishers; monetization tables go in <code>WSO2AM_DB</code>. When the subscriber picks a paid tier, they go to a <b>Stripe-hosted Checkout</b>; once paid, the subscription is activated.' }),
      h('ul',
        h('li', { html: L({ pt: '<b>Planos fixos</b>: cobram o mesmo valor a cada ciclo, automaticamente, sem publicar dados de uso.', en: '<b>Fixed plans</b>: charge the same amount each cycle, automatically, without publishing usage data.' }) }),
        h('li', { html: L({ pt: '<b>Planos por uso</b>: cobram pelo consumo, então os dados de uso precisam ser publicados para o motor de cobrança.', en: '<b>Usage-based plans</b>: charge by consumption, so usage data must be published to the billing engine.' }) }),
        h('li', { html: L({ pt: 'O <b>billing plan</b> do tier (Free, Commercial, Freemium) define o rótulo da API no Developer Portal: Free, Paid ou Freemium (mistura de tiers grátis e pagos).', en: 'The tier <b>billing plan</b> (Free, Commercial, Freemium) sets the API label in the Developer Portal: Free, Paid or Freemium (a mix of free and paid tiers).' }) }),
        h('li', { html: L({ pt: 'APIs em <b>PRE-RELEASED</b> não podem ser monetizadas: publique primeiro.', en: 'APIs in <b>PRE-RELEASED</b> cannot be monetized: publish first.' }) }),
      ),
    );
  },
};

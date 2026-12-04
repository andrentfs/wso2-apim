import { h, L, P, lab, examTip, note } from '../ui.js';
import { STATES, EFFECTS, events, apply } from '../labs/lifecycle.js';

// Fontes: api-design-manage/design/lifecycle-management/*.md, create-api/create-api-revisions.md,
// api-versioning/*.md, create-api-product/api-product-overview.md, prototype-api/overview.md,
// advanced-topics/block-subscription-to-an-api.md

const COLOR = { CREATED: 'var(--muted)', 'PRE-RELEASED': 'var(--accent2)', PUBLISHED: 'var(--ok)', BLOCKED: 'var(--bad)', DEPRECATED: 'var(--warn)', RETIRED: 'var(--muted)' };
const STATE_TEXT = {
  CREATED: { pt: 'Criada, ainda não aparece no Developer Portal.', en: 'Created, not shown in the Developer Portal yet.' },
  'PRE-RELEASED': { pt: 'Protótipo para testes e feedback; aparece com o rótulo PRE-RELEASED e não pode ser monetizada. Antes se chamava PROTOTYPED.', en: 'Prototype for testing and feedback; shown with the PRE-RELEASED label and cannot be monetized. It used to be called PROTOTYPED.' },
  PUBLISHED: { pt: 'Visível no Developer Portal e aberta para novas subscriptions.', en: 'Visible in the Developer Portal and open to new subscriptions.' },
  BLOCKED: { pt: 'Bloqueio temporário: chamadas são recusadas e a API some do Developer Portal. Dá para voltar com Re-Publish.', en: 'Temporary block: calls are refused and the API disappears from the Developer Portal. Re-Publish brings it back.' },
  DEPRECATED: { pt: 'Sem novas subscriptions, mas continua no gateway para quem já assinou.', en: 'No new subscriptions, but it stays on the gateway for existing subscribers.' },
  RETIRED: { pt: 'Fim: sai do gateway e do Developer Portal. Não há transição de saída.', en: 'The end: removed from the gateway and the Developer Portal. There is no way out.' },
};

export default {
  id: 'ciclo-de-vida',
  domain: 'apis',
  title: { pt: 'Ciclo de vida, revisões e versões', en: 'Lifecycle, revisions and versions' },
  summary: { pt: 'Os seis estados, publicar e implantar como passos separados, versões, default version e API Products.', en: 'The six states, publishing and deploying as separate steps, versions, default version and API Products.' },
  render(root) {
    root.append(P({ pt: 'O ciclo de vida da API é <b>independente</b> do backend: é a vida do contrato que você oferece. O padrão tem seis estados e vale para APIs e API Products. Quem muda o estado é quem tem permissão de publicar, na aba <b>Lifecycle</b> do Publisher, que mostra também o histórico (ação, usuário e horário).', en: 'The API lifecycle is <b>independent</b> of the backend: it is the life of the contract you offer. The default has six states and applies to APIs and API Products. Whoever has publish permission changes the state, in the Publisher <b>Lifecycle</b> tab, which also shows the history (action, user and time).' }));

    // ---------- máquina de estados ----------
    let state = 'CREATED';
    const history = [];
    const graph = h('div.row', { style: { gap: '6px' } });
    const info = h('div.card');
    const actions = h('div.row');
    const histBox = h('div.logbox', { style: { maxHeight: '140px' } });
    const yes = (v) => (v === true ? '✅' : v === 'revision' ? '⚙️' : '⛔');
    function paint() {
      graph.replaceChildren(...STATES.map((s) => h('span.tag', { style: { color: COLOR[s], borderColor: COLOR[s], borderWidth: s === state ? '3px' : '1px', fontWeight: s === state ? 800 : 600 } }, s)));
      const e = EFFECTS[state];
      info.replaceChildren(
        h('div.row', h('b', state), h('span.small.muted', L(STATE_TEXT[state]))),
        h('div.row.small', { style: { marginTop: '8px' } },
          h('span', `${yes(e.listed)} ${L({ pt: 'aparece no Developer Portal', en: 'listed in the Developer Portal' })}`),
          h('span', `${yes(e.newSubs)} ${L({ pt: 'aceita novas subscriptions', en: 'accepts new subscriptions' })}`),
          h('span', `${yes(e.invoke)} ${L({ pt: 'responde no gateway', en: 'answers on the gateway' })}`)),
        e.invoke === 'revision' ? h('p.small.muted', L({ pt: '⚙️ = só se houver uma revisão implantada num gateway. Publicar não implanta.', en: '⚙️ = only if a revision is deployed to a gateway. Publishing does not deploy.' })) : null);
      const evs = events(state);
      actions.replaceChildren(...(evs.length ? evs.map(([ev, to]) => h('button.btn', { onclick: () => { history.push(`${state} --[${ev}]--> ${to}`); state = apply(state, ev); paint(); } }, `${ev} → ${to}`))
        : [h('span.small.muted', L({ pt: 'Nenhuma transição sai de RETIRED.', en: 'No transition leaves RETIRED.' })), h('button.btn.small', { onclick: () => { state = 'CREATED'; history.length = 0; paint(); } }, L({ pt: 'Recomeçar', en: 'Start over' }))]));
      histBox.replaceChildren(...(history.length ? history.map((x) => h('div', x)) : [h('div.muted', L({ pt: 'Clique numa ação para mudar o estado.', en: 'Click an action to change the state.' }))]));
    }
    paint();
    root.append(lab({ pt: 'Máquina de estados do ciclo de vida', en: 'Lifecycle state machine' }, graph, h('div', { style: { margin: '10px 0' } }, info), actions, h('div', { style: { marginTop: '10px' } }, histBox)));

    root.append(
      examTip({ pt: 'Repare no que o laboratório mostra: de <b>BLOCKED</b> não dá para ir direto a RETIRED (só <i>Deprecate</i> ou <i>Re-Publish</i>), e <b>RETIRED</b> só se alcança a partir de <b>DEPRECATED</b>. Ao publicar a partir de CREATED ou PRE-RELEASED aparecem dois itens de checklist: <i>Deprecate old versions after publishing the API</i> e <i>Requires re-subscription when publishing the API</i>.', en: 'Notice what the lab shows: from <b>BLOCKED</b> you cannot go straight to RETIRED (only <i>Deprecate</i> or <i>Re-Publish</i>), and <b>RETIRED</b> is only reachable from <b>DEPRECATED</b>. When publishing from CREATED or PRE-RELEASED two checklist items appear: <i>Deprecate old versions after publishing the API</i> and <i>Requires re-subscription when publishing the API</i>.' }),
      note({ pt: 'O ciclo de vida é customizável: <b>Admin Portal → Advanced</b>, configuração <code>LifeCycle</code> (JSON), e reiniciar. Regras: não mude o nome do ciclo e mantenha os estados <b>PUBLISHED</b> e <b>PRE-RELEASED</b>, que o assistente de criação do Publisher usa. Um <b>API state change workflow</b> pode exigir aprovação para cada mudança de estado.', en: 'The lifecycle can be customized: <b>Admin Portal → Advanced</b>, <code>LifeCycle</code> setting (JSON), then restart. Rules: do not change the lifecycle name and keep the <b>PUBLISHED</b> and <b>PRE-RELEASED</b> states, which the Publisher creation wizard uses. An <b>API state change workflow</b> can require approval for each state change.' }),
    );

    // ---------- revisões ----------
    root.append(h('h2', L({ pt: 'Revisões: publicar ≠ implantar', en: 'Revisions: publishing ≠ deploying' })),
      P({ pt: 'Desde o 4.0, <b>publicar</b> (estado PUBLISHED) só mostra a API no Developer Portal. Para ela responder num gateway, você cria uma <b>revisão</b> (uma foto imutável da API) e a <b>implanta</b> num ambiente. Dá até para implantar sem publicar, para testar no gateway real.', en: 'Since 4.0, <b>publishing</b> (PUBLISHED state) only shows the API in the Developer Portal. For it to answer on a gateway, you create a <b>revision</b> (an immutable snapshot of the API) and <b>deploy</b> it to an environment. You can even deploy without publishing, to test on the real gateway.' }));
    let revs = [];
    let next = 1;
    const deployed = { Default: null, 'us-region': null };
    const revBox = h('div');
    const msg = h('p.small');
    function paintRevs() {
      revBox.replaceChildren(
        h('div.row', h('b', L({ pt: `Revisões: ${revs.length}/5`, en: `Revisions: ${revs.length}/5` })), ...revs.map((r) => h('span.tag', `rev ${r}`))),
        h('table.t', h('tbody', Object.keys(deployed).map((env) => h('tr', h('td', h('b', env)), h('td.mono', deployed[env] ? `rev ${deployed[env]}` : '—'),
          h('td', revs.map((r) => h('button.btn.small', { onclick: () => { deployed[env] = r; msg.textContent = L({ pt: `rev ${r} implantada em ${env}.`, en: `rev ${r} deployed to ${env}.` }); paintRevs(); } }, `${L({ pt: 'implantar', en: 'deploy' })} ${r}`))))))));
    }
    const create = () => {
      if (revs.length >= 5) { msg.textContent = L({ pt: 'Limite de 5 revisões. Apague uma antes de criar outra (o apictl tem --rotate-revision, que apaga a mais antiga).', en: 'Limit of 5 revisions. Delete one before creating another (apictl has --rotate-revision, which deletes the oldest).' }); return; }
      revs.push(next++); msg.textContent = L({ pt: 'Revisão criada. Ela não pode ser editada; para descartar mudanças, use Restore.', en: 'Revision created. It cannot be edited; to discard changes, use Restore.' }); paintRevs();
    };
    const del = () => {
      const free = revs.find((r) => !Object.values(deployed).includes(r));
      if (free === undefined) { msg.textContent = L({ pt: 'Todas as revisões estão implantadas; desimplante uma primeiro.', en: 'Every revision is deployed; undeploy one first.' }); return; }
      revs = revs.filter((r) => r !== free); msg.textContent = L({ pt: `rev ${free} apagada.`, en: `rev ${free} deleted.` }); paintRevs();
    };
    paintRevs();
    root.append(lab({ pt: 'Revisões e ambientes de gateway', en: 'Revisions and gateway environments' },
      h('div.row', h('button.btn.primary', { onclick: create }, L({ pt: '+ Criar revisão', en: '+ Create revision' })), h('button.btn', { onclick: del }, L({ pt: 'Apagar a mais antiga não implantada', en: 'Delete oldest undeployed' }))),
      h('div', { style: { marginTop: '10px' } }, revBox), msg),
      P({ pt: 'Cada ambiente pode rodar uma revisão diferente da mesma API. Um <b>revision deployment workflow</b> pode exigir aprovação do admin antes de implantar.', en: 'Each environment can run a different revision of the same API. A <b>revision deployment workflow</b> can require admin approval before deploying.' }));

    // ---------- versões, produtos, protótipos, bloqueio ----------
    root.append(
      h('h2', L({ pt: 'Versões e default version', en: 'Versions and default version' })),
      P({ pt: 'Para mudar algo numa API publicada que já tem assinantes (comportamento, autenticação, recursos, tiers), a recomendação é <b>criar uma nova versão</b> (botão <i>Create New Version</i>), em vez de editar. O caminho típico: nova versão como protótipo → testes em paralelo → publicar a nova e depreciar a antiga.', en: 'To change something in a published API that already has subscribers (behavior, authentication, resources, tiers), the recommendation is to <b>create a new version</b> (<i>Create New Version</i> button) instead of editing. The usual path: new version as a prototype → parallel testing → publish the new one and deprecate the old.' }),
      P({ pt: 'A <b>default version</b> pode ser chamada sem a versão na URL: com <code>2.0.0</code> marcada, <code>/pizzashack/</code> vai para <code>/pizzashack/2.0.0</code>. O Developer Portal mostra as duas URLs. Por padrão, o Developer Portal lista só a versão mais nova; para mostrar todas, use <code>display_multiple_versions = true</code> no <code>deployment.toml</code>.', en: 'The <b>default version</b> can be called without the version in the URL: with <code>2.0.0</code> marked, <code>/pizzashack/</code> goes to <code>/pizzashack/2.0.0</code>. The Developer Portal shows both URLs. By default the Developer Portal lists only the newest version; to show all, use <code>display_multiple_versions = true</code> in <code>deployment.toml</code>.' }),
      examTip({ pt: 'Pegadinha documentada: ao criar uma <b>API</b>, default version vem <b>false</b>; ao criar um <b>API Product</b>, vem <b>true</b>.', en: 'Documented trap: when you create an <b>API</b>, default version is <b>false</b>; when you create an <b>API Product</b>, it is <b>true</b>.' }),
      h('h2', 'API Products'),
      P({ pt: 'Um API Product junta recursos de várias APIs REST numa interface nova, com ciclo de vida e subscription próprios. Exemplo da documentação: um <i>Leasing API Product</i> com recursos da <i>Customer Info API</i> e da <i>Leasing API</i>. Para o assinante, parece uma API comum.', en: 'An API Product bundles resources from several REST APIs into a new interface, with its own lifecycle and subscription. Example from the docs: a <i>Leasing API Product</i> with resources from the <i>Customer Info API</i> and the <i>Leasing API</i>. To the subscriber, it looks like a regular API.' }),
      h('h2', L({ pt: 'Bloquear uma subscription', en: 'Blocking a subscription' })),
      P({ pt: 'O publisher pode bloquear uma subscription específica (aplicação ↔ API) em dois níveis: <b>produção e sandbox</b>, ou <b>só produção</b> (o desenvolvedor continua testando no sandbox). Para bloquear uma aplicação, usuário ou IP inteiros, use <b>deny policies</b>. Atenção: com o cache do gateway ligado (padrão), o acesso pode continuar por uns 15 minutos depois do bloqueio, até o cache expirar.', en: 'The publisher can block a specific subscription (application ↔ API) at two levels: <b>production and sandbox</b>, or <b>production only</b> (the developer keeps testing on sandbox). To block a whole application, user or IP, use <b>deny policies</b>. Note: with the gateway cache on (default), access may continue for about 15 minutes after blocking, until the cache expires.' }),
    );
  },
};

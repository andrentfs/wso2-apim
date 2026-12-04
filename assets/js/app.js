import { h, L, P, state, store, examTip } from './ui.js';
import { DOMAINS, EXAMS, domainOf } from './exam/domains.js';
import { renderExam, ALL_QUESTIONS } from './exam/exam.js';
import { lessonCheck, renderReview, dueCount } from './exam/quick.js';
import l01 from './lessons/01-componentes.js';
import l02 from './lessons/02-arquitetura.js';
import l03 from './lessons/03-criar-apis.js';
import l04 from './lessons/04-ciclo-de-vida.js';
import l05 from './lessons/05-developer-portal.js';
import l06 from './lessons/06-seguranca.js';
import l07 from './lessons/07-rate-limiting.js';
import l08 from './lessons/08-gateway.js';
import l09 from './lessons/09-ia.js';
import l10 from './lessons/10-governanca-monetizacao.js';
import l11 from './lessons/11-administracao-deploy.js';
import l12 from './lessons/12-extensoes.js';

export const LESSONS = [l01, l02, l03, l04, l05, l06, l07, l08, l09, l10, l11, l12];
const CONFIG = window.APIMV_CONFIG || {};

// Domínio da prova → lições que o cobrem (para o guia).
const DOMAIN_LESSONS = {
  apis: ['criar-apis', 'ciclo-de-vida'], devportal: ['developer-portal'], ai: ['ia'], admin: ['administracao-deploy'],
  security: ['seguranca'], ratelimit: ['rate-limiting'], governance: ['governanca-monetizacao'], gateway: ['gateway'],
  published: ['ciclo-de-vida', 'developer-portal'], monetization: ['governanca-monetizacao'], architecture: ['arquitetura'],
  components: ['componentes'], deployment: ['arquitetura', 'administracao-deploy'], extending: ['extensoes'], cicd: ['administracao-deploy'],
};

const UI = {
  title: { pt: 'WSO2 APIM Visual', en: 'WSO2 APIM Visual' },
  tagline: { pt: 'Aprenda o WSO2 API Manager vendo as requisições passarem pelo gateway.', en: 'Learn WSO2 API Manager by watching requests go through the gateway.' },
  lessons: { pt: 'Lições', en: 'Lessons' },
  exam: { pt: 'Prova', en: 'Exam' },
  guide: { pt: 'Guia das provas', en: 'Exam guide' },
  sim: { pt: 'Simulado', en: 'Practice exam' },
  home: { pt: 'Início', en: 'Home' },
  prev: { pt: '← Anterior', en: '← Previous' },
  next: { pt: 'Próxima →', en: 'Next →' },
};

// ---------- estado global ----------
state.lang = store('lang') || (navigator.language?.startsWith('pt') ? 'pt' : 'en');
const THEME_BAR = { dark: '#0b1020', light: '#f6f7fb' };
function applyTheme(t) {
  document.documentElement.dataset.theme = t;
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', THEME_BAR[t] || THEME_BAR.dark);
}
applyTheme(store('theme') || 'dark');
const done = new Set(store('done') || []);

const main = document.querySelector('main');
const nav = document.querySelector('nav.side');

function setLang(l) { state.lang = l; store('lang', l); document.documentElement.lang = l === 'pt' ? 'pt-BR' : 'en'; renderChrome(); route(); }

function renderChrome() {
  const top = document.querySelector('.topbar');
  top.replaceChildren(
    h('button.btn.small.menu-btn', { 'aria-label': 'menu', onclick: () => nav.classList.toggle('open') }, '☰'),
    h('a.brand', { href: '#/' }, h('span.logo', 'API'), h('span', L(UI.title))),
    h('span.spacer'),
    h('a.pill.hide-sm', { href: '#/simulado', style: { textDecoration: 'none' } }, '📝 ', L(UI.sim)),
    h('button.pill', { 'aria-pressed': state.lang === 'pt', onclick: () => setLang('pt') }, 'PT'),
    h('button.pill', { 'aria-pressed': state.lang === 'en', onclick: () => setLang('en') }, 'EN'),
    h('button.pill', { 'aria-label': 'theme', onclick: () => { const t = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark'; applyTheme(t); store('theme', t); } }, '◐'),
  );
  const cur = location.hash;
  nav.replaceChildren(
    h('a', { href: '#/', class: cur === '' || cur === '#/' ? 'active' : '' }, h('span.num', '⌂'), L(UI.home)),
    h('h4', L(UI.lessons)),
    ...LESSONS.map((l, i) => h('a', { href: `#/licao/${l.id}`, class: [cur === `#/licao/${l.id}` ? 'active' : '', done.has(l.id) ? 'done' : ''].join(' ') }, h('span.num', String(i + 1).padStart(2, '0')), L(l.title))),
    h('h4', L(UI.exam)),
    h('a', { href: '#/revisao', class: cur === '#/revisao' ? 'active' : '' }, h('span.num', '🔁'), L({ pt: 'Revisão do dia', en: 'Today’s review' }), dueCount() ? h('span.tag.warn', { style: { marginLeft: 'auto' } }, String(dueCount())) : null),
    h('a', { href: '#/guia', class: cur === '#/guia' ? 'active' : '' }, h('span.num', '◎'), L(UI.guide)),
    h('a', { href: '#/simulado', class: cur === '#/simulado' ? 'active' : '' }, h('span.num', '✎'), L(UI.sim)),
  );
}

function footer() {
  return h('footer.credits',
    h('p', { html: L({
      pt: `Criado por <a href="${CONFIG.linkedin || 'https://www.linkedin.com/in/andrentfs'}" target="_blank" rel="noopener">André Luiz</a>. Projeto open source independente, sem vínculo com a WSO2. Código sob MIT, conteúdo sob CC BY 4.0. <a href="${CONFIG.repo || '#'}" target="_blank" rel="noopener">Código no GitHub</a>.`,
      en: `Created by <a href="${CONFIG.linkedin || 'https://www.linkedin.com/in/andrentfs'}" target="_blank" rel="noopener">André Luiz</a>. Independent open-source project, not affiliated with WSO2. Code under MIT, content under CC BY 4.0. <a href="${CONFIG.repo || '#'}" target="_blank" rel="noopener">Code on GitHub</a>.`,
    }) }),
    h('p.small', { html: L({
      pt: 'Selos <span class="model-badge">◇ modelo didático</span> marcam simulações: seguem as regras documentadas, mas não são o runtime real. Sempre confira a <a href="https://apim.docs.wso2.com/en/4.7.0/" target="_blank" rel="noopener">documentação oficial do API Manager 4.7</a>.',
      en: '<span class="model-badge">◇ teaching model</span> badges mark simulations: they follow the documented rules but are not the real runtime. Always check the <a href="https://apim.docs.wso2.com/en/4.7.0/" target="_blank" rel="noopener">official API Manager 4.7 docs</a>.',
    }) }),
  );
}

function home() {
  const progress = Math.round((done.size / LESSONS.length) * 100);
  main.append(
    h('div.eyebrow', 'WSO2 API Manager 4.7 · Developer V4 · Practitioner V4'),
    h('h1', L(UI.tagline)),
    P({ pt: 'Um curso interativo e gratuito: cada lição tem laboratórios onde você muda o estado de uma API, manda requisições, estoura limites e vê o que o gateway responde, com os códigos de erro reais. O conteúdo segue os domínios das certificações <b>WSO2 Certified API Manager Developer – V4</b> e <b>Practitioner – V4</b>.', en: 'A free, interactive course: every lesson has labs where you change an API’s state, send requests, exceed limits and see what the gateway answers, with the real error codes. The content follows the domains of the <b>WSO2 Certified API Manager Developer – V4</b> and <b>Practitioner – V4</b> certifications.' }, '.lead'),
    h('div.row', { style: { margin: '18px 0' } },
      h('a.btn.primary', { href: `#/licao/${LESSONS[0].id}`, style: { textDecoration: 'none' } }, L({ pt: 'Começar pela lição 1', en: 'Start with lesson 1' })),
      h('a.btn', { href: '#/guia', style: { textDecoration: 'none' } }, L(UI.guide)),
      h('span.small.muted', L({ pt: `Progresso: ${done.size}/${LESSONS.length} lições (${progress}%)`, en: `Progress: ${done.size}/${LESSONS.length} lessons (${progress}%)` }))),
    dueCount() ? h('a.callout.exam', { href: '#/revisao', 'data-label': L({ pt: 'Revisão do dia', en: 'Today’s review' }), style: { display: 'block', textDecoration: 'none', color: 'var(--text)' } },
      L({ pt: `🔁 Você tem ${dueCount()} pergunta(s) para revisar agora. Leva uns 5 minutos e é o que mais ajuda a não esquecer. →`, en: `🔁 You have ${dueCount()} question(s) to review now. It takes about 5 minutes and is the best way not to forget. →` })) : '',
    h('div.grid.g3.hero-grid', LESSONS.map((l, i) => h('a.card', { href: `#/licao/${l.id}` },
      h('div.row', h('span.eyebrow', String(i + 1).padStart(2, '0')), h('span.spacer'), done.has(l.id) ? h('span.tag.ok', '✓') : null),
      h('h3', L(l.title)), h('p.small.muted', L(l.summary)), h('span.tag', L(domainOf(l.domain)))))),
  );
}

function guide() {
  const lessonLinks = (id) => (DOMAIN_LESSONS[id] || []).map((lid) => LESSONS.find((l) => l.id === lid)).filter(Boolean)
    .map((l, k) => [k ? ', ' : '', h('a', { href: `#/licao/${l.id}` }, String(LESSONS.indexOf(l) + 1).padStart(2, '0'))]);
  main.append(
    h('div.eyebrow', L(UI.exam)),
    h('h1', L({ pt: 'As duas provas de API Manager V4', en: 'The two API Manager V4 exams' })),
    h('div.grid.g2',
      h('div.card', h('h3', { style: { marginTop: 0 } }, EXAMS.practitioner.full),
        h('p', { html: L({ pt: '<b>30 questões</b> de múltipla escolha em <b>90 minutos</b>, online e com fiscalização. Custa <b>US$ 50</b>, com duas tentativas por inscrição. Nível de entrada: criar, publicar e gerenciar APIs, aplicar segurança e rate limiting, explicar componentes e arquitetura e usar os recursos de IA.', en: '<b>30</b> multiple-choice <b>questions</b> in <b>90 minutes</b>, online and proctored. Costs <b>US$ 50</b>, with two attempts per registration. Entry level: create, publish and manage APIs, apply security and rate limiting, explain components and architecture, and use the AI features.' }) })),
      h('div.card', h('h3', { style: { marginTop: 0 } }, EXAMS.developer.full),
        h('p', { html: L({ pt: '<b>50 questões</b> de múltipla escolha, online e com fiscalização. Para quem tem experiência prática: desenhar e publicar APIs, configurar e administrar o produto (segurança, rate limiting, gateway) e desenhar arquiteturas de solução e de deploy. A WSO2 recomenda os cursos oficiais e cerca de 3 meses de prática. A página que consultei não mostrava duração nem preço; as outras provas Developer da WSO2 têm 150 minutos e custam US$ 100. Confirme antes de agendar.', en: '<b>50</b> multiple-choice <b>questions</b>, online and proctored. For hands-on practitioners: design and publish APIs, configure and administer the product (security, rate limiting, gateway) and design solution and deployment architectures. WSO2 recommends the official courses and about 3 months of practice. The page I checked did not show duration or price; other WSO2 Developer exams are 150 minutes and US$ 100. Confirm before booking.' }) })),
    ),
    P({ pt: 'As duas são baseadas no <b>API Manager 4.7</b>. Pelo FAQ oficial, a certificação V4 vale para todas as versões 4.x. A Practitioner não é pré-requisito da Developer.', en: 'Both are based on <b>API Manager 4.7</b>. Per the official FAQ, the V4 certification covers every 4.x version. Practitioner is not a prerequisite for Developer.' }),
    h('h2', L({ pt: 'Peso de cada domínio', en: 'Weight of each domain' })),
    h('table.t',
      h('thead', h('tr', h('th', L({ pt: 'Domínio', en: 'Domain' })), h('th', 'Developer'), h('th', 'Practitioner'), h('th', L({ pt: 'Lições', en: 'Lessons' })), h('th', L({ pt: 'Questões', en: 'Questions' })))),
      h('tbody', DOMAINS.map((d) => h('tr',
        h('td', h('b', L(d))),
        h('td', h('div.row.small', h('span.mono', { style: { minWidth: '34px' } }, `${d.dev}%`), h('div.bar', { style: { flex: 1, minWidth: '60px' } }, h('i', { style: { width: `${d.dev * 2.5}%` } })))),
        h('td', h('div.row.small', h('span.mono', { style: { minWidth: '34px' } }, `${d.prac}%`), h('div.bar', { style: { flex: 1, minWidth: '60px' } }, h('i', { style: { width: `${d.prac * 2.5}%`, background: 'var(--accent2)' } })))),
        h('td.small', lessonLinks(d.id)),
        h('td.mono.small', String(ALL_QUESTIONS.filter((q) => q.d === d.id).length)))))),
    P({ pt: 'Na Practitioner, “Product administration” (2%) e “Product configuration” (2%) aparecem separados; aqui estão juntos em administração e configuração (4%).', en: 'In the Practitioner exam, “Product administration” (2%) and “Product configuration” (2%) are listed separately; here they are combined into administration and configuration (4%).' }),
    examTip({ pt: 'As provas pesam diferente. Na <b>Developer</b>, “Trabalhar com APIs” sozinho vale <b>39%</b> (cerca de 20 questões): criar APIs, ciclo de vida, revisões, versões e políticas. Na <b>Practitioner</b>, segurança (20%), IA (16%), componentes (14%) e arquitetura (10%) somam 60%.', en: 'The exams weigh differently. In <b>Developer</b>, “Working with APIs” alone is worth <b>39%</b> (about 20 questions): creating APIs, lifecycle, revisions, versions and policies. In <b>Practitioner</b>, security (20%), AI (16%), components (14%) and architecture (10%) add up to 60%.' }),
    h('h2', L({ pt: 'Plano de estudo: 5 semanas, ~8 h por semana', en: 'Study plan: 5 weeks, ~8 h per week' })),
    h('table.t', h('thead', h('tr', h('th', L({ pt: 'Semana', en: 'Week' })), h('th', L({ pt: 'Foco', en: 'Focus' })), h('th', L({ pt: 'Lições', en: 'Lessons' })), h('th', L({ pt: 'Na prática', en: 'Hands-on' })))),
      h('tbody', [
        ['1', { pt: 'Componentes e arquitetura', en: 'Components and architecture' }, [1, 2], { pt: 'Suba o API Manager em Docker e abra os quatro portais', en: 'Run API Manager in Docker and open the four portals' }],
        ['2', { pt: 'Criar e publicar APIs', en: 'Creating and publishing APIs' }, [3, 4], { pt: 'Uma API por OpenAPI, um mock em PRE-RELEASED, duas revisões em dois gateways, uma versão 2.0.0 default', en: 'One API from OpenAPI, a mock in PRE-RELEASED, two revisions on two gateways, a default 2.0.0 version' }],
        ['3', { pt: 'Consumo e segurança', en: 'Consumption and security' }, [5, 6], { pt: 'Aplicação, subscription, token client_credentials, API key do 4.7 e um scope por papel', en: 'Application, subscription, client_credentials token, a 4.7 API key and one role-based scope' }],
        ['4', { pt: 'Rate limiting, gateway e IA', en: 'Rate limiting, gateway and AI' }, [7, 8, 9], { pt: 'Estoure um tier e uma deny policy; ligue o cache; crie uma AI API e um MCP server', en: 'Exceed a tier and a deny policy; turn on caching; create an AI API and an MCP server' }],
        ['5', { pt: 'Governança, administração, extensões e revisão', en: 'Governance, administration, extensions and review' }, [10, 11, 12], { pt: 'Uma policy de governança com Block, o apictl dev → prod, um workflow de subscription; simulados até 80%', en: 'A governance policy with Block, apictl dev → prod, a subscription workflow; practice exams until 80%' }],
      ].map(([w, f, ls, d]) => h('tr', h('td.mono', w), h('td', L(f)), h('td', ls.map((n, k) => [k ? ', ' : '', h('a', { href: `#/licao/${LESSONS[n - 1].id}` }, String(n).padStart(2, '0'))])), h('td.small', L(d)))))),
    h('h2', L({ pt: 'Novidades do 4.7 que podem cair', en: '4.7 features that may show up' })),
    P({ pt: 'Lista tirada da página oficial “About this Release” da documentação 4.7.0:', en: 'List taken from the official “About this Release” page of the 4.7.0 docs:' }),
    h('table.t', h('tbody', [
      ['Platform Gateway', { pt: 'Gateway baseado em Envoy (HTTP/2 e HTTP/3) com o API Manager como control plane (lição 8).', en: 'Envoy-based gateway (HTTP/2 and HTTP/3) with API Manager as the control plane (lesson 8).' }],
      ['API keys', { pt: '<b>Vinculadas a uma API</b>, com validade, restrição por IP/referrer e validação de subscription; as antigas viraram Legacy e estão depreciadas (lição 6).', en: '<b>Bound to one API</b>, with expiry, IP/referrer restriction and subscription validation; the old ones became Legacy and are deprecated (lesson 6).' }],
      [L({ pt: 'Criptografia', en: 'Encryption' }), { pt: 'Simétrica <b>AES-256 GCM</b> por padrão, inclusive no Cipher Tool, Secure Vault e apictl (lições 6 e 11).', en: 'Symmetric <b>AES-256 GCM</b> by default, including the Cipher Tool, Secure Vault and apictl (lessons 6 and 11).' }],
      ['OAuth', { pt: '<b>Vários client secrets</b> por aplicação (lição 5); JWT <b>sem persistência</b> no banco por padrão (lição 6); <b>Asgardeo</b> como Key Manager.', en: '<b>Multiple client secrets</b> per application (lesson 5); JWT <b>not persisted</b> by default (lesson 6); <b>Asgardeo</b> as Key Manager.' }],
      ['AsyncAPI', { pt: 'Suporte a <b>AsyncAPI 3.0</b>; novas APIs assíncronas já nascem em 3.x (lição 3).', en: '<b>AsyncAPI 3.0</b> support; new async APIs are created in 3.x (lesson 3).' }],
      ['MCP', { pt: '<b>Governança</b> e <b>analytics</b> de MCP servers (lições 9 e 10).', en: 'MCP server <b>governance</b> and <b>analytics</b> (lessons 9 and 10).' }],
      [L({ pt: 'IA', en: 'AI' }), { pt: 'Guardrail <b>Semantic Tool Filtering</b> e roteamento <b>Intelligent</b> e <b>Semantic Model Routing</b> (lição 9).', en: '<b>Semantic Tool Filtering</b> guardrail and <b>Intelligent</b> and <b>Semantic Model Routing</b> (lesson 9).' }],
      ['SOAP', { pt: 'WSDL por URL e operações SOAP visíveis no Developer Portal (lição 5).', en: 'WSDL by URL and SOAP operations visible in the Developer Portal (lesson 5).' }],
      ['Java', { pt: 'Só <b>JDK 21 ou 25</b> (lição 11).', en: 'Only <b>JDK 21 or 25</b> (lesson 11).' }],
    ].map(([a, b]) => h('tr', h('td', h('b', a)), h('td', { html: L(b) }))))),
    examTip({ pt: 'Questões de amostra oficiais cobram critério (“qual afirmação está INCORRETA”, “qual workflow NÃO é suportado”) mais do que configuração decorada. Em “qual é FALSA”, procure o absoluto: “sempre”, “apenas”, “é obrigatório”.', en: 'Official sample questions test judgment (“which statement is INCORRECT”, “which workflow is NOT supported”) more than memorized configuration. In “which is FALSE”, look for the absolute: “always”, “only”, “is mandatory”.' }),
    h('h2', L({ pt: 'Links oficiais', en: 'Official links' })),
    h('ul',
      h('li', h('a', { href: 'https://wso2.com/training/certification/certified-api-manager-developer-v4-api-management-profile/', target: '_blank', rel: 'noopener' }, L({ pt: 'Página da Developer V4', en: 'Developer V4 page' }))),
      h('li', h('a', { href: 'https://wso2.com/training/certification/certified-api-manager-practitioner-v4/', target: '_blank', rel: 'noopener' }, L({ pt: 'Página da Practitioner V4', en: 'Practitioner V4 page' }))),
      h('li', h('a', { href: 'https://wso2.com/training/certified-api-manager-practitioner-v4-api-management-profile-sample-questions', target: '_blank', rel: 'noopener' }, L({ pt: 'Questões de amostra (Practitioner)', en: 'Sample questions (Practitioner)' }))),
      h('li', h('a', { href: 'https://apim.docs.wso2.com/en/4.7.0/', target: '_blank', rel: 'noopener' }, L({ pt: 'Documentação do API Manager 4.7', en: 'API Manager 4.7 documentation' }))),
    ),
  );
}

function lesson(id) {
  const i = LESSONS.findIndex((l) => l.id === id);
  if (i < 0) return notFound();
  const l = LESSONS[i];
  main.append(h('div.eyebrow', `${L({ pt: 'Lição', en: 'Lesson' })} ${String(i + 1).padStart(2, '0')} · ${L(domainOf(l.domain))}`), h('h1', L(l.title)), h('p.lead', L(l.summary)));
  const body = h('div');
  main.append(body);
  l.render(body);
  const check = lessonCheck(l.id);
  if (check) main.append(check);
  const prev = LESSONS[i - 1];
  const next = LESSONS[i + 1];
  main.append(h('div.pager',
    prev ? h('a', { href: `#/licao/${prev.id}` }, h('div.card', h('div.small.muted', L(UI.prev)), h('b', L(prev.title)))) : h('span'),
    next ? h('a', { href: `#/licao/${next.id}`, style: { textAlign: 'right' } }, h('div.card', h('div.small.muted', L(UI.next)), h('b', L(next.title))))
      : h('a', { href: '#/simulado', style: { textAlign: 'right' } }, h('div.card', h('div.small.muted', L(UI.next)), h('b', L(UI.sim))))));
  done.add(l.id);
  store('done', [...done]);
}

function notFound() { main.append(h('h1', '404'), h('p', h('a', { href: '#/' }, L(UI.home)))); }

function route() {
  const hash = location.hash.replace(/^#/, '') || '/';
  main.replaceChildren();
  nav.classList.remove('open');
  const [, page, arg] = hash.split('/');
  if (!page) home();
  else if (page === 'licao') lesson(arg);
  else if (page === 'guia') guide();
  else if (page === 'simulado') renderExam(main);
  else if (page === 'revisao') renderReview(main);
  else notFound();
  main.append(footer());
  renderChrome();
  document.title = `${page === 'licao' ? L(LESSONS.find((l) => l.id === arg)?.title || '') + ' · ' : ''}WSO2 APIM Visual`;
  window.scrollTo(0, 0);
  if (window.gtag) window.gtag('event', 'page_view', { page_path: hash });
}

window.addEventListener('hashchange', route);
window.addEventListener('srs-change', () => renderChrome());
document.documentElement.lang = state.lang === 'pt' ? 'pt-BR' : 'en';
route();

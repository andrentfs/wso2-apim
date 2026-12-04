import { h, L, lab } from '../ui.js';

/**
 * Laboratório de decisão: mostra um cenário por vez e pede a escolha certa.
 * options: [{ id, label: {pt,en} | string }]
 * scenarios: [{ pt, en, a: optionId, why: {pt,en} }]
 */
export function scenarioLab(title, hint, options, scenarios) {
  let i = 0; let right = 0;
  const box = h('div');
  const score = h('span.tag');
  const label = (o) => (typeof o.label === 'string' ? o.label : L(o.label));
  function draw() {
    score.textContent = `${right}/${scenarios.length}`;
    if (i >= scenarios.length) {
      box.replaceChildren(h('p', h('b', L({ pt: `Fim! ${right} de ${scenarios.length}.`, en: `Done! ${right} of ${scenarios.length}.` }))),
        h('button.btn', { onclick: () => { i = 0; right = 0; draw(); } }, L({ pt: 'De novo', en: 'Again' })));
      return;
    }
    const s = scenarios[i];
    const fb = h('p.small');
    let answered = false;
    const btns = options.map((o) => h('button.pill', { onclick: () => {
      if (answered) return;
      answered = true;
      const ok = o.id === s.a;
      if (ok) right++;
      btns.forEach((b, k) => { if (options[k].id === s.a) b.setAttribute('aria-pressed', 'true'); });
      const correct = options.find((x) => x.id === s.a);
      fb.innerHTML = (ok ? '✅ ' : `❌ ${L({ pt: 'Resposta', en: 'Answer' })}: <b>${label(correct)}</b>. `) + L(s.why);
      score.textContent = `${right}/${scenarios.length}`;
      box.append(h('button.btn.small', { onclick: () => { i++; draw(); } }, L({ pt: 'Próximo →', en: 'Next →' })));
    } }, label(o)));
    box.replaceChildren(h('p', { html: `<b>${i + 1}.</b> ${L(s)}` }), h('div.row', btns), fb);
  }
  draw();
  return lab(title, h('div.row', h('span.small.muted', L(hint)), h('span.spacer'), score), box);
}

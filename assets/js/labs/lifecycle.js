// Ciclo de vida padrão de APIs e API Products no API Manager 4.7.
// Fonte: api-design-manage/design/lifecycle-management/customize-api-life-cycle.md (JSON padrão) e api-lifecycle.md.

export const STATES = ['CREATED', 'PRE-RELEASED', 'PUBLISHED', 'BLOCKED', 'DEPRECATED', 'RETIRED'];

// Evento → estado de destino, por estado de origem (ordem do JSON padrão).
export const TRANSITIONS = {
  CREATED: [['Publish', 'PUBLISHED'], ['Deploy as a Prototype', 'PRE-RELEASED']],
  'PRE-RELEASED': [['Publish', 'PUBLISHED'], ['Demote to Created', 'CREATED'], ['Deploy as a Prototype', 'PRE-RELEASED']],
  PUBLISHED: [['Block', 'BLOCKED'], ['Deploy as a Prototype', 'PRE-RELEASED'], ['Demote to Created', 'CREATED'], ['Deprecate', 'DEPRECATED'], ['Publish', 'PUBLISHED']],
  BLOCKED: [['Deprecate', 'DEPRECATED'], ['Re-Publish', 'PUBLISHED']],
  DEPRECATED: [['Retire', 'RETIRED']],
  RETIRED: [],
};

// O que cada estado significa para quem consome a API.
// invoke: 'revision' = só responde se houver revisão implantada num gateway (publicar e implantar são passos separados).
export const EFFECTS = {
  CREATED: { listed: false, newSubs: false, invoke: 'revision' },
  'PRE-RELEASED': { listed: true, newSubs: false, invoke: 'revision' },
  PUBLISHED: { listed: true, newSubs: true, invoke: 'revision' },
  BLOCKED: { listed: false, newSubs: false, invoke: false },
  DEPRECATED: { listed: true, newSubs: false, invoke: 'revision' },
  RETIRED: { listed: false, newSubs: false, invoke: false },
};

export const events = (state) => TRANSITIONS[state] || [];

/** Aplica um evento; devolve o novo estado ou null se a transição não existe. */
export function apply(state, event) {
  const t = events(state).find(([e]) => e === event);
  return t ? t[1] : null;
}

/** Caminho mais curto (lista de eventos) entre dois estados, ou null se impossível. */
export function shortestPath(from, to) {
  const seen = new Set([from]);
  const queue = [[from, []]];
  while (queue.length) {
    const [s, path] = queue.shift();
    if (s === to) return path;
    for (const [e, n] of events(s)) if (!seen.has(n)) { seen.add(n); queue.push([n, [...path, e]]); }
  }
  return null;
}

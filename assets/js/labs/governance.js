// Modelo da avaliação de compliance da governança do API Manager 4.7.
// Fonte: administer/governance/governance-concept.md

export const SEVERITIES = ['Error', 'Warn', 'Info'];
export const STAGES = ['Create', 'Update', 'Deploy', 'Publish'];
export const ACTIONS = ['Block', 'Notify'];

/** Block só pode ser aplicado nos estágios Publish e Deploy. */
export const canBlock = (stage) => stage === 'Deploy' || stage === 'Publish';

/**
 * Uma policy viola se houver violação de alguma severidade que ela conta.
 * counted: severidades que decidem o veredito; null = todas (padrão, severity-based compliance desligado).
 */
export function policyViolated(found, counted = null) {
  const decide = counted || SEVERITIES;
  return found.some((s) => decide.includes(s));
}

/** A API só é compliant se TODAS as policies que a governam forem satisfeitas. */
export function apiCompliant(policies) {
  return policies.every((p) => !policyViolated(p.found, p.counted));
}

/** O que acontece com a operação no estágio, dado o veredito e a ação da policy. */
export function outcome({ found, counted = null, stage, action }) {
  const violated = policyViolated(found, counted);
  if (!violated) return 'proceed';
  if (action === 'Block' && canBlock(stage)) return 'blocked';
  return 'notified';
}

// Domínios das provas WSO2 Certified API Manager Developer – V4 e Practitioner – V4 (API Manager 4.7).
// Fonte: páginas oficiais das certificações em wso2.com/training/certification (consultadas em 2026-12-04).
// dev = % de questões na Developer (50 questões); prac = % na Practitioner (30 questões).
// A Practitioner separa "Product administration" (2%) e "Product configuration" (2%); aqui os dois viram "admin" (4%).
export const DOMAINS = [
  { id: 'apis', dev: 39, prac: 18, pt: 'Trabalhar com APIs', en: 'Working with APIs' },
  { id: 'devportal', dev: 2, prac: 0, pt: 'Developer Portal', en: 'Working with the Developer Portal' },
  { id: 'ai', dev: 5, prac: 16, pt: 'IA para gestão de APIs', en: 'AI for API management' },
  { id: 'admin', dev: 11, prac: 4, pt: 'Administração e configuração', en: 'Product administration and configuration' },
  { id: 'security', dev: 12, prac: 20, pt: 'Segurança', en: 'Security' },
  { id: 'ratelimit', dev: 6, prac: 6, pt: 'Rate limiting', en: 'Rate limiting' },
  { id: 'governance', dev: 2, prac: 2, pt: 'Governança de APIs', en: 'API governance' },
  { id: 'gateway', dev: 7, prac: 6, pt: 'API Gateway', en: 'API gateway' },
  { id: 'published', dev: 2, prac: 0, pt: 'APIs publicadas', en: 'Published APIs' },
  { id: 'monetization', dev: 0, prac: 1, pt: 'Monetização', en: 'API monetization' },
  { id: 'architecture', dev: 4, prac: 10, pt: 'Arquitetura', en: 'Architecture' },
  { id: 'components', dev: 2, prac: 14, pt: 'Componentes do API Manager', en: 'WSO2 API Manager components' },
  { id: 'deployment', dev: 4, prac: 0, pt: 'Deploy', en: 'Deployment' },
  { id: 'extending', dev: 4, prac: 2, pt: 'Extensões', en: 'Extending WSO2 API Manager' },
  { id: 'cicd', dev: 0, prac: 1, pt: 'CI/CD', en: 'CI/CD' },
];

// estimated: a página da Developer não informava a duração; 150 min é o padrão das outras provas Developer da WSO2.
export const EXAMS = {
  developer: { key: 'dev', n: 50, minutes: 150, estimated: true, pt: 'Developer V4', en: 'Developer V4', full: 'WSO2 Certified API Manager Developer – V4' },
  practitioner: { key: 'prac', n: 30, minutes: 90, pt: 'Practitioner V4', en: 'Practitioner V4', full: 'WSO2 Certified API Manager Practitioner – V4' },
};

export const domainOf = (id) => DOMAINS.find((d) => d.id === id);

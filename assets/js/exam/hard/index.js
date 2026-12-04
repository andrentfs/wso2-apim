// Banco difícil: 200 questões de treino acima do nível das provas, com base na documentação oficial do API Manager 4.7.0.
import apis from './apis.js';
import security from './security.js';
import platform from './platform.js';
import ops from './ops.js';

export const HARD_QUESTIONS = [...apis, ...security, ...platform, ...ops].map((q) => ({ ...q, hard: true }));

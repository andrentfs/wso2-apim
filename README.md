# WSO2 APIM Visual

> 🇧🇷 Aprenda o **WSO2 API Manager** vendo as requisições passarem pelo gateway.
> 🇺🇸 Learn **WSO2 API Manager** by watching requests go through the gateway.

🌐 **https://andrentfs.github.io/wso2-apim/**

Curso interativo, gratuito e bilíngue (PT-BR / EN), alinhado aos domínios das certificações **WSO2 Certified API Manager Developer – V4** e **WSO2 Certified API Manager Practitioner – V4**, as duas baseadas no **API Manager 4.7**. Cada lição tem laboratórios: você muda o estado de uma API, cria revisões, manda requisições, estoura limites e vê o que o gateway responde, com os códigos de erro reais da documentação.

Projeto irmão do [WSO2 MI Visual](https://andrentfs.github.io/wso2-mi/). Toda simulação leva o selo ◇ *modelo didático*: segue as regras documentadas, mas não é o runtime real.

## Lições

| # | Lição | Laboratório | Domínio da prova |
|---|---|---|---|
| 01 | API management e os componentes | Mapa dos componentes + “quem resolve?” | Componentes |
| 02 | Arquitetura e padrões de deploy | Padrões 0 a 6 + portas com offset | Arquitetura / Deploy |
| 03 | Criando APIs | “Qual tipo de API ou endpoint?” | Trabalhar com APIs |
| 04 | Ciclo de vida, revisões e versões | Máquina de estados + revisões em dois gateways | Trabalhar com APIs |
| 05 | Developer Portal | Do zero à primeira chamada, com workflow de aprovação | Developer Portal / APIs publicadas |
| 06 | Segurança | “O que o gateway responde?” + “qual grant type?” | Segurança |
| 07 | Rate limiting | Simulador dos níveis de limite + contador local × nós | Rate limiting |
| 08 | O gateway por dentro | Requisição atravessando os handlers | API gateway |
| 09 | IA: AI Gateway, MCP e assistentes | “Qual recurso de IA resolve?” | IA para gestão de APIs |
| 10 | Governança e monetização | “A API passa na governança?” | Governança / Monetização |
| 11 | Administração, deploy, observabilidade e CI/CD | Montador de comandos do apictl | Administração / Deploy / CI/CD |
| 12 | Extensões e workflows | “Quais workflows existem?” + “qual extensão usar?” | Extensões |

Mais: **guia das provas** (pesos de cada domínio nas duas provas, plano de 5 semanas, novidades do 4.7) e **simulado** com 272 questões originais: 72 de base e 200 difíceis, acima do nível das provas e conferidas na documentação oficial do 4.7. Escolha a prova (Developer: 50 questões; Practitioner: 30), o banco, o modo treino ou prova cronometrada e veja a nota por domínio. A prova completa é sorteada pelos pesos oficiais.

### Como o curso ensina

- **Laboratórios com as regras reais:** ciclo de vida do JSON padrão, ordem oficial de avaliação dos limites, códigos de erro e status HTTP da documentação.
- **Confira se ficou:** perguntas rápidas no fim de cada lição.
- **Revisão espaçada:** cada resposta entra num sistema de caixas (Leitner). Errou, volta em minutos; acertou, volta em 1, 3, 7, 14 e 30 dias. Tudo fica salvo no navegador, sem servidor (separado do progresso do WSO2 MI Visual).

## Rodar localmente (Docker)

```bash
docker compose up site            # http://localhost:8084
docker compose run --rm test      # testes unitários
```

Sem Docker: `python3 -m http.server 8084` e `npm test` (Node 22+). Não há build nem dependências.

## Estrutura

```
index.html, config.js          # entrada + config pública (GA, LinkedIn, repo)
assets/js/app.js               # rotas (#/licao/...), menu, idioma, progresso, guia das provas
assets/js/ui.js                # helpers de DOM e i18n
assets/js/labs/                # lógica pura e testada: ciclo de vida, gateway (auth + rate limiting), governança
assets/js/lessons/             # uma lição por arquivo, texto em {pt, en}
assets/js/exam/                # domínios (pesos das duas provas), questões, sorteio e simulado (hard/ = banco difícil)
tests/                         # node --test
docs/adr/                      # decisões de arquitetura
docs/FONTES.md                 # fatos conferidos na documentação oficial e pendências
```

## Publicar

O GitHub Pages serve a raiz da branch `main` (Settings → Pages → *Deploy from a branch* → `main` / `(root)`), em https://andrentfs.github.io/wso2-apim/. O workflow `test.yml` só roda os testes. Para o Google Analytics, preencha `gaId` em `config.js`.

## Contribuir

Correções técnicas são muito bem-vindas: abra uma issue citando a página da documentação oficial. Ao adicionar uma lição, escreva os textos em PT e EN e, se houver simulação, coloque a lógica em `assets/js/labs/` com testes.

## Licenças

Código: [MIT](LICENSE). Conteúdo didático: [CC BY 4.0](LICENSE-CONTENT.md).
Projeto independente, sem vínculo com a WSO2. Criado por [André Luiz](https://www.linkedin.com/in/andrentfs).

---

### English

Free, bilingual interactive course aligned with the **WSO2 Certified API Manager Developer – V4** and **Practitioner – V4** exam domains (API Manager 4.7): 12 lessons with hands-on labs (lifecycle state machine, revisions across gateways, gateway authentication and rate limiting with the real error codes, governance compliance, apictl command builder), an exam guide covering both exams and a practice exam with 272 original questions (72 base, 200 hard, checked against the official 4.7 docs; full exams drawn by the official domain weights) plus browser-only spaced repetition. Run with `docker compose up site` (port 8084) and test with `docker compose run --rm test`. Code under MIT, content under CC BY 4.0. Not affiliated with WSO2.

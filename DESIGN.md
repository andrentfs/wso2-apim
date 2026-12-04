# DESIGN.md — decisões de design do WSO2 APIM Visual

Regras escolhidas pelo autor do projeto. Leia antes de criar ou mudar qualquer interface.
Cada regra traz o porquê; o comentário guarda a data e as palavras originais da decisão.

## Cor e legibilidade

- **Todo texto tem contraste de 7:1 ou mais contra o fundo, nos dois temas (escuro e claro). Bordas de botões, pílulas, opções e campos têm 3:1 ou mais.**
  Use sempre os tokens de `assets/css/style.css`: `--text`, `--muted`, `--accent-ink` (laranja para texto), `--accent2`, `--ok`, `--warn`, `--bad`, `--model` e `--line-strong` para bordas de controles. `--accent` (laranja vivo) é só para fundos e bordas, nunca para texto. Cada tema tem os seus tons: uma cor pensada para o fundo escuro não serve no claro.
  Por quê: o site precisa ser lido sem esforço por quem tem baixa visão.
  Verificação: `tests/contrast.test.js` lê as cores do `style.css` e falha se alguma combinação cair abaixo do limite.
  <!-- 2026-12-04: "verifica se as cores estão legais, tanto white como dark, pensa que a pessoa tem problema de visão, está um pouco precisando forçar" -->

- **Texto de corpo em 17px (1.0625rem), texto de apoio entre 15 e 16px, nada abaixo de 13px; tamanhos sempre em `rem`, nunca em `px`. Campos de texto com no mínimo 16px.**
  Por quê: mesma razão de legibilidade; `rem` respeita o tamanho de fonte escolhido no navegador, e campos abaixo de 16px fazem o Safari do iPhone dar zoom ao tocar.
  <!-- 2026-12-04: mesma conversa sobre baixa visão -->

## Movimento

- **Animações de interface entram a partir de no mínimo `scale(0.9)`, duram no máximo uns 300 ms e respeitam `prefers-reduced-motion`** (a função `reduced()` em `ui.js`; no CSS, as regras de redução de movimento).
  Por quê: movimento de interface deve mostrar o que mudou, não chamar atenção para si. Herdado das regras do WSO2 MI Visual, de onde vêm o `style.css` e o `ui.js`.

## Origem

O visual (tokens de cor, tamanhos de fonte, componentes) vem do WSO2 MI Visual, que passou pela revisão de contraste para baixa visão em 2026-12-04. Mudanças de cor precisam continuar passando em `tests/contrast.test.js`.

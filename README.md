# Cara ou Coroa (nome provisório)

Jogo narrativo de literacia financeira, dos 16 aos 35 anos. Projeto interdisciplinar de GNI e DWF (UTPORTO / FMAD, LTDW), grupo 12.

## Requisitos

- Node.js `^22.18.0` ou `>=24.12.0`

## Instalação e execução

```bash
npm install      # instala as dependências
npm run dev      # servidor de desenvolvimento (http://localhost:5173)
npm test         # testes Vitest
npm run build    # build de produção em dist/
npm run preview  # pré-visualizar o build
```

> **Windows:** usa sempre `npm test` e não `npx vitest` diretamente. Se o terminal abrir com a unidade em minúscula (`d:\`), o Vitest carrega módulos duplicados e os testes não correm. O script `scripts/vitest.mjs` corrige o caminho antes de arrancar.

## Estrutura

```
site/                 página de apresentação (HTML/CSS estático)
public/data/          JSON do jogo: vozes, economia, regras e nós da narrativa
src/api/api.js        pedidos com fetch (só se usa o get, para ler os JSON)
src/engine/           funções puras do motor (condições, valores, textos, tempo)
src/stores/           Pinia (Options Stores): game, player, finance, progress
src/router/           Vue Router com rotas filhas para o hub e guards com meta
src/components/       componentes de interface
src/views/            páginas
src/dev/              atalhos de teste (saltar o prólogo)
src/assets/style.css  estilo global, só com variáveis CSS
tests/                testes Vitest
docs/                 documentos de planeamento e design
```

## Decisões técnicas

- **Vue 3 com Options API**, Pinia com Options Stores e `mapStores`, como nas aulas.
- **`createWebHashHistory`** em vez de `createWebHistory`: o GitHub Pages só serve ficheiros estáticos e não devolve o `index.html` noutros caminhos, por isso as rotas sem `#` dariam erro 404 ao recarregar a página.
- **Dados em JSON dentro de `public/data/`**, carregados com `fetch` através de `src/api/api.js`. Os caminhos partem de `import.meta.env.BASE_URL`, para funcionarem no GitHub Pages. Não se usa o JSON Server porque não corre no GitHub Pages.
- **Valores do jogo só nos JSON**, nunca no código. As personagens são referidas por id (os nomes vivem em `voices.json`).
- **Persistência** com `pinia-plugin-persistedstate` (a partida continua depois de fechar o browser).

## Deploy

Cada push para `main` corre o workflow `.github/workflows/deploy.yml`: testes, build e publicação no GitHub Pages.

- `https://franciscoaraujo23.github.io/Cara-ou-Coroa/` → página de apresentação (`site/`)
- `https://franciscoaraujo23.github.io/Cara-ou-Coroa/jogar/` → o jogo

O nome do repositório está numa só constante, `REPO`, em `vite.config.js`.

## Uso de IA

Parte do código e da documentação foi feita com apoio do Claude Code (Anthropic). O uso está declarado no GDD (Anexo A).

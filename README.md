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

## Deploy

Cada push para `main` corre o workflow `.github/workflows/deploy.yml`: testes, build e publicação no GitHub Pages.

- `https://franciscoaraujo23.github.io/Cara-ou-Coroa/` → página de apresentação (`site/`)
- `https://franciscoaraujo23.github.io/Cara-ou-Coroa/jogar/` → o jogo

O nome do repositório está numa só constante, `REPO`, em `vite.config.js`.

## Uso de IA

Parte do código e da documentação foi feita com apoio do Claude Code (Anthropic). O uso está declarado no GDD (Anexo A).

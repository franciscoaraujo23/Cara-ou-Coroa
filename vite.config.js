import { fileURLToPath, URL } from 'node:url'
import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import vueDevTools from 'vite-plugin-vue-devtools'

// Nome do repositório no GitHub. Quando o grupo escolher o nome final (D-17),
// muda-se só esta linha (e o nome do repositório).
const REPO = 'Cara-ou-Coroa'

// Em desenvolvimento a app corre na raiz; no GitHub Pages fica em /<repo>/jogar/ (D-26).
export default defineConfig(({ command }) => ({
  base: command === 'build' ? `/${REPO}/jogar/` : '/',
  plugins: [vue(), vueDevTools()],
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url)),
    },
  },
  test: {
    environment: 'jsdom',
    include: ['tests/**/*.test.js'],
  },
}))

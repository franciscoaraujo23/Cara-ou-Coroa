<template>
  <main class="nao-encontrado">
    <CoinFlip :size="96" interactive />
    <h1 class="nao-encontrado__titulo">Esta página não existe</h1>
    <p class="texto-suave">Saiu coroa. Tenta outra vez a partir do início.</p>
    <RouterLink :to="{ name: 'inicio' }" class="botao">Voltar ao início</RouterLink>
  </main>
</template>

<script>
import CoinFlip from '@/components/CoinFlip.vue'

export default {
  name: 'NaoEncontradoView',
  components: { CoinFlip },
}
</script>

<style scoped>
.nao-encontrado {
  min-height: 100dvh;
  display: grid;
  place-content: center;
  justify-items: center;
  gap: var(--espaco-5);
  text-align: center;
  padding: var(--espaco-5);
}

.nao-encontrado__titulo {
  margin: 0;
  color: var(--cor-destaque);
  font-size: clamp(2.25rem, 1.5rem + 3vw, 3.5rem);
}

.nao-encontrado p {
  margin: 0;
}
</style>

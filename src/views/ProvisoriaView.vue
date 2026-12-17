<template>
  <main class="provisoria">
    <h1>{{ $route.meta.title }}</h1>
    <p class="texto-suave">Ecrã em construção.</p>
  </main>
</template>

<script>
// Temporária: ocupa as rotas cujos ecrãs ainda não estão no repositório.
export default {
  name: 'ProvisoriaView',
}
</script>

<style scoped>
.provisoria {
  padding: var(--espaco-5);
  text-align: center;
}
</style>

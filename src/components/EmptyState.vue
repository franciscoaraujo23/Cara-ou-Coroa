<template>
  <p class="vazio">{{ text }}</p>
</template>

<script>
export default {
  name: 'EmptyState',
  props: {
    text: { type: String, required: true },
  },
}
</script>

<style scoped>
.vazio {
  margin: 0;
  padding: var(--espaco-6) var(--espaco-4);
  text-align: center;
  color: var(--cor-texto-suave);
  border: 1px dashed var(--cor-borda-forte);
  border-radius: var(--raio);
}
</style>

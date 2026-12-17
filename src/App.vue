<template>
  <p v-if="gameStore.loadError" class="erro-carregar" role="alert">{{ gameStore.loadError }}</p>
  <!-- Transição entre páginas; os separadores do jogo partilham a mesma página (chave da rota de topo) -->
  <RouterView v-slot="{ Component, route }">
    <Transition name="pagina" mode="out-in">
      <component :is="Component" :key="route.matched.length ? route.matched[0].path : route.path" />
    </Transition>
  </RouterView>
</template>

<script>
import { mapStores } from 'pinia'
import { useGameStore } from '@/stores/game'

export default {
  name: 'App',
  computed: {
    ...mapStores(useGameStore),
  },
  // Os dados do jogo carregam-se uma vez, ao abrir a app (padrão da ficha10).
  async created() {
    try {
      await this.gameStore.loadData()
    } catch (error) {
      console.error(error)
    }
  },
}
</script>

<style scoped>
.erro-carregar {
  margin: 0;
  padding: var(--espaco-3) var(--espaco-4);
  background: var(--cor-negativo);
  color: var(--cor-fundo);
  font-weight: var(--peso-forte);
  text-align: center;
}
</style>

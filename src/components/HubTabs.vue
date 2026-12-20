<template>
  <nav class="separadores" aria-label="Separadores do jogo">
    <RouterLink v-for="tab in tabs" :key="tab.name" :to="{ name: tab.name }" class="separador">
      {{ tab.label }}
      <span v-if="tab.count" class="separador__contador numero">
        {{ tab.count }}<span class="visualmente-escondido"> por ler</span>
      </span>
      <template v-else-if="tab.badge">
        <span class="separador__marca" aria-hidden="true"></span>
        <span class="visualmente-escondido">(tem novidades)</span>
      </template>
    </RouterLink>
  </nav>
</template>

<script>
export default {
  name: 'HubTabs',
  props: {
    // Separadores do hub (D-25): { name da rota, label, badge (ponto), count (número por ler) }
    tabs: {
      type: Array,
      required: true,
      validator: (lista) => lista.every((t) => t.name && t.label),
    },
  },
}
</script>

<style scoped>
.separadores {
  display: flex;
  gap: var(--espaco-1);
  padding: 6px var(--espaco-2);
  background: rgba(18, 20, 40, 0.96);
  border-top: var(--borda);
  backdrop-filter: blur(8px);
}

.separador {
  position: relative;
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: var(--espaco-2);
  min-height: calc(var(--altura-separadores) - 12px);
  border-radius: var(--raio-s);
  color: var(--cor-texto-suave);
  font-size: var(--texto-s);
  font-weight: var(--peso-forte);
  text-decoration: none;
  transition: color 0.15s ease, background-color 0.15s ease;
}

.separador:hover {
  color: var(--cor-texto);
  background: var(--cor-vidro);
}

.separador.router-link-active {
  color: var(--cor-destaque);
  background: var(--cor-destaque-suave);
}

/* Contador de mensagens por ler: pílula vermelha, como no V4 */
.separador__contador {
  min-width: 22px;
  height: 22px;
  padding: 0 6px;
  border-radius: var(--raio-total);
  background: var(--cor-negativo-forte);
  color: #fff;
  font-family: var(--fonte-base);
  font-size: var(--texto-xxs);
  font-weight: 700;
  line-height: 22px;
  text-align: center;
}

.separador__marca {
  width: 8px;
  height: 8px;
  border-radius: var(--raio-total);
  background: var(--cor-negativo-forte);
  box-shadow: 0 0 0 3px rgba(255, 107, 122, 0.25);
}

/* No computador a mesma barra fica no topo, alinhada à esquerda com o conteúdo (D-12) */
@media (min-width: 64rem) {
  .separadores {
    align-items: center;
    height: 100%;
    gap: var(--espaco-2);
    padding: 0;
    background: none;
    border-top: none;
    backdrop-filter: none;
  }

  .separador {
    flex: none;
    min-height: 44px;
    padding: 0 18px;
    font-size: var(--texto-m);
  }
}
</style>

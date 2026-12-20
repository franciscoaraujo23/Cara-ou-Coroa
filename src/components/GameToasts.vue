<template>
  <!-- Avisos do jogo: conquistas, objetivos cumpridos e partes novas da interface. Fecham sozinhos. -->
  <div class="avisos" role="status" aria-live="polite">
    <TransitionGroup name="aviso">
      <div v-for="n in visiveis" :key="n.id" class="aviso" :class="`aviso--${n.tipo}`">
        <BadgeIcon v-if="n.tipo === 'badge'" :unlocked="true" :size="44" />
        <span v-else class="aviso__icone" aria-hidden="true">
          <svg v-if="n.tipo === 'objetivo'" viewBox="0 0 24 24"><circle cx="12" cy="12" r="9" /><circle cx="12" cy="12" r="5" /><circle cx="12" cy="12" r="1.5" /></svg>
          <svg v-else viewBox="0 0 24 24"><path d="M12 4v16M4 12h16" /></svg>
        </span>
        <div class="aviso__corpo">
          <p class="aviso__tipo">{{ rotulo(n.tipo) }}</p>
          <p class="aviso__titulo">{{ n.titulo }}</p>
          <p v-if="n.texto" class="aviso__texto">{{ n.texto }}</p>
        </div>
        <button type="button" class="aviso__fechar" @click="fechar(n.id)">
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" /></svg>
          <span class="visualmente-escondido">Fechar aviso</span>
        </button>
      </div>
    </TransitionGroup>
  </div>
</template>

<script>
import BadgeIcon from '@/components/BadgeIcon.vue'

const DURACAO = 5500 // ms que cada aviso fica à vista

export default {
  name: 'GameToasts',
  components: { BadgeIcon },
  props: {
    // Avisos da store: { id, tipo ('badge' | 'objetivo' | 'desbloqueio'), titulo, texto }
    notifications: { type: Array, required: true },
  },
  emits: ['fechar'],
  data() {
    // No computador cabem 3 avisos de cada vez; no telemóvel, um de cada vez para não tapar o jogo.
    const largo = typeof window !== 'undefined' && window.matchMedia && window.matchMedia('(min-width: 64rem)').matches
    return { temporizadores: {}, maximo: largo ? 3 : 1 }
  },
  computed: {
    // Os outros esperam pela vez (o temporizador só começa quando o aviso aparece).
    visiveis() {
      return this.notifications.slice(0, this.maximo)
    },
  },
  watch: {
    visiveis: {
      handler(lista) {
        for (const n of lista) {
          if (this.temporizadores[n.id]) continue
          this.temporizadores[n.id] = setTimeout(() => this.fechar(n.id), DURACAO)
        }
      },
      immediate: true,
    },
  },
  beforeUnmount() {
    Object.values(this.temporizadores).forEach((t) => clearTimeout(t))
  },
  methods: {
    rotulo(tipo) {
      return { badge: 'Conquista desbloqueada', objetivo: 'Objetivo', desbloqueio: 'Novidade' }[tipo] || 'Aviso'
    },
    fechar(id) {
      clearTimeout(this.temporizadores[id])
      delete this.temporizadores[id]
      this.$emit('fechar', id)
    },
  },
}
</script>

<style scoped>
.avisos {
  position: fixed;
  top: var(--espaco-4);
  right: var(--espaco-4);
  left: var(--espaco-4);
  z-index: 15;
  display: grid;
  justify-items: end;
  gap: var(--espaco-2);
  pointer-events: none;
}

.aviso {
  pointer-events: auto;
  width: min(100%, 22rem);
  display: flex;
  align-items: flex-start;
  gap: var(--espaco-3);
  padding: var(--espaco-3) var(--espaco-3) var(--espaco-3) var(--espaco-4);
  background: var(--cor-superficie);
  border: 1px solid var(--cor-borda-forte);
  border-radius: var(--raio);
  box-shadow: 0 24px 48px -16px rgba(0, 0, 0, 0.7);
  box-shadow: 0 12px 32px rgb(0 0 0 / 0.45);
}

.aviso--badge {
  border-color: var(--cor-destaque);
}

.aviso--objetivo {
  border-color: var(--cor-aviso);
}

.aviso__icone {
  flex: none;
  display: grid;
  place-items: center;
  width: 44px;
  height: 44px;
  border-radius: var(--raio-total);
  background: var(--cor-superficie-2);
  color: var(--cor-texto);
}

.aviso--objetivo .aviso__icone {
  color: var(--cor-aviso);
}

.aviso__icone svg {
  width: 24px;
  height: 24px;
  fill: none;
  stroke: currentColor;
  stroke-width: 2;
  stroke-linecap: round;
}

.aviso__corpo {
  flex: 1;
  min-width: 0;
}

.aviso__corpo p {
  margin: 0;
}

.aviso__tipo {
  font-family: var(--fonte-rotulo);
  font-size: var(--texto-xxs);
  font-weight: var(--peso-forte);
  letter-spacing: var(--espaco-letras);
  text-transform: uppercase;
  color: var(--cor-texto-suave);
}

.aviso--badge .aviso__tipo {
  color: var(--cor-destaque);
}

.aviso--objetivo .aviso__tipo {
  color: var(--cor-aviso);
}

.aviso__titulo {
  font-family: var(--fonte-titulos);
  font-size: 1.25rem;
  font-weight: var(--peso-titulo);
  line-height: 1.15;
}

.aviso__texto {
  margin-top: 2px;
  color: var(--cor-texto-corpo);
  font-size: var(--texto-xs);
  line-height: 1.4;
}

.aviso__fechar {
  flex: none;
  display: grid;
  place-items: center;
  width: 32px;
  height: 32px;
  border: none;
  border-radius: var(--raio-total);
  background: transparent;
  color: var(--cor-texto-suave);
  cursor: pointer;
}

.aviso__fechar:hover {
  background: var(--cor-superficie-2);
  color: var(--cor-texto);
}

.aviso__fechar svg {
  width: 18px;
  height: 18px;
  fill: none;
  stroke: currentColor;
  stroke-width: 2;
  stroke-linecap: round;
}

/* Entra pela direita e sai a desvanecer */
.aviso-enter-active,
.aviso-leave-active {
  transition: opacity 0.3s ease, transform 0.3s ease;
}

.aviso-enter-from {
  opacity: 0;
  transform: translateX(24px);
}

.aviso-leave-to {
  opacity: 0;
}

/* Computador: abaixo da barra de topo */
@media (min-width: 64rem) {
  .avisos {
    top: calc(var(--altura-barra) + var(--espaco-4));
  }
}
</style>

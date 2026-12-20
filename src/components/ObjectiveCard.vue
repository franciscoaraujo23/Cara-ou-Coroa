<template>
  <section class="objetivo" :class="{ 'objetivo--feito': objective.cumprido }" aria-label="Objetivo do capítulo">
    <p class="objetivo__rotulo">
      Objetivo
      <span v-if="objective.cumprido" class="objetivo__feito">
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5" /></svg>
        Cumprido
      </span>
    </p>
    <p class="objetivo__texto">{{ objective.texto }}</p>
    <div
      class="objetivo__barra"
      role="progressbar"
      aria-valuemin="0"
      aria-valuemax="100"
      :aria-valuenow="objective.percentagem"
      :aria-label="`Progresso do objetivo: ${objective.percentagem}%`"
    >
      <span class="objetivo__progresso" :style="{ width: `${objective.percentagem}%` }"></span>
    </div>
    <p class="objetivo__numeros numero">{{ formatar(objective.atual) }} de {{ formatar(objective.alvo) }}</p>
  </section>
</template>

<script>
import { formatarEuros } from '@/engine/text'

export default {
  name: 'ObjectiveCard',
  props: {
    // gameStore.chapterObjective: { texto, atual, alvo, formato, percentagem, cumprido }
    objective: {
      type: Object,
      required: true,
      validator: (o) => Boolean(o.texto) && typeof o.alvo === 'number',
    },
  },
  methods: {
    formatar(valor) {
      if (this.objective.formato === 'euros') return formatarEuros(valor)
      if (this.objective.formato === 'percentagem') return `${Math.round(valor)}%`
      return new Intl.NumberFormat('pt-PT', { maximumFractionDigits: 1 }).format(valor)
    },
  },
}
</script>

<style scoped>
.objetivo {
  display: grid;
  gap: var(--espaco-2);
}

.objetivo p {
  margin: 0;
}

.objetivo__rotulo {
  display: flex;
  justify-content: space-between;
  align-items: center;
  color: var(--cor-aviso);
  font-family: var(--fonte-rotulo);
  font-size: var(--texto-xs);
  font-weight: var(--peso-forte);
  letter-spacing: var(--espaco-letras);
  text-transform: uppercase;
}

.objetivo__feito {
  display: inline-flex;
  align-items: center;
  gap: 2px;
  color: var(--cor-destaque);
}

.objetivo__feito svg {
  width: 16px;
  height: 16px;
  fill: none;
  stroke: currentColor;
  stroke-width: 2.5;
  stroke-linecap: round;
  stroke-linejoin: round;
}

.objetivo__texto {
  color: var(--cor-texto-corpo);
  font-size: var(--texto-s);
  line-height: 1.45;
}

.objetivo__barra {
  height: 6px;
  border-radius: var(--raio-total);
  background: var(--cor-borda-forte);
  overflow: hidden;
}

.objetivo__progresso {
  display: block;
  height: 100%;
  border-radius: var(--raio-total);
  background: var(--cor-aviso);
  transition: width 0.6s ease;
}

.objetivo--feito .objetivo__progresso {
  background: var(--cor-destaque);
}

.objetivo__numeros {
  color: var(--cor-texto-suave);
  font-size: var(--texto-s);
}
</style>

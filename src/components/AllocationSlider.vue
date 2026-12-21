<template>
  <form class="alocacao" @submit.prevent="confirmar">
    <div v-for="bucket in editableBuckets" :key="bucket.id" class="alocacao__parte">
      <label :for="`parte-${bucket.id}`" class="alocacao__rotulo">
        <span>{{ bucket.label }}</span>
        <span class="alocacao__valor">{{ values[bucket.id] }}%<template v-if="total > 0"> · {{ euros(bucket.id) }}</template></span>
      </label>
      <input
        :id="`parte-${bucket.id}`"
        v-model.number="values[bucket.id]"
        type="range"
        min="0"
        :max="maxFor(bucket.id)"
        step="5"
        class="alocacao__barra"
      />
    </div>
    <p class="alocacao__resto">
      <span>{{ lastBucket.label }}</span>
      <strong>{{ remainder }}%<template v-if="total > 0"> · {{ euros(lastBucket.id) }}</template></strong>
    </p>
    <button type="submit" class="botao" :disabled="disabled">{{ submitLabel }}</button>
  </form>
</template>

<script>
import { formatarEuros } from '@/engine/text'

export default {
  name: 'AllocationSlider',
  props: {
    // Partes da divisão, por exemplo gastar / poupar (D-01, D-10).
    buckets: {
      type: Array,
      required: true,
      validator: (lista) => lista.length >= 2 && lista.every((b) => b.id && b.label),
    },
    initial: { type: Object, default: () => ({}) },
    total: { type: Number, default: 0 },
    submitLabel: { type: String, default: 'Confirmar' },
    disabled: { type: Boolean, default: false },
  },
  emits: ['confirmar-divisao'],
  data() {
    const values = {}
    for (const bucket of this.buckets.slice(0, -1)) values[bucket.id] = this.initial[bucket.id] ?? 0
    return { values }
  },
  computed: {
    editableBuckets() {
      return this.buckets.slice(0, -1)
    },
    lastBucket() {
      return this.buckets[this.buckets.length - 1]
    },
    // A última parte fica com o que sobra, por isso a soma é sempre 100%.
    remainder() {
      return 100 - Object.values(this.values).reduce((a, b) => a + b, 0)
    },
  },
  methods: {
    maxFor(id) {
      return this.values[id] + this.remainder
    },
    percentOf(id) {
      return id === this.lastBucket.id ? this.remainder : this.values[id]
    },
    euros(id) {
      return formatarEuros((this.total * this.percentOf(id)) / 100)
    },
    confirmar() {
      const divisao = { ...this.values, [this.lastBucket.id]: this.remainder }
      this.$emit('confirmar-divisao', divisao)
    },
  },
}
</script>

<style scoped>
.alocacao {
  display: grid;
  gap: var(--espaco-4);
}

.alocacao__rotulo,
.alocacao__resto {
  display: flex;
  justify-content: space-between;
  align-items: baseline;
  gap: var(--espaco-2);
  margin: 0;
  font-size: var(--texto-m);
  font-weight: var(--peso-forte);
  color: var(--cor-texto-corpo);
}

.alocacao__resto {
  padding: 14px 18px;
  border-radius: var(--raio-s);
  background: var(--cor-superficie-funda);
}

.alocacao__valor,
.alocacao__resto strong {
  color: var(--cor-destaque);
  font-family: var(--fonte-titulos);
  font-size: 1.375rem;
  font-weight: 700;
  font-variant-numeric: tabular-nums;
}

/* Barra deslizante: trilho arredondado e pega em forma de moeda */
.alocacao__barra {
  width: 100%;
  min-height: var(--toque-min);
  margin: 0;
  background: transparent;
  accent-color: var(--cor-destaque);
  cursor: pointer;
  -webkit-appearance: none;
  appearance: none;
}

.alocacao__barra::-webkit-slider-runnable-track {
  height: 10px;
  border-radius: var(--raio-total);
  background: rgba(255, 255, 255, 0.1);
}

.alocacao__barra::-moz-range-track {
  height: 10px;
  border-radius: var(--raio-total);
  background: rgba(255, 255, 255, 0.1);
}

.alocacao__barra::-moz-range-progress {
  height: 10px;
  border-radius: var(--raio-total);
  background: var(--cor-destaque);
}

.alocacao__barra::-webkit-slider-thumb {
  -webkit-appearance: none;
  width: 28px;
  height: 28px;
  margin-top: -9px;
  border: 4px solid var(--cor-destaque-escuro);
  border-radius: 50%;
  background: var(--cor-destaque);
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.4);
}

.alocacao__barra::-moz-range-thumb {
  width: 20px;
  height: 20px;
  border: 4px solid var(--cor-destaque-escuro);
  border-radius: 50%;
  background: var(--cor-destaque);
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.4);
}
</style>

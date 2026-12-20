<template>
  <div class="linha" :class="`linha--${timeScale}`">
    <div class="linha__topo">
      <span>{{ chapterLabel }}</span>
      <span class="linha__traco" aria-hidden="true"></span>
      <span class="numero">{{ age }} anos</span>
    </div>
    <div
      class="linha__barra"
      role="progressbar"
      :aria-valuemin="startAge"
      :aria-valuemax="endAge"
      :aria-valuenow="age"
      :aria-label="`Linha do tempo: ${age} de ${endAge} anos`"
    >
      <div class="linha__progresso" :style="{ width: `${percent}%` }"></div>
      <!-- Marcos: onde começa cada capítulo (rules.json); os que já passaram ficam acesos -->
      <span
        v-for="m in marcos"
        :key="m.n"
        class="linha__capitulo"
        :class="{ 'linha__capitulo--feito': m.n <= chapter }"
        :style="{ left: `${posicao(m.idade)}%` }"
        :title="m.n === 0 ? `Prólogo, aos ${m.idade}` : `Capítulo ${m.n}, aos ${m.idade}`"
      ></span>
      <div class="linha__marco" :style="{ left: `${percent}%` }"></div>
    </div>
    <div class="linha__marcas" aria-hidden="true">
      <span class="numero">{{ startAge }}</span>
      <span class="linha__escala">{{ scaleLabel }}</span>
      <span class="numero">{{ endAge }}</span>
    </div>
    <p v-if="seguinte" class="linha__seguinte">
      A seguir: <strong>capítulo {{ seguinte.n }}</strong>, aos {{ seguinte.idade }}
    </p>
  </div>
</template>

<script>
const ESCALAS = { ano: 'Ano a ano', mes: 'Mês a mês', semana: 'Semana a semana' }

export default {
  name: 'TimelineBar',
  props: {
    age: { type: Number, required: true },
    startAge: { type: Number, default: 16 },
    endAge: { type: Number, default: 35 },
    // A escala muda a cor da linha (D-01: o ritmo também narra).
    timeScale: { type: String, default: 'ano', validator: (v) => ['ano', 'mes', 'semana'].includes(v) },
    chapterLabel: { type: String, default: '' },
    // Capítulo atual (0 = prólogo) e onde começa cada um: [{ n, idade }] (D-01).
    chapter: { type: Number, default: 0 },
    milestones: {
      type: Array,
      default: () => [],
      validator: (lista) => lista.every((m) => typeof m.n === 'number' && typeof m.idade === 'number'),
    },
  },
  computed: {
    percent() {
      return this.posicao(this.age)
    },
    // O marco do prólogo coincide com o início da régua: não se desenha.
    marcos() {
      return this.milestones.filter((m) => m.idade > this.startAge)
    },
    seguinte() {
      return this.milestones.find((m) => m.n > this.chapter) || null
    },
    scaleLabel() {
      return ESCALAS[this.timeScale]
    },
  },
  methods: {
    posicao(idade) {
      const total = this.endAge - this.startAge
      return Math.min(100, Math.max(0, ((idade - this.startAge) / total) * 100))
    },
  },
}
</script>

<style scoped>
.linha {
  --cor-linha: var(--cor-escala-ano);
  display: grid;
  gap: var(--espaco-2);
  font-family: var(--fonte-rotulo);
}

.linha--mes {
  --cor-linha: var(--cor-escala-mes);
}

.linha--semana {
  --cor-linha: var(--cor-escala-semana);
}

.linha__topo {
  display: flex;
  align-items: center;
  gap: var(--espaco-3);
  font-size: var(--texto-xs);
  font-weight: var(--peso-forte);
  letter-spacing: var(--espaco-letras);
  text-transform: uppercase;
  color: var(--cor-linha);
}

.linha__traco {
  flex: 1;
  height: 1px;
  background: var(--cor-borda-forte);
}

.linha__barra {
  position: relative;
  height: 16px;
}

/* Trilho arredondado */
.linha__barra::before {
  content: '';
  position: absolute;
  left: 0;
  right: 0;
  top: 4px;
  height: 8px;
  border-radius: var(--raio-total);
  background: rgba(255, 255, 255, 0.08);
}

.linha__progresso {
  position: absolute;
  left: 0;
  top: 4px;
  height: 8px;
  border-radius: var(--raio-total);
  background: var(--cor-linha);
  transition: width 0.6s ease;
}

/* Marcos dos capítulos: pontos que acendem quando o capítulo já começou */
.linha__capitulo {
  position: absolute;
  top: 5px;
  width: 6px;
  height: 6px;
  margin-left: -3px;
  border-radius: 50%;
  background: rgba(255, 255, 255, 0.25);
}

.linha__capitulo--feito {
  background: var(--cor-fundo);
}

/* Moeda na idade atual */
.linha__marco {
  position: absolute;
  top: 0;
  width: 16px;
  height: 16px;
  margin-left: -8px;
  border-radius: 50%;
  background: var(--cor-linha);
  box-shadow: 0 0 0 4px color-mix(in srgb, var(--cor-linha) 30%, transparent), 0 4px 10px rgba(0, 0, 0, 0.4);
  transition: left 0.6s ease;
  z-index: 1;
}

.linha__marcas {
  display: flex;
  justify-content: space-between;
  font-size: var(--texto-xs);
  color: var(--cor-texto-suave);
  letter-spacing: var(--espaco-letras);
  text-transform: uppercase;
}

.linha__seguinte {
  margin: 0;
  font-family: var(--fonte-base);
  font-size: var(--texto-xs);
  color: var(--cor-texto-suave);
}

.linha__seguinte strong {
  color: var(--cor-texto);
  font-weight: var(--peso-forte);
}

@media (min-width: 64rem) {
  .linha__topo {
    font-size: var(--texto-xs);
  }
}
</style>

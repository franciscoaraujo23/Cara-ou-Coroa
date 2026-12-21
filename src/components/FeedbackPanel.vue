<template>
  <section class="feedback" aria-live="polite">
    <!-- Ganhaste dinheiro: chuva de moedas (prancha V4 · 05) -->
    <div v-if="moedas.length" class="feedback__chuva" aria-hidden="true">
      <span v-for="(m, i) in moedas" :key="i" class="feedback__moeda" :style="m"><GameIcon name="moeda" :size="m.tamanho" /></span>
    </div>
    <p class="feedback__rotulo">Escolheste</p>
    <h3 class="feedback__titulo">{{ result.label }}</h3>
    <ul v-if="changes.length" class="feedback__variacoes">
      <li v-for="c in changes" :key="c.id" :class="{ boa: 'positivo', ma: 'negativo', neutra: 'neutro' }[c.tom]">
        <span class="feedback__valor">
          <span v-if="entrouDinheiro(c)" class="feedback__icone flutuar"><GameIcon name="moeda" :size="30" /></span>
          {{ c.text }}
        </span>
        <span class="feedback__nome">{{ c.label }}</span>
      </li>
    </ul>
    <p v-if="result.feedback" class="feedback__texto">{{ result.feedback }}</p>
    <details v-if="result.learnMore" class="feedback__saber">
      <summary>Saber mais: {{ result.learnMore.topic }}</summary>
      <p v-if="result.learnMore.text">{{ result.learnMore.text }}</p>
      <p v-else class="texto-suave">O texto deste tema ainda não foi escrito.</p>
    </details>
  </section>
</template>

<script>
import { variacoesDe } from '@/engine/text'
import GameIcon from '@/components/GameIcon.vue'

// Contas onde entra dinheiro (chuva de moedas e ícone ao lado do valor).
const CONTAS = ['conta', 'fundoEmergencia', 'investimentos']

export default {
  name: 'FeedbackPanel',
  components: { GameIcon },
  props: {
    // Resultado de gameStore.choose(): label, deltas, feedback, learnMore.
    result: {
      type: Object,
      required: true,
      validator: (r) => Boolean(r.label && r.deltas),
    },
  },
  computed: {
    changes() {
      return variacoesDe(this.result.deltas)
    },
    // Moedas a subir quando entra dinheiro: mais euros, mais moedas (até 14).
    moedas() {
      const d = this.result.deltas || {}
      const ganho = CONTAS.reduce((soma, conta) => soma + Math.max(d[conta] || 0, 0), 0)
      if (ganho <= 0) return []
      const n = Math.min(14, 5 + Math.round(ganho / 150))
      return Array.from({ length: n }, (_, i) => {
        const x = ((i * 37) % 100) / 100
        return {
          left: `${(4 + x * 92).toFixed(1)}%`,
          animationDelay: `${((i * 0.11) % 0.9).toFixed(2)}s`,
          animationDuration: `${(1.6 + ((i * 13) % 7) / 10).toFixed(2)}s`,
          '--rodar': `${((i * 53) % 360) - 180}deg`,
          tamanho: 22 + ((i * 7) % 4) * 6,
        }
      })
    },
  },
  methods: {
    // Variação positiva numa das contas: mostra a moeda ao lado do valor.
    entrouDinheiro(variacao) {
      return CONTAS.includes(variacao.id) && variacao.tom === 'boa'
    },
  },
}
</script>

<style scoped>
/* Resultado da escolha (prancha V4 · 05) */
.feedback {
  position: relative;
  overflow: hidden;
  display: grid;
  gap: var(--espaco-4);
  padding: 28px 30px;
  background: var(--cor-superficie);
  border: var(--borda);
  border-radius: var(--raio);
  box-shadow: var(--sombra);
  animation: chegar 0.4s ease-out;
}

.feedback > * {
  margin: 0;
}

.feedback__rotulo {
  margin-bottom: calc(var(--espaco-4) * -1 + var(--espaco-1));
  font-family: var(--fonte-rotulo);
  font-size: var(--texto-xxs);
  font-weight: var(--peso-forte);
  letter-spacing: var(--espaco-letras);
  text-transform: uppercase;
  color: var(--cor-texto-suave);
}

.feedback__titulo {
  font-size: 1.75rem;
  font-weight: var(--peso-titulo);
}

.feedback__variacoes {
  list-style: none;
  padding: 0;
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(9.5rem, 1fr));
  gap: var(--espaco-3);
}

/* Cada variação é um mosaico com o número grande na cor do efeito */
.feedback__variacoes li {
  display: grid;
  gap: 2px;
  padding: 14px 18px;
  border: 1px solid var(--cor-borda);
  border-radius: var(--raio-m);
  background: var(--cor-vidro);
}

.feedback__variacoes li.positivo {
  border-color: rgba(52, 211, 153, 0.3);
  background: rgba(52, 211, 153, 0.08);
}

.feedback__variacoes li.negativo {
  border-color: rgba(255, 107, 122, 0.3);
  background: var(--cor-negativo-suave);
}

.feedback__nome {
  color: var(--cor-texto-corpo);
  font-size: var(--texto-xs);
}

.feedback__chuva {
  position: absolute;
  inset: 0;
  pointer-events: none;
  z-index: 1;
}

.feedback__moeda {
  position: absolute;
  bottom: -40px;
  animation: moeda-subir 1.8s cubic-bezier(0.2, 0.6, 0.4, 1) both;
}

@keyframes moeda-subir {
  0% {
    opacity: 0;
    transform: translateY(0) rotate(0);
  }
  15% {
    opacity: 1;
  }
  100% {
    opacity: 0;
    transform: translateY(-340px) rotate(var(--rodar));
  }
}

.feedback__icone {
  display: inline-block;
  vertical-align: -4px;
  margin-right: 4px;
}

.feedback__valor {
  font-family: var(--fonte-titulos);
  font-size: 2rem;
  font-weight: var(--peso-titulo);
  line-height: 1.05;
  font-variant-numeric: tabular-nums;
}

.positivo .feedback__valor {
  color: var(--cor-positivo);
}

.negativo .feedback__valor {
  color: var(--cor-negativo);
}

.neutro .feedback__valor {
  color: var(--cor-texto);
}

.feedback__texto {
  color: var(--cor-texto-corpo);
  font-size: 1.0625rem;
  line-height: 1.55;
}

/* Saber mais: caixa azul que abre e fecha */
.feedback__saber {
  padding: 2px 18px;
  border: 1px solid rgba(90, 169, 255, 0.2);
  border-radius: var(--raio-s);
  background: var(--cor-info-suave);
}

.feedback__saber summary {
  min-height: 50px;
  display: flex;
  align-items: center;
  cursor: pointer;
  color: var(--cor-info-texto);
  font-weight: 700;
}

.feedback__saber p {
  margin: 0 0 14px;
  color: var(--cor-texto-corpo);
  line-height: 1.55;
}

@keyframes chegar {
  from {
    opacity: 0;
    transform: translateY(10px);
  }
}
</style>

<template>
  <div
    class="passagem"
    :class="`passagem--${timeScale}`"
    role="dialog"
    aria-modal="true"
    aria-labelledby="passagem-titulo"
    aria-describedby="passagem-resumo"
    @click="fechar"
  >
    <!-- Ecrã de passagem do tempo (D-01: o ritmo também narra). Fecha sozinho, com um clique ou com uma tecla. -->
    <div class="passagem__conteudo">
      <p id="passagem-titulo" class="passagem__duracao">{{ duracao }} depois</p>

      <p class="passagem__idade" aria-hidden="true">
        <span class="passagem__numero">{{ idadeMostrada }}</span>
        <span class="passagem__anos">anos</span>
      </p>

      <div class="passagem__linha" aria-hidden="true">
        <span class="numero">{{ startAge }}</span>
        <span class="passagem__trilho">
          <span class="passagem__progresso" :style="{ width: `${percentagem}%` }"></span>
          <span class="passagem__marco" :style="{ left: `${percentagem}%` }"></span>
        </span>
        <span class="numero">{{ endAge }}</span>
      </div>

      <dl id="passagem-resumo" class="passagem__numeros">
        <div class="passagem__numero-bloco">
          <dt>Entrou</dt>
          <dd class="numero">{{ euros(summary.rendimento) }}</dd>
        </div>
        <div class="passagem__numero-bloco">
          <dt>Gastaste</dt>
          <dd class="numero">{{ euros(summary.gasto) }}</dd>
        </div>
        <div class="passagem__numero-bloco">
          <dt>Guardaste</dt>
          <dd class="numero">{{ euros(summary.poupado) }}</dd>
        </div>
        <div v-if="summary.bemEstar" class="passagem__numero-bloco">
          <dt>Bem-estar</dt>
          <dd class="numero" :class="summary.bemEstar > 0 ? 'positivo' : 'negativo'">{{ variacao(summary.bemEstar) }}</dd>
        </div>
      </dl>
      <p class="visualmente-escondido">Tens agora {{ toAge }} anos.</p>

      <button ref="botao" type="button" class="passagem__continuar" @click.stop="fechar">Continuar</button>
    </div>
  </div>
</template>

<script>
import { formatarEuros, formatarVariacao } from '@/engine/text'
import { textoDuracao } from '@/engine/time'

const DURACAO_CONTAGEM = 1100 // ms da contagem da idade
const FECHA_SOZINHO = 3600 // ms até fechar sem o jogador fazer nada

export default {
  name: 'TimeLapseOverlay',
  props: {
    fromAge: { type: Number, required: true },
    toAge: { type: Number, required: true },
    startAge: { type: Number, default: 16 },
    endAge: { type: Number, default: 35 },
    timeScale: { type: String, default: 'ano', validator: (v) => ['ano', 'mes', 'semana'].includes(v) },
    // Resumo do motor (gameStore.lastLapse): meses, rendimento, gasto, poupado, bemEstar.
    summary: {
      type: Object,
      required: true,
      validator: (s) => typeof s.meses === 'number',
    },
  },
  emits: ['fechar'],
  data() {
    return { idadeMostrada: this.fromAge, fechado: false }
  },
  computed: {
    duracao() {
      return textoDuracao(this.summary.meses)
    },
    percentagem() {
      const total = this.endAge - this.startAge
      return Math.min(100, Math.max(0, ((this.idadeMostrada - this.startAge) / total) * 100))
    },
  },
  mounted() {
    // Na fase de captura da janela: corre antes de qualquer outro ouvinte (ex.: as teclas 1 a 9 das escolhas).
    window.addEventListener('keydown', this.tecla, true)
    this.$refs.botao.focus({ preventScroll: true })
    const semMovimento = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (semMovimento || this.fromAge === this.toAge) this.idadeMostrada = this.toAge
    else this.contar()
    this.temporizador = setTimeout(this.fechar, semMovimento ? 2000 : FECHA_SOZINHO)
  },
  beforeUnmount() {
    window.removeEventListener('keydown', this.tecla, true)
    clearTimeout(this.temporizador)
    cancelAnimationFrame(this.animacao)
  },
  methods: {
    // A idade sobe ano a ano até à nova (ex.: 18 → 19 → 20 → 21).
    contar() {
      const t0 = performance.now()
      const passo = (agora) => {
        const t = Math.min(1, (agora - t0) / DURACAO_CONTAGEM)
        const suave = 1 - Math.pow(1 - t, 2)
        this.idadeMostrada = Math.round(this.fromAge + (this.toAge - this.fromAge) * suave)
        if (t < 1) this.animacao = requestAnimationFrame(passo)
      }
      this.animacao = requestAnimationFrame(passo)
    },
    tecla(evento) {
      // Qualquer tecla fecha (Enter, Espaço, Escape...); o evento não chega às escolhas numeradas.
      evento.preventDefault()
      evento.stopImmediatePropagation()
      this.fechar()
    },
    fechar() {
      if (this.fechado) return
      this.fechado = true
      this.$emit('fechar')
    },
    euros(valor) {
      return formatarEuros(valor)
    },
    variacao(valor) {
      return formatarVariacao(valor, false)
    },
  },
}
</script>

<style scoped>
.passagem {
  --cor-passagem: var(--cor-escala-ano);
  position: fixed;
  inset: 0;
  z-index: 20;
  display: grid;
  place-items: center;
  padding: var(--espaco-5) var(--espaco-4);
  background:
    radial-gradient(900px 500px at 50% 0%, var(--cor-fundo-brilho) 0%, transparent 70%),
    color-mix(in srgb, var(--cor-fundo) 96%, transparent);
  backdrop-filter: blur(6px);
  cursor: pointer;
  animation: aparecer 0.35s ease-out;
}

.passagem--mes {
  --cor-passagem: var(--cor-escala-mes);
}

.passagem--semana {
  --cor-passagem: var(--cor-escala-semana);
}

.passagem__conteudo {
  width: min(100%, 40rem);
  display: grid;
  justify-items: center;
  gap: var(--espaco-5);
  text-align: center;
  animation: subir 0.5s ease-out;
}

.passagem__duracao {
  margin: 0;
  color: var(--cor-passagem);
  font-family: var(--fonte-titulos);
  font-size: var(--texto-l);
  font-weight: var(--peso-forte);
}

.passagem__idade {
  display: flex;
  align-items: baseline;
  gap: var(--espaco-3);
  margin: 0;
  font-family: var(--fonte-titulos);
  line-height: 0.85;
}

.passagem__numero {
  min-width: 2ch;
  color: var(--cor-passagem);
  letter-spacing: -0.04em;
  font-size: clamp(6rem, 4rem + 10vw, 11rem);
  font-weight: var(--peso-titulo);
  font-variant-numeric: tabular-nums;
}

.passagem__anos {
  color: var(--cor-texto-suave);
  font-size: var(--texto-xl);
  font-weight: var(--peso-forte);
}

.passagem__linha {
  display: flex;
  align-items: center;
  gap: var(--espaco-3);
  width: min(100%, 28rem);
  color: var(--cor-texto-suave);
  font-family: var(--fonte-titulos);
  font-weight: var(--peso-forte);
}

.passagem__trilho {
  position: relative;
  flex: 1;
  height: 6px;
  background: rgba(255, 255, 255, 0.08);
  border-radius: var(--raio-total);
}

.passagem__progresso {
  position: absolute;
  left: 0;
  top: 0;
  height: 6px;
  background: var(--cor-passagem);
  border-radius: var(--raio-total);
}

.passagem__marco {
  position: absolute;
  top: -5px;
  width: 16px;
  height: 16px;
  margin-left: -8px;
  border-radius: 50%;
  background: var(--cor-passagem);
  box-shadow: 0 0 0 4px color-mix(in srgb, var(--cor-passagem) 30%, transparent);
}

.passagem__numeros {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: var(--espaco-4) var(--espaco-7);
  margin: var(--espaco-3) 0 0;
  padding-top: var(--espaco-5);
  border-top: var(--borda);
  animation: aparecer 0.4s ease-out 0.8s both;
}

.passagem__numero-bloco dt {
  font-family: var(--fonte-rotulo);
  font-size: var(--texto-xs);
  font-weight: var(--peso-forte);
  letter-spacing: var(--espaco-letras);
  text-transform: uppercase;
  color: var(--cor-texto-suave);
}

.passagem__numero-bloco dd {
  margin: 0;
  font-size: 1.75rem;
  font-weight: var(--peso-forte);
}

.positivo {
  color: var(--cor-positivo);
}

.negativo {
  color: var(--cor-negativo);
}

.passagem__continuar {
  min-height: var(--toque-min);
  padding: 0 var(--espaco-5);
  border: var(--borda);
  border-radius: var(--raio-s);
  background: var(--cor-vidro);
  color: var(--cor-texto);
  font-family: var(--fonte-base);
  font-size: var(--texto-s);
  font-weight: var(--peso-forte);
  cursor: pointer;
}

.passagem__continuar:hover {
  border-color: var(--cor-passagem);
  background: rgba(255, 255, 255, 0.1);
}

@keyframes aparecer {
  from {
    opacity: 0;
  }
  to {
    opacity: 1;
  }
}

@keyframes subir {
  from {
    opacity: 0;
    transform: translateY(12px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}
</style>

<template>
  <div class="capitulo" role="dialog" aria-modal="true" aria-labelledby="capitulo-titulo" @click="fechar">
    <!-- Ecrã de entrada de cada capítulo: o número, o título, a idade e o objetivo -->
    <div class="capitulo__conteudo">
      <CoinFlip :size="84" toss-on-mount class="capitulo__moeda" />
      <p class="capitulo__numero">{{ chapter.n > 0 ? `Capítulo ${chapter.n}` : 'Começa a tua história' }}</p>
      <h2 id="capitulo-titulo" class="capitulo__titulo">{{ chapter.titulo }}</h2>
      <p v-if="chapter.subtitulo" class="capitulo__sub">{{ chapter.subtitulo }}</p>
      <div v-if="chapter.objetivo" class="capitulo__objetivo">
        <span class="capitulo__objetivo-rotulo">Objetivo</span>
        <span>{{ chapter.objetivo.texto }}</span>
      </div>
      <button ref="botao" type="button" class="botao capitulo__comecar" @click.stop="fechar">Começar</button>
    </div>
  </div>
</template>

<script>
import CoinFlip from '@/components/CoinFlip.vue'

const FECHA_SOZINHO = 6000 // ms

export default {
  name: 'ChapterIntro',
  components: { CoinFlip },
  props: {
    // Entrada de rules.json, capitulos: { n, titulo, subtitulo, objetivo }
    chapter: {
      type: Object,
      required: true,
      validator: (c) => typeof c.n === 'number' && Boolean(c.titulo),
    },
  },
  emits: ['fechar'],
  data() {
    return { fechado: false }
  },
  mounted() {
    // Captura na janela: a tecla fecha o ecrã e não chega às escolhas por trás.
    window.addEventListener('keydown', this.tecla, true)
    this.$refs.botao.focus({ preventScroll: true })
    this.temporizador = setTimeout(this.fechar, FECHA_SOZINHO)
  },
  beforeUnmount() {
    window.removeEventListener('keydown', this.tecla, true)
    clearTimeout(this.temporizador)
  },
  methods: {
    tecla(evento) {
      evento.preventDefault()
      evento.stopImmediatePropagation()
      this.fechar()
    },
    fechar() {
      if (this.fechado) return
      this.fechado = true
      this.$emit('fechar')
    },
  },
}
</script>

<style scoped>
.capitulo {
  position: fixed;
  inset: 0;
  z-index: 20;
  display: grid;
  place-items: center;
  padding: var(--espaco-5) var(--espaco-4);
  background:
    radial-gradient(900px 500px at 50% 0%, #3a2a10 0%, transparent 65%),
    linear-gradient(180deg, #0c0e1e 0%, #17173a 60%, #34224f 100%);
  cursor: pointer;
  animation: aparecer 0.4s ease-out;
}

.capitulo__moeda {
  margin-bottom: var(--espaco-4);
}

.capitulo__conteudo {
  width: min(100%, 44rem);
  display: grid;
  justify-items: center;
  gap: var(--espaco-4);
  text-align: center;
}

.capitulo__numero {
  margin: 0;
  padding: 6px 14px;
  border-radius: var(--raio-total);
  background: var(--cor-destaque-suave);
  color: var(--cor-destaque);
  font-size: var(--texto-s);
  font-weight: 700;
  animation: subir 0.6s ease-out both;
}

.capitulo__titulo {
  margin: 0;
  color: var(--cor-destaque);
  font-size: clamp(3rem, 1.5rem + 6vw, 6.5rem);
  line-height: 0.98;
  letter-spacing: -0.03em;
  text-wrap: balance;
  animation: subir 0.6s ease-out 0.15s both;
}

.capitulo__sub {
  margin: 0;
  color: var(--cor-texto-corpo);
  font-size: var(--texto-l);
  animation: subir 0.6s ease-out 0.3s both;
}

.capitulo__objetivo {
  display: grid;
  gap: var(--espaco-1);
  margin-top: var(--espaco-3);
  padding: var(--espaco-4) var(--espaco-5);
  border: var(--borda);
  border-radius: var(--raio);
  background: rgba(23, 26, 46, 0.88);
  box-shadow: var(--sombra);
  color: var(--cor-texto-corpo);
  animation: subir 0.6s ease-out 0.5s both;
}

.capitulo__objetivo-rotulo {
  color: var(--cor-aviso);
  font-family: var(--fonte-rotulo);
  font-size: var(--texto-xs);
  font-weight: var(--peso-forte);
  letter-spacing: var(--espaco-letras);
  text-transform: uppercase;
}

.capitulo__comecar {
  min-width: 14rem;
  margin-top: var(--espaco-4);
  animation: subir 0.6s ease-out 0.65s both;
}

@keyframes aparecer {
  from {
    opacity: 0;
  }
}

@keyframes subir {
  from {
    opacity: 0;
    transform: translateY(14px);
  }
}
</style>

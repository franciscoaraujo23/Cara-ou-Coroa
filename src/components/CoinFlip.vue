<template>
  <!-- Moeda 3D com duas faces: cara (€) e coroa. Gira sozinha como na prancha V4;
       com interactive, um clique lança-a ao ar e mostra o resultado. -->
  <component
    :is="interactive ? 'button' : 'span'"
    :type="interactive ? 'button' : null"
    class="moeda animacao-essencial"
    :class="{ 'moeda--botao': interactive }"
    :style="{ '--tamanho': `${size}px`, '--base': `${base}deg` }"
    :aria-label="interactive ? 'Lançar a moeda' : null"
    :aria-hidden="interactive ? null : 'true'"
    @click="interactive && lancar()"
  >
    <span class="moeda__salto animacao-essencial" :class="{ 'moeda__salto--ar': noAr }">
      <span
        class="moeda__corpo animacao-essencial"
        :class="noAr ? 'moeda__corpo--lancar' : idle && !resultado && !aSegurar ? 'moeda__corpo--girar' : ''"
        :style="noAr ? { '--destino': `${destino}deg` } : null"
        @animationend="aterrar"
      >
        <span v-for="n in camadas" :key="n" class="moeda__borda" :style="{ transform: `translateZ(${(n - (camadas + 1) / 2) * espessura}px)` }"></span>
        <span class="moeda__face moeda__face--cara" :style="{ transform: `translateZ(${meia}px)` }">
          <svg viewBox="0 0 96 96">
            <circle cx="48" cy="48" r="46" fill="#e0a21c" />
            <circle cx="48" cy="48" r="38" fill="#ffc547" />
            <circle cx="48" cy="48" r="38" fill="none" stroke="#ffd98a" stroke-width="2" stroke-dasharray="3 5" />
            <path d="M58 36a14 14 0 1 0 0 24M32 44h20M32 52h20" stroke="#9a6608" stroke-width="5" fill="none" stroke-linecap="round" />
            <ellipse cx="34" cy="26" rx="14" ry="6" fill="#fff" opacity=".28" transform="rotate(-30 34 26)" />
          </svg>
        </span>
        <span class="moeda__face moeda__face--coroa" :style="{ transform: `rotateY(180deg) translateZ(${meia}px)` }">
          <svg viewBox="0 0 96 96">
            <circle cx="48" cy="48" r="46" fill="#e0a21c" />
            <circle cx="48" cy="48" r="38" fill="#ffc547" />
            <circle cx="48" cy="48" r="38" fill="none" stroke="#ffd98a" stroke-width="2" stroke-dasharray="3 5" />
            <path d="M29 60 L31.5 36 L41 47 L48 32 L55 47 L64.5 36 L67 60 Z" fill="#9a6608" />
            <rect x="29" y="62.5" width="38" height="6" rx="3" fill="#9a6608" />
            <circle cx="31.5" cy="34.5" r="3" fill="#9a6608" />
            <circle cx="48" cy="30.5" r="3" fill="#9a6608" />
            <circle cx="64.5" cy="34.5" r="3" fill="#9a6608" />
            <ellipse cx="34" cy="26" rx="14" ry="6" fill="#fff" opacity=".28" transform="rotate(-30 34 26)" />
          </svg>
        </span>
      </span>
    </span>
    <span class="moeda__sombra animacao-essencial" :class="{ 'moeda__sombra--ar': noAr }"></span>
    <span v-if="interactive" class="moeda__resultado" :class="{ 'moeda__resultado--visivel': resultado }" aria-live="polite">{{ resultado }}</span>
  </component>
</template>

<script>
export default {
  name: 'CoinFlip',
  props: {
    size: { type: Number, default: 96 },
    // Com interactive, a moeda é um botão: clicar lança-a ao ar.
    interactive: { type: Boolean, default: false },
    // Gira sozinha enquanto está parada (o giro da prancha V4).
    idle: { type: Boolean, default: true },
    // Lança-se sozinha ao aparecer (ecrã de entrada de capítulo).
    tossOnMount: { type: Boolean, default: false },
  },
  emits: ['resultado'],
  data() {
    // aSegurar: depois de cair, a moeda fica parada um bocado para se ver a face
    return { noAr: false, destino: 0, base: 0, resultado: '', aSegurar: false }
  },
  computed: {
    camadas() {
      return 9
    },
    espessura() {
      return Math.max(0.6, this.size * 0.009)
    },
    meia() {
      return (this.camadas * this.espessura) / 2 + 0.3
    },
  },
  mounted() {
    if (this.tossOnMount) this.temporizadorInicio = setTimeout(() => this.lancar(), 250)
  },
  beforeUnmount() {
    clearTimeout(this.temporizadorInicio)
    clearTimeout(this.temporizador)
  },
  methods: {
    lancar() {
      if (this.noAr) return
      clearTimeout(this.temporizador)
      this.resultado = ''
      const coroa = Math.random() < 0.5
      // Cinco voltas e meia (coroa) ou cinco voltas (cara), a partir da face que está à vista
      this.destino = this.base + 1800 + (coroa ? 180 : 0)
      this.noAr = true
    },
    aterrar(evento) {
      if (!this.noAr || evento.animationName.indexOf('lancar') === -1) return
      this.base = this.destino % 360
      this.noAr = false
      const coroa = this.base === 180
      this.resultado = coroa ? 'Coroa!' : 'Cara!'
      this.$emit('resultado', coroa ? 'coroa' : 'cara')
      this.aSegurar = true
      this.temporizador = setTimeout(() => {
        this.resultado = ''
        this.temporizador = setTimeout(() => {
          this.aSegurar = false
        }, 600)
      }, 1800)
    },
  },
}
</script>

<style scoped>
.moeda {
  position: relative;
  display: inline-grid;
  place-items: center;
  width: var(--tamanho);
  height: var(--tamanho);
  padding: 0;
  border: none;
  background: none;
  perspective: calc(var(--tamanho) * 6);
}

.moeda--botao {
  cursor: pointer;
  border-radius: 50%;
}

.moeda--botao:hover .moeda__corpo--girar {
  animation-duration: 1.4s;
}

.moeda__salto {
  display: block;
  width: 100%;
  height: 100%;
  transform-style: preserve-3d;
}

.moeda__corpo {
  position: relative;
  display: block;
  width: 100%;
  height: 100%;
  transform-style: preserve-3d;
  transform: rotateY(var(--base));
}

.moeda__face,
.moeda__borda {
  position: absolute;
  inset: 0;
  border-radius: 50%;
  backface-visibility: hidden;
}

.moeda__face svg {
  display: block;
  width: 100%;
  height: 100%;
}

/* A espessura: discos mais escuros empilhados entre as duas faces */
.moeda__borda {
  backface-visibility: visible;
  background: repeating-conic-gradient(#b07a10 0 6deg, #c98d14 6deg 12deg);
}

/* Giro da prancha V4: meia volta, pausa, outra meia volta */
.moeda__corpo--girar {
  animation: moeda-girar 3.2s ease-in-out infinite;
}

@keyframes moeda-girar {
  0%,
  8% {
    transform: rotateY(var(--base));
  }
  45%,
  55% {
    transform: rotateY(calc(var(--base) + 180deg));
  }
  92%,
  100% {
    transform: rotateY(calc(var(--base) + 360deg));
  }
}

/* Lançamento: sobe, gira muitas vezes e cai */
.moeda__corpo--lancar {
  animation: moeda-lancar 1.15s cubic-bezier(0.25, 0.6, 0.35, 1) forwards;
}

@keyframes moeda-lancar {
  from {
    transform: rotateY(var(--base));
  }
  to {
    transform: rotateY(var(--destino));
  }
}

.moeda__salto--ar {
  animation: moeda-salto 1.15s ease-in-out;
}

@keyframes moeda-salto {
  0% {
    transform: translateY(0) scale(1);
  }
  45% {
    transform: translateY(calc(var(--tamanho) * -1.4)) scale(1.12);
  }
  85% {
    transform: translateY(0) scale(1);
  }
  92% {
    transform: translateY(calc(var(--tamanho) * -0.08));
  }
  100% {
    transform: translateY(0);
  }
}

.moeda__sombra {
  position: absolute;
  left: 18%;
  right: 18%;
  bottom: calc(var(--tamanho) * -0.16);
  height: calc(var(--tamanho) * 0.1);
  border-radius: 50%;
  background: rgba(0, 0, 0, 0.35);
  filter: blur(4px);
  pointer-events: none;
}

.moeda__sombra--ar {
  animation: moeda-sombra 1.15s ease-in-out;
}

@keyframes moeda-sombra {
  45% {
    transform: scale(0.45);
    opacity: 0.35;
  }
}

.moeda__resultado {
  position: absolute;
  top: 50%;
  left: calc(100% + 14px);
  padding: 4px 12px;
  border-radius: var(--raio-total);
  background: var(--cor-destaque);
  color: var(--cor-destaque-texto);
  font-family: var(--fonte-titulos);
  font-size: 0.9375rem;
  font-weight: 800;
  white-space: nowrap;
  opacity: 0;
  transform: translate(-6px, -50%);
  transition: opacity 0.25s ease, transform 0.25s ease;
  pointer-events: none;
}

.moeda__resultado--visivel {
  opacity: 1;
  transform: translate(0, -50%);
}

.moeda__resultado:empty {
  display: none;
}
</style>

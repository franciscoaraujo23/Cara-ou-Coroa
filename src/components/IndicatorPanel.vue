<template>
  <section class="indicadores" aria-label="Os teus indicadores">
    <dl class="indicadores__lista">
      <div
        v-for="item in items"
        :key="item.id"
        class="indicador"
        :class="[`indicador--${item.tone}`, `indicador--${item.id}`, { 'indicador--medidor': item.meter !== undefined }]"
      >
        <dt class="indicador__nome">
          <GameIcon v-if="icones[item.id]" :name="icones[item.id]" :size="16" class="indicador__icone" />
          <template v-if="item.short">
            <span class="indicador__nome-longo">{{ item.label }}</span>
            <span class="indicador__nome-curto" aria-hidden="true">{{ item.short }}</span>
          </template>
          <template v-else>{{ item.label }}</template>
        </dt>
        <dd
          class="indicador__valor"
          :class="variacoes[item.id] ? (variacoes[item.id].valor > 0 ? 'indicador__valor--sobe' : 'indicador__valor--desce') : ''"
        >
          <span>{{ valorMostrado(item) }}</span>
          <!-- Variação da última mudança: aparece e desaparece sozinha -->
          <span
            v-if="variacoes[item.id]"
            :key="variacoes[item.id].chave"
            class="indicador__delta"
            :class="variacoes[item.id].valor > 0 ? 'indicador__delta--sobe' : 'indicador__delta--desce'"
            aria-hidden="true"
          >{{ textoVariacao(item, variacoes[item.id].valor) }}</span>
        </dd>
        <dd v-if="item.meter !== undefined" class="indicador__medidor" aria-hidden="true">
          <span v-for="n in 10" :key="n" class="segmento" :class="segmento(medidorMostrado(item), n)"></span>
        </dd>
        <dd v-if="item.detail" class="indicador__detalhe">{{ item.detail }}</dd>
      </div>
    </dl>
  </section>
</template>

<script>
import { formatarEuros, formatarVariacao } from '@/engine/text'
import GameIcon from '@/components/GameIcon.vue'

// Ícone de cada indicador (prancha V4): moeda na conta, escudo no fundo, coração no bem-estar.
const ICONES = { conta: 'moeda', fundo: 'escudo', investimentos: 'sobe', patrimonio: 'moeda', bemestar: 'coracao', literacia: 'livro' }

const DURACAO = 700 // ms da contagem até ao valor novo
const TEMPO_VARIACAO = 2600 // ms que a variação fica à vista

export default {
  name: 'IndicatorPanel',
  components: { GameIcon },
  props: {
    // Cada item: { id, label, short, value, raw, format ('euros' | 'numero'), detail, tone, meter (0 a 100) }
    // Com `raw`, o valor anima até ao número novo e mostra a variação; sem `raw`, mostra `value` tal como vem.
    items: {
      type: Array,
      required: true,
      validator: (lista) => lista.every((i) => i.id && i.label && i.value !== undefined),
    },
  },
  data() {
    // alvos: último valor recebido; animacoes e temporizadores: o que está a correr, para se poder cancelar.
    return { mostrados: {}, variacoes: {}, alvos: {}, animacoes: {}, temporizadores: {}, icones: ICONES }
  },
  watch: {
    items: {
      handler(novos) {
        for (const item of novos) {
          if (typeof item.raw !== 'number') continue
          const atual = this.mostrados[item.id]
          if (atual === undefined) this.mostrados[item.id] = item.raw
          else if (Math.round(item.raw * 100) !== Math.round((this.alvos[item.id] ?? atual) * 100)) this.animar(item.id, item.raw)
          this.alvos[item.id] = item.raw
        }
      },
      immediate: true,
      deep: true,
    },
  },
  beforeUnmount() {
    Object.values(this.animacoes).forEach((id) => cancelAnimationFrame(id))
    Object.values(this.temporizadores).forEach((id) => clearTimeout(id))
  },
  methods: {
    animar(id, destino) {
      const inicio = this.mostrados[id]
      const anterior = this.alvos[id] ?? inicio
      this.variacoes[id] = { valor: destino - anterior, chave: Date.now() }
      clearTimeout(this.temporizadores[id])
      this.temporizadores[id] = setTimeout(() => {
        this.variacoes[id] = null
      }, TEMPO_VARIACAO)

      cancelAnimationFrame(this.animacoes[id])
      const semMovimento = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches
      if (semMovimento || typeof requestAnimationFrame !== 'function') {
        this.mostrados[id] = destino
        return
      }
      const t0 = performance.now()
      const passo = (agora) => {
        const t = Math.min(1, (agora - t0) / DURACAO)
        const suave = 1 - Math.pow(1 - t, 3) // abranda no fim
        this.mostrados[id] = inicio + (destino - inicio) * suave
        if (t < 1) this.animacoes[id] = requestAnimationFrame(passo)
      }
      this.animacoes[id] = requestAnimationFrame(passo)
    },
    valorMostrado(item) {
      if (typeof item.raw !== 'number') return item.value
      const v = this.mostrados[item.id] ?? item.raw
      return item.format === 'euros' ? formatarEuros(v) : String(Math.round(v))
    },
    medidorMostrado(item) {
      return typeof item.raw === 'number' ? this.mostrados[item.id] ?? item.meter : item.meter
    },
    textoVariacao(item, valor) {
      return formatarVariacao(valor, item.format === 'euros')
    },
    // Barra segmentada (10 partes): cheia, meio cheia ou vazia.
    segmento(valor, n) {
      const cheio = valor / 10
      if (n <= Math.floor(cheio)) return 'segmento--cheio'
      if (n - cheio < 1 && n - cheio > 0.25) return 'segmento--meio'
      return ''
    },
  },
}
</script>

<style scoped>
/* ---------- Telemóvel: 4 colunas de valores + bem-estar numa linha inteira ---------- */
.indicadores__lista {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: var(--espaco-2) var(--espaco-3);
  margin: 0;
}

.indicador {
  min-width: 0;
}

.indicador__nome {
  display: flex;
  align-items: center;
  gap: 6px;
  font-family: var(--fonte-rotulo);
  font-size: var(--texto-xxs);
  font-weight: var(--peso-forte);
  letter-spacing: var(--espaco-letras);
  text-transform: uppercase;
  color: var(--cor-texto-suave);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.indicador__nome-longo {
  display: none;
}

.indicador__valor {
  margin: 0;
  font-family: var(--fonte-titulos);
  font-size: 1.1875rem;
  font-weight: 700;
  line-height: 1.2;
  font-variant-numeric: tabular-nums;
  white-space: nowrap;
}

.indicador__detalhe {
  margin: 0;
  font-size: var(--texto-xxs);
  color: var(--cor-texto-suave);
  white-space: nowrap;
}

.indicador__valor {
  display: flex;
  align-items: baseline;
  gap: var(--espaco-2);
}

/* Variação: sobe um pouco e desaparece */
.indicador__delta {
  font-size: var(--texto-xs);
  font-weight: var(--peso-forte);
  animation: variacao 2.6s ease-out forwards;
}

.indicador__delta--sobe {
  color: var(--cor-positivo);
}

.indicador__delta--desce {
  color: var(--cor-negativo);
}

@keyframes variacao {
  0% {
    opacity: 0;
    transform: translateY(6px);
  }
  12% {
    opacity: 1;
    transform: translateY(0);
  }
  75% {
    opacity: 1;
  }
  100% {
    opacity: 0;
    transform: translateY(-4px);
  }
}

/* No telemóvel não há espaço ao lado do número: o valor brilha na cor da mudança
   e o número da variação só aparece no bem-estar, que tem a linha toda */
@media (max-width: 63.99rem) {
  .indicador:not(.indicador--medidor) .indicador__delta {
    display: none;
  }

  .indicador__valor--sobe > span:first-child {
    animation: brilho-sobe 2s ease-out;
  }

  .indicador__valor--desce > span:first-child {
    animation: brilho-desce 2s ease-out;
  }
}

@keyframes brilho-sobe {
  0%,
  40% {
    color: var(--cor-positivo);
  }
}

@keyframes brilho-desce {
  0%,
  40% {
    color: var(--cor-negativo);
  }
}

.indicador.indicador--positivo .indicador__valor {
  color: var(--cor-positivo);
}

.indicador.indicador--negativo .indicador__valor {
  color: var(--cor-negativo);
}

/* Bem-estar: rótulo, barra segmentada e número na mesma linha */
.indicador--medidor {
  grid-column: 1 / -1;
  display: flex;
  align-items: center;
  gap: var(--espaco-3);
}

.indicador--medidor .indicador__valor {
  order: 3;
  font-size: 1.0625rem;
  min-width: 2ch;
  text-align: right;
}

.indicador__medidor {
  flex: 1;
  display: grid;
  grid-template-columns: repeat(10, minmax(0, 1fr));
  gap: 3px;
  margin: 0;
}

.indicador {
  --cor-medidor: var(--cor-destaque);
}

.indicador--bemestar {
  --cor-medidor: var(--cor-bemestar);
}

.indicador--literacia {
  --cor-medidor: var(--cor-literacia);
}

.indicador--conta .indicador__valor,
.indicador--patrimonio .indicador__valor {
  color: var(--cor-destaque);
}

.indicador--fundo .indicador__valor {
  color: var(--cor-info-texto);
}

.indicador__icone {
  color: var(--cor-texto-suave);
}

.segmento {
  height: 6px;
  border-radius: var(--raio-total);
  background: rgba(255, 255, 255, 0.1);
  transition: background-color 0.3s ease;
}

.segmento--meio {
  background: color-mix(in srgb, var(--cor-medidor) 45%, transparent);
}

.segmento--cheio {
  background: var(--cor-medidor);
}

/* ---------- Computador: lista vertical na coluna lateral (D-12) ---------- */
@media (min-width: 64rem) {
  .indicadores__lista {
    grid-template-columns: 1fr;
    gap: var(--espaco-4);
  }

  .indicador__nome {
    font-size: var(--texto-xs);
    white-space: normal;
  }

  .indicador__nome-longo {
    display: inline;
  }

  .indicador__nome-curto {
    display: none;
  }

  .indicador__valor {
    font-size: 1.875rem;
    line-height: 1.1;
  }

  .indicador__detalhe {
    font-size: var(--texto-xs);
  }

  .indicador--medidor {
    display: grid;
    grid-template-columns: 1fr auto;
    grid-template-areas:
      'nome valor'
      'medidor medidor';
    row-gap: var(--espaco-2);
    padding-top: var(--espaco-4);
    border-top: var(--borda);
  }

  .indicador--medidor .indicador__nome {
    grid-area: nome;
  }

  .indicador--medidor .indicador__valor {
    grid-area: valor;
    font-size: 1.375rem;
  }

  .indicador__medidor {
    grid-area: medidor;
    gap: 4px;
  }

  .segmento {
    height: 8px;
  }
}
</style>

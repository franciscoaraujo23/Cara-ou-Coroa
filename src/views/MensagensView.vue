<template>
  <section class="mensagens" :class="{ 'mensagens--conversa': mostrarConversa }" aria-labelledby="mensagens-titulo">
    <h2 id="mensagens-titulo" class="mensagens__titulo">Mensagens</h2>

    <EmptyState v-if="!conversas.length" text="Ainda ninguém te escreveu." />

    <div v-else class="caixa">
      <!-- Lista de conversas: uma por voz, a mais recente primeiro -->
      <ul class="contactos" aria-label="Conversas">
        <li v-for="c in conversas" :key="c.voz.id">
          <button
            type="button"
            class="contacto"
            :class="{ 'contacto--ativo': c.voz.id === vozAtiva }"
            :aria-current="c.voz.id === vozAtiva ? 'true' : null"
            :style="{ '--cor-voz': c.voz.cor }"
            @click="abrir(c.voz.id)"
          >
            <CharacterAvatar :who="c.voz.id" :initials="c.voz.iniciais" :size="44" class="contacto__avatar" />
            <span class="contacto__corpo">
              <span class="contacto__linha">
                <span class="contacto__nome">{{ c.voz.nome }}</span>
                <span class="contacto__idade">aos {{ c.ultima.age }}</span>
              </span>
              <span class="contacto__ultima">{{ c.ultima.text }}</span>
            </span>
          </button>
        </li>
      </ul>

      <!-- Conversa aberta -->
      <div v-if="conversaAtiva" class="conversa" :style="{ '--cor-voz': conversaAtiva.voz.cor }">
        <header class="conversa__topo">
          <button type="button" class="conversa__voltar" @click="mostrarConversa = false">
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 6l-6 6 6 6" /></svg>
            <span class="visualmente-escondido">Voltar às conversas</span>
          </button>
          <CharacterAvatar :who="conversaAtiva.voz.id" :initials="conversaAtiva.voz.iniciais" :size="44" class="conversa__avatar" />
          <span class="conversa__quem">
            <span class="conversa__nome">{{ conversaAtiva.voz.nome }}</span>
            <span class="conversa__canal">{{ conversaAtiva.voz.canal }}</span>
          </span>
        </header>

        <ol class="conversa__fio" :class="`conversa__fio--${conversaAtiva.voz.estilo || 'conversa'}`">
          <template v-for="(m, i) in conversaAtiva.mensagens" :key="i">
            <li v-if="i === 0 || m.age !== conversaAtiva.mensagens[i - 1].age" class="conversa__data" aria-hidden="true">
              <span>{{ m.age }} anos</span>
            </li>
            <li class="bolha">
              <p class="bolha__texto">{{ m.text }}</p>
              <span class="bolha__quando">aos {{ m.age }}</span>
            </li>
          </template>
        </ol>
      </div>
    </div>
  </section>
</template>

<script>
import { mapStores } from 'pinia'
import { useGameStore } from '@/stores/game'
import EmptyState from '@/components/EmptyState.vue'
import CharacterAvatar from '@/components/CharacterAvatar.vue'

export default {
  name: 'MensagensView',
  components: { EmptyState, CharacterAvatar },
  data() {
    // No telemóvel: false mostra a lista de conversas, true mostra a conversa aberta.
    return { vozEscolhida: null, mostrarConversa: false }
  },
  computed: {
    ...mapStores(useGameStore),
    // Uma conversa por voz, com as mensagens por ordem; a mais recente fica em cima.
    conversas() {
      const porVoz = new Map()
      this.gameStore.inbox.forEach((m, indice) => {
        const voz = this.gameStore.voices.find((v) => v.id === m.voice)
        if (!voz) return
        if (!porVoz.has(voz.id)) porVoz.set(voz.id, { voz, mensagens: [], ordem: 0 })
        const conversa = porVoz.get(voz.id)
        conversa.mensagens.push(m)
        conversa.ordem = indice
      })
      return [...porVoz.values()]
        .sort((a, b) => b.ordem - a.ordem)
        .map((c) => ({ ...c, ultima: c.mensagens[c.mensagens.length - 1] }))
    },
    vozAtiva() {
      return this.vozEscolhida || (this.conversas[0] && this.conversas[0].voz.id) || null
    },
    conversaAtiva() {
      return this.conversas.find((c) => c.voz.id === this.vozAtiva) || null
    },
  },
  watch: {
    // Ao abrir este separador (ou se chegar uma mensagem com ele aberto), fica tudo lido.
    'gameStore.inbox.length': {
      handler() {
        this.gameStore.markMessagesRead()
      },
      immediate: true,
    },
  },
  methods: {
    abrir(vozId) {
      this.vozEscolhida = vozId
      this.mostrarConversa = true
    },
  },
}
</script>

<style scoped>
.mensagens {
  display: grid;
  gap: var(--espaco-4);
}

.mensagens__titulo {
  margin: 0;
  font-size: 2.25rem;
}

.caixa {
  display: grid;
  background: var(--cor-superficie);
  border: var(--borda);
  border-radius: var(--raio);
  box-shadow: var(--sombra);
  overflow: hidden;
}

/* ---------- Lista de conversas ---------- */
.contactos {
  margin: 0;
  padding: 0;
  list-style: none;
}

.contacto {
  width: 100%;
  display: flex;
  align-items: center;
  gap: var(--espaco-3);
  min-height: 68px;
  padding: var(--espaco-3) var(--espaco-4);
  border: none;
  border-bottom: var(--borda);
  background: transparent;
  color: var(--cor-texto);
  font: inherit;
  text-align: left;
  cursor: pointer;
}

.contacto:hover {
  background: var(--cor-vidro);
}

.contacto--ativo {
  background: color-mix(in srgb, var(--cor-voz) 12%, transparent);
  box-shadow: inset 3px 0 0 var(--cor-voz);
}

.contacto__avatar,
.conversa__avatar {
  box-shadow: 0 0 0 2px var(--cor-voz);
}

.contacto__corpo {
  min-width: 0;
  flex: 1;
  display: grid;
}

.contacto__linha {
  display: flex;
  justify-content: space-between;
  gap: var(--espaco-2);
}

.contacto__nome {
  color: var(--cor-voz);
  font-size: var(--texto-s);
  font-weight: 700;
}

.contacto__idade {
  flex: none;
  color: var(--cor-texto-suave);
  font-size: var(--texto-xs);
}

.contacto__ultima {
  overflow: hidden;
  color: var(--cor-texto-suave);
  font-size: var(--texto-s);
  white-space: nowrap;
  text-overflow: ellipsis;
}

/* ---------- Conversa ---------- */
.conversa {
  display: none;
  flex-direction: column;
  min-height: 24rem;
  background: var(--cor-superficie-funda);
}

.conversa__topo {
  display: flex;
  align-items: center;
  gap: var(--espaco-3);
  padding: var(--espaco-3) var(--espaco-4);
  background: var(--cor-superficie);
  border-bottom: var(--borda);
}

.conversa__voltar {
  display: grid;
  place-items: center;
  width: 40px;
  height: 40px;
  margin-left: calc(var(--espaco-2) * -1);
  border: none;
  border-radius: var(--raio-total);
  background: transparent;
  color: var(--cor-texto);
  cursor: pointer;
}

.conversa__voltar svg {
  width: 22px;
  height: 22px;
  fill: none;
  stroke: currentColor;
  stroke-width: 2;
  stroke-linecap: round;
  stroke-linejoin: round;
}

.conversa__quem {
  display: grid;
}

.conversa__nome {
  color: var(--cor-voz);
  font-family: var(--fonte-titulos);
  font-size: 1.25rem;
  font-weight: var(--peso-titulo);
}

.conversa__canal {
  color: var(--cor-texto-suave);
  font-size: var(--texto-xs);
}

.conversa__fio {
  display: flex;
  flex-direction: column;
  gap: var(--espaco-3);
  margin: 0;
  padding: var(--espaco-5) var(--espaco-4);
  list-style: none;
}

/* Separador de idade, como as datas numa app de mensagens */
.conversa__data {
  align-self: center;
  padding: 2px var(--espaco-3);
  border-radius: var(--raio-total);
  background: var(--cor-superficie);
  color: var(--cor-texto-suave);
  font-family: var(--fonte-rotulo);
  font-size: var(--texto-xs);
  font-weight: var(--peso-forte);
  letter-spacing: var(--espaco-letras);
  text-transform: uppercase;
}

.bolha {
  align-self: flex-start;
  max-width: min(100%, 32rem);
  padding: var(--espaco-3) var(--espaco-4) var(--espaco-2);
  border-radius: 4px 16px 16px 16px;
  background: color-mix(in srgb, var(--cor-voz) 16%, var(--cor-superficie));
}

.bolha__texto {
  margin: 0 0 var(--espaco-1);
  color: var(--cor-texto);
  font-size: var(--texto-m);
  line-height: 1.5;
}

.bolha__quando {
  display: block;
  color: var(--cor-texto-suave);
  font-size: var(--texto-xxs);
  text-align: right;
}

/* Cada canal com o seu tom: fala ao jantar em itálico, manchete em letra de jornal */
.conversa__fio--conversa .bolha__texto {
  font-style: italic;
}

.conversa__fio--manchete .bolha {
  border-radius: var(--raio-m);
  background: #fbf8f1;
}

.conversa__fio--manchete .bolha__texto {
  color: #1d1a2b;
}

.conversa__fio--manchete .bolha__quando {
  color: #6b6478;
}

.conversa__fio--manchete .bolha__texto {
  font-family: var(--fonte-titulos);
  font-size: 1.375rem;
  font-weight: var(--peso-titulo);
  line-height: 1.1;
}

.conversa__fio--balcao .bolha,
.conversa__fio--publicacao .bolha {
  border-radius: var(--raio);
  border: 1px solid var(--cor-borda-forte);
  background: var(--cor-superficie);
}

/* ---------- Telemóvel: lista OU conversa ---------- */
.mensagens--conversa .contactos {
  display: none;
}

.mensagens--conversa .conversa {
  display: flex;
}

/* ---------- Computador: lista e conversa lado a lado ---------- */
@media (min-width: 64rem) {
  .mensagens {
    padding-top: var(--espaco-2);
  }

  .mensagens__titulo {
    font-size: var(--texto-cena);
  }

  .caixa {
    grid-template-columns: 17rem minmax(0, 1fr);
    min-height: 30rem;
  }

  .contactos,
  .mensagens--conversa .contactos {
    display: block;
    border-right: var(--borda);
  }

  .conversa,
  .mensagens--conversa .conversa {
    display: flex;
  }

  .conversa__voltar {
    display: none;
  }
}
</style>

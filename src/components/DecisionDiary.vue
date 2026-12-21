<template>
  <dialog ref="janela" class="diario" aria-labelledby="diario-titulo" @close="$emit('fechar')" @click="cliqueFora">
    <div class="diario__caixa">
      <header class="diario__topo">
        <h2 id="diario-titulo" class="diario__titulo">O teu diário</h2>
        <button type="button" class="diario__fechar" @click="fechar">
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" /></svg>
          <span class="visualmente-escondido">Fechar o diário</span>
        </button>
      </header>

      <p v-if="!entries.length" class="diario__vazio">Ainda não tomaste nenhuma decisão.</p>

      <DiaryList :entries="entries" />
    </div>
  </dialog>
</template>

<script>
import DiaryList from '@/components/DiaryList.vue'

export default {
  name: 'DecisionDiary',
  components: { DiaryList },
  props: {
    open: { type: Boolean, default: false },
    // Entradas já preparadas: { idade, capitulo, cena, escolha, voz, variacoes }
    entries: { type: Array, required: true },
  },
  emits: ['fechar'],
  watch: {
    open: {
      handler(aberto) {
        this.$nextTick(() => {
          const janela = this.$refs.janela
          if (!janela || typeof janela.showModal !== 'function') return
          if (aberto && !janela.open) janela.showModal()
          if (!aberto && janela.open) janela.close()
        })
      },
      immediate: true,
    },
  },
  methods: {
    fechar() {
      this.$refs.janela.close()
    },
    // Clicar no fundo escuro (fora da caixa) também fecha.
    cliqueFora(evento) {
      if (evento.target === this.$refs.janela) this.fechar()
    },
  },
}
</script>

<style scoped>
.diario {
  width: min(100% - 2rem, 44rem);
  max-height: min(100dvh - 4rem, 48rem);
  padding: 0;
  border: var(--borda);
  border-radius: var(--raio);
  background: var(--cor-painel);
  color: var(--cor-texto);
}

.diario::backdrop {
  background: rgb(4 10 20 / 0.75);
  backdrop-filter: blur(4px);
}

.diario__caixa {
  padding: var(--espaco-5);
}

.diario__topo {
  position: sticky;
  top: calc(var(--espaco-5) * -1);
  z-index: 1;
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin: calc(var(--espaco-5) * -1) calc(var(--espaco-5) * -1) var(--espaco-4);
  padding: var(--espaco-4) var(--espaco-5);
  background: var(--cor-painel);
  border-bottom: var(--borda);
}

.diario__titulo {
  margin: 0;
  font-size: 2rem;
}

.diario__fechar {
  display: grid;
  place-items: center;
  width: 44px;
  height: 44px;
  border: none;
  border-radius: var(--raio-total);
  background: transparent;
  color: var(--cor-texto-suave);
  cursor: pointer;
}

.diario__fechar:hover {
  background: var(--cor-superficie);
  color: var(--cor-texto);
}

.diario__fechar svg {
  width: 22px;
  height: 22px;
  fill: none;
  stroke: currentColor;
  stroke-width: 2;
  stroke-linecap: round;
}

.diario__vazio {
  color: var(--cor-texto-suave);
}

</style>

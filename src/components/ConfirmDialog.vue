<template>
  <div class="confirmar" @click.self="$emit('cancelar')">
    <!-- Pergunta de confirmação na própria interface (sem confirm() do browser) -->
    <div class="confirmar__caixa" role="alertdialog" aria-modal="true" aria-labelledby="confirmar-titulo" aria-describedby="confirmar-texto">
      <h2 id="confirmar-titulo" class="confirmar__titulo">{{ title }}</h2>
      <p v-if="text" id="confirmar-texto" class="confirmar__texto">{{ text }}</p>
      <div class="confirmar__botoes">
        <button ref="ficar" type="button" class="botao" @click="$emit('cancelar')">{{ cancelLabel }}</button>
        <button type="button" class="botao botao--secundario" @click="$emit('confirmar')">{{ confirmLabel }}</button>
      </div>
    </div>
  </div>
</template>

<script>
export default {
  name: 'ConfirmDialog',
  props: {
    title: { type: String, required: true, validator: (v) => v.trim().length > 0 },
    text: { type: String, default: '' },
    confirmLabel: { type: String, default: 'Confirmar' },
    cancelLabel: { type: String, default: 'Cancelar' },
  },
  emits: ['confirmar', 'cancelar'],
  mounted() {
    // Captura na janela: as teclas não chegam ao ecrã por trás (as teclas 1 a 9 escolhem opções)
    window.addEventListener('keydown', this.tecla, true)
    // O foco começa na opção segura
    this.$refs.ficar.focus({ preventScroll: true })
  },
  beforeUnmount() {
    window.removeEventListener('keydown', this.tecla, true)
  },
  methods: {
    tecla(evento) {
      // Tab e Enter continuam a funcionar nos botões do diálogo
      evento.stopImmediatePropagation()
      if (evento.key === 'Escape') {
        evento.preventDefault()
        this.$emit('cancelar')
      }
    },
  },
}
</script>

<style scoped>
.confirmar {
  position: fixed;
  inset: 0;
  z-index: 30;
  display: grid;
  place-items: center;
  padding: var(--espaco-4);
  background: rgba(8, 9, 20, 0.72);
  backdrop-filter: blur(4px);
}

.confirmar__caixa {
  width: min(100%, 28rem);
  display: grid;
  gap: var(--espaco-4);
  padding: var(--espaco-6);
  background: var(--cor-superficie);
  border: var(--borda);
  border-radius: var(--raio);
  box-shadow: var(--sombra);
}

.confirmar__titulo {
  margin: 0;
  font-size: var(--texto-l);
}

.confirmar__texto {
  margin: 0;
  color: var(--cor-texto-corpo);
}

.confirmar__botoes {
  display: flex;
  flex-wrap: wrap;
  gap: var(--espaco-3);
  margin-top: var(--espaco-2);
}
</style>

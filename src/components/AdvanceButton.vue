<template>
  <div class="avancar">
    <button type="button" class="avancar__botao" :disabled="disabled" :aria-describedby="hint ? 'dica-avancar' : null" @click="$emit('avancar')">
      {{ label }}
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
        <path d="M5 12h14M13 6l6 6-6 6" />
      </svg>
    </button>
    <p v-if="hint" id="dica-avancar" class="avancar__dica">{{ hint }}</p>
  </div>
</template>

<script>
export default {
  name: 'AdvanceButton',
  props: {
    // O texto vem do campo advance do nó (D-25): o jogador não escolhe o salto.
    label: { type: String, required: true },
    disabled: { type: Boolean, default: false },
    hint: { type: String, default: '' },
  },
  emits: ['avancar'],
}
</script>

<style scoped>
.avancar {
  display: grid;
  gap: var(--espaco-1);
}

.avancar__botao {
  width: 100%;
  min-height: 56px;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: var(--espaco-3);
  border: 1px solid var(--cor-destaque);
  border-radius: var(--raio-s);
  background: var(--cor-destaque);
  color: var(--cor-destaque-texto);
  font-family: var(--fonte-base);
  font-size: 1.0625rem;
  font-weight: 700;
  box-shadow: var(--cor-brilho-destaque);
  cursor: pointer;
  transition: background-color 0.15s ease, border-color 0.15s ease;
}

.avancar__botao:hover:not(:disabled) {
  background: var(--cor-destaque-forte);
  border-color: var(--cor-destaque-forte);
}

.avancar__botao:hover:not(:disabled) svg {
  transform: translateX(3px);
}

.avancar__botao svg {
  transition: transform 0.15s ease;
}

/* Enquanto há uma decisão por tomar, o tempo não passa */
.avancar__botao:disabled {
  box-shadow: none;
  background: rgba(14, 16, 32, 0.9);
  border-color: var(--cor-borda-forte);
  color: var(--cor-texto-desativado);
  cursor: not-allowed;
}

.avancar__dica {
  margin: 0;
  text-align: center;
  font-size: var(--texto-xs);
  color: var(--cor-texto-suave);
}
</style>

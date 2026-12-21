<template>
  <section class="escolhas" aria-labelledby="titulo-escolhas">
    <h3 id="titulo-escolhas" class="escolhas__titulo">O que fazes?</h3>
    <ol class="escolhas__lista cascata">
      <li v-for="(choice, i) in choices" :key="choice.id" :style="{ '--i': i + 4 }">
        <button type="button" class="escolha" :disabled="disabled" :aria-keyshortcuts="i < 9 ? String(i + 1) : null" @click="escolher(choice.id)">
          <span class="escolha__numero" aria-hidden="true">{{ i + 1 }}</span>
          <span class="escolha__texto">{{ choice.label }}</span>
          <!-- Quem apoia esta opção (campo voice da escolha): o conflito entre vozes fica à vista -->
          <span v-if="vozDe(choice)" class="escolha__voz" :style="{ '--cor-voz': vozDe(choice).cor }">
            <span class="escolha__voz-nome" aria-hidden="true">{{ vozDe(choice).nome }}</span>
            <span class="escolha__voz-avatar" aria-hidden="true">
              <CharacterAvatar :who="vozDe(choice).id" :initials="vozDe(choice).iniciais" :size="26" />
              <span class="escolha__voz-iniciais">{{ vozDe(choice).iniciais }}</span>
            </span>
            <span class="visualmente-escondido">(apoiado por {{ vozDe(choice).nome }})</span>
          </span>
        </button>
      </li>
    </ol>
    <p v-if="choices.length > 1 && choices.length < 10" class="escolhas__dica">
      Também podes carregar nas teclas 1 a {{ choices.length }}.
    </p>
  </section>
</template>

<script>
import CharacterAvatar from '@/components/CharacterAvatar.vue'

// Teclas ignoradas quando o foco está num campo onde se escreve.
const CAMPOS = ['INPUT', 'TEXTAREA', 'SELECT']

export default {
  name: 'ChoiceCard',
  components: { CharacterAvatar },
  props: {
    choices: {
      type: Array,
      required: true,
      validator: (lista) => lista.every((c) => c.id && c.label),
    },
    disabled: { type: Boolean, default: false },
    // Vozes do voices.json, para mostrar quem apoia cada escolha (D-02).
    voices: { type: Array, default: () => [] },
  },
  emits: ['escolher-opcao'],
  mounted() {
    document.addEventListener('keydown', this.teclaCarregada)
  },
  unmounted() {
    document.removeEventListener('keydown', this.teclaCarregada)
  },
  methods: {
    vozDe(choice) {
      return choice.voice ? this.voices.find((v) => v.id === choice.voice) || null : null
    },
    // O componente só comunica a escolha; é a página que chama a store.
    escolher(choiceId) {
      this.$emit('escolher-opcao', choiceId)
    },
    // No computador, as escolhas numeradas também se fazem com as teclas 1 a 9.
    teclaCarregada(evento) {
      if (this.disabled || evento.ctrlKey || evento.metaKey || evento.altKey || evento.repeat) return
      if (evento.target && (CAMPOS.includes(evento.target.tagName) || evento.target.isContentEditable)) return
      const n = Number(evento.key)
      if (!Number.isInteger(n) || n < 1 || n > this.choices.length) return
      evento.preventDefault()
      this.escolher(this.choices[n - 1].id)
    },
  },
}
</script>

<style scoped>
/* Cartão "O que fazes?" da prancha V4 · 04 */
.escolhas {
  padding: 20px 22px;
  background: var(--cor-superficie);
  border: var(--borda);
  border-radius: var(--raio);
  box-shadow: var(--sombra);
}

.escolhas__titulo {
  margin: 0 0 var(--espaco-3);
  font-family: var(--fonte-titulos);
  font-size: 1.25rem;
  font-weight: var(--peso-titulo);
  color: var(--cor-texto);
}

.escolhas__lista {
  display: grid;
  gap: var(--espaco-2);
  list-style: none;
  margin: 0;
  padding: 0;
}

.escolha {
  width: 100%;
  min-height: 56px;
  display: flex;
  align-items: center;
  gap: var(--espaco-3);
  padding: 8px 12px;
  border: 1.5px solid var(--cor-borda);
  border-radius: var(--raio-s);
  background: var(--cor-vidro);
  color: var(--cor-texto);
  font: inherit;
  font-size: var(--texto-m);
  font-weight: var(--peso-medio);
  text-align: left;
  cursor: pointer;
  transition: background-color 0.15s ease, border-color 0.15s ease, transform 0.15s ease;
}

.escolha__numero {
  flex: none;
  display: grid;
  place-items: center;
  width: 30px;
  height: 30px;
  border-radius: var(--raio-xs);
  background: rgba(255, 255, 255, 0.08);
  color: var(--cor-texto-corpo);
  font-size: var(--texto-xs);
  font-weight: 700;
  transition: background-color 0.15s ease, color 0.15s ease;
}

.escolha__texto {
  flex: 1;
}

/* Quem apoia a opção: pílula com o retrato e o nome na cor da voz */
.escolha__voz {
  flex: none;
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 3px;
  border-radius: var(--raio-total);
  background: color-mix(in srgb, var(--cor-voz) 16%, transparent);
}

.escolha__voz-avatar {
  display: block;
  order: -1;
}

.escolha__voz-iniciais {
  position: absolute;
  width: 1px;
  height: 1px;
  overflow: hidden;
  clip: rect(0 0 0 0);
}

/* O nome só aparece no computador, onde há espaço */
.escolha__voz-nome {
  display: none;
  padding-right: 8px;
  color: var(--cor-voz);
  font-size: var(--texto-xxs);
  font-weight: 700;
}

.escolha:hover:not(:disabled) {
  border-color: rgba(255, 197, 71, 0.6);
  background: var(--cor-destaque-suave);
  transform: translateX(2px);
}

.escolha:hover:not(:disabled) .escolha__numero {
  background: var(--cor-destaque);
  color: var(--cor-destaque-texto);
}

.escolha:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

/* A dica das teclas só faz sentido com teclado e rato */
.escolhas__dica {
  display: none;
  margin: var(--espaco-3) 0 0;
  font-size: var(--texto-xs);
  text-align: center;
  color: var(--cor-texto-suave);
}

@media (hover: hover) and (pointer: fine) {
  .escolhas__dica {
    display: block;
  }
}

@media (min-width: 64rem) {
  .escolha__voz-nome {
    display: inline;
  }

  .escolha {
    min-height: 60px;
    font-size: 1.0625rem;
  }
}
</style>

<template>
  <div class="diario-lista">
    <!-- Uma secção por capítulo; dentro, as decisões por ordem -->
    <section v-for="grupo in grupos" :key="grupo.capitulo" class="diario__capitulo">
      <h3 class="diario__capitulo-titulo">{{ grupo.capitulo > 0 ? `Capítulo ${grupo.capitulo}` : 'Prólogo' }}</h3>
      <ol class="diario__lista">
        <li v-for="(e, i) in grupo.entradas" :key="i" class="entrada">
          <span class="entrada__idade numero">{{ e.idade }}<small>anos</small></span>
          <div class="entrada__corpo">
            <p class="entrada__cena">{{ e.cena }}</p>
            <p class="entrada__escolha">{{ e.escolha }}</p>
            <p v-if="e.voz || e.variacoes.length" class="entrada__detalhes">
              <span v-if="e.voz" class="entrada__voz" :style="{ '--cor-voz': e.voz.cor }">
                <span class="entrada__avatar" aria-hidden="true">{{ e.voz.iniciais }}</span>
                Seguiste {{ e.voz.id === 'interior' ? 'a tua voz' : e.voz.nome }}
              </span>
              <span
                v-for="v in e.variacoes"
                :key="v.id"
                class="entrada__variacao"
                :class="`entrada__variacao--${v.tom}`"
              >{{ v.label }} {{ v.text }}</span>
            </p>
          </div>
        </li>
      </ol>
    </section>
  </div>
</template>

<script>
export default {
  name: 'DiaryList',
  props: {
    // gameStore.diaryEntries: { idade, capitulo, cena, escolha, voz, variacoes }
    entries: { type: Array, required: true },
  },
  computed: {
    // Agrupa as decisões seguidas do mesmo capítulo.
    grupos() {
      const grupos = []
      for (const e of this.entries) {
        const ultimo = grupos[grupos.length - 1]
        if (ultimo && ultimo.capitulo === e.capitulo) ultimo.entradas.push(e)
        else grupos.push({ capitulo: e.capitulo, entradas: [e] })
      }
      return grupos
    },
  },
}
</script>

<style scoped>
.diario__capitulo + .diario__capitulo {
  margin-top: var(--espaco-5);
}

.diario__capitulo-titulo {
  margin-bottom: var(--espaco-3);
  color: var(--cor-destaque);
  font-size: var(--texto-s);
  font-weight: var(--peso-forte);
}

.diario__lista {
  margin: 0;
  padding: 0;
  list-style: none;
  border-left: 2px solid var(--cor-borda-forte);
}

/* Cada decisão é um ponto numa linha vertical, com a idade à esquerda */
.entrada {
  position: relative;
  display: flex;
  gap: var(--espaco-4);
  padding: 0 0 var(--espaco-4) var(--espaco-4);
}

.entrada::before {
  content: '';
  position: absolute;
  left: -6px;
  top: 8px;
  width: 10px;
  height: 10px;
  transform: rotate(45deg);
  background: var(--cor-destaque);
}

.entrada__idade {
  flex: none;
  display: grid;
  justify-items: center;
  align-content: start;
  gap: 2px;
  width: 2.5rem;
  color: var(--cor-texto);
  font-size: 1.5rem;
  font-weight: var(--peso-forte);
  line-height: 1;
}

.entrada__idade small {
  color: var(--cor-texto-suave);
  font-size: var(--texto-xxs);
  letter-spacing: var(--espaco-letras);
  text-transform: uppercase;
}

.entrada__corpo {
  min-width: 0;
  display: grid;
  gap: 2px;
}

.entrada__cena {
  margin: 0;
  color: var(--cor-texto-suave);
  font-family: var(--fonte-rotulo);
  font-size: var(--texto-xs);
  font-weight: var(--peso-forte);
  letter-spacing: var(--espaco-letras);
  text-transform: uppercase;
}

.entrada__escolha {
  margin: 0;
  font-size: var(--texto-m);
  font-weight: var(--peso-medio);
}

.entrada__detalhes {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--espaco-2);
  margin: var(--espaco-1) 0 0;
  font-size: var(--texto-xs);
}

.entrada__voz {
  display: inline-flex;
  align-items: center;
  gap: var(--espaco-1);
  color: var(--cor-voz);
}

.entrada__avatar {
  display: grid;
  place-items: center;
  width: 20px;
  height: 20px;
  border: 1.5px solid var(--cor-voz);
  border-radius: var(--raio-total);
  font-family: var(--fonte-titulos);
  font-size: 9px;
  font-weight: var(--peso-titulo);
}

.entrada__variacao {
  padding: 1px var(--espaco-2);
  border-radius: var(--raio-xs);
  background: var(--cor-superficie);
  color: var(--cor-texto-suave);
}

.entrada__variacao--boa {
  color: var(--cor-positivo);
}

.entrada__variacao--ma {
  color: var(--cor-negativo);
}

.entrada__variacao--neutra {
  color: var(--cor-texto);
}
</style>

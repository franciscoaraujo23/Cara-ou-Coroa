<template>
  <div class="painel">
    <section class="mensagens painel__cena" aria-label="O momento">
      <p v-if="!gameStore.loaded" class="texto-suave">A carregar...</p>
      <EmptyState v-else-if="!node" text="Ainda não há mensagens." />
      <template v-else>
        <p v-if="resumoSalto" class="salto">{{ resumoSalto }}</p>

        <article :key="node.nodeId" class="cena">
          <SceneStage
            :time-scale="escala"
            :player="playerStore.playerPortrait"
            :voices="vozesCena"
            :alert="gameStore.hasPendingDecision && !gameStore.lastResult"
            :label="rotuloCena"
          />
          <div class="cena__corpo">
            <h2 class="cena__titulo">{{ node.title }}</h2>
            <p class="cena__texto">{{ gameStore.nodeText }}</p>
          </div>
        </article>

        <div v-if="gameStore.voiceLines.length" :key="`vozes-${node.nodeId}`" class="vozes cascata">
          <VoiceCard v-for="(linha, i) in gameStore.voiceLines" :key="linha.voice.id" :voice="linha.voice" :text="linha.text" :style="{ '--i': i + 2 }" />
        </div>

        <div class="decisao">
          <template v-if="gameStore.lastResult">
            <!-- A voz responde ao que escolheste, no canal dela -->
            <div v-if="gameStore.lastResult.reaction" :key="gameStore.lastResult.nodeId" class="reacao">
              <p class="reacao__rotulo">{{ gameStore.lastResult.reaction.voice.id === 'interior' ? 'Pensas' : 'Responde' }}</p>
              <VoiceCard :voice="gameStore.lastResult.reaction.voice" :text="gameStore.lastResult.reaction.text" />
            </div>
            <FeedbackPanel :result="gameStore.lastResult" />
          </template>
          <template v-else-if="gameStore.hasPendingDecision">
            <div v-if="node.type === 'alocacao'" class="decisao__alocacao">
              <AllocationSlider
                :key="node.nodeId"
                :buckets="node.allocation.buckets"
                :initial="node.allocation.default"
                :total="totalAlocacao"
                :submit-label="gameStore.availableChoices[0] ? gameStore.availableChoices[0].label : 'Confirmar'"
                @confirmar-divisao="dividir"
              />
            </div>
            <ChoiceCard v-else :choices="gameStore.availableChoices" :voices="gameStore.voices" @escolher-opcao="escolher" />
          </template>
          <p v-else class="texto-suave">Carrega em «{{ gameStore.advanceLabel }}» para continuar.</p>
          <p v-if="erro" class="erro" role="alert">{{ erro }}</p>
        </div>
      </template>
    </section>

    <!-- Painéis à direita: o que se passa à volta da decisão -->
    <aside class="painel__lado" aria-label="Resumo">
      <section class="widget">
        <header class="widget__topo">
          <h2 class="widget__titulo">Mensagens</h2>
          <span v-if="gameStore.unreadMessages" class="widget__contador numero">{{ gameStore.unreadMessages }} novas</span>
        </header>
        <p v-if="!ultimasMensagens.length" class="widget__vazio">Ainda ninguém te escreveu.</p>
        <ul v-else class="widget__lista">
          <li v-for="(m, i) in ultimasMensagens" :key="i" class="mini-msg" :style="{ '--cor-voz': m.voz.cor }">
            <CharacterAvatar :who="m.voz.id" :initials="m.voz.iniciais" :size="36" class="mini-msg__avatar" />
            <span class="mini-msg__corpo">
              <span class="mini-msg__nome">{{ m.voz.nome }}</span>
              <span class="mini-msg__texto">{{ m.text }}</span>
            </span>
          </li>
        </ul>
        <RouterLink :to="{ name: 'mensagens' }" class="widget__link">Abrir as mensagens</RouterLink>
      </section>

      <section class="widget">
        <header class="widget__topo">
          <h2 class="widget__titulo">O teu percurso</h2>
        </header>
        <p v-if="!percurso.length" class="widget__vazio">Ainda não tomaste nenhuma decisão.</p>
        <ol v-else class="percurso">
          <li v-for="(passo, i) in percurso" :key="i" class="percurso__passo">
            <span class="percurso__idade numero">{{ passo.idade }}</span>
            <span class="percurso__texto">{{ passo.label }}</span>
          </li>
        </ol>
        <button v-if="percurso.length" type="button" class="widget__link widget__botao" @click="diarioAberto = true">
          Ver o diário completo
        </button>
      </section>
      <section class="widget">
        <header class="widget__topo">
          <h2 class="widget__titulo">Conquistas</h2>
          <span class="widget__contador widget__contador--neutro numero">{{ conquistas.filter((c) => c.ganho).length }} de {{ conquistas.length }}</span>
        </header>
        <ul class="conquistas">
          <li v-for="c in conquistas" :key="c.id" class="conquista" :class="{ 'conquista--ganha': c.ganho }">
            <BadgeIcon :unlocked="c.ganho" :size="40" />
            <span class="conquista__nome">{{ c.ganho ? c.nome : 'Por descobrir' }}</span>
          </li>
        </ul>
      </section>
    </aside>

    <DecisionDiary :open="diarioAberto" :entries="gameStore.diaryEntries" @fechar="diarioAberto = false" />
  </div>
</template>

<script>
import { mapStores } from 'pinia'
import { useGameStore } from '@/stores/game'
import { useFinanceStore } from '@/stores/finance'
import { formatarEuros } from '@/engine/text'
import { textoDuracao } from '@/engine/time'
import EmptyState from '@/components/EmptyState.vue'
import VoiceCard from '@/components/VoiceCard.vue'
import ChoiceCard from '@/components/ChoiceCard.vue'
import AllocationSlider from '@/components/AllocationSlider.vue'
import FeedbackPanel from '@/components/FeedbackPanel.vue'
import DecisionDiary from '@/components/DecisionDiary.vue'
import BadgeIcon from '@/components/BadgeIcon.vue'
import CharacterAvatar from '@/components/CharacterAvatar.vue'
import SceneStage from '@/components/SceneStage.vue'
import { usePlayerStore } from '@/stores/player'
import { useProgressStore } from '@/stores/progress'

export default {
  name: 'PainelView',
  components: { EmptyState, VoiceCard, ChoiceCard, AllocationSlider, FeedbackPanel, DecisionDiary, BadgeIcon, CharacterAvatar, SceneStage },
  data() {
    return { erro: '', diarioAberto: false }
  },
  computed: {
    ...mapStores(useGameStore, useFinanceStore, useProgressStore, usePlayerStore),
    node() {
      return this.gameStore.currentNode
    },
    escala() {
      return this.node && this.node.timeScale ? this.node.timeScale : 'ano'
    },
    // Vozes que falam nesta cena, para as pôr no palco.
    vozesCena() {
      return this.gameStore.voiceLines.map((l) => ({ id: l.voice.id, cor: l.voice.cor }))
    },
    // Rótulo por cima do título da cena: capítulo e idade, como na prancha V4 (Prólogo · 16 anos).
    rotuloCena() {
      const n = this.gameStore.currentChapter
      return `${n > 0 ? `Capítulo ${n}` : 'Prólogo'} · ${this.gameStore.age} anos`
    },
    // Últimas 3 mensagens recebidas, a mais recente primeiro.
    ultimasMensagens() {
      return this.gameStore.inbox
        .slice(-3)
        .reverse()
        .map((m) => ({ ...m, voz: this.gameStore.voices.find((v) => v.id === m.voice) }))
        .filter((m) => m.voz)
    },
    // Galeria de conquistas: as ganhas em qualquer partida ficam acesas (são persistentes, GDD §7.2).
    conquistas() {
      return this.gameStore.badgeDefs.map((b) => ({ id: b.id, nome: b.nome, ganho: this.progressStore.unlockedBadges.includes(b.id) }))
    },
    // Últimas decisões, a mais recente primeiro: idade e o nome da escolha.
    percurso() {
      return this.gameStore.decisionHistory
        .slice(-5)
        .reverse()
        .map((d) => {
          const node = this.gameStore.nodes[d.nodeId]
          const escolha = node && node.choices ? node.choices.find((c) => c.id === d.choiceId) : null
          return { idade: d.age, label: d.label || (escolha ? escolha.label : d.choiceId) }
        })
    },
    // Euros mostrados na barra: o saldo da conta, ou o que sobra por mês se a barra só define o plano.
    totalAlocacao() {
      const f = this.financeStore
      if (this.node && this.node.allocation && this.node.allocation.onlyPlan) return Math.max(0, f.monthlyIncome - f.monthlyExpenses)
      return f.balances.conta
    },
    // Resumo do último salto de tempo, com números do próprio motor.
    resumoSalto() {
      const s = this.gameStore.lastLapse
      if (!s || this.gameStore.lastResult) return ''
      return `Passaram ${textoDuracao(s.meses)}. Entraram ${formatarEuros(s.rendimento)}, gastaste ${formatarEuros(s.gasto)} e guardaste ${formatarEuros(s.poupado)}.`
    },
  },
  methods: {
    // A página chama a store; os erros de validação aparecem na própria UI.
    escolher(choiceId) {
      try {
        this.erro = ''
        this.gameStore.choose(choiceId)
      } catch (error) {
        this.erro = error.message
      }
    },
    dividir(divisao) {
      try {
        this.erro = ''
        this.gameStore.choose(this.gameStore.availableChoices[0].id, divisao)
      } catch (error) {
        this.erro = error.message
      }
    },
  },
}
</script>

<style scoped>
.mensagens {
  display: grid;
  gap: var(--espaco-5);
}

/* Resumo do salto de tempo: uma faixa discreta antes da cena */
.salto {
  margin: 0;
  padding: var(--espaco-3) var(--espaco-4);
  border: 1px solid rgba(52, 211, 153, 0.3);
  border-radius: var(--raio-s);
  background: rgba(52, 211, 153, 0.08);
  color: var(--cor-texto-corpo);
  font-size: var(--texto-s);
}

/* A cena: palco ilustrado em cima e o texto por baixo, num só cartão (prancha V4 · 04) */
.cena {
  overflow: hidden;
  border: var(--borda);
  border-radius: var(--raio);
  background: var(--cor-superficie);
  box-shadow: var(--sombra);
  animation: cena-entrar 0.5s cubic-bezier(0.2, 0.7, 0.3, 1);
}

@keyframes cena-entrar {
  from {
    opacity: 0;
    transform: translateY(12px) scale(0.99);
  }
}

.cena__corpo {
  padding: var(--espaco-5);
}

.cena__titulo {
  margin-bottom: var(--espaco-3);
  color: var(--cor-destaque);
  font-size: 2.25rem;
  font-weight: var(--peso-titulo);
  line-height: 1.05;
  text-wrap: balance;
}

.cena__texto {
  margin: 0;
  max-width: 40rem;
  color: var(--cor-texto-corpo);
  font-size: var(--texto-m);
  line-height: 1.6;
}

.vozes {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(min(100%, 15rem), 1fr));
  gap: var(--espaco-3);
}

.decisao .erro {
  margin: var(--espaco-3) 0 0;
}

.decisao__alocacao {
  padding: var(--espaco-5);
  background: var(--cor-superficie);
  border: var(--borda);
  border-radius: var(--raio);
  box-shadow: var(--sombra);
}

@media (min-width: 64rem) {
  .mensagens {
    gap: var(--espaco-6);
  }

  .cena__corpo {
    padding: var(--espaco-5) var(--espaco-6) var(--espaco-6);
  }

  .cena__titulo {
    font-size: var(--texto-cena);
    margin-bottom: var(--espaco-4);
  }

  .cena__texto {
    font-size: 1.125rem;
  }

  .vozes {
    gap: var(--espaco-4);
  }
}

/* ---------- Painéis à direita ---------- */
.painel {
  display: grid;
  gap: var(--espaco-6);
}

.painel__lado {
  display: grid;
  gap: var(--espaco-4);
  align-content: start;
}

.widget {
  display: grid;
  gap: var(--espaco-3);
  padding: 20px;
  background: var(--cor-superficie);
  border: var(--borda);
  border-radius: var(--raio);
  box-shadow: var(--sombra);
}

.widget__topo {
  display: flex;
  justify-content: space-between;
  align-items: baseline;
  gap: var(--espaco-2);
}

.widget__titulo {
  margin: 0;
  font-family: var(--fonte-titulos);
  font-size: 1.125rem;
  font-weight: var(--peso-titulo);
  color: var(--cor-texto);
}

.widget__contador {
  padding: 2px 10px;
  border-radius: var(--raio-total);
  background: var(--cor-negativo-forte);
  color: #fff;
  font-family: var(--fonte-base);
  font-size: var(--texto-xxs);
  font-weight: 700;
}

.widget__contador--neutro {
  background: none;
  color: var(--cor-texto-suave);
  font-size: var(--texto-xs);
}

.conquistas {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: var(--espaco-3);
  margin: 0;
  padding: 0;
  list-style: none;
}

.conquista {
  display: flex;
  align-items: center;
  gap: var(--espaco-2);
  min-width: 0;
}

.conquista__nome {
  color: var(--cor-texto-suave);
  font-size: var(--texto-xs);
  line-height: 1.25;
}

.conquista--ganha .conquista__nome {
  color: var(--cor-texto);
  font-weight: var(--peso-medio);
}

.reacao__rotulo {
  margin: 0 0 var(--espaco-2);
  font-family: var(--fonte-rotulo);
  font-size: var(--texto-xs);
  font-weight: var(--peso-forte);
  letter-spacing: var(--espaco-letras);
  text-transform: uppercase;
  color: var(--cor-texto-suave);
}

/* A reação da voz entra a deslizar, como uma mensagem a chegar */
.reacao {
  margin-bottom: var(--espaco-4);
  animation: chegar 0.45s ease-out;
}

@keyframes chegar {
  from {
    opacity: 0;
    transform: translateY(10px);
  }
}

.widget__vazio {
  margin: 0;
  color: var(--cor-texto-suave);
  font-size: var(--texto-s);
}

.widget__lista {
  display: grid;
  gap: var(--espaco-3);
  margin: 0;
  padding: 0;
  list-style: none;
}

.widget__link {
  justify-self: start;
  font-size: var(--texto-s);
  font-weight: var(--peso-medio);
  text-decoration: none;
}

.widget__botao {
  padding: 0;
  border: none;
  background: none;
  color: var(--cor-destaque);
  font: inherit;
  font-size: var(--texto-s);
  font-weight: var(--peso-medio);
  cursor: pointer;
}

.widget__link::after {
  content: ' →';
}

.widget__link:hover {
  text-decoration: underline;
}

.mini-msg {
  display: flex;
  gap: var(--espaco-3);
}

.mini-msg__avatar {
  box-shadow: 0 0 0 2px var(--cor-voz);
}

.mini-msg__corpo {
  min-width: 0;
  display: grid;
}

.mini-msg__nome {
  color: var(--cor-voz);
  font-size: var(--texto-s);
  font-weight: 700;
}

.mini-msg__texto {
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
  color: var(--cor-texto-corpo);
  font-size: var(--texto-s);
  line-height: 1.4;
}

.percurso {
  display: grid;
  gap: var(--espaco-2);
  margin: 0;
  padding: 0;
  list-style: none;
}

.percurso__passo {
  display: flex;
  align-items: center;
  gap: var(--espaco-3);
  font-size: var(--texto-s);
}

.percurso__idade {
  flex: none;
  display: grid;
  place-items: center;
  width: 32px;
  height: 28px;
  border-radius: var(--raio-xs);
  background: var(--cor-destaque-suave);
  color: var(--cor-destaque);
  font-size: var(--texto-s);
  font-weight: 700;
}

.percurso__texto {
  color: var(--cor-texto-corpo);
}

/* Computador: a cena à esquerda e os painéis numa coluna estreita à direita */
@media (min-width: 64rem) {
  .painel {
    grid-template-columns: minmax(0, var(--largura-conteudo)) var(--largura-painel-lado);
    column-gap: var(--espaco-6);
    align-items: start;
  }

  .painel__lado {
    position: sticky;
    top: calc(var(--altura-barra) + var(--espaco-5));
  }
}
</style>

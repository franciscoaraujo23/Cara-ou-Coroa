<template>
  <main class="fim">
    <!-- Cabeçalho: quem és e onde chegaste -->
    <header class="fim__topo">
      <CharacterAvatar :who="playerStore.playerPortrait" :size="88" ring="var(--cor-destaque)" class="fim__retrato flutuar" />
      <p class="fim__eyebrow">{{ playerStore.playerName }} · {{ gameStore.age }} anos · o tempo parou</p>
      <h1 class="fim__titulo">A tua história</h1>
      <p class="fim__sub">{{ subtitulo }}</p>
    </header>

    <div class="fim__grelha">
      <!-- Os números com que acabaste -->
      <section class="cartao fim__final" aria-label="Como acabaste">
        <div class="final__topo">
          <CoinFlip :size="84" interactive />
          <div>
            <p class="final__rotulo">Património</p>
            <p class="final__valor numero" :class="{ negativo: financeStore.netWorth < 0 }">{{ euros(financeStore.netWorth) }}</p>
          </div>
        </div>
        <dl class="final__linhas">
          <div class="final__linha">
            <dt>Fundo de emergência</dt>
            <dd><span class="numero final__fundo">{{ euros(financeStore.balances.fundoEmergencia) }}</span><small>{{ mesesFundo }}</small></dd>
          </div>
          <div class="final__linha">
            <dt>Bem-estar</dt>
            <dd>
              <span class="numero final__bemestar">{{ Math.round(gameStore.wellbeing) }}</span>
              <span class="final__barra final__barra--bemestar"><span :style="{ width: `${gameStore.wellbeing}%` }"></span></span>
            </dd>
          </div>
          <div class="final__linha">
            <dt>Literacia</dt>
            <dd>
              <span class="numero final__literacia">{{ Math.round(gameStore.literacy) }}</span>
              <span class="final__barra final__barra--literacia"><span :style="{ width: `${gameStore.literacy}%` }"></span></span>
            </dd>
          </div>
        </dl>
      </section>

      <!-- Vozes: quem mais te influenciou -->
      <section class="cartao">
        <h2>A quem deste ouvidos</h2>
        <p class="cartao__ajuda">Vezes que seguiste cada voz.</p>
        <EmptyState v-if="!vozes.length" text="Não seguiste nenhuma voz nesta partida." />
        <template v-else>
          <ul class="vozes">
            <li v-for="v in vozes" :key="v.id" class="voz" :style="{ '--cor-voz': v.cor }">
              <CharacterAvatar :who="v.id" :initials="v.iniciais" :size="44" />
              <span class="voz__corpo">
                <span class="voz__nome">{{ v.nome }} <span class="voz__vezes">· {{ v.count }}x</span></span>
                <span class="voz__barra"><span :style="{ width: `${(v.count / vozes[0].count) * 100}%` }"></span></span>
              </span>
            </li>
          </ul>
          <p class="destaque-voz" :style="{ '--cor-voz': vozes[0].cor }">
            Quem mais te influenciou foi <strong>{{ vozes[0].id === 'interior' ? 'a tua própria voz' : vozes[0].nome }}</strong>,
            em {{ vozes[0].count }} das {{ totalDecisoesComVoz }} vezes em que seguiste um conselho.
          </p>
        </template>
      </section>

      <!-- Conquistas desta partida -->
      <section class="cartao">
        <header class="cartao__topo">
          <h2>Troféus</h2>
          <span class="texto-suave numero">{{ conquistasGanhas }} / {{ conquistas.length }}</span>
        </header>
        <ul class="conquistas">
          <li v-for="c in conquistas" :key="c.id" class="conquista" :class="{ 'conquista--ganha': c.ganha }" :title="c.ganha ? c.descricao : null">
            <BadgeIcon :unlocked="c.ganha" :size="38" />
            <strong class="conquista__nome">{{ c.ganha ? c.nome : 'Por descobrir' }}</strong>
          </li>
        </ul>
      </section>
    </div>

    <!-- O percurso todo -->
    <section class="cartao">
      <h2>O teu percurso</h2>
      <DiaryList v-if="gameStore.diaryEntries.length" :entries="gameStore.diaryEntries" />
      <EmptyState v-else text="Não tomaste nenhuma decisão." />
    </section>

    <div class="acoes">
      <span class="acoes__pergunta">Jogar de novo?</span>
      <button type="button" class="botao" @click="jogarOutraVez">Sim, com a mesma personagem</button>
      <RouterLink :to="{ name: 'criar' }" class="botao botao--secundario">Criar outra personagem</RouterLink>
    </div>
    <p v-if="erro" class="erro" role="alert">{{ erro }}</p>
  </main>
</template>

<script>
import { mapStores } from 'pinia'
import { useGameStore } from '@/stores/game'
import { usePlayerStore } from '@/stores/player'
import { useFinanceStore } from '@/stores/finance'
import { formatarEuros } from '@/engine/text'
import EmptyState from '@/components/EmptyState.vue'
import BadgeIcon from '@/components/BadgeIcon.vue'
import DiaryList from '@/components/DiaryList.vue'
import CharacterAvatar from '@/components/CharacterAvatar.vue'
import CoinFlip from '@/components/CoinFlip.vue'

const CAMINHOS = { universidade: 'Foste para a universidade', trabalho: 'Começaste a trabalhar aos 18' }

export default {
  name: 'FimView',
  components: { EmptyState, BadgeIcon, DiaryList, CharacterAvatar, CoinFlip },
  data() {
    return { erro: '' }
  },
  computed: {
    ...mapStores(useGameStore, usePlayerStore, useFinanceStore),
    subtitulo() {
      const p = this.playerStore
      const personalidade = this.gameStore.rules ? this.gameStore.rules.personalidades[p.personality] : null
      return [CAMINHOS[p.prologuePath], personalidade && `personalidade ${personalidade.label.toLowerCase()}`, `${this.gameStore.decisionHistory.length} decisões`]
        .filter(Boolean)
        .join(' · ')
    },
    conquistasGanhas() {
      return this.conquistas.filter((c) => c.ganha).length
    },
    mesesFundo() {
      const meses = this.financeStore.emergencyFundMonths
      return meses === null ? 'Sem despesas fixas' : `${meses.toLocaleString('pt-PT', { maximumFractionDigits: 1 })} meses de despesas`
    },
    vozes() {
      return Object.entries(this.gameStore.voicesFollowed)
        .map(([id, dados]) => {
          const voz = this.gameStore.voices.find((v) => v.id === id)
          return voz ? { id, nome: voz.nome, cor: voz.cor, iniciais: voz.iniciais, count: dados.count } : null
        })
        .filter(Boolean)
        .sort((a, b) => b.count - a.count)
    },
    totalDecisoesComVoz() {
      return this.vozes.reduce((soma, v) => soma + v.count, 0)
    },
    conquistas() {
      return this.gameStore.badgeDefs.map((b) => ({ id: b.id, nome: b.nome, descricao: b.descricao, ganha: this.gameStore.badges.includes(b.id) }))
    },
  },
  methods: {
    euros(valor) {
      return formatarEuros(valor)
    },
    jogarOutraVez() {
      try {
        this.gameStore.newGame()
        this.$router.push({ name: 'painel' })
      } catch (error) {
        this.erro = error.message
      }
    },
  },
}
</script>

<style scoped>
.fim {
  max-width: 84rem;
  margin: 0 auto;
  padding: var(--espaco-6) var(--espaco-4) var(--espaco-7);
  display: grid;
  gap: var(--espaco-5);
}

/* ---------- Cabeçalho ---------- */
.fim__topo {
  display: grid;
  justify-items: center;
  gap: var(--espaco-2);
  text-align: center;
  animation: subir 0.6s ease-out both;
}

.fim__retrato {
  margin-bottom: var(--espaco-3);
}

.fim__topo p {
  margin: 0;
}

.fim__eyebrow {
  color: var(--cor-texto-suave);
  font-size: var(--texto-xxs);
  font-weight: var(--peso-forte);
  letter-spacing: var(--espaco-letras);
  text-transform: uppercase;
}

.fim__titulo {
  margin: 0;
  color: var(--cor-destaque);
  font-size: clamp(2.75rem, 1.6rem + 4vw, 4.5rem);
  line-height: 1;
  letter-spacing: -0.03em;
}

.fim__sub {
  color: var(--cor-texto-corpo);
  font-size: 1.125rem;
}

/* ---------- Grelha de três cartões ---------- */
.fim__grelha {
  display: grid;
  gap: var(--espaco-5);
  animation: subir 0.6s ease-out 0.15s both;
}

.cartao > h2,
.cartao__topo h2 {
  margin-bottom: var(--espaco-1);
}

.cartao__topo {
  display: flex;
  justify-content: space-between;
  align-items: baseline;
}

.cartao__ajuda {
  margin: 0 0 var(--espaco-3);
  color: var(--cor-texto-suave);
  font-size: var(--texto-s);
}

/* O teu final */
.final__topo {
  display: flex;
  align-items: center;
  gap: 18px;
  margin-bottom: var(--espaco-4);
}

.final__topo p {
  margin: 0;
}

.final__moeda {
  flex: none;
  display: grid;
  place-items: center;
  width: 88px;
  height: 88px;
  border-radius: 24px;
  background: linear-gradient(145deg, #ffd370, #e0a21c);
  box-shadow: 0 14px 30px -10px rgba(255, 197, 71, 0.6);
  color: var(--cor-destaque-texto);
  font-family: var(--fonte-titulos);
  font-size: 3rem;
  font-weight: var(--peso-titulo);
}

.final__rotulo {
  color: var(--cor-texto-suave);
  font-size: var(--texto-xxs);
  font-weight: var(--peso-forte);
  letter-spacing: var(--espaco-letras);
  text-transform: uppercase;
}

.final__valor {
  color: var(--cor-destaque);
  font-size: 2.25rem;
  font-weight: var(--peso-titulo);
  line-height: 1.1;
}

.final__valor.negativo {
  color: var(--cor-negativo);
}

.final__linhas {
  margin: 0;
}

.final__linha {
  display: grid;
  gap: 6px;
  padding: 12px 0;
  border-top: var(--borda);
}

.final__linha dt {
  color: var(--cor-texto-corpo);
  font-size: var(--texto-s);
}

.final__linha dd {
  display: flex;
  align-items: center;
  gap: var(--espaco-3);
  margin: 0;
}

.final__linha dd .numero {
  font-size: 1.375rem;
  font-weight: 700;
}

.final__linha small {
  color: var(--cor-texto-suave);
  font-size: var(--texto-xs);
}

.final__fundo {
  color: var(--cor-info-texto);
}

.final__bemestar {
  color: var(--cor-negativo);
}

.final__literacia {
  color: var(--cor-positivo);
}

.final__barra {
  flex: 1;
  height: 8px;
  border-radius: var(--raio-total);
  background: rgba(255, 255, 255, 0.08);
  overflow: hidden;
}

.final__barra span {
  display: block;
  height: 100%;
  border-radius: var(--raio-total);
}

.final__barra--bemestar span {
  background: var(--cor-bemestar);
}

.final__barra--literacia span {
  background: var(--cor-literacia);
}

/* ---------- Vozes ---------- */
.vozes {
  list-style: none;
  margin: 0;
  padding: 0;
  display: grid;
  gap: var(--espaco-3);
}

.voz {
  display: flex;
  align-items: center;
  gap: 14px;
}

.voz__corpo {
  flex: 1;
  min-width: 0;
  display: grid;
  gap: 8px;
}

.voz__nome {
  overflow: hidden;
  color: var(--cor-voz);
  font-size: var(--texto-s);
  font-weight: 700;
  white-space: nowrap;
  text-overflow: ellipsis;
}

.voz__vezes {
  color: var(--cor-texto-suave);
  font-weight: var(--peso-medio);
}

.voz__barra {
  height: 8px;
  border-radius: var(--raio-total);
  background: rgba(255, 255, 255, 0.06);
  overflow: hidden;
}

.voz__barra span {
  display: block;
  height: 100%;
  border-radius: var(--raio-total);
  background: var(--cor-voz);
}

.destaque-voz {
  margin: var(--espaco-4) 0 0;
  padding: 14px 16px;
  border-radius: var(--raio-s);
  background: rgba(255, 255, 255, 0.04);
  color: var(--cor-texto-corpo);
  font-size: var(--texto-s);
  line-height: 1.5;
}

.destaque-voz strong {
  color: var(--cor-voz);
}

/* ---------- Troféus ---------- */
.conquistas {
  list-style: none;
  margin: var(--espaco-3) 0 0;
  padding: 0;
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(6.5rem, 1fr));
  gap: 10px;
}

.conquista {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8px;
  padding: 12px 6px;
  border: 1px dashed var(--cor-borda-forte);
  border-radius: var(--raio-s);
  text-align: center;
}

.conquista--ganha {
  border: 1px solid rgba(255, 197, 71, 0.35);
  background: var(--cor-destaque-suave);
}

.conquista__nome {
  color: var(--cor-texto-suave);
  font-size: var(--texto-xxs);
  font-weight: var(--peso-forte);
  line-height: 1.25;
}

.conquista--ganha .conquista__nome {
  color: var(--cor-destaque);
}

/* ---------- Ações ---------- */
.acoes {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  align-items: center;
  gap: var(--espaco-4);
}

.acoes__pergunta {
  width: 100%;
  text-align: center;
  font-family: var(--fonte-titulos);
  font-size: 1.25rem;
  font-weight: 700;
}

@keyframes subir {
  from {
    opacity: 0;
    transform: translateY(14px);
  }
}

@media (min-width: 64rem) {
  .fim__grelha {
    grid-template-columns: 1fr 1.2fr 1fr;
    align-items: start;
  }

  .acoes__pergunta {
    width: auto;
    margin-right: var(--espaco-2);
  }
}
</style>

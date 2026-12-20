<template>
  <div class="jogo" :class="{ 'jogo--largo': ['painel', 'mensagens'].includes($route.name), 'jogo--painel': $route.name === 'painel' }">
    <!-- Computador: barra de topo com o nome do jogo, os separadores e a personagem.
         Telemóvel: só os separadores ficam visíveis, fixos em baixo (D-12). -->
    <header class="jogo__barra">
      <RouterLink :to="{ name: 'inicio' }" class="jogo__marca"><CoinFlip :size="30" />Cara ou Coroa</RouterLink>
      <HubTabs class="jogo__separadores" :tabs="separadores" />
      <p class="jogo__personagem">
        <CharacterAvatar :who="playerStore.playerPortrait" :size="40" ring="var(--cor-destaque)" class="jogo__avatar" />
        <span class="jogo__nome">{{ playerStore.playerName }}</span>
        <span class="chip jogo__idade"><span class="chip__suave">Idade</span><span class="numero">{{ gameStore.age }}</span></span>
      </p>
    </header>

    <aside class="jogo__lateral" aria-label="O teu estado">
      <IndicatorPanel class="jogo__indicadores" :items="indicadores" />
      <TimelineBar
        class="jogo__linha"
        :age="gameStore.age"
        :start-age="gameStore.startAge"
        :time-scale="escala"
        :chapter-label="capitulo"
        :chapter="gameStore.currentChapter"
        :milestones="marcosCapitulos"
      />
      <ObjectiveCard v-if="gameStore.chapterObjective" class="jogo__objetivo" :objective="gameStore.chapterObjective" />
      <button v-if="mostrarSalto" type="button" class="jogo__saltar" @click="saltar">Saltar o prólogo</button>
    </aside>

    <main class="jogo__conteudo">
      <RouterView v-slot="{ Component, route }">
        <Transition name="pagina" mode="out-in">
          <component :is="Component" :key="route.name" />
        </Transition>
      </RouterView>
    </main>

    <!-- O tempo só avança a partir do Início, onde está a decisão (os outros separadores são para explorar) -->
    <div v-if="$route.name === 'painel'" class="jogo__avancar">
      <p v-if="erro" class="erro" role="alert">{{ erro }}</p>
      <AdvanceButton
        :label="gameStore.advanceLabel"
        :disabled="!gameStore.canAdvance"
        :hint="dicaAvancar"
        @avancar="avancar"
      />
    </div>

    <TimeLapseOverlay
      v-if="salto"
      :from-age="salto.de"
      :to-age="salto.para"
      :start-age="gameStore.startAge"
      :time-scale="salto.escala"
      :summary="salto.resumo"
      @fechar="salto = null"
    />
    <!-- Depois do salto de tempo (se houver), o ecrã de entrada do capítulo novo -->
    <ChapterIntro v-else-if="capituloNovo" :chapter="capituloNovo" @fechar="gameStore.markChapterSeen()" />
    <!-- Os avisos só aparecem quando não há nenhum ecrã inteiro aberto -->
    <GameToasts v-if="!salto && !capituloNovo" :notifications="gameStore.notifications" @fechar="gameStore.dismissNotification($event)" />

    <!-- Aviso antes de sair da partida (beforeRouteLeave) -->
    <ConfirmDialog
      v-if="saidaPendente"
      title="Sair da partida?"
      text="O teu progresso fica guardado. Podes continuar a partir do ecrã inicial."
      cancel-label="Continuar a jogar"
      confirm-label="Sair"
      @cancelar="saidaPendente = null"
      @confirmar="confirmarSaida"
    />
  </div>
</template>

<script>
import { mapStores } from 'pinia'
import { useGameStore } from '@/stores/game'
import { useFinanceStore } from '@/stores/finance'
import { usePlayerStore } from '@/stores/player'
import { formatarEuros } from '@/engine/text'
import IndicatorPanel from '@/components/IndicatorPanel.vue'
import TimelineBar from '@/components/TimelineBar.vue'
import HubTabs from '@/components/HubTabs.vue'
import AdvanceButton from '@/components/AdvanceButton.vue'
import TimeLapseOverlay from '@/components/TimeLapseOverlay.vue'
import ChapterIntro from '@/components/ChapterIntro.vue'
import GameToasts from '@/components/GameToasts.vue'
import ObjectiveCard from '@/components/ObjectiveCard.vue'
import CharacterAvatar from '@/components/CharacterAvatar.vue'
import CoinFlip from '@/components/CoinFlip.vue'
import ConfirmDialog from '@/components/ConfirmDialog.vue'
import { saltarPrologoVisivel, saltarPrologo } from '@/dev/atalhos'

export default {
  name: 'JogarView',
  components: { IndicatorPanel, TimelineBar, HubTabs, AdvanceButton, TimeLapseOverlay, ChapterIntro, GameToasts, ObjectiveCard, CharacterAvatar, CoinFlip, ConfirmDialog },
  // Avisa antes de sair do jogo. Mudar de separador não conta: as rotas filhas ficam dentro do /jogar.
  beforeRouteLeave(to) {
    if (this.saidaConfirmada || to.name === 'fim' || this.gameStore.phase === 'endgame') return true
    this.saidaPendente = to
    return false
  },
  data() {
    // salto: dados do ecrã de passagem do tempo, enquanto está aberto.
    // saidaPendente: destino guardado enquanto o aviso de saída está aberto.
    return { erro: '', salto: null, saidaPendente: null, saidaConfirmada: false }
  },
  computed: {
    ...mapStores(useGameStore, useFinanceStore, usePlayerStore),
    escala() {
      const node = this.gameStore.currentNode
      return node && node.timeScale ? node.timeScale : 'ano'
    },
    // Capítulo cujo ecrã de entrada ainda não foi visto (inclui o prólogo, no início da partida).
    capituloNovo() {
      const info = this.gameStore.chapterInfo
      return info && this.gameStore.currentChapter > this.gameStore.chapterSeen ? info : null
    },
    mostrarSalto() {
      return saltarPrologoVisivel && this.gameStore.phase === 'prologo'
    },
    marcosCapitulos() {
      return (this.gameStore.rules && this.gameStore.rules.capitulos) || []
    },
    capitulo() {
      const n = this.gameStore.currentChapter
      return n > 0 ? `Capítulo ${n}` : 'Prólogo'
    },
    dicaAvancar() {
      return this.gameStore.hasPendingDecision ? 'Decide primeiro. O tempo só passa depois.' : ''
    },
    // Indicadores (D-04): conta, fundo (€ e meses), investimentos, património, bem-estar e literacia.
    // Fundo, investimentos e património só aparecem quando a história os desbloqueia (rules.json).
    indicadores() {
      const f = this.financeStore
      const meses = f.emergencyFundMonths
      const desbloqueavel = { fundo: 'fundo', investimentos: 'investimentos', patrimonio: 'patrimonio' }
      return [
        { id: 'conta', label: 'Conta', value: formatarEuros(f.balances.conta), raw: f.balances.conta, format: 'euros', tone: f.balances.conta < 0 ? 'negativo' : 'normal' },
        {
          id: 'fundo',
          label: 'Fundo de emergência',
          short: 'Fundo',
          value: formatarEuros(f.balances.fundoEmergencia),
          raw: f.balances.fundoEmergencia,
          format: 'euros',
          detail: meses === null ? 'Sem despesas fixas' : `${meses.toLocaleString('pt-PT', { maximumFractionDigits: 1 })} meses`,
          // Fica verde quando está consolidado (GDD Parte A).
          tone: f.isFundConsolidated ? 'positivo' : 'normal',
        },
        { id: 'investimentos', label: 'Investimentos', short: 'Investido', value: formatarEuros(f.balances.investimentos), raw: f.balances.investimentos, format: 'euros', tone: 'normal' },
        {
          id: 'patrimonio',
          label: 'Património',
          value: formatarEuros(f.netWorth),
          raw: f.netWorth,
          format: 'euros',
          detail: f.balances.divida > 0 ? `Dívida ${formatarEuros(f.balances.divida)}` : '',
          tone: f.netWorth < 0 ? 'negativo' : 'normal',
        },
        {
          id: 'bemestar',
          label: 'Bem-estar',
          value: `${Math.round(this.gameStore.wellbeing)}`,
          raw: this.gameStore.wellbeing,
          format: 'numero',
          meter: this.gameStore.wellbeing,
          tone: 'normal',
        },
        {
          id: 'literacia',
          label: 'Literacia',
          value: `${Math.round(this.gameStore.literacy)}`,
          raw: this.gameStore.literacy,
          format: 'numero',
          meter: this.gameStore.literacy,
          tone: 'normal',
        },
      ].filter((item) => !desbloqueavel[item.id] || this.gameStore.isUnlocked(desbloqueavel[item.id]))
    },
    separadores() {
      return [
        { name: 'painel', label: 'Início', badge: this.gameStore.hasPendingDecision },
        { name: 'mensagens', label: 'Mensagens', count: this.gameStore.unreadMessages },
        { name: 'conta', label: 'Conta' },
      ]
    },
  },
  methods: {
    confirmarSaida() {
      const destino = this.saidaPendente
      this.saidaPendente = null
      this.saidaConfirmada = true
      this.$router.push(destino.fullPath)
    },
    // Joga o resto do prólogo sozinho (a partir de onde estás) e abre o capítulo 1.
    saltar() {
      try {
        this.erro = ''
        saltarPrologo(this.gameStore)
        if (this.gameStore.phase === 'endgame') this.$router.push({ name: 'fim' })
        else this.$router.push({ name: 'painel' })
        window.scrollTo({ top: 0 })
      } catch (error) {
        this.erro = error.message
      }
    },
    avancar() {
      try {
        this.erro = ''
        const idadeAntes = this.gameStore.age
        this.gameStore.advance()
        // Se passou tempo e o jogo continua, mostra o ecrã do salto (D-01).
        const resumo = this.gameStore.lastLapse
        if (resumo && resumo.meses > 0 && this.gameStore.phase !== 'endgame') {
          this.salto = { de: idadeAntes, para: this.gameStore.age, escala: this.escala, resumo }
        }
        if (this.gameStore.phase === 'endgame') this.$router.push({ name: 'fim' })
        else this.$router.push({ name: 'painel' })
        window.scrollTo({ top: 0 })
      } catch (error) {
        this.erro = error.message
      }
    },
  },
}
</script>

<style scoped>
/* ---------- Telemóvel (base) ---------- */
.jogo {
  display: flex;
  flex-direction: column;
  min-height: 100dvh;
  /* Espaço para os separadores fixos em baixo */
  padding-bottom: calc(var(--altura-separadores) + var(--espaco-5));
}

/* No Início há também o botão Avançar fixo por cima dos separadores */
.jogo--painel {
  padding-bottom: calc(var(--altura-separadores) + 6.5rem);
}

/* No telemóvel a barra e a coluna lateral "desaparecem" e os filhos entram direto no fluxo */
.jogo__barra,
.jogo__lateral {
  display: contents;
}

.jogo__marca,
.jogo__personagem {
  display: none;
}

.jogo__indicadores {
  position: sticky;
  top: 0;
  z-index: 2;
  padding: var(--espaco-3) var(--espaco-4);
  background: rgba(18, 20, 40, 0.92);
  border-bottom: var(--borda);
  backdrop-filter: blur(8px);
}

.jogo__linha {
  padding: var(--espaco-4) var(--espaco-4) 0;
}

.jogo__objetivo {
  margin: var(--espaco-4) var(--espaco-4) 0;
  padding: var(--espaco-3) var(--espaco-4);
  border: var(--borda);
  border-radius: var(--raio);
  background: var(--cor-superficie);
}

/* Telemóvel: a linha do tempo, o objetivo e o "saltar" só aparecem no Início, para não empurrar os outros separadores */
@media (max-width: 63.99rem) {
  .jogo:not(.jogo--painel) .jogo__linha,
  .jogo:not(.jogo--painel) .jogo__objetivo,
  .jogo:not(.jogo--painel) .jogo__saltar {
    display: none;
  }
}

.jogo__conteudo {
  padding: var(--espaco-4);
}

/* Saltar o prólogo: discreto, ao estilo de uma ligação */
.jogo__saltar {
  align-self: flex-start;
  min-height: 40px;
  margin: var(--espaco-2) var(--espaco-4) 0;
  padding: 0;
  border: none;
  background: none;
  color: var(--cor-texto-suave);
  font: inherit;
  font-size: var(--texto-s);
  text-decoration: underline;
  text-decoration-color: var(--cor-borda-forte);
  text-underline-offset: 4px;
  cursor: pointer;
}

.jogo__saltar:hover {
  color: var(--cor-texto);
  text-decoration-color: var(--cor-destaque);
}

/* Telemóvel: separadores numa barra em baixo (D-12) */
.jogo__separadores {
  position: fixed;
  left: 0;
  right: 0;
  bottom: 0;
  z-index: 3;
}

.jogo__avancar {
  position: fixed;
  left: 0;
  right: 0;
  bottom: var(--altura-separadores);
  z-index: 3;
  padding: var(--espaco-5) var(--espaco-4) var(--espaco-2);
  background: linear-gradient(to top, var(--cor-fundo) 72%, transparent);
}

.jogo__avancar .erro {
  margin: 0 0 var(--espaco-2);
}

/* ---------- Computador (prioridade) ---------- */
@media (min-width: 64rem) {
  .jogo {
    display: grid;
    grid-template-columns: var(--largura-lateral) minmax(0, 1fr);
    grid-template-rows: auto 1fr auto;
    grid-template-areas:
      'barra barra'
      'lateral conteudo'
      'lateral avancar';
    column-gap: var(--espaco-7);
    max-width: var(--largura-pagina);
    margin: 0 auto;
    padding: 0 var(--espaco-6);
  }

  /* Barra de topo, com o fundo a ocupar a largura toda do ecrã */
  .jogo__barra {
    grid-area: barra;
    position: sticky;
    top: 0;
    z-index: 4;
    display: grid;
    grid-template-columns: var(--largura-lateral) minmax(0, 1fr) auto;
    align-items: stretch;
    column-gap: var(--espaco-7);
    height: var(--altura-barra);
    background: var(--cor-painel);
    box-shadow: 0 0 0 100vmax var(--cor-painel), 0 1px 0 100vmax var(--cor-borda);
    clip-path: inset(0 -100vmax -1px);
  }

  .jogo__marca {
    display: flex;
    align-items: center;
    gap: 10px;
    color: var(--cor-destaque);
    font-family: var(--fonte-titulos);
    font-size: 1.375rem;
    font-weight: var(--peso-titulo);
    letter-spacing: -0.01em;
    text-decoration: none;
  }

  .jogo__marca:hover {
    color: var(--cor-destaque-forte);
  }

  /* Computador: a mesma barra de separadores, no topo */
  .jogo__separadores {
    position: static;
    max-width: var(--largura-conteudo);
  }

  .jogo__personagem {
    display: flex;
    align-items: center;
    gap: var(--espaco-3);
    align-self: center;
    margin: 0;
  }

  .jogo__nome {
    font-family: var(--fonte-titulos);
    font-size: 1.125rem;
    font-weight: 700;
  }

  .jogo__avatar {
    align-self: center;
  }

  .jogo__objetivo {
    order: -1;
    margin: 0;
    padding: 0 0 var(--espaco-5);
    border: none;
    border-bottom: var(--borda);
    border-radius: 0;
    background: none;
  }

  .jogo__idade {
    min-height: 36px;
    font-size: var(--texto-s);
  }

  /* Computador: indicadores e linha do tempo numa coluna lateral fixa */
  .jogo__lateral {
    grid-area: lateral;
    position: sticky;
    top: calc(var(--altura-barra) + var(--espaco-5));
    align-self: start;
    display: flex;
    flex-direction: column;
    gap: var(--espaco-5);
    margin-top: var(--espaco-5);
    padding: var(--espaco-5);
    background: var(--cor-superficie);
    border: var(--borda);
    border-radius: var(--raio);
    box-shadow: var(--sombra);
  }

  .jogo__indicadores {
    position: static;
    padding: 0;
    background: none;
    border: none;
  }

  .jogo__linha {
    order: -1;
    padding: 0 0 var(--espaco-5);
    border-bottom: var(--borda);
  }

  .jogo__saltar {
    margin: calc(var(--espaco-3) * -1) 0 0;
  }

  .jogo__conteudo {
    grid-area: conteudo;
    width: 100%;
    max-width: var(--largura-conteudo);
    padding: var(--espaco-6) 0 var(--espaco-5);
  }

  /* Início e Mensagens usam mais largura (coluna de painéis, lista + conversa) */
  .jogo--largo .jogo__conteudo {
    max-width: calc(var(--largura-conteudo) + var(--espaco-6) + var(--largura-painel-lado));
  }

  .jogo__avancar {
    grid-area: avancar;
    position: sticky;
    bottom: 0;
    width: 100%;
    max-width: var(--largura-conteudo);
    padding: var(--espaco-6) 0 var(--espaco-5);
    background: linear-gradient(to top, var(--cor-fundo) 78%, transparent);
  }
}

@media (min-width: 64rem) and (max-height: 40rem) {
  /* Ecrãs baixos: a coluna lateral deixa de ser fixa para não ficar cortada */
  .jogo__lateral {
    position: static;
  }
}
</style>

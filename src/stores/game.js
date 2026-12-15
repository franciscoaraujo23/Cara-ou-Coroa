import { defineStore } from 'pinia'
import * as api from '@/api/api'
import { usePlayerStore } from '@/stores/player'
import { useFinanceStore } from '@/stores/finance'
import { useProgressStore } from '@/stores/progress'
import { estaDisponivel } from '@/engine/conditions'
import { resolverValor } from '@/engine/values'
import { preencherTexto, variacoesDe } from '@/engine/text'
import { idadeDe, mesesDoAvanco, textoDoAvanco } from '@/engine/time'
import { criarAleatorio } from '@/engine/random'

// Os JSON vivem em public/data/. No GitHub Pages o caminho tem de partir do BASE_URL.
const DATA_URL = `${import.meta.env.BASE_URL}data`

const CONTAS = ['conta', 'fundoEmergencia', 'investimentos', 'divida']
const INDICADORES = [...CONTAS, 'wellbeing', 'literacy']

function arredondar1(valor) {
  return Math.round(valor * 10) / 10
}

function limitar(valor, { min, max }) {
  return Math.min(max, Math.max(min, valor))
}

function comoLista(valor) {
  return Array.isArray(valor) ? valor : [valor]
}

// Estado de uma partida. Também serve para começar outra sem usar o $reset(): o $reset()
// desliga a subscrição até ao tick seguinte e a persistência perdia as mudanças feitas logo a seguir.
function estadoDaPartida() {
  return {
    phase: 'onboarding',
    currentChapter: 0,
    currentNodeId: null,
    monthsElapsed: 0,
    weekInMonth: 0,
    wellbeing: 60,
    literacy: 50,
    flags: [],
    decisionHistory: [],
    voicesFollowed: {},
    appliedRewards: [],
    awaitingAdvance: false,
    pendingNext: null,
    lastResult: null,
    lastLapse: null,
    // Histórico das mensagens recebidas (separador Mensagens) e quantas já foram vistas.
    messageLog: [],
    messagesRead: 0,
    // Gamificação desta partida: interface desbloqueada, badges, objetivos cumpridos e avisos por mostrar.
    unlocked: [],
    badges: [],
    objectivesDone: [],
    notifications: [],
    nextNotificationId: 1,
    // Último capítulo cujo ecrã de entrada já foi visto (-1 = nenhum).
    chapterSeen: -1,
    // Fundo de emergência no início da partida (para o objetivo do prólogo).
    fundoInicial: 0,
  }
}

// Motor narrativo (GDD §7.2): nó atual, escolhas, efeitos, tempo e indicadores.
export const useGameStore = defineStore('game', {
  state: () => ({
    // Dados carregados dos JSON (não se guardam no localStorage).
    nodes: {},
    voices: [],
    rules: null,
    badgeDefs: [],
    loaded: false,
    loadError: '',
    ...estadoDaPartida(),
  }),
  getters: {
    startAge: (state) => (state.rules ? state.rules.inicio.idadeInicial : 16),
    // A idade é derivada do relógio em meses (D-01).
    age() {
      return idadeDe(this.monthsElapsed, this.startAge)
    },
    monthOfYear(state) {
      const inicio = state.rules ? state.rules.inicio.mesDoAnoInicial : 0
      return (inicio + state.monthsElapsed) % 12
    },
    currentNode: (state) => (state.currentNodeId ? state.nodes[state.currentNodeId] || null : null),
    // Factos usados para avaliar as condições do JSON.
    facts() {
      const player = usePlayerStore()
      const finance = useFinanceStore()
      return {
        context: player.familyContext,
        path: player.prologuePath,
        personality: player.personality,
        flags: this.flags,
        assets: finance.assets.map((bem) => bem.id),
        values: {
          ...finance.balances,
          disponivel: finance.available,
          patrimonio: finance.netWorth,
          mesesFundo: finance.emergencyFundMonths ?? 0,
          capitulo: this.currentChapter,
          decisoes: this.decisionHistory.length,
          fundoGanho: finance.balances.fundoEmergencia - this.fundoInicial,
          planoPoupar: finance.monthlyPlan.poupar || 0,
          wellbeing: this.wellbeing,
          literacy: this.literacy,
          idade: this.age,
        },
      }
    },
    // Valores que os textos podem usar com {{chave}}.
    templateValues() {
      const player = usePlayerStore()
      const finance = useFinanceStore()
      const contexto = finance.economy ? finance.economy.contextos[player.familyContext] : null
      return {
        nome: player.playerName,
        idade: this.age,
        conta: finance.balances.conta,
        fundo: finance.balances.fundoEmergencia,
        semanada: contexto ? contexto.semanada : 0,
        salario: finance.monthlyIncome,
        despesas: finance.monthlyExpenses,
        // O que sobra por mês depois das despesas fixas (sem contar com subsídios).
        sobra: Math.round((finance.monthlyIncome - finance.monthlyExpenses) * 100) / 100,
        ultimoPoupado: this.lastResult && this.lastResult.poupado != null ? this.lastResult.poupado : 0,
      }
    },
    nodeText() {
      const node = this.currentNode
      if (!node) return ''
      const variante = (node.textVariants || []).find((v) => estaDisponivel(v, this.facts))
      return preencherTexto(variante ? variante.text : node.text, this.templateValues, usePlayerStore().playerSex)
    },
    // Falas das vozes no nó atual, já com a variante certa de contexto ou personalidade.
    voiceLines() {
      const node = this.currentNode
      if (!node || !node.voices) return []
      const player = usePlayerStore()
      return node.voices
        .filter((linha) => estaDisponivel(linha, this.facts))
        .map((linha) => {
          let texto = linha.text
          if (linha.byPersonality && linha.byPersonality[player.personality]) texto = linha.byPersonality[player.personality]
          if (linha.byContext && linha.byContext[player.familyContext]) texto = linha.byContext[player.familyContext]
          return {
            voice: this.voices.find((v) => v.id === linha.voice) || null,
            text: preencherTexto(texto, this.templateValues, player.playerSex),
          }
        })
        .filter((linha) => linha.voice && linha.text)
    },
    // Escolhas condicionais: só aparecem as que cumprem requires / excludes.
    availableChoices() {
      const node = this.currentNode
      if (!node || !node.choices) return []
      return node.choices.filter((escolha) => estaDisponivel(escolha, this.facts))
    },
    // Caixa de Mensagens: as falas e reações das vozes nas decisões, pela ordem em que chegaram.
    inbox(state) {
      return state.messageLog
    },
    unreadMessages() {
      return Math.max(0, this.inbox.length - this.messagesRead)
    },
    // Diário: todas as decisões por ordem, com a cena, a voz seguida e o que mudou.
    diaryEntries(state) {
      return state.decisionHistory.map((d) => {
        const node = state.nodes[d.nodeId]
        const escolha = node && node.choices ? node.choices.find((c) => c.id === d.choiceId) : null
        return {
          idade: d.age,
          capitulo: d.chapter ?? (node ? node.chapter ?? 0 : 0),
          cena: d.cena || (node ? node.title : d.nodeId),
          escolha: d.label || (escolha ? escolha.label : d.choiceId),
          voz: d.voice ? state.voices.find((v) => v.id === d.voice) || null : null,
          variacoes: variacoesDe(d.deltas),
        }
      })
    },
    // A interface vai aparecendo com a história (rules.json, desbloqueios).
    isUnlocked: (state) => (id) => state.unlocked.includes(id),
    chapterInfo: (state) => (state.rules && state.rules.capitulos ? state.rules.capitulos.find((c) => c.n === state.currentChapter) : null) || null,
    // Objetivo do capítulo atual, com o progresso: { texto, atual, alvo, formato, percentagem, cumprido }.
    chapterObjective() {
      const info = this.chapterInfo
      if (!info || !info.objetivo) return null
      const o = info.objetivo
      // depoisDe: só conta depois de decidir nesse nó (ex.: o plano do C1_01, e não o que vinha do prólogo).
      const valeJa = !o.depoisDe || this.decisionHistory.some((d) => d.nodeId === o.depoisDe)
      const atual = valeJa ? Math.max(0, this.facts.values[o.medida] ?? 0) : 0
      return {
        texto: o.texto,
        atual,
        alvo: o.alvo,
        formato: o.formato,
        percentagem: Math.min(100, Math.round((atual / o.alvo) * 100)),
        cumprido: atual >= o.alvo,
      }
    },
    // Não se pode avançar com uma decisão pendente (D-25).
    hasPendingDecision() {
      return Boolean(this.currentNode && this.currentNode.choices && this.currentNode.choices.length && !this.awaitingAdvance)
    },
    canAdvance() {
      return Boolean(this.currentNode) && this.awaitingAdvance
    },
    advanceLabel() {
      if (!this.currentNode) return 'Avançar'
      if (this.awaitingAdvance && this.pendingNext === null && !this.currentNode.advance) return 'Ver o resumo'
      return textoDoAvanco(this.currentNode.advance)
    },
  },
  actions: {
    // Carrega os JSON com o api.js (padrão do testemodelo e da ficha10).
    async loadData() {
      try {
        this.loadError = ''
        const [voices, economy, rules, badges] = await Promise.all([
          api.get(DATA_URL, 'voices.json'),
          api.get(DATA_URL, 'economy.json'),
          api.get(DATA_URL, 'rules.json'),
          api.get(DATA_URL, 'badges.json'),
        ])
        // Um ficheiro de nós por capítulo (prologo.json, cap1.json...), juntos num só mapa.
        const ficheiros = rules.inicio.ficheirosNos || [rules.inicio.ficheiroNos]
        const partes = await Promise.all(ficheiros.map((ficheiro) => api.get(DATA_URL, ficheiro)))
        this.setData({ voices: voices.voices, economy, rules, nodes: partes.flatMap((parte) => parte.nodes), badges: badges.badges })
        // Partida guardada de uma versão anterior: volta a calcular o que está desbloqueado, sem avisos.
        if (this.currentNodeId) this.review({ silencioso: true })
      } catch (error) {
        this.loadError = 'Não foi possível carregar os dados do jogo.'
        throw error
      }
    },
    setData({ voices, economy, rules, nodes, badges = [] }) {
      const mapa = {}
      for (const node of nodes) {
        if (mapa[node.nodeId]) throw new Error(`Há dois nós com o id "${node.nodeId}".`)
        mapa[node.nodeId] = node
      }
      this.nodes = mapa
      this.voices = voices
      this.rules = rules
      this.badgeDefs = badges
      useFinanceStore().setEconomy(economy)
      this.loaded = true
    },
    newGame(seed = Date.now()) {
      if (!this.loaded) throw new Error('Os dados do jogo ainda não foram carregados.')
      const player = usePlayerStore()
      if (!player.hasCharacter) throw new Error('Cria primeiro a tua personagem.')
      Object.assign(this, estadoDaPartida())
      this.wellbeing = this.rules.inicio.wellbeing
      this.literacy = this.rules.inicio.literacy
      player.prologuePath = ''
      player.workStartAge = null
      useFinanceStore().startGame(player.familyContext, seed)
      this.fundoInicial = useFinanceStore().balances.fundoEmergencia
      this.setPhase('prologo')
      this.goToNode(this.rules.inicio.primeiroNo)
    },
    setPhase(phase) {
      if (!['onboarding', 'prologo', 'adulta', 'endgame'].includes(phase)) throw new Error(`Fase inválida: "${phase}".`)
      this.phase = phase
    },
    // Entra num nó. Um nó de evento pode ser saltado se não cumprir a condição ou a probabilidade.
    goToNode(nodeId) {
      let id = nodeId
      for (let passos = 0; passos < 50; passos++) {
        const node = this.nodes[id]
        if (!node) throw new Error(`O nó "${id}" não existe.`)
        if (node.type === 'evento' && !this.eventHappens(node)) {
          if (!node.skipTo) throw new Error(`O evento "${id}" não aconteceu e não tem skipTo.`)
          id = node.skipTo
          continue
        }
        this.currentNodeId = id
        this.currentChapter = node.chapter ?? this.currentChapter
        if (this.currentChapter >= 1 && this.phase === 'prologo') this.setPhase('adulta')
        this.lastResult = null
        this.applyOnEnter(node)
        this.logMessages(node)
        this.review()
        // Um nó sem escolhas (convergência) não tem nada para decidir: pode avançar-se logo.
        const temEscolhas = Boolean(node.choices && node.choices.length)
        this.awaitingAdvance = !temEscolhas
        this.pendingNext = temEscolhas ? null : node.nextNode ?? null
        return node
      }
      throw new Error('Demasiados eventos saltados seguidos: verifica os skipTo.')
    },
    // Guarda as falas do nó no histórico de Mensagens (a voz interior é pensamento, não mensagem).
    logMessages(node) {
      for (const linha of this.voiceLines) {
        if (linha.voice.id === 'interior') continue
        if (this.messageLog.some((m) => m.nodeId === node.nodeId && m.voice === linha.voice.id)) continue
        this.messageLog.push({ nodeId: node.nodeId, voice: linha.voice.id, text: linha.text, age: this.age, chapter: this.currentChapter })
      }
    },
    // Resposta de uma voz à escolha (campo reaction). Entra também no histórico de Mensagens.
    reactionTo(node, escolha) {
      if (!escolha.reaction) return null
      const voz = this.voices.find((v) => v.id === escolha.reaction.voice)
      if (!voz) return null
      const texto = preencherTexto(escolha.reaction.text, this.templateValues, usePlayerStore().playerSex)
      if (voz.id !== 'interior') {
        this.messageLog.push({ nodeId: `${node.nodeId}:reacao`, voice: voz.id, text: texto, age: this.age, chapter: this.currentChapter })
      }
      return { voice: voz, text: texto }
    },
    // Depois de cada mudança: desbloqueia interface, atribui badges e marca objetivos cumpridos.
    // Os avisos ficam em `notifications` para o ecrã os mostrar.
    review({ silencioso = false } = {}) {
      if (!this.rules) return
      const facts = this.facts
      const inicioDaPartida = silencioso || (this.chapterSeen < 0 && this.decisionHistory.length === 0)
      for (const [id, regra] of Object.entries(this.rules.desbloqueios || {})) {
        if (this.unlocked.includes(id)) continue
        if (!regra.quando.some((condicao) => estaDisponivel({ requires: condicao }, facts))) continue
        this.unlocked.push(id)
        if (!inicioDaPartida) this.notify('desbloqueio', `Novo: ${regra.nome}`, 'Apareceu no teu ecrã.')
      }
      const progress = useProgressStore()
      for (const badge of this.badgeDefs) {
        if (this.badges.includes(badge.id) || !estaDisponivel(badge, facts)) continue
        this.badges.push(badge.id)
        progress.unlockBadge(badge.id)
        if (!silencioso) this.notify('badge', badge.nome, badge.descricao)
      }
      const objetivo = this.chapterObjective
      if (objetivo && objetivo.cumprido && !this.objectivesDone.includes(this.currentChapter)) {
        this.objectivesDone.push(this.currentChapter)
        if (!silencioso) this.notify('objetivo', 'Objetivo cumprido', objetivo.texto)
      }
    },
    notify(tipo, titulo, texto) {
      this.notifications.push({ id: this.nextNotificationId++, tipo, titulo, texto })
    },
    dismissNotification(id) {
      this.notifications = this.notifications.filter((n) => n.id !== id)
    },
    markChapterSeen() {
      this.chapterSeen = this.currentChapter
    },
    markMessagesRead() {
      this.messagesRead = this.inbox.length
    },
    eventHappens(node) {
      if (!estaDisponivel(node, this.facts)) return false
      const probabilidade = node.probability ?? 1
      if (probabilidade >= 1) return true
      // Sorteio reprodutível: a mesma semente e o mesmo momento dão o mesmo resultado.
      const aleatorio = criarAleatorio(useFinanceStore().marketSeed + this.monthsElapsed * 7919)
      return aleatorio() < probabilidade
    },
    applyOnEnter(node) {
      for (const [indice, entrada] of (node.onEnter || []).entries()) {
        const chave = `${node.nodeId}:entrada:${indice}`
        // Os efeitos de entrada aplicam-se uma só vez, mesmo que se volte ao nó.
        if (this.appliedRewards.includes(chave) || !estaDisponivel(entrada, this.facts)) continue
        this.applyEffects(entrada.effects)
        this.appliedRewards.push(chave)
      }
    },
    // Ação central (GNI M01T03): valida tudo antes de mexer no estado.
    choose(choiceId, allocation = null) {
      const node = this.currentNode
      if (!node || this.phase === 'endgame') throw new Error('Não há nenhuma decisão ativa.')
      if (this.awaitingAdvance) throw new Error('Já decidiste este momento. Carrega em Avançar para continuar.')
      const escolha = (node.choices || []).find((c) => c.id === choiceId)
      if (!escolha) throw new Error(`A escolha "${choiceId}" não existe neste momento.`)
      if (!estaDisponivel(escolha, this.facts)) throw new Error('Essa escolha não está disponível para ti agora.')
      const destino = escolha.nextNode !== undefined ? escolha.nextNode : node.nextNode ?? null
      if (destino !== null && !this.nodes[destino]) throw new Error(`O nó de destino "${destino}" não existe.`)
      if (this.appliedRewards.includes(node.nodeId)) throw new Error('Os efeitos deste momento já foram aplicados.')
      if (node.type === 'alocacao') this.validateAllocation(node.allocation, allocation)

      const antes = this.snapshot()
      let poupado = null
      if (node.type === 'alocacao') poupado = this.applyAllocation(node.allocation, allocation)
      if (escolha.effects) this.applyEffects(escolha.effects)
      for (const flag of escolha.setFlags || []) {
        if (!this.flags.includes(flag)) this.flags.push(flag)
      }
      this.appliedRewards.push(node.nodeId)
      const deltas = this.diff(antes)

      // Numa divisão, o que conta é como dividiste (ex.: "Gastar já 50% · Guardar 50%"), não o botão.
      const label = node.type === 'alocacao' ? node.allocation.buckets.map((b) => `${b.label} ${allocation[b.id] ?? 0}%`).join(' · ') : escolha.label
      this.recordDecision({ nodeId: node.nodeId, choiceId, label, voice: escolha.voice || null, age: this.age, deltas })
      this.lastResult = { nodeId: node.nodeId, choiceId, label, poupado, deltas, feedback: '', learnMore: null, reaction: null }
      this.lastResult.feedback = preencherTexto(escolha.feedback || '', this.templateValues, usePlayerStore().playerSex)
      this.lastResult.learnMore = escolha.learnMore || node.learnMore || null
      this.lastResult.reaction = this.reactionTo(node, escolha)
      this.pendingNext = destino
      this.awaitingAdvance = true
      this.review()
      return this.lastResult
    },
    validateAllocation(config, divisao) {
      if (!divisao) throw new Error('Falta a divisão do dinheiro.')
      const ids = config.buckets.map((b) => b.id)
      for (const chave of Object.keys(divisao)) {
        if (!ids.includes(chave)) throw new Error(`Parte desconhecida na divisão: "${chave}".`)
      }
      const valores = ids.map((id) => divisao[id] ?? 0)
      if (valores.some((v) => !Number.isInteger(v) || v < 0 || v > 100)) {
        throw new Error('Cada parte tem de ser uma percentagem inteira entre 0 e 100.')
      }
      if (valores.reduce((a, b) => a + b, 0) !== 100) throw new Error('A divisão tem de somar 100%.')
    },
    // Barra de alocação (GDD §7.2): divide a conta e, se for o caso, fica como plano mensal.
    applyAllocation(config, divisao) {
      const finance = useFinanceStore()
      const player = usePlayerStore()
      // onlyPlan: a barra só define o plano mensal e não divide o saldo da conta (C1_01).
      const total = config.onlyPlan ? 0 : finance.balances.conta
      let poupado = 0
      for (const parte of config.buckets) {
        const valor = Math.round((total * (divisao[parte.id] ?? 0)) / 100 * 100) / 100
        if (valor === 0) continue
        finance.addMoney('conta', -valor)
        if (parte.destino === 'gasto') {
          // O que se gasta dá bem-estar, do tipo que a personalidade valoriza.
          const tipo = this.rules.personalidades[player.personality].tipoGasto
          this.updateWellbeing(((config.spendWellbeingPer100 || 0) * valor) / 100, tipo)
        } else if (parte.destino === 'fundoEmergencia') {
          finance.save(valor)
          poupado += valor
        } else {
          finance.addMoney(parte.destino, valor)
        }
      }
      for (const regra of config.rules || []) {
        const percentagem = divisao[regra.if.bucket] ?? 0
        const cumpreMin = regra.if.min === undefined || percentagem >= regra.if.min
        const cumpreMax = regra.if.max === undefined || percentagem <= regra.if.max
        if (cumpreMin && cumpreMax) this.applyEffects(regra.effects)
      }
      if (config.setsPlan) finance.setPlan({ gastar: 0, poupar: 0, investir: 0, ...divisao })
      return poupado
    },
    // Aplica os efeitos de uma escolha. Os números vêm sem sinal + (GNI M01T03).
    applyEffects(effects) {
      const finance = useFinanceStore()
      const player = usePlayerStore()
      const contexto = { economy: finance.economy, context: player.familyContext }
      const valor = (v) => resolverValor(v, contexto)
      for (const [chave, v] of Object.entries(effects)) {
        if (chave === 'wbType') continue
        if (CONTAS.includes(chave)) finance.addMoney(chave, valor(v))
        else if (chave === 'pagar') finance.pay(valor(v))
        else if (chave === 'wellbeing') {
          if (!effects.wbType) throw new Error('Um efeito de bem-estar precisa de wbType (D-07).')
          this.updateWellbeing(valor(v), effects.wbType)
        } else if (chave === 'literacy') this.updateLiteracy(valor(v))
        else if (chave === 'monthlyIncome') finance.updateIncome(valor(v))
        else if (chave === 'setIncome') finance.setIncome(v.type, valor(v.amount))
        else if (chave === 'addExpense') {
          for (const despesa of comoLista(v)) finance.addExpense({ ...despesa, amount: valor(despesa.amount) })
        } else if (chave === 'removeExpense') {
          for (const id of comoLista(v)) finance.removeExpense(id)
        } else if (chave === 'setPlan') finance.setPlan(v)
        else if (chave === 'commissionsPaid') finance.commissionsPaid += valor(v)
        else if (chave === 'set') this.applySet(v)
        else throw new Error(`Efeito desconhecido: "${chave}".`)
      }
    },
    applySet(campos) {
      const player = usePlayerStore()
      for (const [campo, v] of Object.entries(campos)) {
        if (campo === 'prologuePath') player.choosePath(v)
        else if (campo === 'workStartAge') player.startWorking(v === 'idade' ? this.age : v)
        else throw new Error(`Não se pode alterar "${campo}" a partir do JSON.`)
      }
    },
    // Multiplicador da personalidade (D-07).
    updateWellbeing(valor, tipo) {
      const personalidade = this.rules.personalidades[usePlayerStore().personality]
      if (!personalidade) throw new Error('A personagem ainda não tem personalidade.')
      const multiplicador = personalidade.multiplicadores[tipo]
      if (multiplicador === undefined) throw new Error(`Tipo de bem-estar desconhecido: "${tipo}".`)
      this.wellbeing = limitar(arredondar1(this.wellbeing + valor * multiplicador), this.rules.limites.wellbeing)
    },
    updateLiteracy(delta) {
      this.literacy = limitar(arredondar1(this.literacy + delta), this.rules.limites.literacy)
    },
    recordDecision(registo) {
      this.decisionHistory.push(registo)
      if (!registo.voice) return
      const atual = this.voicesFollowed[registo.voice] || { count: 0, money: 0 }
      // Impacto financeiro direto da escolha (a fórmula completa fica para a D-06).
      const dinheiro = CONTAS.reduce((soma, c) => soma + (c === 'divida' ? -1 : 1) * (registo.deltas[c] || 0), 0)
      this.voicesFollowed[registo.voice] = { count: atual.count + 1, money: Math.round((atual.money + dinheiro) * 100) / 100 }
    },
    snapshot() {
      const finance = useFinanceStore()
      return { ...finance.balances, wellbeing: this.wellbeing, literacy: this.literacy }
    },
    diff(antes) {
      const depois = this.snapshot()
      const deltas = {}
      for (const chave of INDICADORES) {
        const d = Math.round((depois[chave] - antes[chave]) * 100) / 100
        if (d !== 0) deltas[chave] = d
      }
      return deltas
    },
    // Botão "Avançar" (D-25): passa o tempo do nó e segue para o destino.
    advance() {
      if (this.hasPendingDecision) throw new Error('Ainda tens uma decisão por tomar.')
      const node = this.currentNode
      if (!node) throw new Error('Não há nada para avançar.')
      const advance = node.advance
      if (advance && typeof advance.weeks === 'number') this.weekInMonth += advance.weeks
      const meses = mesesDoAvanco(advance, this.monthsElapsed, this.startAge)
      this.lastLapse = meses > 0 ? this.advanceTime(meses) : null
      if (this.pendingNext === null) {
        this.finishGame()
        return null
      }
      return this.goToNode(this.pendingNext)
    },
    // Salto de tempo (D-01): aplica o plano mês a mês e a deriva do bem-estar (D-07).
    advanceTime(meses) {
      const finance = useFinanceStore()
      const player = usePlayerStore()
      const resumo = { meses, rendimento: 0, despesas: 0, gasto: 0, poupado: 0, emFalta: 0, bemEstar: 0, idadeInicial: this.age }
      const bemEstarAntes = this.wellbeing
      for (let i = 0; i < meses; i++) {
        const relatorio = finance.applyMonth({
          mesDoAno: this.monthOfYear,
          fazAnos: this.monthsElapsed > 0 && this.monthsElapsed % 12 === 0,
          path: player.prologuePath,
          flags: this.flags,
        })
        this.applyMonthlyWellbeing(relatorio)
        this.monthsElapsed += 1
        this.weekInMonth = 0
        resumo.rendimento += relatorio.rendimento
        resumo.despesas += relatorio.despesas
        resumo.gasto += relatorio.gasto
        resumo.poupado += relatorio.poupado
        resumo.emFalta += relatorio.emFalta
      }
      resumo.bemEstar = arredondar1(this.wellbeing - bemEstarAntes)
      resumo.idadeFinal = this.age
      return resumo
    },
    applyMonthlyWellbeing(relatorio) {
      const finance = useFinanceStore()
      if (!finance.hasPlan) return
      const regras = this.rules.derivaBemEstar
      const necessidade = this.rules.personalidades[usePlayerStore().personality].necessidadeLazer
      // Sem dinheiro a sobrar não há lazer, seja qual for o plano.
      const partilha = relatorio.sobra > 0 ? relatorio.partilhaGasto : 0
      let delta = 0
      if (partilha < necessidade) delta -= (regras.descidaPor10ppAbaixo * (necessidade - partilha)) / 10
      else if (this.wellbeing < regras.tetoSubida) delta += Math.min(regras.subidaAcima, regras.tetoSubida - this.wellbeing)
      if (relatorio.taxaEsforco > this.rules.stress.taxaEsforcoLimite) delta -= this.rules.stress.penalizacaoMensal
      this.wellbeing = limitar(arredondar1(this.wellbeing + delta), this.rules.limites.wellbeing)
    },
    finishGame() {
      this.awaitingAdvance = false
      this.setPhase('endgame')
    },
  },
  persist: { omit: ['nodes', 'voices', 'rules', 'badgeDefs', 'loaded', 'loadError'] },
})

import { beforeEach, describe, it, expect } from 'vitest'
import { createPinia, setActivePinia } from 'pinia'
import { useGameStore } from '@/stores/game'
import { usePlayerStore } from '@/stores/player'
import { useProgressStore } from '@/stores/progress'
import { novaPartida, carregarDados, prologo } from './helpers'

beforeEach(() => setActivePinia(createPinia()))

// Nós pequenos, só para testar casos que o prólogo não cobre.
const nosTeste = [
  {
    nodeId: 'T_01',
    type: 'escolha',
    title: 'Teste',
    text: 'Texto',
    advance: { months: 1 },
    choices: [
      { id: 'ok', label: 'Ok', nextNode: 'T_EVENTO', voice: 'rui', effects: { conta: 100 } },
      { id: 'destino_mau', label: 'Vai para nada', nextNode: 'NAO_EXISTE' },
      { id: 'efeito_mau', label: 'Efeito com gralha', nextNode: 'T_EVENTO', effects: { dinheiro: 5 } },
      { id: 'sem_tipo', label: 'Bem-estar sem tipo', nextNode: 'T_EVENTO', effects: { wellbeing: 5 } },
      { id: 'condicional', label: 'Só com carta', nextNode: 'T_EVENTO', requires: { flags: ['carta'] } },
    ],
  },
  { nodeId: 'T_EVENTO', type: 'evento', title: 'Evento', text: 'Só com carro', requires: { assets: ['carro'] }, skipTo: 'T_FIM', choices: [{ id: 'a', label: 'A', nextNode: 'T_FIM' }] },
  { nodeId: 'T_FIM', type: 'convergencia', title: 'Fim', text: 'Fim', onEnter: [{ effects: { literacy: 10 } }], nextNode: null },
]

describe('arranque', () => {
  it('não começa sem dados nem sem personagem', () => {
    const game = useGameStore()
    expect(() => game.newGame()).toThrow('carregados')
    carregarDados()
    expect(() => game.newGame()).toThrow('personagem')
  })

  it('valida a personagem no onboarding', () => {
    const player = usePlayerStore()
    expect(() => player.setCharacter({ name: '  ', sex: 'feminino', personality: 'social', familyContext: 'alto' })).toThrow('nome')
    expect(() => player.setCharacter({ name: 'Ana', sex: 'feminino', personality: 'aventureiro', familyContext: 'alto' })).toThrow('personalidade')
  })

  it('escolhe o retrato da personagem pelo sexo', () => {
    const player = usePlayerStore()
    player.setCharacter({ name: 'Ana', sex: 'feminino', personality: 'social', familyContext: 'alto' })
    expect(player.playerPortrait).toBe('jogadora')
    player.setCharacter({ name: 'Rui', sex: 'masculino', personality: 'social', familyContext: 'alto' })
    expect(player.playerPortrait).toBe('jogador')
  })

  it('começa aos 16, no primeiro nó, com os valores do rules.json', () => {
    const { game, finance } = novaPartida({ familyContext: 'alto' })
    expect(game.age).toBe(16)
    expect(game.currentNodeId).toBe('PRO_01')
    expect(game.phase).toBe('prologo')
    expect(game.wellbeing).toBe(60)
    expect(game.literacy).toBe(50)
    expect(finance.balances.fundoEmergencia).toBe(5000)
  })

  it('recusa ficheiros de nós com ids repetidos', () => {
    expect(() => carregarDados([...nosTeste, nosTeste[0]])).toThrow('dois nós')
  })
})

describe('choose(choiceId): validações', () => {
  it('recusa escolhas que não existem', () => {
    const { game } = novaPartida({ nodes: nosTeste })
    game.goToNode('T_01')
    expect(() => game.choose('voar')).toThrow('não existe')
  })

  it('recusa escolhas condicionais não disponíveis', () => {
    const { game } = novaPartida({ nodes: nosTeste })
    game.goToNode('T_01')
    expect(game.availableChoices.map((c) => c.id)).not.toContain('condicional')
    expect(() => game.choose('condicional')).toThrow('não está disponível')
  })

  it('recusa destinos que não existem, sem mexer no estado', () => {
    const { game, finance } = novaPartida({ nodes: nosTeste })
    game.goToNode('T_01')
    const antes = finance.balances.conta
    expect(() => game.choose('destino_mau')).toThrow('NAO_EXISTE')
    expect(finance.balances.conta).toBe(antes)
    expect(game.decisionHistory).toHaveLength(0)
  })

  it('recusa efeitos desconhecidos e bem-estar sem wbType', () => {
    const { game } = novaPartida({ nodes: nosTeste })
    game.goToNode('T_01')
    expect(() => game.choose('efeito_mau')).toThrow('Efeito desconhecido')
    expect(() => game.choose('sem_tipo')).toThrow('wbType')
  })

  it('não aplica a mesma recompensa duas vezes', () => {
    const { game, finance } = novaPartida({ nodes: nosTeste })
    game.goToNode('T_01')
    game.choose('ok')
    expect(finance.balances.conta).toBe(100)
    expect(() => game.choose('ok')).toThrow('Já decidiste')
    // Mesmo que se volte ao nó, os efeitos não se repetem.
    game.goToNode('T_01')
    expect(() => game.choose('ok')).toThrow('já foram aplicados')
    expect(finance.balances.conta).toBe(100)
  })

  it('não deixa avançar com uma decisão pendente', () => {
    const { game } = novaPartida()
    expect(game.hasPendingDecision).toBe(true)
    expect(game.canAdvance).toBe(false)
    expect(() => game.advance()).toThrow('decisão')
  })
})

describe('efeitos', () => {
  it('o bem-estar usa o multiplicador da personalidade (D-07)', () => {
    const social = novaPartida({ personality: 'social' }).game
    social.updateWellbeing(8, 'social')
    expect(social.wellbeing).toBe(72)
    setActivePinia(createPinia())
    const caseiro = novaPartida({ personality: 'caseiro' }).game
    caseiro.updateWellbeing(8, 'social')
    expect(caseiro.wellbeing).toBe(65.6)
    expect(() => caseiro.updateWellbeing(8, 'luxo')).toThrow('Tipo de bem-estar desconhecido')
  })

  it('os indicadores ficam entre 0 e 100', () => {
    const { game } = novaPartida()
    game.updateLiteracy(500)
    expect(game.literacy).toBe(100)
    game.updateWellbeing(-500, 'social')
    expect(game.wellbeing).toBe(0)
  })

  it('regista a decisão e a voz seguida', () => {
    const { game } = novaPartida({ nodes: nosTeste })
    game.goToNode('T_01')
    game.choose('ok')
    expect(game.decisionHistory[0]).toMatchObject({ nodeId: 'T_01', choiceId: 'ok', voice: 'rui' })
    expect(game.voicesFollowed.rui).toEqual({ count: 1, money: 100 })
  })

  it('o JSON não pode alterar campos fora da lista permitida', () => {
    const { game } = novaPartida()
    expect(() => game.applyEffects({ set: { playerName: 'Hacker' } })).toThrow('Não se pode alterar')
  })
})

describe('nós de evento e convergência', () => {
  it('um evento cuja condição falha é saltado para o skipTo', () => {
    const { game } = novaPartida({ nodes: nosTeste })
    game.goToNode('T_01')
    game.choose('ok')
    game.advance()
    expect(game.currentNodeId).toBe('T_FIM')
  })

  it('a convergência aplica os efeitos de entrada uma só vez e pode avançar logo', () => {
    const { game } = novaPartida({ nodes: nosTeste })
    game.goToNode('T_FIM')
    expect(game.literacy).toBe(60)
    game.goToNode('T_FIM')
    expect(game.literacy).toBe(60)
    expect(game.canAdvance).toBe(true)
    game.advance()
    expect(game.phase).toBe('endgame')
  })
})

describe('alocação e plano mensal', () => {
  function irParaPRO02(opcao = 'verao_inteiro', personalidade = 'social') {
    const r = novaPartida({ personality: personalidade, familyContext: 'medio' })
    r.game.choose(opcao)
    r.game.advance()
    return r
  }

  it('valida a divisão', () => {
    const { game } = irParaPRO02()
    expect(game.currentNodeId).toBe('PRO_02')
    expect(() => game.choose('dividir')).toThrow('Falta a divisão')
    expect(() => game.choose('dividir', { gastar: 50, poupar: 40 })).toThrow('somar 100')
    expect(() => game.choose('dividir', { gastar: 50, investir: 50 })).toThrow('desconhecida')
  })

  it('divide a conta, aplica as regras e fica como plano mensal', () => {
    const { game, finance } = irParaPRO02()
    game.choose('dividir', { gastar: 40, poupar: 60 })
    expect(finance.balances.conta).toBe(0)
    expect(finance.balances.fundoEmergencia).toBe(1300)
    // Guardar ≥ 30% dá literacia 2.
    expect(game.literacy).toBe(52)
    expect(finance.monthlyPlan).toEqual({ gastar: 40, poupar: 60, investir: 0 })
    expect(game.lastResult.feedback).toContain('300')
  })

  it('um ano de semanada com o plano, e a deriva do bem-estar', () => {
    const { game, finance } = irParaPRO02('verao_livre', 'social')
    game.choose('dividir', { gastar: 20, poupar: 80 })
    const bemEstarAntes = game.wellbeing
    game.advance()
    expect(game.age).toBe(17)
    expect(game.currentNodeId).toBe('PRO_03')
    // 12 × 50 € de semanada: 80% guardado.
    expect(finance.balances.fundoEmergencia).toBe(1480)
    // Social precisa de 35% de lazer: com 20%, desce 1,5 por mês.
    expect(game.wellbeing).toBe(bemEstarAntes - 18)
    expect(game.lastLapse.meses).toBe(12)
  })
})

describe('prólogo de ponta a ponta', () => {
  it('contexto baixo, caminho do trabalho', () => {
    const { game, finance, player } = novaPartida({ familyContext: 'baixo', sex: 'masculino' })
    game.choose('so_julho')
    expect(game.lastResult.feedback).toContain('250 €')
    game.advance()
    game.choose('dividir', { gastar: 50, poupar: 50 })
    game.advance()

    // PRO_03: sem pedir aos pais no contexto baixo; pagar só se houver dinheiro guardado.
    const ids = game.availableChoices.map((c) => c.id)
    expect(ids).not.toContain('pedir_pais')
    expect(ids).toContain('pagar_arranjo')
    expect(game.voiceLines.find((l) => l.voice.id === 'pais').text).toContain('filho')
    game.choose('prestacoes')
    expect(finance.expenses.map((d) => d.id)).toContain('prestacao_telemovel')
    expect(game.flags).toContain('credito_loja')
    game.advance()

    expect(game.age).toBe(18)
    game.choose('trabalho')
    expect(player.prologuePath).toBe('trabalho')
    expect(player.workStartAge).toBe(18)
    expect(finance.incomeType).toBe('salario')
    expect(game.advanceLabel).toBe('Avançar 1 ano')
    game.advance()

    // PRO_05T: o texto mostra o que sobra e a escolha troca o plano mensal.
    expect(game.age).toBe(19)
    expect(game.currentNodeId).toBe('PRO_05T')
    expect(game.nodeText).toContain('sobram')
    expect(game.nodeText).not.toContain('{{')
    game.choose('guardar_primeiro')
    expect(finance.monthlyPlan).toEqual({ gastar: 80, poupar: 20, investir: 0 })
    game.advance()

    expect(game.age).toBe(21)
    expect(game.currentNodeId).toBe('PRO_06T')
    const salarioAntes = finance.monthlyIncome
    game.choose('formacao')
    expect(game.flags).toContain('formacao')
    expect(game.advanceLabel).toBe('Avançar para os 23 anos')
    game.advance()

    expect(game.age).toBe(23)
    expect(game.currentNodeId).toBe('PRO_FIM')
    expect(game.nodeText).toContain('foste promovido')
    // Promoção (100) + extra da formação (150), por cima do aumento anual.
    expect(finance.monthlyIncome).toBeGreaterThan(salarioAntes + 250)
    // A prestação de 24 meses já acabou.
    expect(finance.expenses.map((d) => d.id)).not.toContain('prestacao_telemovel')
    expect(finance.emergencyFundMonths).toBeGreaterThan(0)
    game.advance()
    expect(game.phase).toBe('endgame')
  })

  it('contexto alto, caminho da universidade com part-time e estágio', () => {
    const { game, finance } = novaPartida({ familyContext: 'alto', personality: 'caseiro' })
    game.choose('verao_inteiro')
    game.advance()
    game.choose('dividir', { gastar: 30, poupar: 70 })
    game.advance()
    expect(game.voiceLines.find((l) => l.voice.id === 'pais').text).toBe('Nós pagamos, não te preocupes.')
    game.choose('pedir_pais')
    game.advance()
    game.choose('universidade')
    expect(finance.incomeType).toBe('apoio')
    expect(finance.monthlyIncome).toBe(300)
    game.advance()

    expect(game.currentNodeId).toBe('PRO_05U')
    // A fala do contexto baixo não aparece aqui.
    expect(game.voiceLines.map((l) => l.voice.id)).not.toContain('interior')
    game.choose('fins_de_semana')
    expect(finance.monthlyIncome).toBe(600)
    game.advance()

    expect(game.currentNodeId).toBe('PRO_06U')
    expect(game.availableChoices.map((c) => c.id)).toEqual(['erasmus', 'estagio', 'acabar_calma'])
    const conta = finance.balances.conta
    game.choose('estagio')
    expect(finance.balances.conta).toBe(conta + 2100)
    game.advance()

    expect(game.nodeText).toContain('primeiro emprego')
    // Primeiro salário (1 200) + o que o estágio acrescenta (100).
    expect(finance.monthlyIncome).toBe(1300)
  })

  it('contexto baixo, universidade: Erasmus com bolsa e aviso sem part-time', () => {
    const { game } = novaPartida({ familyContext: 'baixo', personality: 'seguro' })
    game.choose('verao_livre')
    game.advance()
    game.choose('dividir', { gastar: 100, poupar: 0 })
    game.advance()
    // Sem nada guardado, não dá para pagar o arranjo.
    expect(game.availableChoices.map((c) => c.id)).toEqual(['prestacoes', 'ecra_partido'])
    game.choose('ecra_partido')
    game.advance()
    game.choose('universidade')
    game.advance()
    expect(game.voiceLines.map((l) => l.voice.id)).toContain('interior')
    game.choose('foco_estudos')
    game.advance()
    expect(game.nodeText).toContain('bolsa')
    expect(game.availableChoices.map((c) => c.id)).toEqual(['erasmus_bolsa', 'estagio', 'acabar_calma'])
    game.choose('erasmus_bolsa')
    expect(game.flags).toContain('erasmus')
    game.advance()
    expect(game.currentNodeId).toBe('PRO_FIM')
  })

  it('o prólogo só tem destinos que existem', () => {
    const ids = prologo.nodes.map((n) => n.nodeId)
    for (const node of prologo.nodes) {
      for (const destino of [node.nextNode, node.skipTo, ...(node.choices || []).map((c) => c.nextNode)]) {
        if (destino) expect(ids).toContain(destino)
      }
    }
  })

  // Joga todas as combinações de escolhas em cada contexto (com uma personalidade diferente
  // em cada um, porque no prólogo a personalidade não muda as escolhas disponíveis):
  // nenhuma pode dar erro, deixar texto por preencher ou ficar sem saída.
  it('todos os caminhos chegam ao fim sem erros', () => {
    const combinacoes = [['alto', 'social'], ['medio', 'caseiro'], ['baixo', 'seguro']]
    let partidas = 0

    function jogar(contexto, personalidade, prefixo) {
      setActivePinia(createPinia())
      const { game } = novaPartida({ familyContext: contexto, personality: personalidade })
      const escolher = (id) => {
        const node = game.currentNode
        game.choose(id, node.type === 'alocacao' ? node.allocation.default : null)
        game.advance()
      }
      prefixo.forEach(escolher)
      if (game.phase === 'endgame') {
        partidas += 1
        return
      }
      expect(game.nodeText).not.toMatch(/\{\{/)
      for (const linha of game.voiceLines) expect(linha.text).not.toMatch(/\{\{/)
      // Nó sem escolhas (convergência): avança até ao fim.
      while (!game.hasPendingDecision && game.phase !== 'endgame') game.advance()
      if (game.phase === 'endgame') {
        partidas += 1
        return
      }
      const opcoes = game.availableChoices.map((c) => c.id)
      expect(opcoes.length).toBeGreaterThan(0)
      for (const id of opcoes) jogar(contexto, personalidade, [...prefixo, id])
    }

    for (const [contexto, personalidade] of combinacoes) jogar(contexto, personalidade, [])
    expect(partidas).toBeGreaterThan(100)
  }, 30000)
})

describe('histórico de mensagens', () => {
  beforeEach(() => {
    setActivePinia(createPinia())
  })

  it('guarda as falas das vozes de cada momento, sem a voz interior, e conta as por ler', () => {
    const { game } = novaPartida()
    const vozes = game.messageLog.map((m) => m.voice)
    expect(vozes).toEqual(['pais', 'rui'])
    expect(game.messageLog[0]).toMatchObject({ nodeId: 'PRO_01', age: 16, chapter: 0 })
    expect(game.unreadMessages).toBe(2)
    game.markMessagesRead()
    expect(game.unreadMessages).toBe(0)
    // A reação do Rui à escolha também chega às Mensagens.
    game.choose('verao_inteiro')
    expect(game.messageLog[2]).toMatchObject({ nodeId: 'PRO_01:reacao', voice: 'rui' })
    game.advance()
    expect(game.unreadMessages).toBe(3)
  })

  it('uma partida nova limpa o histórico', () => {
    const { game } = novaPartida()
    game.markMessagesRead()
    game.newGame(7)
    expect(game.messagesRead).toBe(0)
    expect(game.messageLog.map((m) => m.nodeId)).toEqual(['PRO_01', 'PRO_01'])
  })
})

describe('gamificação', () => {
  beforeEach(() => {
    setActivePinia(createPinia())
  })

  it('a escolha traz a reação de uma voz, com o texto já preenchido', () => {
    const { game } = novaPartida({ sex: 'feminino' })
    game.choose('verao_livre')
    game.advance()
    game.choose('dividir', { gastar: 100, poupar: 0 })
    game.advance()
    game.choose('ecra_partido')
    expect(game.lastResult.reaction.voice.id).toBe('rui')
    expect(game.lastResult.reaction.text).toContain('Mana')
  })

  it('numa divisão, o rótulo da decisão diz como se dividiu', () => {
    const { game } = novaPartida()
    game.choose('verao_inteiro')
    game.advance()
    game.choose('dividir', { gastar: 30, poupar: 70 })
    expect(game.lastResult.label).toBe('Gastar já 30% · Guardar 70%')
    expect(game.decisionHistory[1].label).toBe('Gastar já 30% · Guardar 70%')
  })

  it('a interface desbloqueia-se com a história, sem avisos no arranque', () => {
    const { game } = novaPartida({ familyContext: 'baixo' })
    // Contexto baixo: começa sem fundo nem património à vista.
    expect(game.isUnlocked('fundo')).toBe(false)
    expect(game.isUnlocked('forum')).toBe(false)
    expect(game.notifications).toEqual([])
    game.choose('verao_inteiro')
    game.advance()
    game.choose('dividir', { gastar: 50, poupar: 50 })
    expect(game.isUnlocked('fundo')).toBe(true)
    expect(game.notifications.map((n) => n.titulo)).toContain('Novo: Fundo de emergência')
  })

  it('o objetivo do prólogo mede o que se juntou no fundo desde o início', () => {
    const { game } = novaPartida({ familyContext: 'alto' })
    // O contexto alto já começa com 5000 € e isso não conta para o objetivo.
    expect(game.chapterObjective).toMatchObject({ atual: 0, alvo: 1000, cumprido: false })
    game.choose('verao_inteiro')
    game.advance()
    game.choose('dividir', { gastar: 0, poupar: 100 })
    expect(game.chapterObjective.atual).toBeGreaterThan(0)
  })

  it('o badge Fundo Consolidado é atribuído uma vez e fica guardado entre partidas', () => {
    const { game, finance } = novaPartida()
    finance.addExpense({ id: 'teste', label: 'Teste', amount: 100, kind: 'essencial' })
    finance.addMoney('fundoEmergencia', 400 - finance.balances.fundoEmergencia)
    game.review()
    game.review()
    expect(game.badges).toEqual(['fundo_consolidado'])
    expect(game.notifications.filter((n) => n.tipo === 'badge')).toHaveLength(1)
    game.newGame(3)
    expect(game.badges).toEqual([])
    expect(useProgressStore().unlockedBadges).toContain('fundo_consolidado')
  })
})

describe('caixa de mensagens', () => {
  beforeEach(() => {
    setActivePinia(createPinia())
  })

  it('o fórum desbloqueia-se depois da primeira decisão', () => {
    const { game } = novaPartida()
    expect(game.isUnlocked('forum')).toBe(false)
    game.choose('verao_inteiro')
    expect(game.isUnlocked('forum')).toBe(true)
  })

  it('ao carregar uma partida antiga, volta a calcular os desbloqueios sem avisos', () => {
    const { game } = novaPartida()
    game.choose('verao_inteiro')
    game.unlocked = []
    game.notifications = []
    game.review({ silencioso: true })
    expect(game.isUnlocked('forum')).toBe(true)
    expect(game.notifications).toEqual([])
  })
})

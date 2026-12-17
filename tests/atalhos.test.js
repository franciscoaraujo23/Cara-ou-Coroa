import { beforeEach, describe, it, expect } from 'vitest'
import { createPinia, setActivePinia } from 'pinia'
import { jogarAte, saltarPrologo } from '@/dev/atalhos'
import { novaPartida, carregarDados, prologo } from './helpers'
import cap1 from '../public/data/nodes/cap1.json'
import { usePlayerStore } from '@/stores/player'

describe('atalhos de teste (só em desenvolvimento)', () => {
  beforeEach(() => {
    setActivePinia(createPinia())
  })

  it('salta o prólogo pela universidade e para na última cena, aos 23', () => {
    const { game, player } = novaPartida()
    expect(jogarAte(game, 'PRO_FIM', { PRO_04: 'universidade' })).toBe('PRO_FIM')
    expect(game.currentNodeId).toBe('PRO_FIM')
    expect(player.prologuePath).toBe('universidade')
    expect(game.age).toBe(23)
    expect(game.phase).not.toBe('endgame')
  })

  it('salta o prólogo pelo trabalho', () => {
    const { game, player } = novaPartida()
    jogarAte(game, 'PRO_FIM', { PRO_04: 'trabalho' })
    expect(game.currentNodeId).toBe('PRO_FIM')
    expect(player.prologuePath).toBe('trabalho')
  })

  it('para num nó a meio, ainda por decidir', () => {
    const { game } = novaPartida()
    jogarAte(game, 'PRO_04')
    expect(game.currentNodeId).toBe('PRO_04')
    expect(game.hasPendingDecision).toBe(true)
  })

  it('saltar o prólogo a meio entra no capítulo 1 com o plano por decidir', () => {
    const game = carregarDados([...prologo.nodes, ...cap1.nodes])
    usePlayerStore().setCharacter({ name: 'Ana', sex: 'feminino', personality: 'social', familyContext: 'medio' })
    game.newGame(42)
    game.choose('verao_livre')
    expect(saltarPrologo(game)).toBe('C1_01')
    expect(game.phase).toBe('adulta')
    expect(game.currentChapter).toBe(1)
    expect(game.hasPendingDecision).toBe(true)
    expect(game.nodeText).not.toContain('{{')
    // O objetivo do cap. 1 só conta depois de decidir o plano deste capítulo.
    expect(game.chapterObjective.cumprido).toBe(false)
    const conta = game.facts.values.conta
    game.choose('plano', { gastar: 70, poupar: 30 })
    expect(game.lastResult.deltas.literacy).toBe(5)
    expect(game.chapterObjective.cumprido).toBe(true)
    // onlyPlan: o plano fica ativo, mas o saldo da conta não é dividido.
    expect(game.facts.values.conta).toBe(conta)
  })
})

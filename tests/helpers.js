// Prepara as stores com os JSON reais de public/data (sem fetch).
import voices from '../public/data/voices.json'
import economy from '../public/data/economy.json'
import rules from '../public/data/rules.json'
import prologo from '../public/data/nodes/prologo.json'
import badges from '../public/data/badges.json'
import { useGameStore } from '@/stores/game'
import { usePlayerStore } from '@/stores/player'
import { useFinanceStore } from '@/stores/finance'

// Cópias profundas, para que um teste não altere os dados de outro.
const copia = (obj) => JSON.parse(JSON.stringify(obj))

export function carregarDados(nodes = prologo.nodes) {
  const game = useGameStore()
  const regras = copia(rules)
  // Com nós de teste, a partida começa no primeiro deles.
  regras.inicio.primeiroNo = nodes[0].nodeId
  game.setData({ voices: copia(voices.voices), economy: copia(economy), rules: regras, nodes: copia(nodes), badges: copia(badges.badges) })
  return game
}

export function novaPartida({ personality = 'social', familyContext = 'medio', sex = 'feminino', nodes } = {}) {
  const game = carregarDados(nodes)
  usePlayerStore().setCharacter({ name: 'Ana', sex, personality, familyContext })
  game.newGame(42)
  return { game, player: usePlayerStore(), finance: useFinanceStore() }
}

export { voices, economy, rules, prologo, badges }

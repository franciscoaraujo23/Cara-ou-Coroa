// Saltar o prólogo: joga-o sozinho e entra no capítulo 1, para se ver logo a vida adulta.

// Temporário, enquanto só existem o prólogo e o C1_01. A false, o botão só aparece com `npm run dev`.
export const SALTAR_PROLOGO_VISIVEL = true

export const saltarPrologoVisivel = import.meta.env.DEV || SALTAR_PROLOGO_VISIVEL

export const PERSONAGEM_TESTE = { name: 'Tiago', sex: 'masculino', personality: 'social', familyContext: 'medio' }

// Primeira cena depois do prólogo (cap1.json). O PRO_FIM ainda não liga aqui.
export const PRIMEIRO_NO_CAP1 = 'C1_01'

// Joga sozinho até chegar ao nó `alvo` (ou ao fim, se o alvo não for encontrado).
// Em cada decisão usa a escolha de `preferencias[nodeId]` se estiver disponível;
// senão, a primeira escolha disponível. Nas alocações usa a divisão por omissão do nó.
export function jogarAte(game, alvo, preferencias = {}) {
  for (let passos = 0; passos < 200; passos++) {
    if (game.phase === 'endgame' || (game.currentNodeId === alvo && !game.lastResult)) return game.currentNodeId
    if (game.hasPendingDecision) {
      const node = game.currentNode
      const escolhas = game.availableChoices
      const escolha = escolhas.find((c) => c.id === preferencias[node.nodeId]) || escolhas[0]
      if (!escolha) throw new Error(`O nó "${node.nodeId}" não tem escolhas disponíveis.`)
      const divisao = node.type === 'alocacao' ? divisaoPorOmissao(node.allocation) : null
      game.choose(escolha.id, divisao)
    }
    game.advance()
  }
  throw new Error(`Não foi possível chegar ao nó "${alvo}".`)
}

// Joga o resto do prólogo (a partir de onde estiver) e entra no capítulo 1.
// Por omissão vai pelo trabalho: é o caminho que já tem despesas fixas aos 23 (D-04).
export function saltarPrologo(game, preferencias = { PRO_04: 'trabalho' }) {
  jogarAte(game, 'PRO_FIM', preferencias)
  if (game.phase !== 'endgame' && game.nodes[PRIMEIRO_NO_CAP1]) game.goToNode(PRIMEIRO_NO_CAP1)
  return game.currentNodeId
}

function divisaoPorOmissao(config) {
  const divisao = {}
  for (const parte of config.buckets) divisao[parte.id] = (config.default && config.default[parte.id]) || 0
  // Se o JSON não tiver uma divisão por omissão que some 100, fica tudo na última parte.
  const soma = Object.values(divisao).reduce((a, b) => a + b, 0)
  if (soma !== 100) divisao[config.buckets[config.buckets.length - 1].id] += 100 - soma
  return divisao
}

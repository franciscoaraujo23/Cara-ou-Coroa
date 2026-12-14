// Resolve valores do JSON que podem depender da economia ou do contexto familiar.
// Formas aceites:
//   120                                  número direto
//   { "ref": "rendimentos.salarioMinimoLiquido" }   caminho dentro do economy.json
//   { "contextRef": "semanada" }         campo do contexto do jogador em economy.contextos
//   { "byContext": { "alto": 0, "medio": 60 } }      valor por contexto

export function lerCaminho(objeto, caminho) {
  return caminho.split('.').reduce((atual, parte) => (atual == null ? undefined : atual[parte]), objeto)
}

export function resolverValor(valor, { economy, context }) {
  if (typeof valor === 'number') return valor
  if (valor && typeof valor === 'object') {
    let resultado
    if ('ref' in valor) resultado = lerCaminho(economy, valor.ref)
    else if ('contextRef' in valor) resultado = lerCaminho(economy, `contextos.${context}.${valor.contextRef}`)
    else if ('byContext' in valor) resultado = valor.byContext[context]
    if (typeof resultado === 'number') return resultado
  }
  throw new Error(`Não foi possível calcular o valor ${JSON.stringify(valor)}.`)
}

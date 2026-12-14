// Avaliação das condições dos nós e das escolhas (requires / excludes).
// Funções puras: recebem os "factos" do estado e não mexem em nada.

// Chaves de lista: o facto do jogador tem de estar (ou não) na lista do JSON.
const CHAVES_ESCALARES = ['context', 'path', 'personality']
// Chaves de conjunto: flags e bens que o jogador tem.
const CHAVES_CONJUNTO = ['flags', 'assets']

function verificarValores(limites, factos, comparar) {
  return Object.entries(limites).map(([chave, limite]) => {
    if (!(chave in factos.values)) throw new Error(`Condição desconhecida: "${chave}".`)
    return comparar(factos.values[chave], limite)
  })
}

// Devolve a lista de resultados (true/false) de cada critério da condição.
function avaliarCriterios(condicao, factos, modo) {
  const resultados = []
  for (const [chave, valor] of Object.entries(condicao)) {
    if (CHAVES_ESCALARES.includes(chave)) {
      resultados.push(valor.includes(factos[chave]))
    } else if (CHAVES_CONJUNTO.includes(chave)) {
      const tem = valor.map((item) => factos[chave].includes(item))
      // Em requires têm de estar todos; em excludes basta um para excluir.
      if (modo === 'requires') resultados.push(tem.every(Boolean))
      else resultados.push(tem.some(Boolean))
    } else if (chave === 'min') {
      resultados.push(...verificarValores(valor, factos, (atual, limite) => atual >= limite))
    } else if (chave === 'max') {
      resultados.push(...verificarValores(valor, factos, (atual, limite) => atual <= limite))
    } else if (chave === 'minAge') {
      resultados.push(factos.values.idade >= valor)
    } else if (chave === 'maxAge') {
      resultados.push(factos.values.idade <= valor)
    } else {
      throw new Error(`Chave de condição desconhecida: "${chave}".`)
    }
  }
  return resultados
}

// requires: passa se TODOS os critérios forem verdadeiros (ou se não houver condição).
export function cumpreRequires(condicao, factos) {
  if (!condicao) return true
  return avaliarCriterios(condicao, factos, 'requires').every(Boolean)
}

// excludes: exclui se ALGUM critério for verdadeiro.
export function cumpreExcludes(condicao, factos) {
  if (!condicao) return true
  return !avaliarCriterios(condicao, factos, 'excludes').some(Boolean)
}

// Um nó, uma escolha ou uma variante de texto está disponível se cumprir as duas.
export function estaDisponivel(item, factos) {
  return cumpreRequires(item.requires, factos) && cumpreExcludes(item.excludes, factos)
}

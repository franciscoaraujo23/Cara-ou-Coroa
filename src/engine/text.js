// Preenche as {{chaves}} dos textos com valores do estado.
//   {{conta}}               valor da chave (números formatados à portuguesa)
//   {{g:filho|filha}}       forma masculina | feminina, conforme o sexo da personagem

export function formatarNumero(valor) {
  return new Intl.NumberFormat('pt-PT', { maximumFractionDigits: 0 }).format(Math.round(valor))
}

export function preencherTexto(texto, valores, sexo) {
  if (!texto) return ''
  return texto.replace(/\{\{\s*([^}]+?)\s*\}\}/g, (original, chave) => {
    if (chave.startsWith('g:')) {
      const [masculino, feminino] = chave.slice(2).split('|')
      return sexo === 'feminino' ? feminino : masculino
    }
    if (!(chave in valores)) return original
    const valor = valores[chave]
    return typeof valor === 'number' ? formatarNumero(valor) : String(valor)
  })
}

export function formatarEuros(valor) {
  return new Intl.NumberFormat('pt-PT', { style: 'currency', currency: 'EUR', maximumFractionDigits: 0 }).format(Math.round(valor))
}

// Variação com sinal, para o feedback ("+250 €", "−4").
export function formatarVariacao(valor, euros) {
  const sinal = valor > 0 ? '+' : '−'
  const absoluto = Math.abs(valor)
  const texto = euros ? formatarEuros(absoluto) : new Intl.NumberFormat('pt-PT', { maximumFractionDigits: 1 }).format(absoluto)
  return `${sinal}${texto}`
}

// Nomes dos indicadores que aparecem nas variações (feedback e diário). `inverso`: descer é bom.
const INDICADORES = {
  conta: { label: 'Conta', euros: true },
  fundoEmergencia: { label: 'Fundo de emergência', euros: true },
  investimentos: { label: 'Investimentos', euros: true },
  divida: { label: 'Dívida', euros: true, inverso: true },
  wellbeing: { label: 'Bem-estar', euros: false },
  literacy: { label: 'Literacia', euros: false },
}

// Transforma os deltas de uma decisão numa lista pronta a mostrar: [{ id, label, text, good, tom }].
// tom: 'boa', 'ma' ou 'neutra'. Quando a conta desce porque o dinheiro passou para o fundo ou para
// investimentos, é uma transferência e não uma perda: fica neutra em vez de vermelha.
export function variacoesDe(deltas) {
  const d = deltas || {}
  const transferencia = (d.conta || 0) < 0 && ((d.fundoEmergencia || 0) > 0 || (d.investimentos || 0) > 0)
  return Object.entries(d)
    .filter(([id]) => INDICADORES[id])
    .map(([id, valor]) => {
      const good = INDICADORES[id].inverso ? valor < 0 : valor > 0
      const tom = id === 'conta' && transferencia ? 'neutra' : good ? 'boa' : 'ma'
      return { id, label: INDICADORES[id].label, text: formatarVariacao(valor, INDICADORES[id].euros), good, tom }
    })
}

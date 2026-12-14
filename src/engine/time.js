// Contas do relógio interno (D-01): tudo em meses a partir dos 16 anos.

export function idadeDe(mesesDecorridos, idadeInicial) {
  return idadeInicial + Math.floor(mesesDecorridos / 12)
}

// Quantos meses passam com o "advance" de um nó. As semanas não mexem no relógio financeiro.
export function mesesDoAvanco(advance, mesesDecorridos, idadeInicial) {
  if (!advance) return 0
  if (typeof advance.months === 'number') return advance.months
  if (typeof advance.weeks === 'number') return 0
  if (typeof advance.toAge === 'number') {
    const alvo = (advance.toAge - idadeInicial) * 12
    return Math.max(0, alvo - mesesDecorridos)
  }
  throw new Error(`Avanço inválido: ${JSON.stringify(advance)}.`)
}

// Texto do botão "Avançar" (D-25). O JSON pode trazer um label próprio.
export function textoDoAvanco(advance) {
  if (!advance) return 'Continuar'
  if (advance.label) return advance.label
  if (typeof advance.weeks === 'number') {
    return advance.weeks === 1 ? 'Avançar 1 semana' : `Avançar ${advance.weeks} semanas`
  }
  if (typeof advance.toAge === 'number') return `Avançar para os ${advance.toAge} anos`
  const meses = advance.months
  if (meses % 12 === 0) return meses === 12 ? 'Avançar 1 ano' : `Avançar ${meses / 12} anos`
  return meses === 1 ? 'Avançar 1 mês' : `Avançar ${meses} meses`
}

// Duração em texto ("1 ano", "2 anos", "1 mês", "18 meses"), para os resumos dos saltos.
export function textoDuracao(meses) {
  if (meses % 12 === 0) return meses === 12 ? '1 ano' : `${meses / 12} anos`
  return meses === 1 ? '1 mês' : `${meses} meses`
}

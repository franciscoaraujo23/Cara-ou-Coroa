import { defineStore } from 'pinia'

const CONTAS = ['conta', 'fundoEmergencia', 'investimentos', 'divida']
const CHAVES_PLANO = ['gastar', 'poupar', 'investir']

// Os valores em euros guardam-se com cêntimos, sem erros de vírgula flutuante a acumular.
function arredondar(valor) {
  return Math.round(valor * 100) / 100
}

// Estado de uma partida (sem a economia). Repor com Object.assign e não com $reset(),
// para a persistência não perder as mudanças feitas no mesmo tick.
function estadoDaPartida() {
  return {
    balances: { conta: 0, fundoEmergencia: 0, investimentos: 0, divida: 0 },
    monthlyIncome: 0,
    incomeType: 'semanada',
    expenses: [],
    monthlyPlan: { gastar: 100, poupar: 0, investir: 0 },
    hasPlan: false,
    commissionsPaid: 0,
    marketSeed: 0,
    assets: [],
    lastMonth: null,
  }
}

// Economia da personagem (D-04): saldos, rendimento, despesas discriminadas e plano mensal (D-01).
export const useFinanceStore = defineStore('finance', {
  state: () => ({
    economy: null,
    ...estadoDaPartida(),
  }),
  getters: {
    monthlyExpenses: (state) => arredondar(state.expenses.reduce((soma, d) => soma + d.amount, 0)),
    // Meses de despesas fixas que o fundo cobre. Sem despesas fixas, não faz sentido medir (null).
    emergencyFundMonths() {
      if (this.monthlyExpenses <= 0) return null
      return this.balances.fundoEmergencia / this.monthlyExpenses
    },
    isFundConsolidated() {
      if (!this.economy || this.emergencyFundMonths === null) return false
      return this.emergencyFundMonths >= this.economy.fundoEmergencia.mesesConsolidado
    },
    netWorth: (state) =>
      arredondar(state.balances.conta + state.balances.fundoEmergencia + state.balances.investimentos - state.balances.divida),
    // Conta + fundo: o dinheiro que a personagem consegue usar já.
    available: (state) => arredondar(state.balances.conta + state.balances.fundoEmergencia),
  },
  actions: {
    setEconomy(economy) {
      this.economy = economy
    },
    // Estado inicial de uma partida. A poupança inicial do contexto vai para o fundo.
    startGame(context, seed) {
      if (!this.economy) throw new Error('A economia ainda não foi carregada.')
      const dados = this.economy.contextos[context]
      if (!dados) throw new Error(`Contexto familiar desconhecido: "${context}".`)
      Object.assign(this, estadoDaPartida())
      this.balances.fundoEmergencia = dados.poupancaInicial
      this.monthlyIncome = dados.semanada
      this.incomeType = 'semanada'
      this.marketSeed = seed
    },
    addMoney(conta, valor) {
      if (!CONTAS.includes(conta)) throw new Error(`Conta desconhecida: "${conta}".`)
      if (typeof valor !== 'number' || Number.isNaN(valor)) throw new Error(`Valor inválido para ${conta}.`)
      this.balances[conta] = arredondar(this.balances[conta] + valor)
    },
    // Paga um valor pela ordem definida no economy.json (fundo, depois conta).
    // O que faltar passa a dívida (D-04).
    pay(valor) {
      if (valor < 0) throw new Error('Não se pode pagar um valor negativo.')
      let falta = valor
      for (const conta of this.economy.ordemPagamento) {
        const usar = Math.min(this.balances[conta], falta)
        this.balances[conta] = arredondar(this.balances[conta] - usar)
        falta = arredondar(falta - usar)
      }
      if (falta > 0) this.balances.divida = arredondar(this.balances.divida + falta)
      return falta
    },
    setIncome(type, amount) {
      if (!['semanada', 'apoio', 'salario'].includes(type)) throw new Error(`Tipo de rendimento inválido: "${type}".`)
      this.incomeType = type
      this.monthlyIncome = amount
    },
    updateIncome(delta) {
      this.monthlyIncome = arredondar(this.monthlyIncome + delta)
    },
    addExpense({ id, label, amount, months = null, kind = 'essencial', inflates = false }) {
      if (!id || !label) throw new Error('Uma despesa precisa de id e de nome.')
      // Sem duplicados: a mesma despesa não pode entrar duas vezes.
      if (this.expenses.some((d) => d.id === id)) throw new Error(`A despesa "${id}" já existe.`)
      this.expenses.push({ id, label, amount, monthsLeft: months, kind, inflates })
    },
    removeExpense(id) {
      this.expenses = this.expenses.filter((d) => d.id !== id)
    },
    setPlan(plano) {
      const valores = CHAVES_PLANO.map((chave) => plano[chave] ?? 0)
      if (valores.some((v) => !Number.isInteger(v) || v < 0 || v > 100)) {
        throw new Error('O plano usa percentagens inteiras entre 0 e 100.')
      }
      if (valores.reduce((a, b) => a + b, 0) !== 100) throw new Error('O plano tem de somar 100%.')
      this.monthlyPlan = { gastar: valores[0], poupar: valores[1], investir: valores[2] }
      this.hasPlan = true
    },
    // Põe dinheiro no fundo até ao alvo (meses de despesas). O resto vai para a conta.
    save(valor) {
      const { mesesAlvo } = this.economy.fundoEmergencia
      if (this.monthlyExpenses <= 0) {
        this.addMoney('fundoEmergencia', valor)
        return
      }
      const espaco = Math.max(0, mesesAlvo * this.monthlyExpenses - this.balances.fundoEmergencia)
      const paraFundo = Math.min(espaco, valor)
      this.addMoney('fundoEmergencia', paraFundo)
      this.addMoney('conta', valor - paraFundo)
    },
    // Aplica um mês do plano (D-01 + D-04). Devolve um relatório que a store do jogo
    // usa para o bem-estar e a interface usa para mostrar o que aconteceu.
    applyMonth({ mesDoAno, fazAnos, path, flags }) {
      const eco = this.economy
      if (fazAnos) {
        // Uma vez por ano: inflação nas despesas e crescimento do salário.
        for (const despesa of this.expenses) {
          if (despesa.inflates) despesa.amount = arredondar(despesa.amount * (1 + eco.inflacaoAnual))
        }
        const crescimento = eco.rendimentos.crescimentoAnual[path]
        if (this.incomeType === 'salario' && crescimento) {
          this.monthlyIncome = arredondar(this.monthlyIncome * (1 + crescimento))
        }
      }

      // Os salários recebem-se 14 vezes por ano: subsídios em julho e dezembro.
      const subsidio = this.incomeType === 'salario' && eco.mesesSubsidio.includes(mesDoAno)
      const rendimento = subsidio ? this.monthlyIncome * 2 : this.monthlyIncome
      const despesas = this.monthlyExpenses
      const prestacoes = this.expenses.filter((d) => d.kind === 'prestacao').reduce((s, d) => s + d.amount, 0)

      // As despesas com prazo (prestações) acabam quando chegam a 0 meses.
      for (const despesa of this.expenses) {
        if (despesa.monthsLeft !== null) despesa.monthsLeft -= 1
      }
      this.expenses = this.expenses.filter((d) => d.monthsLeft === null || d.monthsLeft > 0)

      const sobra = arredondar(rendimento - despesas)
      const relatorio = {
        rendimento: arredondar(rendimento),
        despesas,
        sobra,
        gasto: 0,
        poupado: 0,
        investido: 0,
        emFalta: 0,
        partilhaGasto: this.monthlyPlan.gastar,
        taxaEsforco: rendimento > 0 ? prestacoes / rendimento : 0,
        subsidio,
      }

      if (sobra >= 0) {
        relatorio.gasto = arredondar((sobra * this.monthlyPlan.gastar) / 100)
        relatorio.poupado = arredondar((sobra * this.monthlyPlan.poupar) / 100)
        relatorio.investido = arredondar((sobra * this.monthlyPlan.investir) / 100)
        this.save(relatorio.poupado)
        this.addMoney('investimentos', relatorio.investido)
        // Arredondamentos: o que sobrar fica na conta.
        this.addMoney('conta', arredondar(sobra - relatorio.gasto - relatorio.poupado - relatorio.investido))
      } else {
        relatorio.emFalta = this.pay(-sobra)
      }

      // O fundo só rende se houver conta poupança (C1_04); a conta à ordem rende 0%.
      const fundo = eco.fundoEmergencia
      if (flags.includes(fundo.flagRendimento)) {
        this.balances.fundoEmergencia = arredondar(this.balances.fundoEmergencia * Math.pow(1 + fundo.taxaAnual, 1 / 12))
      }

      this.lastMonth = relatorio
      return relatorio
    },
  },
  persist: { omit: ['economy'] },
})

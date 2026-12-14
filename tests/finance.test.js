import { beforeEach, describe, it, expect } from 'vitest'
import { createPinia, setActivePinia } from 'pinia'
import { useFinanceStore } from '@/stores/finance'
import economy from '../public/data/economy.json'

beforeEach(() => setActivePinia(createPinia()))

function preparar(contexto = 'medio') {
  const finance = useFinanceStore()
  finance.setEconomy(JSON.parse(JSON.stringify(economy)))
  finance.startGame(contexto, 1)
  return finance
}

const mesNormal = { mesDoAno: 2, fazAnos: false, path: 'trabalho', flags: [] }

describe('store finance', () => {
  it('a poupança inicial do contexto vai para o fundo de emergência', () => {
    expect(preparar('alto').balances.fundoEmergencia).toBe(5000)
    expect(preparar('baixo').balances.fundoEmergencia).toBe(0)
    expect(preparar('medio').monthlyIncome).toBe(50)
  })

  it('não começa sem economia nem com um contexto desconhecido', () => {
    const finance = useFinanceStore()
    expect(() => finance.startGame('medio', 1)).toThrow('economia')
    finance.setEconomy(economy)
    expect(() => finance.startGame('rico', 1)).toThrow('Contexto familiar desconhecido')
  })

  it('pagar usa o fundo, depois a conta, e o que falta vira dívida', () => {
    const finance = preparar('medio')
    finance.addMoney('conta', 100)
    const falta = finance.pay(1150)
    expect(finance.balances.fundoEmergencia).toBe(0)
    expect(finance.balances.conta).toBe(0)
    expect(falta).toBe(50)
    expect(finance.balances.divida).toBe(50)
    expect(finance.netWorth).toBe(-50)
  })

  it('valida contas, planos e despesas duplicadas', () => {
    const finance = preparar()
    expect(() => finance.addMoney('carteira', 10)).toThrow('Conta desconhecida')
    expect(() => finance.setPlan({ gastar: 60, poupar: 30 })).toThrow('somar 100')
    expect(() => finance.setPlan({ gastar: 50.5, poupar: 49.5 })).toThrow('inteiras')
    finance.addExpense({ id: 'casa', label: 'Casa', amount: 100 })
    expect(() => finance.addExpense({ id: 'casa', label: 'Casa', amount: 100 })).toThrow('já existe')
  })

  it('aplica o plano mensal ao que sobra (D-01, D-04)', () => {
    const finance = preparar('baixo')
    finance.setIncome('salario', 1000)
    finance.addExpense({ id: 'casa', label: 'Casa', amount: 400 })
    finance.setPlan({ gastar: 25, poupar: 75 })
    const r = finance.applyMonth(mesNormal)
    expect(r.sobra).toBe(600)
    expect(r.gasto).toBe(150)
    expect(r.poupado).toBe(450)
    expect(finance.balances.fundoEmergencia).toBe(450)
  })

  it('o fundo enche até ao alvo e o resto vai para a conta', () => {
    const finance = preparar('baixo')
    finance.addExpense({ id: 'casa', label: 'Casa', amount: 100 })
    finance.save(800)
    // Alvo: 6 meses × 100 € = 600 €
    expect(finance.balances.fundoEmergencia).toBe(600)
    expect(finance.balances.conta).toBe(200)
    expect(finance.emergencyFundMonths).toBe(6)
    expect(finance.isFundConsolidated).toBe(true)
  })

  it('sem despesas fixas, os meses de fundo não se medem', () => {
    expect(preparar().emergencyFundMonths).toBeNull()
  })

  it('o salário paga subsídio em julho e dezembro', () => {
    const finance = preparar('baixo')
    finance.setIncome('salario', 800)
    finance.setPlan({ gastar: 0, poupar: 100 })
    expect(finance.applyMonth({ ...mesNormal, mesDoAno: 6 }).rendimento).toBe(1600)
    expect(finance.applyMonth({ ...mesNormal, mesDoAno: 7 }).rendimento).toBe(800)
  })

  it('a semanada não tem subsídio', () => {
    const finance = preparar('medio')
    finance.setPlan({ gastar: 0, poupar: 100 })
    expect(finance.applyMonth({ ...mesNormal, mesDoAno: 11 }).rendimento).toBe(50)
  })

  it('quando falta dinheiro, sai do fundo e depois da conta', () => {
    const finance = preparar('medio')
    finance.addExpense({ id: 'casa', label: 'Casa', amount: 150 })
    const r = finance.applyMonth(mesNormal)
    expect(r.sobra).toBe(-100)
    expect(finance.balances.fundoEmergencia).toBe(900)
  })

  it('as prestações acabam ao fim dos meses previstos', () => {
    const finance = preparar('medio')
    finance.setPlan({ gastar: 50, poupar: 50 })
    finance.addExpense({ id: 'tlm', label: 'Telemóvel', amount: 15, months: 2, kind: 'prestacao' })
    finance.applyMonth(mesNormal)
    expect(finance.expenses).toHaveLength(1)
    finance.applyMonth(mesNormal)
    expect(finance.expenses).toHaveLength(0)
  })

  it('uma vez por ano: inflação nas despesas e aumento do salário', () => {
    const finance = preparar('baixo')
    finance.setIncome('salario', 1000)
    finance.addExpense({ id: 'casa', label: 'Casa', amount: 100, inflates: true })
    finance.addExpense({ id: 'tlm', label: 'Telemóvel', amount: 15, months: 10, kind: 'prestacao' })
    finance.setPlan({ gastar: 0, poupar: 100 })
    finance.applyMonth({ ...mesNormal, fazAnos: true })
    expect(finance.expenses.find((d) => d.id === 'casa').amount).toBe(102)
    expect(finance.expenses.find((d) => d.id === 'tlm').amount).toBe(15)
    expect(finance.monthlyIncome).toBe(1030)
  })

  it('o fundo só rende com a flag da conta poupança', () => {
    const finance = preparar('alto')
    finance.setPlan({ gastar: 100, poupar: 0 })
    finance.applyMonth(mesNormal)
    expect(finance.balances.fundoEmergencia).toBe(5000)
    finance.applyMonth({ ...mesNormal, flags: ['conta_poupanca'] })
    expect(finance.balances.fundoEmergencia).toBeGreaterThan(5000)
  })
})

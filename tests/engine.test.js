import { describe, it, expect } from 'vitest'
import { cumpreRequires, cumpreExcludes, estaDisponivel } from '@/engine/conditions'
import { resolverValor } from '@/engine/values'
import { preencherTexto } from '@/engine/text'
import { idadeDe, mesesDoAvanco, textoDoAvanco, textoDuracao } from '@/engine/time'
import { criarAleatorio } from '@/engine/random'
import economy from '../public/data/economy.json'

const factos = {
  context: 'medio',
  path: 'trabalho',
  personality: 'social',
  flags: ['carta', 'trabalhou_verao'],
  assets: ['carro'],
  values: { conta: 100, fundoEmergencia: 50, disponivel: 150, idade: 19 },
}

describe('condições (requires / excludes)', () => {
  it('sem condição, está sempre disponível', () => {
    expect(estaDisponivel({}, factos)).toBe(true)
  })

  it('requires exige todos os critérios', () => {
    expect(cumpreRequires({ flags: ['carta'], context: ['medio', 'alto'] }, factos)).toBe(true)
    expect(cumpreRequires({ flags: ['carta', 'erasmus'] }, factos)).toBe(false)
    expect(cumpreRequires({ path: ['universidade'] }, factos)).toBe(false)
  })

  it('excludes exclui com um só critério verdadeiro', () => {
    expect(cumpreExcludes({ context: ['baixo'] }, factos)).toBe(true)
    expect(cumpreExcludes({ assets: ['casa', 'carro'] }, factos)).toBe(false)
  })

  it('compara valores mínimos, máximos e idade', () => {
    expect(cumpreRequires({ min: { disponivel: 120 } }, factos)).toBe(true)
    expect(cumpreRequires({ min: { conta: 120 } }, factos)).toBe(false)
    expect(cumpreRequires({ max: { conta: 100 } }, factos)).toBe(true)
    expect(cumpreRequires({ minAge: 18, maxAge: 20 }, factos)).toBe(true)
    expect(cumpreRequires({ personality: ['caseiro'] }, factos)).toBe(false)
  })

  it('dá erro com chaves desconhecidas, para apanhar gralhas no JSON', () => {
    expect(() => cumpreRequires({ flag: ['carta'] }, factos)).toThrow('Chave de condição desconhecida')
    expect(() => cumpreRequires({ min: { saldo: 1 } }, factos)).toThrow('Condição desconhecida')
  })
})

describe('valores do JSON', () => {
  const ctx = { economy, context: 'baixo' }

  it('resolve números, caminhos, contexto e valores por contexto', () => {
    expect(resolverValor(120, ctx)).toBe(120)
    expect(resolverValor({ ref: 'rendimentos.salarioMinimoLiquido' }, ctx)).toBe(819)
    expect(resolverValor({ contextRef: 'contribuicaoCasa' }, ctx)).toBe(200)
    expect(resolverValor({ byContext: { baixo: 7, alto: 0 } }, ctx)).toBe(7)
  })

  it('dá erro se o valor não existir', () => {
    expect(() => resolverValor({ ref: 'nao.existe' }, ctx)).toThrow()
    expect(() => resolverValor({ byContext: { alto: 1 } }, ctx)).toThrow()
    expect(() => resolverValor('100', ctx)).toThrow()
  })
})

describe('textos com {{chaves}}', () => {
  it('preenche valores e formata números à portuguesa', () => {
    const esperado = new Intl.NumberFormat('pt-PT').format(12500)
    expect(preencherTexto('Tens {{conta}} €.', { conta: 12500.4 })).toBe(`Tens ${esperado} €.`)
  })

  it('escolhe a forma do sexo da personagem', () => {
    expect(preencherTexto('Não dá, {{g:filho|filha}}.', {}, 'feminino')).toBe('Não dá, filha.')
    expect(preencherTexto('Não dá, {{g:filho|filha}}.', {}, 'masculino')).toBe('Não dá, filho.')
  })

  it('deixa as chaves desconhecidas à vista, para se notar o erro', () => {
    expect(preencherTexto('Olá {{xpto}}', {})).toBe('Olá {{xpto}}')
  })
})

describe('tempo', () => {
  it('a idade é derivada dos meses', () => {
    expect(idadeDe(0, 16)).toBe(16)
    expect(idadeDe(23, 16)).toBe(17)
    expect(idadeDe(24, 16)).toBe(18)
  })

  it('calcula os meses de cada avanço; as semanas não mexem no relógio', () => {
    expect(mesesDoAvanco(null, 0, 16)).toBe(0)
    expect(mesesDoAvanco({ months: 12 }, 0, 16)).toBe(12)
    expect(mesesDoAvanco({ weeks: 1 }, 0, 16)).toBe(0)
    expect(mesesDoAvanco({ toAge: 23 }, 24, 16)).toBe(60)
    expect(() => mesesDoAvanco({ dias: 3 }, 0, 16)).toThrow('Avanço inválido')
  })

  it('o texto do botão vem do advance', () => {
    expect(textoDoAvanco(null)).toBe('Continuar')
    expect(textoDoAvanco({ months: 1 })).toBe('Avançar 1 mês')
    expect(textoDoAvanco({ months: 12 })).toBe('Avançar 1 ano')
    expect(textoDoAvanco({ weeks: 1 })).toBe('Avançar 1 semana')
    expect(textoDoAvanco({ toAge: 27 })).toBe('Avançar para os 27 anos')
    expect(textoDoAvanco({ months: 3, label: 'Esperar pelo verão' })).toBe('Esperar pelo verão')
  })
})

describe('aleatório com semente', () => {
  it('a mesma semente dá a mesma sequência', () => {
    const a = criarAleatorio(7)
    const b = criarAleatorio(7)
    expect([a(), a(), a()]).toEqual([b(), b(), b()])
  })
})

describe('textoDuracao', () => {
  it('escreve anos quando dá certo e meses no resto', () => {
    expect(textoDuracao(12)).toBe('1 ano')
    expect(textoDuracao(24)).toBe('2 anos')
    expect(textoDuracao(1)).toBe('1 mês')
    expect(textoDuracao(18)).toBe('18 meses')
  })
})

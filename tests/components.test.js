import { describe, it, expect, vi, afterEach } from 'vitest'
import { mount } from '@vue/test-utils'
import VoiceCard from '@/components/VoiceCard.vue'
import ChoiceCard from '@/components/ChoiceCard.vue'
import AllocationSlider from '@/components/AllocationSlider.vue'
import FeedbackPanel from '@/components/FeedbackPanel.vue'
import AdvanceButton from '@/components/AdvanceButton.vue'
import ConfirmDialog from '@/components/ConfirmDialog.vue'
import * as api from '@/api/api'
import { voices } from './helpers'

describe('componentes', () => {
  it('VoiceCard mostra as iniciais, o nome, a fala e a cor da voz', () => {
    const rui = voices.voices.find((v) => v.id === 'rui')
    const wrapper = mount(VoiceCard, { props: { voice: rui, text: 'Bora!' } })
    expect(wrapper.text()).toContain('Rui')
    expect(wrapper.text()).toContain('Bora!')
    expect(wrapper.find('.voz__avatar').text()).toBe(rui.iniciais)
    expect(wrapper.attributes('style')).toContain('--cor-voz')
  })

  it('ChoiceCard emite escolher-opcao com o id', async () => {
    const wrapper = mount(ChoiceCard, {
      props: { choices: [{ id: 'a', label: 'Opção A' }, { id: 'b', label: 'Opção B' }] },
    })
    await wrapper.findAll('button')[1].trigger('click')
    expect(wrapper.emitted('escolher-opcao')).toEqual([['b']])
  })

  it('ChoiceCard mostra quem apoia cada escolha', () => {
    const wrapper = mount(ChoiceCard, {
      props: {
        choices: [{ id: 'a', label: 'Trabalhar', voice: 'pais' }, { id: 'b', label: 'Praia', voice: 'rui' }, { id: 'c', label: 'Sem voz' }],
        voices: voices.voices,
      },
    })
    const avatares = wrapper.findAll('.escolha__voz-avatar')
    expect(avatares.map((a) => a.text())).toEqual(['PM', 'R'])
    expect(wrapper.findAll('button')[1].text()).toContain('apoiado por Rui')
  })

  it('ChoiceCard aceita as teclas 1 a 9 e ignora-as dentro de campos de texto', async () => {
    const wrapper = mount(ChoiceCard, {
      props: { choices: [{ id: 'a', label: 'Opção A' }, { id: 'b', label: 'Opção B' }] },
      attachTo: document.body,
    })
    document.dispatchEvent(new KeyboardEvent('keydown', { key: '2' }))
    document.dispatchEvent(new KeyboardEvent('keydown', { key: '7' }))
    const campo = document.createElement('input')
    document.body.appendChild(campo)
    campo.dispatchEvent(new KeyboardEvent('keydown', { key: '1', bubbles: true }))
    expect(wrapper.emitted('escolher-opcao')).toEqual([['b']])
    campo.remove()
    wrapper.unmount()
  })

  it('AllocationSlider soma sempre 100% e emite a divisão', async () => {
    const wrapper = mount(AllocationSlider, {
      props: {
        buckets: [{ id: 'gastar', label: 'Gastar' }, { id: 'poupar', label: 'Guardar' }],
        initial: { gastar: 50, poupar: 50 },
        total: 200,
      },
    })
    await wrapper.find('input[type="range"]').setValue(30)
    expect(wrapper.text()).toContain('70%')
    await wrapper.find('form').trigger('submit')
    expect(wrapper.emitted('confirmar-divisao')).toEqual([[{ gastar: 30, poupar: 70 }]])
  })

  it('FeedbackPanel mostra as variações com sinal e o saber mais', () => {
    const wrapper = mount(FeedbackPanel, {
      props: {
        result: { label: 'Trabalhar', deltas: { conta: 500, wellbeing: -6 }, feedback: 'Boa.', learnMore: { topic: 'Rendimento' } },
      },
    })
    expect(wrapper.find('.positivo').text()).toContain('+')
    expect(wrapper.find('.negativo').text()).toContain('−6')
    expect(wrapper.text()).toContain('Saber mais: Rendimento')
  })

  it('AdvanceButton não emite quando está desativado', async () => {
    const wrapper = mount(AdvanceButton, { props: { label: 'Avançar 1 ano', disabled: true } })
    await wrapper.find('button').trigger('click')
    expect(wrapper.emitted('avancar')).toBeUndefined()
  })

  it('ConfirmDialog emite cancelar com Escape e confirmar no botão', async () => {
    const wrapper = mount(ConfirmDialog, { props: { title: 'Sair da partida?', confirmLabel: 'Sair' }, attachTo: document.body })
    window.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }))
    expect(wrapper.emitted('cancelar')).toHaveLength(1)
    await wrapper.findAll('button').find((b) => b.text() === 'Sair').trigger('click')
    expect(wrapper.emitted('confirmar')).toHaveLength(1)
    wrapper.unmount()
  })
})

describe('api.js', () => {
  afterEach(() => vi.restoreAllMocks())

  it('get devolve o JSON', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValue(new Response('{"ok":true}', { status: 200 }))
    await expect(api.get('/data', 'x.json')).resolves.toEqual({ ok: true })
    expect(fetch).toHaveBeenCalledWith('/data/x.json', undefined)
  })

  it('dá erro quando o ficheiro não existe', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => {})
    vi.spyOn(globalThis, 'fetch').mockResolvedValue(new Response('não encontrado', { status: 404 }))
    await expect(api.get('/data', 'nada.json')).rejects.toThrow('404')
  })
})

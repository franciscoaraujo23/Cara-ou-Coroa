import { describe, it, expect, vi, afterEach } from 'vitest'
import { mount } from '@vue/test-utils'
import AdvanceButton from '@/components/AdvanceButton.vue'
import ConfirmDialog from '@/components/ConfirmDialog.vue'
import * as api from '@/api/api'

describe('componentes', () => {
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

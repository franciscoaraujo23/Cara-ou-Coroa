import { beforeEach, it, expect } from 'vitest'
import { createApp, nextTick } from 'vue'
import { createPinia, setActivePinia } from 'pinia'
import piniaPluginPersistedstate from 'pinia-plugin-persistedstate'
import { novaPartida } from './helpers'

beforeEach(() => {
  localStorage.clear()
  const pinia = createPinia()
  pinia.use(piniaPluginPersistedstate)
  // Os plugins da Pinia só ficam ativos quando a Pinia é instalada numa app.
  createApp({}).use(pinia)
  setActivePinia(pinia)
})

it('uma partida nova fica logo guardada, sem os dados dos JSON', async () => {
  novaPartida({ familyContext: 'alto' })
  await nextTick()
  const jogo = JSON.parse(localStorage.getItem('game'))
  expect(jogo.currentNodeId).toBe('PRO_01')
  expect(jogo.phase).toBe('prologo')
  expect(jogo.nodes).toBeUndefined()
  expect(JSON.parse(localStorage.getItem('finance')).balances.fundoEmergencia).toBe(5000)
})

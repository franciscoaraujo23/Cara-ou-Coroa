import { createRouter, createWebHashHistory } from 'vue-router'
import { usePlayerStore } from '@/stores/player'
import { useGameStore } from '@/stores/game'
import InicioView from '@/views/InicioView.vue'
import CriarView from '@/views/CriarView.vue'
import JogarView from '@/views/JogarView.vue'
import PainelView from '@/views/PainelView.vue'
import MensagensView from '@/views/MensagensView.vue'
import ContaView from '@/views/ContaView.vue'
import FimView from '@/views/FimView.vue'
import NaoEncontradoView from '@/views/NaoEncontradoView.vue'

const router = createRouter({
  // Hash history: o GitHub Pages não devolve o index.html noutros caminhos.
  history: createWebHashHistory(import.meta.env.BASE_URL),
  // Cada ecrã novo começa no topo; o botão "voltar" do browser repõe a posição anterior.
  scrollBehavior(to, from, savedPosition) {
    return savedPosition || { top: 0 }
  },
  routes: [
    { path: '/', name: 'inicio', component: InicioView, meta: { title: 'Início' } },
    { path: '/criar', name: 'criar', component: CriarView, meta: { title: 'Criar personagem' } },
    {
      path: '/jogar',
      component: JogarView,
      meta: { requiresGame: true },
      // Separadores do hub (D-25) como rotas filhas, ao estilo da FICHA07.
      children: [
        { path: '', redirect: { name: 'painel' } },
        { path: 'inicio', name: 'painel', component: PainelView, meta: { title: 'Início' } },
        { path: 'mensagens', name: 'mensagens', component: MensagensView, meta: { title: 'Mensagens' } },
        { path: 'conta', name: 'conta', component: ContaView, meta: { title: 'Conta' } },
      ],
    },
    { path: '/fim', name: 'fim', component: FimView, meta: { title: 'Resumo', requiresEnd: true } },
    { path: '/:pathMatch(.*)*', name: 'nao-encontrado', component: NaoEncontradoView, meta: { title: 'Página não encontrada' } },
  ],
})

router.beforeEach((to) => {
  const player = usePlayerStore()
  const game = useGameStore()
  // Sem personagem ou sem partida não se entra no jogo.
  if (to.matched.some((r) => r.meta.requiresGame)) {
    if (!player.hasCharacter || !game.currentNodeId) return { name: 'criar' }
    if (game.phase === 'endgame') return { name: 'fim' }
  }
  // O resumo só existe depois de a partida acabar.
  if (to.meta.requiresEnd && game.phase !== 'endgame') return { name: 'inicio' }
  return true
})

router.afterEach((to, from, failure) => {
  if (!failure) document.title = to.meta.title ? `${to.meta.title} · Cara ou Coroa` : 'Cara ou Coroa'
})

export default router

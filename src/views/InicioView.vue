<template>
  <main class="inicio">
    <!-- Cenário: céu à noite, lua e cidade com janelas acesas (decorativo) -->
    <div class="cenario" aria-hidden="true">
      <span v-for="(e, i) in estrelas" :key="`e${i}`" class="estrela" :style="e"></span>
      <span class="lua"></span>
      <span v-for="(p, i) in fundo" :key="`f${i}`" class="predio predio--fundo" :style="p"></span>
      <span v-for="(p, i) in predios" :key="`p${i}`" class="predio" :class="{ 'predio--alt': p.alternado }" :style="p.estilo">
        <span v-for="(j, k) in p.janelas" :key="k" class="janela" :style="j"></span>
      </span>
      <span class="cenario__sombra"></span>
    </div>

    <div class="inicio__bloco">
      <CoinFlip :size="104" interactive class="inicio__moeda" />
      <h1 class="inicio__titulo">Cara ou Coroa</h1>
      <p class="inicio__sub">19 anos de vida. Cada euro conta. Ninguém tem sempre razão.</p>

      <nav class="menu" aria-label="Menu principal">
        <RouterLink v-if="emCurso" :to="{ name: 'painel' }" class="botao menu__principal">
          Continuar
          <span class="menu__extra">{{ gameStore.age }} anos</span>
        </RouterLink>
        <RouterLink :to="{ name: 'criar' }" :class="emCurso ? 'menu__item' : 'botao menu__principal'">
          Nova partida
          <GameIcon v-if="!emCurso" name="seta" />
        </RouterLink>
        <button v-if="saltarVisivel" type="button" class="menu__item" :disabled="!gameStore.loaded" @click="saltar">
          Saltar o prólogo
          <span class="menu__extra">teste</span>
        </button>
        <p v-if="erro" class="erro" role="alert">{{ erro }}</p>
      </nav>
    </div>

    <!-- O elenco: as vozes que te vão dar conselhos -->
    <ul class="elenco" aria-label="Quem vais conhecer">
      <li v-for="p in elenco" :key="p.id" class="elenco__pessoa" :class="{ 'elenco__pessoa--tu': p.tu }">
        <CharacterAvatar :who="p.id" :size="64" :ring="p.tu ? 'var(--cor-destaque)' : 'rgba(255,255,255,.12)'" :class="{ flutuar: p.tu }" />
        <span class="elenco__nome">{{ p.nome }}</span>
      </li>
    </ul>

    <footer class="rodape">
      <span>1 jogador · dos 16 aos 35 anos</span>
      <span>Grupo 12 · 2026</span>
    </footer>
  </main>
</template>

<script>
import { mapStores } from 'pinia'
import { useGameStore } from '@/stores/game'
import { usePlayerStore } from '@/stores/player'
import { PERSONAGEM_TESTE, saltarPrologoVisivel, saltarPrologo } from '@/dev/atalhos'
import CharacterAvatar from '@/components/CharacterAvatar.vue'
import GameIcon from '@/components/GameIcon.vue'
import CoinFlip from '@/components/CoinFlip.vue'
import { criarAleatorio } from '@/engine/random'

// Semente fixa: o céu e a cidade são sempre iguais.
function cenario() {
  const rnd = criarAleatorio(7)
  const estrelas = Array.from({ length: 60 }, () => {
    const z = rnd() > 0.85 ? 3 : 2
    return {
      left: `${(rnd() * 99).toFixed(2)}%`,
      top: `${(rnd() * 55).toFixed(2)}%`,
      width: `${z}px`,
      height: `${z}px`,
      '--brilho': (0.25 + rnd() * 0.6).toFixed(2),
      animationDelay: `${(rnd() * 4).toFixed(2)}s`,
      animationDuration: `${(2.5 + rnd() * 3).toFixed(2)}s`,
    }
  })
  // [posição, largura, altura] em % da largura e px de altura, como na prancha V4 (1440px)
  const F = [[-20, 120, 330], [90, 100, 280], [200, 140, 360], [330, 90, 300], [440, 130, 250], [580, 110, 340], [700, 150, 290], [860, 100, 370], [960, 140, 300], [1110, 120, 340], [1240, 110, 280], [1350, 120, 320]]
  const B = [[0, 140, 230], [150, 90, 170], [250, 130, 290], [390, 110, 200], [510, 160, 140], [680, 120, 190], [810, 100, 250], [920, 150, 160], [1080, 90, 270], [1180, 140, 200], [1330, 110, 230]]
  const pct = (px) => `${((px / 1440) * 100).toFixed(3)}%`
  const fundo = F.map(([x, w, h]) => ({ left: pct(x), width: pct(w), height: `${h}px` }))
  const predios = B.map(([x, w, h], i) => {
    const janelas = []
    for (let y = 30; y < h - 30; y += 34) {
      for (let xx = 18; xx < w - 20; xx += 28) {
        const r = rnd()
        if (r > 0.6) {
          const janela = { left: `${((xx / w) * 100).toFixed(1)}%`, bottom: `${y}px`, '--luz': (0.35 + r * 0.5).toFixed(2) }
          // Algumas janelas acendem e apagam, como numa cidade a sério
          if (r > 0.93) janela.animation = `piscar ${(4 + r * 6).toFixed(1)}s ${(r * 5).toFixed(1)}s ease-in-out infinite`
          janelas.push(janela)
        }
      }
    }
    return { estilo: { left: pct(x), width: pct(w), height: `${h}px` }, alternado: i % 2 === 1, janelas }
  })
  return { estrelas, fundo, predios }
}

export default {
  name: 'InicioView',
  components: { CharacterAvatar, GameIcon, CoinFlip },
  data() {
    return { erro: '', saltarVisivel: saltarPrologoVisivel, ...cenario() }
  },
  computed: {
    ...mapStores(useGameStore, usePlayerStore),
    emCurso() {
      return this.playerStore.hasCharacter && Boolean(this.gameStore.currentNodeId) && this.gameStore.phase !== 'endgame'
    },
    elenco() {
      const tu = this.playerStore.playerPortrait
      const nome = this.emCurso ? `Tu · ${this.playerStore.playerName}` : 'Tu'
      return [
        { id: 'mae', nome: 'Mãe' },
        { id: 'pai', nome: 'Pai' },
        { id: 'rui', nome: 'Rui' },
        { id: tu, nome, tu: true },
        { id: 'leo', nome: '@leo.lucro' },
        { id: 'mendes', nome: 'Sr. Mendes' },
      ]
    },
  },
  methods: {
    // Sem passar pela criação: personagem por omissão e o prólogo jogado sozinho até ao capítulo 1.
    saltar() {
      try {
        this.erro = ''
        this.playerStore.setCharacter(PERSONAGEM_TESTE)
        this.gameStore.newGame()
        saltarPrologo(this.gameStore)
        this.$router.push({ name: this.gameStore.phase === 'endgame' ? 'fim' : 'painel' })
      } catch (error) {
        this.erro = error.message
      }
    },
  },
}
</script>

<style scoped>
.inicio {
  position: relative;
  min-height: 100dvh;
  overflow: hidden;
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: var(--espaco-7) var(--espaco-4) var(--espaco-5);
  background: linear-gradient(180deg, #0c0e1e 0%, #17173a 45%, #34224f 78%, #4a2a52 100%);
}

/* ---------- Cenário ---------- */
.cenario {
  position: absolute;
  inset: 0;
  pointer-events: none;
}

.estrela {
  position: absolute;
  border-radius: 50%;
  background: #fff;
  opacity: var(--brilho);
  animation: cintilar 3s ease-in-out infinite;
}

@keyframes cintilar {
  50% {
    opacity: calc(var(--brilho) * 0.25);
  }
}

.lua {
  position: absolute;
  right: 14%;
  top: 84px;
  width: 84px;
  height: 84px;
  border-radius: 50%;
  background: #fff3d6;
  box-shadow: 0 0 0 18px rgba(255, 243, 214, 0.06), 0 0 0 40px rgba(255, 243, 214, 0.03);
}

.predio {
  position: absolute;
  bottom: 0;
  border-radius: 12px 12px 0 0;
  background: var(--cor-predio);
}

.predio--alt {
  background: var(--cor-predio-alt);
}

.predio--fundo {
  border-radius: 10px 10px 0 0;
  background: var(--cor-predio-fundo);
  opacity: 0.7;
}

.janela {
  position: absolute;
  width: 10px;
  height: 14px;
  border-radius: 3px;
  background: var(--cor-destaque);
  opacity: var(--luz);
}

@keyframes piscar {
  0%,
  40%,
  100% {
    opacity: var(--luz);
  }
  50%,
  85% {
    opacity: 0.05;
  }
}

.cenario__sombra {
  position: absolute;
  left: 0;
  right: 0;
  bottom: 0;
  height: 300px;
  background: linear-gradient(180deg, rgba(14, 16, 32, 0) 0%, rgba(14, 16, 32, 0.88) 70%);
}

/* ---------- Título e menu ---------- */
.inicio__bloco {
  position: relative;
  margin-bottom: var(--espaco-7);
  display: flex;
  flex-direction: column;
  align-items: center;
  text-align: center;
  width: 100%;
}

.inicio__moeda {
  margin-bottom: 6px;
}

.inicio__titulo {
  margin: 18px 0 0;
  animation: titulo-entrar 0.9s cubic-bezier(0.2, 0.8, 0.3, 1.1) both;
  color: var(--cor-destaque);
  font-size: clamp(3.5rem, 1.5rem + 7vw, 7rem);
  line-height: 1;
  letter-spacing: -0.03em;
  text-shadow: 0 12px 40px rgba(255, 197, 71, 0.18);
}

.inicio__sub {
  margin: 18px 0 0;
  animation: titulo-entrar 0.9s 0.15s cubic-bezier(0.2, 0.8, 0.3, 1) both;
  color: var(--cor-texto-corpo);
  font-size: clamp(1.0625rem, 0.9rem + 0.6vw, 1.375rem);
  text-wrap: balance;
}

.menu {
  display: flex;
  flex-direction: column;
  gap: 10px;
  width: min(100%, 380px);
  margin-top: var(--espaco-6);
  padding: 20px;
  border: var(--borda);
  border-radius: var(--raio);
  background: rgba(23, 26, 46, 0.88);
  box-shadow: var(--sombra);
  backdrop-filter: blur(6px);
  animation: titulo-entrar 0.9s 0.3s cubic-bezier(0.2, 0.8, 0.3, 1) both;
}

.menu__principal {
  justify-content: space-between;
}

.menu__item {
  display: flex;
  align-items: center;
  justify-content: space-between;
  min-height: 52px;
  padding: 0 18px;
  border: none;
  border-radius: var(--raio-s);
  background: var(--cor-vidro);
  color: var(--cor-texto);
  font: inherit;
  font-size: var(--texto-m);
  font-weight: var(--peso-forte);
  text-decoration: none;
  cursor: pointer;
  transition: background-color 0.15s ease;
}

.menu__item:hover:not(:disabled) {
  background: rgba(255, 255, 255, 0.11);
  color: var(--cor-texto);
}

.menu__item:disabled {
  color: var(--cor-texto-desativado);
  cursor: not-allowed;
}

.menu__extra {
  color: var(--cor-texto-suave);
  font-size: 0.875rem;
  font-weight: var(--peso-medio);
}

.menu__principal .menu__extra {
  color: rgba(26, 19, 5, 0.7);
}

.menu .erro {
  margin: 0;
}

@keyframes titulo-entrar {
  from {
    opacity: 0;
    transform: translateY(18px) scale(0.97);
    filter: blur(6px);
  }
}

/* ---------- Elenco ---------- */
.elenco {
  position: relative;
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 18px 26px;
  margin: auto 0 0;
  padding: 14px 24px;
  list-style: none;
  border: var(--borda);
  border-radius: var(--raio);
  background: rgba(18, 20, 40, 0.82);
  box-shadow: var(--sombra);
  transform: translateY(0);
}

.elenco__pessoa {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8px;
  width: 84px;
}

.elenco__nome {
  color: var(--cor-texto-corpo);
  font-size: var(--texto-xs);
  font-weight: var(--peso-forte);
  white-space: nowrap;
}

.elenco__pessoa--tu .elenco__nome {
  color: var(--cor-destaque);
}

.rodape {
  position: relative;
  display: flex;
  justify-content: space-between;
  gap: var(--espaco-3);
  width: 100%;
  margin-top: var(--espaco-5);
  color: var(--cor-texto-suave);
  font-size: var(--texto-xs);
}

@media (max-width: 40rem) {
  .lua {
    right: 6%;
    top: 28px;
    width: 44px;
    height: 44px;
    box-shadow: 0 0 0 10px rgba(255, 243, 214, 0.06), 0 0 0 22px rgba(255, 243, 214, 0.03);
  }

  .elenco {
    gap: 14px 10px;
    padding: 14px 12px;
  }

  .elenco__pessoa {
    width: 72px;
  }

  .elenco__nome {
    font-size: var(--texto-xxs);
  }
}
</style>

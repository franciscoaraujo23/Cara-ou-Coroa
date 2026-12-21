<template>
  <!-- Palco ilustrado por cima da cena (prancha V4 · 04). O céu conta o ritmo do tempo (D-01):
       ano a ano é de dia, mês a mês ao pôr do sol, semana a semana à noite, sob pressão. -->
  <div class="palco" :class="`palco--${timeScale}`" aria-hidden="true">
    <span v-for="(e, i) in estrelas" :key="`e${i}`" class="palco__estrela" :style="e"></span>
    <span class="palco__astro"></span>
    <span class="palco__nuvem palco__nuvem--1"></span>
    <span class="palco__nuvem palco__nuvem--2"></span>
    <span class="palco__nuvem palco__nuvem--3"></span>
    <span v-for="(p, i) in cidade" :key="`p${i}`" class="palco__predio" :style="p"></span>
    <span class="palco__mar">
      <span class="palco__onda"></span>
      <span class="palco__onda palco__onda--2"></span>
    </span>
    <span class="palco__chao"></span>

    <div class="palco__elenco">
      <div class="palco__pessoa">
        <CharacterAvatar :who="player" :size="tamanho" ring="#ffffff" class="flutuar palco__retrato" />
        <span class="palco__nome palco__nome--tu">Tu</span>
      </div>
      <div v-for="(p, i) in pessoas" :key="p.id" class="palco__pessoa" :style="{ '--atraso': `${(i + 1) * 0.4}s` }">
        <span class="palco__retrato-caixa">
          <CharacterAvatar :who="p.id" :size="tamanho" ring="#ffffff" class="palco__retrato" />
          <span v-if="alert && i === 0" class="palco__alerta pulsar">!</span>
        </span>
        <span class="palco__nome" :style="{ color: p.cor }">{{ p.nome }}</span>
      </div>
    </div>

    <div v-if="label" class="palco__etiqueta">{{ label }}</div>
  </div>
</template>

<script>
import CharacterAvatar from '@/components/CharacterAvatar.vue'
import { criarAleatorio } from '@/engine/random'

// Quem aparece no palco: só pessoas (o Diário do Mercado e a tua voz ficam de fora).
// Os Pais aparecem os dois.
const PESSOAS = {
  pais: [
    { id: 'mae', nome: 'Mãe' },
    { id: 'pai', nome: 'Pai' },
  ],
  rui: [{ id: 'rui', nome: 'Rui' }],
  leo: [{ id: 'leo', nome: '@leo.lucro' }],
  mendes: [{ id: 'mendes', nome: 'Sr. Mendes' }],
}

export default {
  name: 'SceneStage',
  components: { CharacterAvatar },
  props: {
    timeScale: { type: String, default: 'ano', validator: (v) => ['ano', 'mes', 'semana'].includes(v) },
    // Retrato da personagem do jogador (jogadora ou jogador).
    player: { type: String, default: 'jogadora', validator: (v) => ['jogadora', 'jogador'].includes(v) },
    // Vozes presentes na cena: [{ id, cor }]
    voices: { type: Array, default: () => [] },
    // Há uma decisão à espera: a primeira voz mostra um "!" a pulsar.
    alert: { type: Boolean, default: false },
    label: { type: String, default: '' },
  },
  data() {
    const rnd = criarAleatorio(11)
    const estrelas = Array.from({ length: 28 }, () => ({
      left: `${(rnd() * 98).toFixed(1)}%`,
      top: `${(rnd() * 45).toFixed(1)}%`,
      animationDelay: `${(rnd() * 3).toFixed(2)}s`,
    }))
    const cidade = [[0, 7, 38], [7, 5, 30], [12, 8, 46], [20, 6, 34], [74, 7, 42], [81, 5, 32], [86, 8, 50], [94, 6, 36]].map(([x, w, h]) => ({
      left: `${x}%`,
      width: `${w}%`,
      height: `${h}%`,
    }))
    return { estrelas, cidade, tamanho: 96 }
  },
  computed: {
    pessoas() {
      const lista = []
      for (const v of this.voices) {
        for (const p of PESSOAS[v.id] || []) lista.push({ ...p, cor: v.cor })
      }
      return lista.slice(0, 3)
    },
  },
  mounted() {
    // Retratos mais pequenos no telemóvel
    this.medir = () => {
      this.tamanho = window.innerWidth < 640 ? 60 : 96
    }
    this.medir()
    window.addEventListener('resize', this.medir)
  },
  beforeUnmount() {
    window.removeEventListener('resize', this.medir)
  },
}
</script>

<style scoped>
.palco {
  --ceu: linear-gradient(180deg, #4ea6ee 0%, #8ccaf8 55%, #c7e7ff 100%);
  --astro: #ffe27a;
  --astro-brilho: rgba(255, 226, 122, 0.35);
  --mar: #2f86d6;
  --chao: #f3d9a4;
  --predio: rgba(47, 110, 180, 0.22);
  --nuvem: rgba(255, 255, 255, 0.9);
  position: relative;
  overflow: hidden;
  height: clamp(200px, 24vw, 300px);
  background: var(--ceu);
}

/* Mês a mês: pôr do sol (prancha V4 · 05) */
.palco--mes {
  --ceu: linear-gradient(180deg, #241a4e 0%, #5a2a6a 35%, #b4506c 62%, #ff8a5c 80%, #ffb85c 100%);
  --astro: #ffe27a;
  --astro-brilho: rgba(255, 184, 92, 0.35);
  --mar: #3a5fa8;
  --chao: #e7c58f;
  --predio: rgba(36, 26, 78, 0.55);
  --nuvem: rgba(255, 196, 170, 0.55);
}

/* Semana a semana: noite, a cidade acesa e um brilho vermelho de pressão */
.palco--semana {
  --ceu: linear-gradient(180deg, #0c0e1e 0%, #17173a 50%, #4a2030 100%);
  --astro: #fff3d6;
  --astro-brilho: rgba(255, 243, 214, 0.08);
  --mar: #1c2a55;
  --chao: #2a2150;
  --predio: var(--cor-predio);
  --nuvem: rgba(255, 255, 255, 0.06);
}

.palco__estrela {
  position: absolute;
  width: 2px;
  height: 2px;
  border-radius: 50%;
  background: #fff;
  opacity: 0;
}

.palco--semana .palco__estrela {
  animation: cintilar 3s ease-in-out infinite;
}

@keyframes cintilar {
  50% {
    opacity: 0.85;
  }
}

.palco__astro {
  position: absolute;
  right: 12%;
  top: 12%;
  width: clamp(52px, 6vw, 88px);
  aspect-ratio: 1;
  border-radius: 50%;
  background: var(--astro);
  box-shadow: 0 0 0 16px var(--astro-brilho), 0 0 0 36px color-mix(in srgb, var(--astro-brilho) 40%, transparent);
}

.palco--mes .palco__astro {
  top: 46%;
  right: 30%;
  width: clamp(90px, 12vw, 160px);
  border-radius: 999px 999px 0 0;
  aspect-ratio: 2 / 1;
}

.palco__nuvem {
  position: absolute;
  height: 26px;
  border-radius: var(--raio-total);
  background: var(--nuvem);
  animation: nuvem 40s linear infinite;
}

.palco__nuvem::before {
  content: '';
  position: absolute;
  left: 22%;
  bottom: 40%;
  width: 46%;
  height: 160%;
  border-radius: var(--raio-total);
  background: inherit;
}

.palco__nuvem--1 {
  top: 14%;
  left: 52%;
  width: 130px;
}

.palco__nuvem--2 {
  top: 26%;
  left: 18%;
  width: 90px;
  animation-duration: 55s;
  animation-delay: -20s;
}

.palco__nuvem--3 {
  top: 8%;
  left: 78%;
  width: 70px;
  animation-duration: 48s;
  animation-delay: -35s;
}

@keyframes nuvem {
  from {
    transform: translateX(-60vw);
  }
  to {
    transform: translateX(60vw);
  }
}

.palco__predio {
  position: absolute;
  bottom: 38%;
  border-radius: 8px 8px 0 0;
  background: var(--predio);
}

.palco--semana .palco__predio {
  background:
    radial-gradient(circle, #ffc547 0 2px, transparent 2.5px) 6px 8px / 14px 18px,
    var(--predio);
}

.palco__mar {
  position: absolute;
  left: 0;
  right: 0;
  bottom: 22%;
  height: 18%;
  overflow: hidden;
  background: var(--mar);
}

.palco__onda {
  position: absolute;
  left: -160px;
  right: -160px;
  top: 25%;
  height: 4px;
  border-radius: var(--raio-total);
  background: repeating-linear-gradient(90deg, rgba(255, 255, 255, 0.5) 0 60px, transparent 60px 160px);
  animation: onda 9s linear infinite;
}

.palco__onda--2 {
  top: 62%;
  opacity: 0.6;
  animation-duration: 13s;
  animation-direction: reverse;
}

@keyframes onda {
  to {
    transform: translateX(160px);
  }
}

.palco--semana .palco__onda {
  background: repeating-linear-gradient(90deg, rgba(255, 197, 71, 0.35) 0 40px, transparent 40px 130px);
}

.palco__chao {
  position: absolute;
  left: -40px;
  right: -40px;
  bottom: -40px;
  height: calc(22% + 40px);
  border-radius: 50% 50% 0 0 / 30px 30px 0 0;
  background: var(--chao);
}

/* ---------- Personagens ---------- */
.palco__elenco {
  position: absolute;
  left: 0;
  right: 0;
  bottom: 9%;
  display: flex;
  justify-content: center;
  align-items: flex-end;
  gap: clamp(16px, 4vw, 56px);
}

.palco__pessoa {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8px;
  animation: entrar-palco 0.6s cubic-bezier(0.2, 0.8, 0.3, 1.2) both;
  animation-delay: var(--atraso, 0s);
}

@keyframes entrar-palco {
  from {
    opacity: 0;
    transform: translateY(24px) scale(0.9);
  }
}

.palco__pessoa:first-child {
  margin-right: clamp(8px, 4vw, 64px);
}

.palco__retrato {
  box-shadow: 0 0 0 4px #fff, 0 20px 30px -10px rgba(0, 0, 0, 0.45);
}

.palco__retrato-caixa {
  position: relative;
}

.palco__alerta {
  position: absolute;
  right: -6px;
  top: -6px;
  display: grid;
  place-items: center;
  width: 32px;
  height: 32px;
  border-radius: 50%;
  background: var(--cor-negativo-forte);
  box-shadow: 0 0 0 4px #fff;
  color: #fff;
  font-family: var(--fonte-titulos);
  font-size: 1.125rem;
  font-weight: 800;
}

.palco__nome {
  padding: 4px 12px;
  border-radius: var(--raio-total);
  background: var(--cor-fundo);
  font-size: var(--texto-xs);
  font-weight: 700;
  white-space: nowrap;
}

.palco__nome--tu {
  color: var(--cor-info);
}

.palco__etiqueta {
  position: absolute;
  left: 16px;
  top: 16px;
  padding: 8px 14px;
  border: var(--borda);
  border-radius: var(--raio-s);
  background: rgba(14, 16, 32, 0.86);
  color: var(--cor-texto-corpo);
  font-size: var(--texto-xxs);
  font-weight: var(--peso-forte);
  letter-spacing: var(--espaco-letras);
  text-transform: uppercase;
  backdrop-filter: blur(4px);
}

@media (max-width: 40rem) {
  .palco__nome {
    font-size: var(--texto-xxs);
    padding: 3px 8px;
  }

  .palco__alerta {
    width: 24px;
    height: 24px;
    font-size: 0.875rem;
  }
}
</style>

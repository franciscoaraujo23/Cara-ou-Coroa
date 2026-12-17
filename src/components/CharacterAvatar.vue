<template>
  <!-- Retrato ilustrado (direção V4). Sem arte própria (Diário do Mercado, a tua voz), mostra um ícone. -->
  <svg
    class="retrato"
    :class="{ 'retrato--quadrado': square }"
    :width="size"
    :height="size"
    viewBox="0 0 100 100"
    :role="label ? 'img' : null"
    :aria-label="label || null"
    :aria-hidden="label ? null : 'true'"
    :style="{ '--anel': ring || 'transparent' }"
  >
    <template v-if="arte">
      <rect width="100" height="100" :fill="arte.bg" />
      <path v-if="arte.hb" :d="arte.hb" :fill="arte.hc" />
      <path d="M13 106 C13 81 29 71 50 71 C71 71 87 81 87 106 Z" :fill="arte.cc" />
      <path v-if="arte.col" :d="arte.col" :fill="arte.colc" />
      <path v-if="arte.tie" :d="arte.tie" :fill="arte.tiec" />
      <rect x="43" y="55" width="14" height="18" rx="6" :fill="arte.ss" />
      <circle cx="33.2" cy="44.5" r="4" :fill="arte.ss" />
      <circle cx="66.8" cy="44.5" r="4" :fill="arte.ss" />
      <ellipse cx="50" cy="42" rx="17" ry="20" :fill="arte.sk" />
      <circle cx="43.5" cy="44" r="2.1" fill="#1d1a2b" />
      <circle cx="56.5" cy="44" r="2.1" fill="#1d1a2b" />
      <path d="M39.8 38.6 Q43.5 36.4 47.2 38.6 M52.8 38.6 Q56.5 36.4 60.2 38.6" :stroke="arte.bc" stroke-width="1.9" fill="none" stroke-linecap="round" />
      <path d="M45.6 52.6 Q50 55.6 54.4 52.6" stroke="#9c3d44" stroke-width="1.9" fill="none" stroke-linecap="round" />
      <circle cx="40" cy="49.5" r="2.6" fill="#ff8f8f" opacity=".25" />
      <circle cx="60" cy="49.5" r="2.6" fill="#ff8f8f" opacity=".25" />
      <path v-if="arte.mu" :d="arte.mu" :fill="arte.hc" />
      <path v-if="arte.hf" :d="arte.hf" :fill="arte.hc" />
      <path v-if="arte.cap" :d="arte.cap" fill="#ff9a4d" />
      <path v-if="arte.gl" :d="arte.gl" fill="#141225" />
      <path v-if="arte.gs" :d="arte.gs" stroke="#2a2440" stroke-width="1.8" fill="none" />
      <path v-if="arte.ch" :d="arte.ch" stroke="#ffc547" stroke-width="2.2" fill="none" stroke-linecap="round" />
    </template>
    <!-- Diário do Mercado: um jornal -->
    <template v-else-if="who === 'diario'">
      <rect width="100" height="100" fill="#2a2f45" />
      <rect x="24" y="26" width="52" height="50" rx="5" fill="#eef0ff" />
      <rect x="31" y="33" width="38" height="8" rx="2" fill="#2a2f45" />
      <path d="M31 50h17M31 57h17M31 64h17M54 50h15M54 57h15M54 64h15" stroke="#9aa0c3" stroke-width="3" stroke-linecap="round" />
    </template>
    <!-- A tua voz: um balão de pensamento -->
    <template v-else-if="who === 'interior'">
      <rect width="100" height="100" fill="#2a2150" />
      <path d="M30 56c-7 0-11-5-11-11 0-7 6-12 13-11 2-6 8-10 15-10 6 0 11 3 14 8 8-1 15 5 15 12 0 8-6 12-13 12H30z" fill="#c4b5fd" />
      <circle cx="33" cy="68" r="5" fill="#c4b5fd" />
      <circle cx="25" cy="78" r="3" fill="#c4b5fd" />
    </template>
    <template v-else>
      <rect width="100" height="100" fill="#20243c" />
      <text x="50" y="62" text-anchor="middle" fill="#eef0ff" font-size="34" font-weight="800" font-family="Bricolage Grotesque, sans-serif">{{ initials }}</text>
    </template>
  </svg>
</template>

<script>
// Retratos da prancha V4. Cada um é uma lista de formas (cabelo, roupa, acessórios).
const ARTE = {
  jogadora: { hb: 'M29 42 C27 15 73 15 71 42 L73 82 C64 86 36 86 27 82 Z', hf: 'M32 41 C31 24 42 19 52 20 C63 21 69 28 68 41 C63 33 55 29 46 30 C40 31 35 35 32 41 Z', bg: '#2b3566', sk: '#f0c19a', ss: '#d9a27b', hc: '#5b3322', bc: '#4a291b', cc: '#5aa9ff' },
  jogador: { hf: 'M33 39 C31 22 42 16 51 17 C62 17 70 24 67 39 C64 31 58 27 50 27 C43 27 37 31 33 39 Z', bg: '#2b3566', sk: '#e9b48c', ss: '#cf9772', hc: '#3a2418', bc: '#3a2418', cc: '#5aa9ff' },
  mae: { hb: 'M29 44 C27 17 73 17 71 44 L72 64 C62 69 38 69 28 64 Z', ch: 'M42 74 Q50 81 58 74', hf: 'M32 41 C32 25 42 20 50 20 C60 20 68 26 68 41 C66 34 58 28 50 29 C44 30 36 33 32 41 Z', bg: '#24304f', sk: '#eab48f', ss: '#cf9772', hc: '#8a5a3a', bc: '#6d452c', cc: '#8fb8ff' },
  pai: { col: 'M41 71 L50 79 L59 71 Z', colc: '#e9edf7', mu: 'M42 51.5 C45.5 48.2 54.5 48.2 58 51.5 C55 53.6 45 53.6 42 51.5 Z', hf: 'M33 37 C32 23 43 18 51 19 C61 19 68 25 67 37 C63 31 57 28 50 28 C43 28 37 31 33 37 Z', bg: '#22304a', sk: '#e3ad86', ss: '#c8916b', hc: '#3e3029', bc: '#3e3029', cc: '#4d6fb8' },
  rui: { cap: 'M31 33 C31 17 44 13 51 13 C61 13 69 19 69 33 Z M62 30.5 L85 32.5 C84 37 72 38 62 36 Z', hf: 'M33 43 L33 31 L67 31 L67 43 C64 37 36 37 33 43 Z', bg: '#3b2a22', sk: '#e7b28a', ss: '#cc9570', hc: '#2b1a10', bc: '#2b1a10', cc: '#f1ede4' },
  leo: { col: 'M42 71 L50 77 L58 71 Z', colc: '#ffe3f2', gl: 'M35.5 40 H48 V45.5 C48 49.8 36.5 49.8 35.5 45.5 Z M52 40 H64.5 V45.5 C63.5 49.8 52 49.8 52 45.5 Z M48 40.5 H52 V42 H48 Z', ch: 'M40 74 Q50 84 60 74', hf: 'M32 38 C30 21 45 11 58 14 C67 16 70 25 68 38 C65 28 57 24 48 25 C41 26 36 30 32 38 Z', bg: '#3a2030', sk: '#f0c19a', ss: '#d6a27e', hc: '#17131f', bc: '#17131f', cc: '#ff7ac8' },
  mendes: { col: 'M40 71 L50 81 L60 71 Z', colc: '#f3f4f8', tie: 'M47.6 74 H52.4 L54 90 L50 96 L46 90 Z', tiec: '#ff5a6a', gs: 'M37 40.5 h10 v7 h-10 Z M53 40.5 h10 v7 h-10 Z M47 43 h6', hf: 'M32 45 C31 36 33 30 37.5 28 L38.5 45 Z M68 45 C69 36 67 30 62.5 28 L61.5 45 Z', bg: '#2c2a1e', sk: '#e8b893', ss: '#cc9c78', hc: '#c9cbd6', bc: '#9a9cab', cc: '#2a3a6a' },
}

// Vozes do voices.json que têm retrato (os Pais aparecem pela Mãe).
const POR_VOZ = { pais: 'mae', rui: 'rui', leo: 'leo', mendes: 'mendes' }

export default {
  name: 'CharacterAvatar',
  props: {
    // Id de uma voz (pais, rui, leo, mendes, diario, interior) ou de um retrato (jogadora, jogador, mae, pai).
    // Qualquer id de voz é válido: as que não têm retrato mostram um ícone.
    who: { type: String, required: true, validator: (v) => v.trim().length > 0 },
    size: { type: Number, default: 48 },
    // Cor do anel à volta (opcional).
    ring: { type: String, default: '' },
    // Cantos arredondados em vez de círculo (balões de diálogo).
    square: { type: Boolean, default: false },
    // Texto para leitores de ecrã; sem ele, o retrato é decorativo.
    label: { type: String, default: '' },
    // Cor da roupa (a personagem do jogador pode mudar).
    outfit: { type: String, default: '' },
    initials: { type: String, default: '?' },
  },
  computed: {
    arte() {
      const base = ARTE[POR_VOZ[this.who] || this.who]
      if (!base) return null
      return this.outfit ? { ...base, cc: this.outfit } : base
    },
  },
}
</script>

<style scoped>
.retrato {
  display: block;
  flex: none;
  border-radius: 50%;
  box-shadow: 0 0 0 3px var(--anel);
}

.retrato--quadrado {
  border-radius: 22%;
}
</style>

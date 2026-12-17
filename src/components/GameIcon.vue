<template>
  <!-- Ícones da prancha V4: sempre decorativos (o texto ao lado diz o que é) -->
  <svg class="icone" :width="size" :height="size" viewBox="0 0 24 24" aria-hidden="true">
    <template v-if="name === 'moeda'">
      <circle cx="12" cy="12" r="11" fill="#e0a21c" />
      <circle cx="12" cy="12" r="8.6" fill="#ffc547" />
      <path d="M14.6 9.1a3.5 3.5 0 1 0 0 5.8M8.2 11h5M8.2 13.1h5" stroke="#9a6608" stroke-width="1.6" fill="none" stroke-linecap="round" />
    </template>
    <template v-else-if="name === 'escudo'">
      <path d="M12 2.2l8 3v6.1c0 5-3.4 9.3-8 10.9-4.6-1.6-8-5.9-8-10.9V5.2z" fill="#5aa9ff" />
      <path d="M8.5 12l2.4 2.4 4.6-4.8" stroke="#0e1020" stroke-width="2" fill="none" stroke-linecap="round" stroke-linejoin="round" />
    </template>
    <path
      v-else-if="name === 'coracao'"
      d="M12 20.5s-7.6-4.6-9.5-9.3C1.1 7.9 3.3 4.6 6.6 4.6c2 0 3.5 1.1 4.4 2.5.9-1.4 2.4-2.5 4.4-2.5 3.3 0 5.5 3.3 4.1 6.6-1.9 4.7-7.5 9.3-7.5 9.3z"
      fill="#ff6b7a"
    />
    <path v-else-if="name === 'relogio'" d="M12 7v5l3 2M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0z" class="icone__traco" />
    <path v-else-if="name === 'sobe'" d="M12 19V5M6 11l6-6 6 6" class="icone__traco" />
    <path v-else-if="name === 'desce'" d="M12 5v14M6 13l6 6 6-6" class="icone__traco" />
    <path v-else-if="name === 'seta'" d="M5 12h14M13 6l6 6-6 6" class="icone__traco icone__traco--forte" />
    <path v-else-if="name === 'livro'" d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v15H6.5A2.5 2.5 0 0 0 4 20.5zM4 20.5A2.5 2.5 0 0 0 6.5 23H20v-5" class="icone__traco" />
  </svg>
</template>

<script>
export default {
  name: 'GameIcon',
  props: {
    name: {
      type: String,
      required: true,
      validator: (v) => ['moeda', 'escudo', 'coracao', 'relogio', 'sobe', 'desce', 'seta', 'livro'].includes(v),
    },
    size: { type: Number, default: 20 },
  },
}
</script>

<style scoped>
.icone {
  display: block;
  flex: none;
}

.icone__traco {
  fill: none;
  stroke: currentColor;
  stroke-width: 1.8;
  stroke-linecap: round;
  stroke-linejoin: round;
}

.icone__traco--forte {
  stroke-width: 2.2;
}
</style>

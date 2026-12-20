<template>
  <!-- Medalha de conquista (prancha V4): dourada quando ganha, apagada com "?" quando ainda está por descobrir -->
  <svg class="badge-icone" :class="{ 'badge-icone--ganho': unlocked }" :width="size" :height="size" viewBox="0 0 24 24" aria-hidden="true">
    <path class="badge-icone__fita" d="M8 2.5h8l-1.5 6h-5z" />
    <circle class="badge-icone__aro" cx="12" cy="15" r="6.5" />
    <circle class="badge-icone__centro" cx="12" cy="15" r="4.4" />
    <path v-if="unlocked" class="badge-icone__marca" d="M9.8 15.1l1.5 1.5 2.9-3" />
    <text v-else class="badge-icone__texto" x="12" y="17.6" text-anchor="middle">?</text>
  </svg>
</template>

<script>
export default {
  name: 'BadgeIcon',
  props: {
    unlocked: { type: Boolean, default: false },
    size: { type: Number, default: 40 },
  },
}
</script>

<style scoped>
.badge-icone {
  flex: none;
}

.badge-icone__fita {
  fill: #3a3f5c;
}

.badge-icone__aro {
  fill: #2a2e48;
}

.badge-icone__centro {
  fill: #20243c;
  stroke: rgba(255, 255, 255, 0.18);
  stroke-width: 0.6;
  stroke-dasharray: 1.2 1;
}

.badge-icone__texto {
  fill: var(--cor-texto-suave);
  font-family: var(--fonte-titulos);
  font-size: 7px;
  font-weight: 800;
}

.badge-icone--ganho .badge-icone__fita {
  fill: var(--cor-negativo-forte);
}

.badge-icone--ganho .badge-icone__aro {
  fill: var(--cor-destaque-escuro);
}

.badge-icone--ganho .badge-icone__centro {
  fill: var(--cor-destaque);
  stroke: none;
}

.badge-icone__marca {
  fill: none;
  stroke: #9a6608;
  stroke-width: 1.5;
  stroke-linecap: round;
  stroke-linejoin: round;
}
</style>

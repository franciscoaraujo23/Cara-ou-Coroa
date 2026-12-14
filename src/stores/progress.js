import { defineStore } from 'pinia'

// O que fica de uma partida para a outra (GDD §7.2): finais, badges e começos rápidos.
export const useProgressStore = defineStore('progress', {
  state: () => ({
    endingsReached: [],
    unlockedBadges: [],
    quickStartsUnlocked: false,
  }),
  actions: {
    // A store impede recompensas duplicadas (GNI M01T03): devolve false se já existia.
    unlockBadge(badgeId) {
      if (this.unlockedBadges.includes(badgeId)) return false
      this.unlockedBadges.push(badgeId)
      return true
    },
    recordEnding(endingId) {
      if (!this.endingsReached.includes(endingId)) this.endingsReached.push(endingId)
      this.quickStartsUnlocked = true
    },
  },
  persist: true,
})

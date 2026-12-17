import { defineStore } from 'pinia'

// Personagem criada no onboarding (GDD §7.2).
export const usePlayerStore = defineStore('player', {
  state: () => ({
    playerName: '',
    playerSex: '',
    personality: '',
    familyContext: '',
    prologuePath: '',
    workStartAge: null,
  }),
  getters: {
    hasCharacter: (state) => Boolean(state.playerName && state.personality && state.familyContext),
    // Retrato da personagem (CharacterAvatar): jogador ou jogadora
    playerPortrait: (state) => (state.playerSex === 'masculino' ? 'jogador' : 'jogadora'),
  },
  actions: {
    setCharacter({ name, sex, personality, familyContext }) {
      const nome = (name || '').trim()
      if (!nome) throw new Error('Escreve um nome para a tua personagem.')
      if (!['feminino', 'masculino'].includes(sex)) throw new Error('Escolhe o sexo da personagem.')
      if (!['social', 'caseiro', 'seguro'].includes(personality)) throw new Error('Escolhe uma personalidade.')
      if (!['alto', 'medio', 'baixo'].includes(familyContext)) throw new Error('Escolhe o contexto familiar.')
      this.playerName = nome
      this.playerSex = sex
      this.personality = personality
      this.familyContext = familyContext
      this.prologuePath = ''
      this.workStartAge = null
    },
    choosePath(path) {
      if (!['universidade', 'trabalho'].includes(path)) throw new Error(`Caminho inválido: "${path}".`)
      this.prologuePath = path
    },
    startWorking(age) {
      this.workStartAge = age
    },
  },
  persist: true,
})

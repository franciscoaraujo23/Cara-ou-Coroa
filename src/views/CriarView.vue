<template>
  <main class="criar">
    <header class="criar__topo">
      <RouterLink :to="{ name: 'inicio' }" class="criar__voltar"><CoinFlip :size="30" />Cara ou Coroa</RouterLink>
      <span v-if="gameStore.loaded" class="chip chip__suave">{{ passo < 4 ? `Passo ${passo + 1} de 4` : 'Tudo pronto' }}</span>
    </header>
    <p v-if="!gameStore.loaded" class="criar__carregar texto-suave"><CoinFlip :size="56" />A carregar...</p>

    <div v-else class="criar__grelha">
      <!-- Pré-visualização: a personagem ganha forma a cada resposta -->
      <aside class="previa" aria-label="A tua personagem">
        <div class="previa__palco">
          <CharacterAvatar :who="retrato" :size="200" class="previa__retrato flutuar" />
        </div>
        <p class="previa__nome">{{ name.trim() || 'Sem nome' }}</p>
        <dl class="previa__dados">
          <div>
            <dt class="rotulo">Personalidade</dt>
            <dd>{{ personalidadeEscolhida ? personalidadeEscolhida.label : '?' }}</dd>
          </div>
          <div>
            <dt class="rotulo">Poupança</dt>
            <dd class="previa__moedas"><GameIcon name="moeda" :size="22" />{{ contextoEscolhido ? contextoEscolhido.poupanca : '?' }}</dd>
          </div>
          <div>
            <dt class="rotulo">Semanada</dt>
            <dd>{{ contextoEscolhido ? `${contextoEscolhido.semanada}/mês` : '?' }}</dd>
          </div>
        </dl>
      </aside>

      <div class="criar__lado">
        <!-- Progresso: 4 perguntas e um resumo -->
        <div class="passos" aria-hidden="true">
          <span v-for="n in 4" :key="n" class="passos__traco" :class="{ 'passos__traco--feito': passo >= n - 1 }"></span>
        </div>
        <p class="passos__texto">Novo jogo</p>

        <form class="criar__form" novalidate @submit.prevent="seguinte">
          <!-- 1. Nome -->
          <section v-if="passo === 0" class="pergunta">
            <h1 ref="titulo" tabindex="-1" class="pergunta__titulo"><label for="nome">Como te chamas?</label></h1>
            <input id="nome" ref="nome" v-model="name" type="text" maxlength="30" autocomplete="off" class="campo__texto" />
          </section>

          <!-- 2. Sexo -->
          <fieldset v-else-if="passo === 1" class="pergunta">
            <legend><h1 ref="titulo" tabindex="-1" class="pergunta__titulo">Prazer, {{ name.trim() }}. És...</h1></legend>
            <div class="cartoes cartoes--duas">
              <label v-for="opcao in sexos" :key="opcao.id" class="cartao-opcao cartao-opcao--retrato">
                <input v-model="sex" type="radio" name="sexo" :value="opcao.id" class="visualmente-escondido" />
                <CharacterAvatar :who="opcao.id === 'masculino' ? 'jogador' : 'jogadora'" :size="56" />
                <span class="cartao-opcao__titulo">{{ opcao.label }}</span>
                <span class="cartao-opcao__ponto" aria-hidden="true"></span>
              </label>
            </div>
          </fieldset>

          <!-- 3. Personalidade -->
          <fieldset v-else-if="passo === 2" class="pergunta">
            <legend><h1 ref="titulo" tabindex="-1" class="pergunta__titulo">Como és?</h1></legend>
            <p class="pergunta__ajuda">Muda o que te faz sentir bem quando gastas dinheiro.</p>
            <div class="cartoes cartoes--tres">
              <label v-for="opcao in personalidades" :key="opcao.id" class="cartao-opcao">
                <input v-model="personality" type="radio" name="personalidade" :value="opcao.id" class="visualmente-escondido" />
                <span class="cartao-opcao__cabeca">
                  <span class="cartao-opcao__titulo">{{ opcao.label }}</span>
                  <span class="cartao-opcao__ponto" aria-hidden="true"></span>
                </span>
                <span class="cartao-opcao__texto">{{ opcao.descricao }}</span>
              </label>
            </div>
          </fieldset>

          <!-- 4. Contexto familiar -->
          <fieldset v-else-if="passo === 3" class="pergunta">
            <legend><h1 ref="titulo" tabindex="-1" class="pergunta__titulo">De onde partes?</h1></legend>
            <p class="pergunta__ajuda">O contexto da tua família muda o ponto de partida, não o ponto de chegada.</p>
            <div class="cartoes cartoes--tres">
              <label v-for="opcao in contextos" :key="opcao.id" class="cartao-opcao">
                <input v-model="familyContext" type="radio" name="contexto" :value="opcao.id" class="visualmente-escondido" />
                <span class="cartao-opcao__cabeca">
                  <span class="cartao-opcao__titulo">{{ opcao.label }}</span>
                  <span class="cartao-opcao__ponto" aria-hidden="true"></span>
                </span>
                <span class="cartao-opcao__numeros">
                  <span><small>Poupança inicial</small><strong class="numero cartao-opcao__moedas"><GameIcon name="moeda" :size="18" />{{ opcao.poupanca }}</strong></span>
                  <span><small>Semanada por mês</small><strong class="numero">{{ opcao.semanada }}</strong></span>
                </span>
              </label>
            </div>
          </fieldset>

          <!-- 5. Resumo -->
          <section v-else class="pergunta">
            <h1 ref="titulo" tabindex="-1" class="pergunta__titulo">{{ sex === 'masculino' ? 'Pronto' : 'Pronta' }} a começar?</h1>
            <div class="ficha">
              <CharacterAvatar :who="retrato" :size="64" ring="var(--cor-destaque)" />
              <div class="ficha__corpo">
                <p class="ficha__nome">{{ name.trim() }}</p>
                <p class="ficha__detalhes">{{ resumo }}</p>
              </div>
              <span class="ficha__idade numero">{{ gameStore.startAge }}<small>anos</small></span>
            </div>
            <p class="pergunta__ajuda">Nenhuma combinação te tira o melhor final. Só muda o caminho até lá.</p>
          </section>

          <p v-if="erro" class="erro" role="alert">{{ erro }}</p>

          <div class="criar__acoes">
            <button v-if="passo > 0" type="button" class="botao botao--secundario" @click="anterior">Voltar</button>
            <button type="submit" class="botao criar__comecar">
              {{ passo < 4 ? 'Continuar' : `Começar aos ${gameStore.startAge}` }}
              <GameIcon name="seta" />
            </button>
          </div>
          <button v-if="saltarVisivel" type="button" class="criar__saltar" @click="saltar">Saltar o prólogo</button>
        </form>
      </div>
    </div>
  </main>
</template>
<script>
import { mapStores } from 'pinia'
import { useGameStore } from '@/stores/game'
import { usePlayerStore } from '@/stores/player'
import { useFinanceStore } from '@/stores/finance'
import { formatarEuros } from '@/engine/text'
import { PERSONAGEM_TESTE, saltarPrologoVisivel, saltarPrologo } from '@/dev/atalhos'
import CharacterAvatar from '@/components/CharacterAvatar.vue'
import GameIcon from '@/components/GameIcon.vue'
import CoinFlip from '@/components/CoinFlip.vue'

export default {
  name: 'CriarView',
  components: { CharacterAvatar, GameIcon, CoinFlip },
  data() {
    return {
      name: '',
      sex: '',
      personality: '',
      familyContext: '',
      erro: '',
      passo: 0,
      saltarVisivel: saltarPrologoVisivel,
      sexos: [
        { id: 'feminino', label: 'Rapariga' },
        { id: 'masculino', label: 'Rapaz' },
      ],
    }
  },
  computed: {
    ...mapStores(useGameStore, usePlayerStore, useFinanceStore),
    // As opções vêm dos JSON (rules.json e economy.json), não do código.
    personalidades() {
      return Object.entries(this.gameStore.rules.personalidades).map(([id, p]) => ({ id, label: p.label, descricao: p.descricao || '' }))
    },
    contextos() {
      return Object.entries(this.financeStore.economy.contextos).map(([id, c]) => ({
        id,
        label: c.label,
        poupanca: formatarEuros(c.poupancaInicial),
        semanada: formatarEuros(c.semanada),
      }))
    },
    retrato() {
      return this.sex === 'masculino' ? 'jogador' : 'jogadora'
    },
    personalidadeEscolhida() {
      return this.personalidades.find((p) => p.id === this.personality) || null
    },
    contextoEscolhido() {
      return this.contextos.find((c) => c.id === this.familyContext) || null
    },
    iniciais() {
      return (this.name.trim() || '?').split(/\s+/).map((p) => p[0]).slice(0, 2).join('').toUpperCase()
    },
    resumo() {
      const personalidade = this.personalidades.find((p) => p.id === this.personality)
      const contexto = this.contextos.find((c) => c.id === this.familyContext)
      const sexo = this.sexos.find((x) => x.id === this.sex)
      return [sexo && sexo.label, personalidade && personalidade.label, contexto && `contexto ${contexto.label.toLowerCase()}`].filter(Boolean).join(' · ')
    },
  },
  watch: {
    // A cada passo, o foco vai para a pergunta (quem usa leitor de ecrã ouve-a logo).
    passo() {
      this.$nextTick(() => {
        const alvo = this.passo === 0 ? this.$refs.nome : this.$refs.titulo
        if (alvo) alvo.focus({ preventScroll: true })
      })
    },
  },
  methods: {
    // Cada passo só avança com a resposta dada.
    seguinte() {
      const faltas = [
        [!this.name.trim(), 'Escreve um nome para a tua personagem.'],
        [!this.sex, 'Escolhe uma opção.'],
        [!this.personality, 'Escolhe uma personalidade.'],
        [!this.familyContext, 'Escolhe o contexto familiar.'],
      ]
      if (this.passo < 4) {
        const [falta, mensagem] = faltas[this.passo]
        if (falta) {
          this.erro = mensagem
          return
        }
        this.erro = ''
        this.passo += 1
        return
      }
      this.comecar()
    },
    anterior() {
      this.erro = ''
      this.passo -= 1
    },
    // Começa com a personagem preenchida (ou, com o formulário vazio, com uma por omissão)
    // e joga o prólogo sozinho até ao capítulo 1.
    saltar() {
      try {
        this.erro = ''
        // O que já foi respondido mantém-se; o resto vem da personagem por omissão.
        const respondido = { name: this.name.trim(), sex: this.sex, personality: this.personality, familyContext: this.familyContext }
        const personagem = { ...PERSONAGEM_TESTE }
        for (const [chave, valor] of Object.entries(respondido)) if (valor) personagem[chave] = valor
        this.playerStore.setCharacter(personagem)
        this.gameStore.newGame()
        saltarPrologo(this.gameStore)
        this.$router.push({ name: this.gameStore.phase === 'endgame' ? 'fim' : 'painel' })
      } catch (error) {
        this.erro = error.message
      }
    },
    comecar() {
      try {
        this.erro = ''
        this.playerStore.setCharacter({
          name: this.name,
          sex: this.sex,
          personality: this.personality,
          familyContext: this.familyContext,
        })
        this.gameStore.newGame()
        this.$router.push({ name: 'painel' })
      } catch (error) {
        // As validações da store chegam aqui como mensagens para o jogador.
        this.erro = error.message
      }
    },
  },
}
</script>

<style scoped>
.criar {
  max-width: 76rem;
  margin: 0 auto;
  padding: var(--espaco-5) var(--espaco-4) var(--espaco-7);
}

.criar__topo {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: var(--espaco-3);
  margin-bottom: var(--espaco-6);
}

.criar__voltar {
  display: inline-flex;
  align-items: center;
  gap: 10px;
  color: var(--cor-destaque);
  font-family: var(--fonte-titulos);
  font-size: 1.25rem;
  font-weight: var(--peso-titulo);
  text-decoration: none;
}

.criar__voltar:hover {
  color: var(--cor-destaque-forte);
}

.criar__carregar {
  display: grid;
  justify-items: center;
  gap: var(--espaco-4);
  padding: var(--espaco-7) 0;
}

.criar__grelha {
  display: grid;
  gap: var(--espaco-6);
}

/* ---------- Pré-visualização ---------- */
.previa {
  display: none;
}

/* ---------- Progresso ---------- */
.passos {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: var(--espaco-2);
  max-width: 20rem;
}

.passos__traco {
  height: 6px;
  border-radius: var(--raio-total);
  background: var(--cor-vidro);
  transition: background-color 0.3s ease;
}

.passos__traco--feito {
  background: var(--cor-destaque);
}

.passos__texto {
  margin: var(--espaco-3) 0 var(--espaco-2);
  color: var(--cor-texto-suave);
  font-family: var(--fonte-rotulo);
  font-size: var(--texto-xxs);
  font-weight: var(--peso-forte);
  letter-spacing: var(--espaco-letras);
  text-transform: uppercase;
}

/* ---------- Pergunta ---------- */
.criar__form {
  display: grid;
  gap: var(--espaco-5);
}

.pergunta {
  display: grid;
  gap: var(--espaco-4);
  min-width: 0;
  margin: 0;
  padding: 0;
  border: none;
  animation: entrar 0.35s ease-out;
}

.pergunta legend {
  padding: 0;
}

.pergunta__titulo {
  margin: 0;
  font-size: clamp(2.25rem, 1.6rem + 2.4vw, 3.5rem);
  line-height: 1.02;
}

.pergunta__titulo:focus {
  outline: none;
}

.pergunta__titulo label {
  cursor: text;
}

.pergunta__ajuda {
  margin: 0;
  color: var(--cor-texto-suave);
  font-size: var(--texto-m);
}

.campo__texto {
  width: min(100%, 28rem);
  min-height: 60px;
  padding: var(--espaco-2) var(--espaco-4);
  border: 1.5px solid rgba(255, 197, 71, 0.6);
  border-radius: var(--raio-s);
  background: var(--cor-fundo);
  color: var(--cor-texto);
  font: inherit;
  font-size: 1.375rem;
  font-weight: var(--peso-forte);
}

.campo__texto:focus {
  border-color: var(--cor-destaque);
  outline: none;
  box-shadow: 0 0 0 4px rgba(255, 197, 71, 0.18);
}

/* ---------- Cartões de opção (rádio escondido, cartão inteiro clicável) ---------- */
.cartoes {
  display: grid;
  gap: var(--espaco-4);
}

.cartao-opcao {
  position: relative;
  display: flex;
  flex-direction: column;
  gap: var(--espaco-2);
  min-height: 72px;
  padding: 18px 20px;
  border: 1.5px solid var(--cor-borda);
  border-radius: 18px;
  background: var(--cor-superficie);
  cursor: pointer;
  transition: border-color 0.15s ease, background-color 0.15s ease, transform 0.15s ease;
}

.cartao-opcao:hover {
  border-color: var(--cor-borda-forte);
  transform: translateY(-2px);
}

.cartao-opcao:has(input:checked) {
  border-color: var(--cor-destaque);
  background: linear-gradient(180deg, rgba(255, 197, 71, 0.12), rgba(255, 197, 71, 0.04)), var(--cor-superficie);
}

.cartao-opcao:has(input:focus-visible) {
  outline: 3px solid var(--cor-foco);
  outline-offset: 3px;
}

.cartao-opcao__cabeca {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: var(--espaco-2);
}

.cartao-opcao__titulo {
  font-family: var(--fonte-titulos);
  font-size: 1.25rem;
  font-weight: 700;
  line-height: 1.15;
}

.cartao-opcao:has(input:checked) .cartao-opcao__titulo {
  color: var(--cor-destaque);
}

/* Ponto de seleção, como um botão de rádio grande */
.cartao-opcao__ponto {
  flex: none;
  width: 22px;
  height: 22px;
  border: 2px solid var(--cor-borda-forte);
  border-radius: 50%;
}

.cartao-opcao:has(input:checked) .cartao-opcao__ponto {
  border-color: var(--cor-destaque);
  background: var(--cor-destaque);
  box-shadow: inset 0 0 0 4px var(--cor-superficie);
}

.cartao-opcao--retrato {
  flex-direction: row;
  align-items: center;
  gap: var(--espaco-4);
}

.cartao-opcao--retrato .cartao-opcao__titulo {
  flex: 1;
}

.cartao-opcao__texto {
  color: var(--cor-texto-corpo);
  font-size: var(--texto-s);
  line-height: 1.45;
}

.cartao-opcao__moedas {
  display: flex;
  align-items: center;
  gap: var(--espaco-2);
  color: var(--cor-destaque);
  font-size: 1.0625rem;
}

.cartao-opcao__numeros {
  display: grid;
  gap: var(--espaco-2);
  margin-top: auto;
  padding-top: var(--espaco-2);
  border-top: var(--borda);
}

.cartao-opcao__numeros span {
  display: flex;
  justify-content: space-between;
  align-items: baseline;
  gap: var(--espaco-2);
}

.cartao-opcao__numeros small {
  color: var(--cor-texto-suave);
  font-size: var(--texto-xs);
}

.cartao-opcao__numeros strong {
  font-size: 1.125rem;
  font-weight: 700;
}

/* ---------- Resumo ---------- */
.ficha {
  display: flex;
  align-items: center;
  gap: var(--espaco-4);
  max-width: 36rem;
  padding: var(--espaco-4) var(--espaco-5);
  border: 1.5px solid var(--cor-destaque);
  border-radius: var(--raio);
  background: var(--cor-superficie);
  box-shadow: var(--sombra);
}

.ficha__corpo {
  flex: 1;
  min-width: 0;
}

.ficha__corpo p {
  margin: 0;
}

.ficha__nome {
  font-family: var(--fonte-titulos);
  font-size: 1.875rem;
  font-weight: var(--peso-titulo);
  line-height: 1.05;
}

.ficha__detalhes {
  margin-top: var(--espaco-1);
  color: var(--cor-texto-suave);
}

.ficha__idade {
  display: grid;
  justify-items: center;
  color: var(--cor-destaque);
  font-size: 2.5rem;
  font-weight: var(--peso-titulo);
  line-height: 1;
}

.ficha__idade small {
  color: var(--cor-texto-suave);
  font-family: var(--fonte-rotulo);
  font-size: var(--texto-xxs);
  font-weight: var(--peso-forte);
  letter-spacing: var(--espaco-letras);
  text-transform: uppercase;
}

/* ---------- Ações ---------- */
.criar__acoes {
  display: flex;
  flex-wrap: wrap;
  gap: var(--espaco-3);
}

.criar__acoes .botao {
  min-width: 12rem;
}

.criar__saltar {
  justify-self: start;
  min-height: var(--toque-min);
  padding: 0;
  border: none;
  background: none;
  color: var(--cor-texto-suave);
  font: inherit;
  font-size: var(--texto-s);
  text-decoration: underline;
  text-decoration-color: var(--cor-borda-forte);
  text-underline-offset: 4px;
  cursor: pointer;
}

.criar__saltar:hover {
  color: var(--cor-texto);
  text-decoration-color: var(--cor-destaque);
}

@keyframes entrar {
  from {
    opacity: 0;
    transform: translateX(16px);
  }
}

@media (max-width: 40rem) {
  .criar__acoes .botao {
    flex: 1 1 0;
    min-width: 0;
  }
}

@media (min-width: 48rem) {
  .cartoes--duas {
    grid-template-columns: repeat(2, minmax(0, 16rem));
  }

  .cartoes--tres {
    grid-template-columns: repeat(3, minmax(0, 1fr));
  }

  .cartao-opcao {
    min-height: 9rem;
  }

  .cartao-opcao--retrato {
    min-height: 6rem;
  }
}

/* Computador: pré-visualização à esquerda, perguntas à direita (prancha V4 · 02) */
@media (min-width: 64rem) {
  .criar__carregar {
  display: grid;
  justify-items: center;
  gap: var(--espaco-4);
  padding: var(--espaco-7) 0;
}

.criar__grelha {
    grid-template-columns: 22rem minmax(0, 1fr);
    gap: var(--espaco-7);
    align-items: start;
  }

  .previa {
    position: sticky;
    top: var(--espaco-5);
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: var(--espaco-4);
    padding: 26px;
    border: var(--borda);
    border-radius: var(--raio);
    background: var(--cor-superficie);
    box-shadow: var(--sombra);
  }

  .previa__palco {
    display: grid;
    place-items: center;
    width: 100%;
    height: 280px;
    border-radius: var(--raio-m);
    background: radial-gradient(circle at 50% 40%, rgba(90, 169, 255, 0.35) 0%, #1c2040 65%);
  }

  .previa__retrato {
    box-shadow: 0 0 0 6px rgba(255, 255, 255, 0.08), 0 30px 60px -20px rgba(0, 0, 0, 0.6);
  }

  .previa__nome {
    margin: 0;
    font-family: var(--fonte-titulos);
    font-size: 1.75rem;
    font-weight: var(--peso-titulo);
    line-height: 1.1;
    text-align: center;
    overflow-wrap: anywhere;
  }

  .previa__dados {
    display: grid;
    gap: var(--espaco-3);
    width: 100%;
    margin: 0;
    padding-top: var(--espaco-4);
    border-top: var(--borda);
  }

  .previa__dados div {
    display: flex;
    justify-content: space-between;
    align-items: center;
    gap: var(--espaco-3);
  }

  .previa__dados dd {
    margin: 0;
    font-weight: var(--peso-forte);
  }

  .previa__moedas {
    display: flex;
    align-items: center;
    gap: var(--espaco-2);
    color: var(--cor-destaque);
    font-family: var(--fonte-titulos);
    font-size: 1.125rem;
  }

}
</style>

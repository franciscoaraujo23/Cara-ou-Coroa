<template>
  <section class="conta">
    <article class="cartao">
      <h2>Saldos</h2>
      <dl class="linhas">
        <div v-for="linha in saldos" :key="linha.id" class="linha" :class="`linha--${linha.id}`">
          <dt><GameIcon :name="linha.icone" :size="20" class="linha__icone" />{{ linha.label }}</dt>
          <dd class="numero">{{ linha.value }}</dd>
        </div>
      </dl>
    </article>

    <!-- Despesas fixas num talão de papel, como na prancha V4 · 08 -->
    <article class="talao">
      <h2 class="talao__titulo">Todos os meses</h2>
      <dl class="talao__linhas">
        <div class="talao__linha talao__linha--entrada">
          <dt>{{ rotuloRendimento }}</dt>
          <dd>+{{ euros(financeStore.monthlyIncome) }}</dd>
        </div>
      </dl>
      <h3 class="talao__subtitulo">Despesas fixas</h3>
      <p v-if="!financeStore.expenses.length" class="talao__vazio">Ainda não tens despesas fixas.</p>
      <dl v-else class="talao__linhas">
        <div v-for="despesa in financeStore.expenses" :key="despesa.id" class="talao__linha">
          <dt>
            {{ despesa.label }}
            <small v-if="despesa.monthsLeft">(faltam {{ despesa.monthsLeft }} meses)</small>
          </dt>
          <dd>{{ euros(despesa.amount) }}</dd>
        </div>
        <div class="talao__linha talao__linha--total">
          <dt>Total</dt>
          <dd class="numero">{{ euros(financeStore.monthlyExpenses) }}</dd>
        </div>
      </dl>
    </article>

    <article class="cartao cartao--largo">
      <h2>Plano mensal</h2>
      <EmptyState v-if="!financeStore.hasPlan" text="Ainda não tens um plano mensal." />
      <template v-else>
        <p class="texto-suave">O plano divide o que sobra depois das despesas fixas e repete-se sozinho todos os meses.</p>
        <AllocationSlider
          :key="planoChave"
          :buckets="partesPlano"
          :initial="financeStore.monthlyPlan"
          submit-label="Guardar o plano"
          @confirmar-divisao="mudarPlano"
        />
        <p v-if="mensagem" class="texto-suave" role="status">{{ mensagem }}</p>
        <p v-if="erro" class="erro" role="alert">{{ erro }}</p>
      </template>
    </article>

    <article v-if="financeStore.lastMonth" class="cartao cartao--largo">
      <h2>Último mês</h2>
      <dl class="mosaicos">
        <div class="mosaico"><dt>Entrou</dt><dd class="numero">{{ euros(financeStore.lastMonth.rendimento) }}</dd></div>
        <div class="mosaico"><dt>Despesas fixas</dt><dd class="numero">{{ euros(financeStore.lastMonth.despesas) }}</dd></div>
        <div class="mosaico"><dt>Gastaste</dt><dd class="numero">{{ euros(financeStore.lastMonth.gasto) }}</dd></div>
        <div class="mosaico mosaico--bom"><dt>Guardaste</dt><dd class="numero">{{ euros(financeStore.lastMonth.poupado) }}</dd></div>
      </dl>
    </article>
  </section>
</template>

<script>
import { mapStores } from 'pinia'
import { useFinanceStore } from '@/stores/finance'
import { formatarEuros } from '@/engine/text'
import EmptyState from '@/components/EmptyState.vue'
import AllocationSlider from '@/components/AllocationSlider.vue'
import GameIcon from '@/components/GameIcon.vue'

const ROTULOS_RENDIMENTO = { semanada: 'Semanada', apoio: 'Apoio dos pais', salario: 'Salário' }

export default {
  name: 'ContaView',
  components: { EmptyState, AllocationSlider, GameIcon },
  data() {
    return { mensagem: '', erro: '', planoChave: 0 }
  },
  computed: {
    ...mapStores(useFinanceStore),
    saldos() {
      const b = this.financeStore.balances
      const linhas = [
        { id: 'conta', label: 'Conta à ordem', value: this.euros(b.conta), icone: 'moeda' },
        { id: 'fundo', label: 'Fundo de emergência', value: this.euros(b.fundoEmergencia), icone: 'escudo' },
        { id: 'investimentos', label: 'Investimentos', value: this.euros(b.investimentos), icone: 'sobe' },
      ]
      if (b.divida > 0) linhas.push({ id: 'divida', label: 'Dívida', value: this.euros(b.divida), icone: 'desce' })
      return linhas
    },
    rotuloRendimento() {
      return ROTULOS_RENDIMENTO[this.financeStore.incomeType]
    },
    // O "investir" só entra no plano no cap. 3 (D-10/D-11, Q1).
    partesPlano() {
      const partes = [{ id: 'gastar', label: 'Gastar' }, { id: 'poupar', label: 'Poupar' }]
      if (this.financeStore.monthlyPlan.investir > 0) partes.push({ id: 'investir', label: 'Investir' })
      return partes
    },
  },
  methods: {
    euros(valor) {
      return formatarEuros(valor)
    },
    mudarPlano(divisao) {
      try {
        this.erro = ''
        this.financeStore.setPlan({ investir: 0, ...divisao })
        this.mensagem = 'Plano guardado. Aplica-se a partir do próximo mês.'
      } catch (error) {
        this.erro = error.message
        this.planoChave += 1
      }
    },
  },
}
</script>

<style scoped>
.conta {
  display: grid;
  gap: var(--espaco-4);
}

.linhas {
  margin: 0;
}

.linha {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: var(--espaco-3);
  padding: 14px 0;
  border-top: var(--borda);
}

.linha dt {
  display: inline-flex;
  align-items: center;
  gap: 10px;
  font-weight: 700;
}

.linha__icone {
  color: var(--cor-texto-suave);
}

.linha dd {
  margin: 0;
  color: var(--cor-texto);
  font-size: 1.375rem;
  font-weight: 700;
  white-space: nowrap;
}

.linha--conta dd {
  color: var(--cor-destaque);
}

.linha--fundo dt,
.linha--fundo dd {
  color: var(--cor-info-texto);
}

.linha--divida dd {
  color: var(--cor-negativo);
}

/* ---------- Talão de papel ---------- */
.talao {
  align-self: start;
  padding: 20px 22px;
  border-radius: var(--raio-m);
  background: #fbf8f1;
  color: #1d1a2b;
  box-shadow: 0 24px 40px -20px rgba(0, 0, 0, 0.6);
  font-variant-numeric: tabular-nums;
}

.talao__titulo {
  margin: 0 0 var(--espaco-2);
  padding-bottom: var(--espaco-2);
  border-bottom: 1.5px dashed #c9c2b0;
  color: #1d1a2b;
  font-size: 1.125rem;
}

.talao__subtitulo {
  margin: var(--espaco-4) 0 var(--espaco-1);
  color: #8a5a2a;
  font-family: var(--fonte-rotulo);
  font-size: var(--texto-xxs);
  font-weight: var(--peso-forte);
  letter-spacing: var(--espaco-letras);
  text-transform: uppercase;
}

.talao__linhas {
  margin: 0;
}

.talao__linha {
  display: flex;
  justify-content: space-between;
  align-items: baseline;
  gap: var(--espaco-3);
  line-height: 1.85;
}

.talao__linha dd {
  margin: 0;
  white-space: nowrap;
}

.talao__linha small {
  color: #6b6478;
}

.talao__linha--entrada dd {
  color: #1f7a52;
  font-weight: 700;
}

.talao__linha--total {
  margin-top: var(--espaco-2);
  padding-top: var(--espaco-2);
  border-top: 1.5px solid #1d1a2b;
}

.talao__linha--total dt {
  font-weight: 700;
}

.talao__linha--total dd {
  font-size: 1.5rem;
  font-weight: var(--peso-titulo);
}

.talao__vazio {
  margin: 0;
  color: #6b6478;
}

/* ---------- Último mês ---------- */
.mosaicos {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: var(--espaco-3);
  margin: 0;
}

.mosaico {
  padding: 14px 18px;
  border-radius: var(--raio-s);
  background: var(--cor-superficie-funda);
}

.mosaico dt {
  color: var(--cor-texto-suave);
  font-size: var(--texto-xs);
}

.mosaico dd {
  margin: 0;
  font-size: 1.5rem;
  font-weight: 700;
}

.mosaico--bom dd {
  color: var(--cor-positivo);
}

/* Computador: cartões em duas colunas; o plano mensal ocupa a largura toda */
@media (min-width: 64rem) {
  .conta {
    grid-template-columns: repeat(2, minmax(0, 1fr));
    align-items: start;
    gap: var(--espaco-5);
    padding-top: var(--espaco-2);
  }

  .cartao--largo {
    grid-column: 1 / -1;
  }

  .mosaicos {
    grid-template-columns: repeat(4, minmax(0, 1fr));
  }
}
</style>

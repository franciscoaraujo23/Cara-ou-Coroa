<template>
  <figure class="voz" :class="`voz--${estilo}`" :style="{ '--cor-voz': voice.cor }">
    <!-- Cada voz aparece no seu canal (D-02): o estilo vem do voices.json -->
    <figcaption class="voz__cabeca">
      <span class="voz__avatar" aria-hidden="true">
        <CharacterAvatar :who="voice.id" :initials="voice.iniciais" :size="tamanho" :square="estilo !== 'chat' && estilo !== 'publicacao'" />
        <span class="voz__iniciais">{{ voice.iniciais }}</span>
      </span>
      <span class="voz__nome">
        {{ voice.nome }}
        <span v-if="voice.canal" class="voz__canal">{{ voice.canal }}</span>
      </span>
    </figcaption>
    <blockquote class="voz__fala">{{ comAspas ? `“${text}”` : text }}</blockquote>
    <!-- Publicação: barra de ações decorativa, sem números inventados -->
    <div v-if="estilo === 'publicacao'" class="voz__acoes" aria-hidden="true">
      <svg viewBox="0 0 24 24"><path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z" /></svg>
      <svg viewBox="0 0 24 24"><path d="M4 5h16v11H9l-5 4z" /></svg>
      <svg viewBox="0 0 24 24"><path d="M4 12v7h16v-7M12 3v12M7 8l5-5 5 5" /></svg>
    </div>
  </figure>
</template>

<script>
import CharacterAvatar from '@/components/CharacterAvatar.vue'

const ESTILOS = ['conversa', 'chat', 'publicacao', 'balcao', 'manchete', 'pensamento']

export default {
  name: 'VoiceCard',
  components: { CharacterAvatar },
  props: {
    // Dados da voz em voices.json (D-02): id, nome, canal, iniciais, cor, estilo.
    voice: {
      type: Object,
      required: true,
      validator: (v) => Boolean(v.id && v.nome && v.cor),
    },
    text: { type: String, required: true },
  },
  computed: {
    estilo() {
      if (ESTILOS.includes(this.voice.estilo)) return this.voice.estilo
      return this.voice.id === 'interior' ? 'pensamento' : 'conversa'
    },
    tamanho() {
      return this.estilo === 'chat' ? 40 : 56
    },
    // Só o que é dito em voz alta leva aspas; chat, publicação e manchete são texto escrito.
    comAspas() {
      return ['conversa', 'balcao', 'pensamento'].includes(this.estilo)
    },
  },
}
</script>

<style scoped>
/* ---------- Base comum: cartão de diálogo da prancha V4 ---------- */
.voz {
  display: flex;
  flex-direction: column;
  gap: var(--espaco-3);
  margin: 0;
  padding: 18px 20px;
  background: var(--cor-superficie);
  border: var(--borda);
  border-radius: var(--raio);
  box-shadow: var(--sombra);
}

.voz__cabeca {
  display: flex;
  align-items: center;
  gap: var(--espaco-3);
}

.voz__avatar {
  flex: none;
  display: block;
}

/* As iniciais ficam no código (leitores e testes); o retrato é o que se vê */
.voz__iniciais {
  position: absolute;
  width: 1px;
  height: 1px;
  overflow: hidden;
  clip: rect(0 0 0 0);
}

.voz__nome {
  min-width: 0;
  color: var(--cor-voz);
  font-size: var(--texto-s);
  font-weight: 700;
  line-height: 1.25;
}

.voz__canal {
  display: block;
  color: var(--cor-texto-suave);
  font-size: var(--texto-xs);
  font-weight: var(--peso-normal);
}

.voz__fala {
  margin: 0;
  color: var(--cor-texto-citacao);
  font-family: var(--fonte-titulos);
  font-size: 1.125rem;
  font-weight: var(--peso-medio);
  line-height: 1.4;
}

/* ---------- Conversa (os Pais, ao jantar): fala dita, em itálico ---------- */
.voz--conversa .voz__fala {
  font-style: italic;
}

/* ---------- Chat (o Rui): balão de mensagem ---------- */
.voz--chat {
  padding: 0;
  background: transparent;
  border: none;
  box-shadow: none;
}

.voz--chat .voz__fala {
  align-self: flex-start;
  max-width: 100%;
  margin-left: 52px;
  padding: 12px 16px;
  border-radius: 4px 16px 16px 16px;
  background: color-mix(in srgb, var(--cor-voz) 16%, var(--cor-superficie));
  color: var(--cor-texto);
  font-family: var(--fonte-base);
  font-size: var(--texto-m);
}

/* ---------- Publicação (o @leo.lucro): post de rede social ---------- */
.voz--publicacao {
  border-color: color-mix(in srgb, var(--cor-voz) 35%, transparent);
}

/* Anel colorido à volta do avatar, como nas histórias das redes sociais */
.voz--publicacao .voz__avatar {
  padding: 3px;
  border-radius: 50%;
  background: conic-gradient(var(--cor-voz), var(--cor-destaque), var(--cor-voz));
}

.voz--publicacao .voz__fala {
  color: var(--cor-texto);
  font-family: var(--fonte-base);
  font-size: var(--texto-m);
}

.voz__acoes {
  display: flex;
  gap: var(--espaco-4);
  padding-top: var(--espaco-3);
  border-top: var(--borda);
}

.voz__acoes svg {
  width: 20px;
  height: 20px;
  fill: none;
  stroke: var(--cor-texto-suave);
  stroke-width: 1.8;
  stroke-linecap: round;
  stroke-linejoin: round;
}

/* ---------- Balcão (o Sr. Mendes): nota formal do banco ---------- */
.voz--balcao {
  border-top: 3px solid var(--cor-voz);
}

.voz--balcao .voz__fala {
  color: var(--cor-texto);
}

/* ---------- Manchete (o Diário do Mercado): título de jornal ---------- */
.voz--manchete {
  gap: var(--espaco-2);
  background: #fbf8f1;
  border: none;
  color: #1d1a2b;
}

.voz--manchete .voz__avatar,
.voz--manchete .voz__canal {
  display: none;
}

.voz--manchete .voz__nome {
  color: #8a5a2a;
  font-size: var(--texto-xxs);
  letter-spacing: var(--espaco-letras);
  text-transform: uppercase;
}

.voz--manchete .voz__fala {
  color: #1d1a2b;
  font-size: 1.5rem;
  font-weight: var(--peso-titulo);
  line-height: 1.1;
}

/* ---------- Pensamento (a tua voz): tracejado e itálico ---------- */
.voz--pensamento {
  background: rgba(167, 139, 250, 0.06);
  border: 1.5px dashed rgba(167, 139, 250, 0.4);
  box-shadow: none;
}

.voz--pensamento .voz__fala {
  font-style: italic;
}
</style>

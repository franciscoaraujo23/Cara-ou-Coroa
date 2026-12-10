# Cara ou Coroa — Plano de Execução

> **O que é este documento:** as fases de trabalho, as tarefas, os prazos e o registo de decisões. É um documento vivo, para atualizar pelo menos uma vez por semana.
>
> Última atualização: 2026-12-09 (semana 12 de DWF)

---

## 0. Calendário

```
DEZ  Seg Ter Qua Qui Sex Sáb Dom
      7   8*  9  10  11  12  13    Semana 12   (* feriado)  ← HOJE: 8 dez
     14  15  16  17  18  19  20    Semana 13   última semana de aulas antes do Natal
     21 ─────────────────────── 2  PAUSA DE NATAL
JAN   3                            GDD Parte B (entrega)
      4   5   6   7   8   9        Semana 14   4 jan: apresentação do GDD B
     10                            Protótipo + GitHub Pages + vídeo
     11                            Defesa oral
```

**Caminho crítico:** para o playtesting é preciso uma versão jogável, e o playtesting tem de estar feito antes do GDD B (3 jan). A forma mais segura de garantir isto é **fazer o playtesting com colegas na semana 13 (14–19 dez)**, enquanto ainda há aulas. Isso exige uma fatia jogável por volta de **16 de dezembro**.

---

## 1. Visão geral das fases

| Fase | Nome | Período | Resultado |
|---|---|---|---|
| **0** | Arranque | 8–10 dez | Plano, documento de design, repositório, página de desenvolvimento no GitHub Pages |
| **1** | Decisões de design | 9–13 dez (núcleo) e depois contínuo | Decisões D-01…D-16 tomadas e registadas (§3) |
| **2** | Motor técnico | 9–14 dez | Projeto Vue com router, stores, motor de nós e componentes base, com JSON provisório |
| **3** | Fatia vertical + playtesting | 14–19 dez | Onboarding + prólogo + capítulos 1–2 jogáveis; sessão de playtesting com SUS/NES |
| **4** | Conteúdo completo + design visual | 19 dez – 2 jan | Todos os capítulos, endgame, eu alternativo, projeção, UI final; GDD B escrito |
| **5** | Fecho e entrega | 3–11 jan | GDD B (3 jan), testes, README, vídeo, página final (10 jan), slides e defesa (11 jan) |

As fases 1 e 2 correm **em paralelo**. O professor recomenda explicitamente começar o código antes de a narrativa estar fechada (GNI M01T03 §1).

---

## 2. Fases em detalhe

### Fase 0 — Arranque (8–10 dez)
- [x] Ler o enunciado e a matéria das duas UCs
- [x] Plano de execução (este documento)
- [x] Clonar e analisar o repositório das fichas das aulas (`fichas/`) e registar as convenções a seguir
- [ ] Decidir onde vive a app no repositório. As pastas `fichas/`, `Materia/`, `MateriaG/` e `Enunciado/` **não podem ir para o repositório** (ficam no `.gitignore` ou fora da pasta do repositório)
- [ ] Confirmar o repositório GitHub (`franciscoaraujo23/Cara-ou-Coroa`) e dar acesso aos 4 elementos
- [ ] **Página de desenvolvimento no GitHub Pages**, já exigida para as orientações: descrição, link para o GDD em leitura, esboços
- [ ] Atualizar o GDD Word para a versão nova do template (§8.6 e §9A)
- [ ] Combinar a forma de trabalhar no repositório (ramos por funcionalidade? PRs? pelo menos commits de todos)

### Fase 1 — Decisões de design (9–13 dez, núcleo)
O objetivo é fechar primeiro as decisões que **bloqueiam a fatia vertical** (marcadas 🔴 em §3) e deixar as restantes para a fase 4.
- [ ] Fechar as decisões 🔴 da tabela §3
- [ ] Escrever o conteúdo do prólogo e dos capítulos 1–2 (texto dos nós, opções, vozes, efeitos)
- [ ] Esboçar o flowchart completo, mesmo que grosseiro (Twine ou FigJam), que mais tarde serve para o GDD §9A.1
- [ ] Direção visual mínima: paleta, tipografia e um esboço do ecrã de jogo

### Fase 2 — Motor técnico (9–14 dez)
- [ ] `npm create vue@latest` com Router, Pinia, Vitest e ESLint, alinhado com as versões das fichas
- [ ] Configurar `base` do Vite + hash history + deploy no GitHub Pages
- [ ] Instalar e configurar `pinia-plugin-persistedstate`
- [ ] `src/api/api.js` copiado do `testemodelo`
- [ ] Rotas: `/` (início), `/criar` (onboarding), `/jogar` (PlayView), `/fim` (endgame), `/conquistas` (badges e finais), 404. Guards com meta, ao estilo da FICHA07
- [ ] Stores (Options Store). Proposta de divisão:
  - `game` — fase, capítulo, nó atual, idade, histórico de decisões, vozes, `choose(choiceId)`
  - `player` — personagem, personalidade, contexto
  - `finance` — `balances`, rendimento, despesas, mercado, comissões e os getters financeiros
  - `progress` — badges, finais, começos rápidos (**persistente**)
- [ ] Motor de nós para os 4 tipos, com a validação de `choose`
- [ ] Componentes base: `ChoiceButton`, `NodeText`, `VoiceCard`, `AllocationSlider`, `StatBar`, `FeedbackPanel` (com "saber mais"), `BadgePopup`, `Timeline`
- [ ] JSON provisório com 3–4 nós para testar o fluxo de ponta a ponta
- [ ] Primeiros testes Vitest: o destino existe, não há recompensa duplicada, os efeitos alteram o estado

### Fase 3 — Fatia vertical + playtesting (14–19 dez)
- [ ] Onboarding completo
- [ ] Prólogo completo, com a bifurcação aos 18 anos
- [ ] Capítulos 1 e 2 completos, incluindo pelo menos 1 badge e 1 efeito diferido
- [ ] Endgame provisório: um resumo simples já chega para o teste
- [ ] Publicado no GitHub Pages
- [ ] Preparar o playtesting: tarefas, questionário **SUS** (10 itens) + **NES** ou uma versão curta, e formulário
- [ ] **Sessão de playtesting** com colegas de outros grupos
- [ ] Registar os resultados para o GDD §12

### Fase 4 — Conteúdo completo + design (19 dez – 2 jan)
- [ ] Capítulos 3–7 (ordem variável entre 4 e 5)
- [ ] Imprevistos sinalizados e eventos condicionais
- [ ] Endgame completo: perfil, resumo das vozes, eu alternativo, projeção até aos 65, dados reais de Portugal, 4 finais
- [ ] Começos rápidos
- [ ] Teste inicial e final (ou decisão de reformular os KPIs — D-14)
- [ ] Aplicar as melhorias que saíram do playtesting (GDD §12.3)
- [ ] Design visual final e responsividade
- [ ] **Escrever o GDD Parte B** (§8–§13), em paralelo

### Fase 5 — Fecho e entrega (3–11 jan)
- [ ] **3 jan:** entregar o GDD Parte B no Moodle
- [ ] **4 jan:** apresentação do GDD Parte B
- [ ] Testes Vitest das regras principais e de pelo menos 1–2 componentes
- [ ] README: instalação, configuração, execução, estrutura
- [ ] Vídeo de playthrough que mostre os principais ramos e finais
- [ ] Página final no GitHub Pages: 300 palavras, 2 imagens, 4 links
- [ ] GDD final em PDF
- [ ] **10 jan:** entrega
- [ ] Slides para 3 minutos + guião da demo de 5 minutos + ensaio das perguntas
- [ ] **11 jan:** defesa

---

## 3. Registo de decisões

Estado: ✅ decidido · 🟡 proposta em discussão · ⬜ em aberto
Prioridade: 🔴 bloqueia a fatia vertical (fechar até 13 dez) · ⚪ pode esperar pela fase 4

| ID | Decisão | Prior. | Estado | Notas |
|---|---|---|---|---|
| D-01 | Ritmo temporal (quanto tempo passa em cada etapa) | 🔴 | ✅ | [Design §D-01](DESIGN_JOGO.md): mapa da linha do tempo, **plano mensal** automático, 30–40 min na primeira partida. Q1–Q4 aprovadas |
| D-02 | Personagens e vozes: quantas, quem, personalidade, em que capítulos aparecem | 🔴 | ✅ | [DESIGN_JOGO.md](DESIGN_JOGO.md): 5 vozes fixas + voz interior; Pais em voz única; com ilustrações; sem mascote |
| D-03 | Lista de badges (alargar além dos 4) | ⚪ | ⬜ | Cada badge = um comportamento verificável. Alvo: 10–15, alguns escondidos |
| D-04 | Economia: rendimentos e despesas por contexto, valores iniciais | 🔴 | ✅ | [Design §D-04](DESIGN_JOGO.md): tudo líquido; salário mínimo 920 € brutos (≈ 819 € líquidos, 14 meses); poupança inicial 5 000/1 000/0; dinheiro e despesas fixas sempre visíveis; catálogos de carros e casas; garantia pública para jovens |
| D-05 | Produtos financeiros (cap. 3): quais, rentabilidade e risco, comissões | ⚪ | ⬜ | Por exemplo: depósito a prazo, certificados de aforro, ETF, PPR, fundo ativo, cripto |
| D-06 | Modelo de mercado: retornos anuais, `marketSeed`, queda do cap. 6 | ⚪ | ⬜ | Base do eu alternativo |
| D-07 | Fórmulas do bem-estar e da literacia (multiplicador da personalidade) | 🔴 | ✅ | [Design §D-07](DESIGN_JOGO.md): 3 indicadores separados; Literacia com regras automáticas; Saúde financeira por rácios 25/25/30/20; testes de equilíbrio |
| D-08 | Os 4 finais: nomes e condições (Literacia × Saúde Financeira) | ⚪ | ⬜ | |
| D-09 | Lista de imprevistos e como são sinalizados | ⚪ | ⬜ | |
| D-10 | Conteúdo do prólogo (nós, escolhas, bifurcação) | 🔴 | ✅ base | [Design §D-10/D-11](DESIGN_JOGO.md): 6 nós, bifurcação aos 18, variantes por caminho e contexto |
| D-11 | Conteúdo dos capítulos 1–2 | 🔴 | ✅ base | [Design §D-10/D-11](DESIGN_JOGO.md): cap. 1 com plano, carro e banco; cap. 2 com o esquema em 4 semanas e colapso diferido |
| D-12 | Desktop, mobile ou responsivo | 🔴 | ✅ | **Responsivo, mobile-first.** Telemóvel: separadores do hub numa **barra em baixo**. Computador: a **mesma barra de separadores no topo**, conteúdo numa coluna centrada de largura limitada, indicadores numa coluna lateral. O detalhe fica para os esboços (direção visual) |
| D-13 | Biblioteca de CSS | 🔴 | ✅ | **CSS próprio**, sem biblioteca, como nas fichas: `style.css` global com variáveis CSS (cores, espaçamentos, tipografia, cor de cada voz) + `<style scoped>`. A direção visual (paleta, ilustrações) é uma decisão à parte, mais tarde |
| D-14 | Teste inicial e final + cápsulas de conhecimento | ⚪ | ✅ | [Design §D-14](DESIGN_JOGO.md): quiz antes/depois (**camada 1**, cumpre os KPIs do GDD) + cápsulas do "curso grátis" (**camada 2**, +2 de Literacia por resposta certa, máximo +10) |
| D-15 | Gráficos: biblioteca (confirmar com o professor) ou SVG feito à mão | ⚪ | ⬜ | Comissões, mercado, projeção |
| D-16 | Repartição do trabalho pelos 4 elementos | 🔴 | ✅ | 4 áreas aprovadas (§3.0): motor, economia, interface, conteúdo. **Falta atribuir os nomes** |
| D-17 | Nome definitivo da aplicação | 🔴 | ⏸️ | **Nome 100% em inglês** (decidido). Lista curta de 7: The Long Game, Worth It, What If, Future You, Money Moves, Life Savings, Mind Over Money ([Design §D-17](DESIGN_JOGO.md)). **Decisão do grupo a 10 de dezembro** |
| D-26 | Estrutura do repositório e deploy | 🔴 | ✅ | Aprovada (§3.0), com um ajuste: **o projeto fica numa pasta própria** (a raiz do repositório), com a app Vue na raiz dessa pasta. Os materiais das aulas ficam fora, na pasta de cima |
| D-18 | Fator com efeito a longo prazo (GDD §8.5 / §11.2) | ⚪ | 🟡 | Proposta: juros compostos (quando e com que regularidade se começa a investir) |
| D-19 | Bens (carro, casa) com despesas e eventos associados | ⚪ | 🟡 | Ideia do grupo. Proposta: **camada 1**, com 2 bens e 2–3 eventos cada |
| D-20 | Relação / viver com alguém (voz do parceiro/a) | ⚪ | ⬜ | **Camada 2.** Efeito mecânico em aberto: dinheiro separado (opção A, mais barata) ou partilhado (B). Decidir quando se chegar à camada 2 |
| D-21 | Compras de luxo e upgrades (relógio, carteira, trocar de carro…) | ⚪ | 🟡 | **Camada 1.** Só como opções em momentos existentes, sem loja livre. Bem-estar com decaimento (adaptação hedónica). Lista final em aberto |
| D-22 | Ter um filho | ⚪ | 🟡 | **Camada 2.** Nunca conta para a Literacia. O resto decide-se quando se chegar lá |
| D-23 | Momentos sorteados (storylets) nos saltos de tempo | 🔴 | ✅ | Abordagem aprovada; a lista de ideias é provisória. Camada 1: 15–20 momentos. Duração 30–40 min |
| D-24 | Fórum de investimento dentro do jogo ("mini-Reddit") | ⚪ | ✅ | (a) fórum como canal · (b) cursos (legítimo / burla parcial / burla total, sempre com sinais) · (c) ações fictícias só com números, **camada 2** |
| D-25 | Ecrã de exploração entre passos (hub com separadores) | 🔴 | ✅ | Camada 1: Mensagens, Conta, Fórum (+ Bolsa na camada 2). **Um só botão "Avançar"; o salto de tempo é fixo e definido por nós em cada passo** |
| — | Tom de escrita informal e direto ([Design §0](DESIGN_JOGO.md)) | ⚪ | 🟡 | Aceite como base; falta confirmar com o grupo |
| — | Número do grupo | 🔴 | ✅ | **Grupo 12** |

---

## 3.0 Propostas de arranque (fase 0) — 2026-12-09

### D-26 — Estrutura do repositório e deploy ✅

**Situação de partida:** o repositório `franciscoaraujo23/Cara-ou-Coroa` existe e é **público**. Faltam os outros 3 elementos como colaboradores.

**Decisão (2026-12-09):** o projeto vive numa **pasta própria**, dentro de `DWF-Projeto/`, ao lado dos materiais das aulas. Essa pasta é a raiz do repositório Git, e os materiais das aulas ficam automaticamente fora dele:
```
DWF-Projeto/
├─ Enunciado/  Materia/  MateriaG/  fichas/     ← fora do repositório
└─ <nome-do-projeto>/                           ← raiz do repositório (o nome depende da D-17)
```
Estrutura da pasta do projeto:
```
<nome-do-projeto>/            (raiz do repositório)
├─ site/                      página de apresentação do projeto (HTML/CSS estático)
├─ public/data/               JSON: história, momentos, vozes, economia, catálogos, quiz
├─ src/                       app Vue (api, components, views, stores, router, assets)
├─ tests/                     testes Vitest
├─ docs/                      plano, design e GDD (PDF final)
├─ .github/workflows/         deploy automático para o GitHub Pages
├─ README.md                  instalação, configuração, execução (exigido no enunciado)
└─ .gitignore                 node_modules, dist, Materia/, MateriaG/, Enunciado/, fichas/
```
- **A app Vue fica na raiz.** Os comandos `npm` correm diretamente, como nas fichas.
- O **material das aulas fica no `.gitignore`**: não é nosso, tem direitos dos docentes, e a pasta `fichas/` tem o seu próprio `.git`.
- **Um só endereço no GitHub Pages, com duas partes:**
  - `https://franciscoaraujo23.github.io/Cara-ou-Coroa/` → **página de apresentação** (`site/`): descrição, imagens, links, GDD. É a página que a docente quer ver já na fase de desenvolvimento.
  - `https://franciscoaraujo23.github.io/Cara-ou-Coroa/jogar/` → **a app** (build do Vite com `base: '/Cara-ou-Coroa/jogar/'`).
  - Um workflow do GitHub Actions faz o build da app e junta as duas partes em cada push para `main`. Não é preciso fazer deploy à mão.
- **Fluxo de trabalho no Git:** ramos por funcionalidade (`feat/motor-nos`, `feat/hub`…) e **pull requests revistos por outro elemento** antes de entrar em `main`. Dá um histórico limpo e mostra o trabalho de cada um, e o enunciado avalia a "utilização adequada do GitHub".
- **A fazer já:** dar acesso de colaborador aos outros 3 elementos.

**Dependência:** se a D-17 mudar o nome, convém mudar o nome do repositório **antes** do primeiro deploy. O GitHub redireciona o endereço antigo, mas o endereço do GitHub Pages muda.

### D-16 — Repartição do trabalho ✅ *(áreas aprovadas; os nomes são o grupo que decide)*

Repartição **por área**, para que cada pessoa tenha commits próprios e uma parte clara para defender (GDD §13.1). **Todos** escrevem conteúdo (4–5 momentos sorteados cada) e a secção do GDD da sua área.

| Área | Código | GDD Parte B | Defesa: sabe explicar… |
|---|---|---|---|
| **A — Motor narrativo** | Store `game` (`choose`, tipos de nó, condições, momentos sorteados), router, carregamento dos JSON (`api.js`) + testes | §9 (flowchart, mapa de nós), §10.3 (JSON) | Como uma escolha percorre o sistema |
| **B — Economia e simulação** | Store `finance` (plano mensal, `timeLapse`, mercado, fórmulas, eu alternativo, projeção) + testes de equilíbrio | §11 (matriz de integração, fator de longo prazo) | As fórmulas e porque são justas |
| **C — Interface e experiência** | Design system em CSS, hub, componentes (`VoiceCard`, `StatBar`, `AllocationSlider`…), responsividade, página `site/` | §10.1 (escrita para a web), esboços | As decisões de UI e o responsive |
| **D — Conteúdo e avaliação** | JSON do prólogo e dos capítulos, vozes, quiz, endgame (textos), playtesting (SUS/NES) | §8 (premissa, mundo, personagens), §10.2, §12 (playtesting) | A história, as personagens e os resultados dos testes |

- As áreas A e B são as mais técnicas. A C e a D têm mais design e escrita, mas **todas têm código**.
- **Revisão cruzada:** cada pull request é revisto por alguém de outra área. Assim, todos conhecem o projeto inteiro, o que é útil para as perguntas da defesa.

---

## 3.1 Âmbito por camadas ("fazer menos e bem")

Cada funcionalidade nova entra numa camada. **Não se começa a camada seguinte sem a anterior jogável e estável.**

| Camada | O que inclui | Quando |
|---|---|---|
| **1 — Núcleo** (tudo o que o GDD Parte A promete) | Onboarding, prólogo, 7 capítulos, 5 vozes + voz interior, indicadores, 4 badges base, imprevistos, eu alternativo, projeção até aos 65, 4 finais, persistência, começos rápidos, **bens (D-19)**, **compras de luxo (D-21)**, **plano mensal (D-01)**, **15–20 momentos sorteados (D-23)** | Fases 2–4 |
| **2 — Desejável** | Parceiro/a (D-20), filho (D-22), badges extra (D-03), mais momentos sorteados (até 30–40), fórum (D-24 a/b, se aprovado), variações de texto adicionais | Fase 4, só se a camada 1 estiver estável |
| **3 — Extra** | Animações e som, mais bens, ações fictícias (D-24 c), pós-teste alargado, trailer | Fase 5, se sobrar tempo |

**Critério para aceitar ideias novas:** cada adição tem de **servir um objetivo do GDD §2.1** (ou um comportamento-alvo da §3.1). Se não servir nenhum, vai para a camada 3. O custo real não está no código (o motor torna o conteúdo barato), mas no **texto, no equilíbrio da economia, nos testes e na documentação no GDD**.

O motor (fase 2) é feito **a pensar em todas as camadas**: condições e flags genéricas no JSON. Assim, acrescentar conteúdo da camada 2 não obriga a mexer no código.

---

## 4. Proposta inicial para D-01 — Ritmo temporal ("zoom temporal")

> ⚠️ **Substituída** pela versão detalhada em [DESIGN_JOGO.md §D-01](DESIGN_JOGO.md). Fica aqui como histórico.

**Princípio (aceite):** o tempo passa **depressa nos períodos calmos** e **devagar nas crises**. Quando há pressão, o jogador vive-a mais de perto. Entre capítulos, os anos passam de uma vez, com `applyMarketYear()` a correr ano a ano, o que torna os juros compostos visíveis na linha do tempo.

| Etapa | Idade (aprox.) | Unidade de tempo | Porquê |
|---|---|---|---|
| Prólogo | 16 → 22 | **Ano a ano** (salto maior entre os 19 e os 22) | Tutorial, baixa tensão. A bifurcação aos 18 é o único momento lento |
| Cap. 1 — Primeiro dinheiro a sobrar | ~23 | **Mês a mês** (3–4 meses) | Aprender o ritmo do orçamento mensal: gastar, poupar, investir |
| Cap. 2 — Tentação dos ganhos rápidos | ~24 | **Semana a semana** | O hype cresce em dias. A pressão social precisa de proximidade |
| Cap. 3 — Onde investir | ~25 | **Decisão única → anos a passar** | O efeito das comissões e dos juros só se vê com tempo |
| Cap. 4 — Dinheiro inesperado | ~27–29 | **Evento → meses** | Tentação de inflacionar o estilo de vida |
| Cap. 5 — Imprevisto | ~27–29 | **Sinal meses antes → evento** | O sinal dá tempo para preparar. O fundo de emergência é testado |
| Cap. 6 — Queda do mercado | ~31 | **Semana a semana** (crise) → **meses** (recuperação) | O ponto de maior tensão. Ver a carteira a cair semana após semana é o que gera o pânico |
| Cap. 7 — Balanço | 35 | **Time-lapse até aos 35 → pausa** | A tensão baixa e há espaço para reflexão |

*A afinar na fase 1, em especial as idades exatas e quantos passos tem cada capítulo.*

---

## 5. Repartição do trabalho (rascunho — D-16)

| Elemento | GDD Parte B | Código |
|---|---|---|
| Nuno Silva | | |
| Diana Teles | | |
| Francisco Araújo | | |
| Diogo Vieira | | |

> Os docentes avaliam o histórico do GitHub e pedem as contribuições individuais (GDD §13.1). **Todos os elementos devem ter commits próprios e significativos.**

---

## 6. Riscos

| Risco | Impacto | Mitigação |
|---|---|---|
| Não haver versão jogável a tempo do playtesting | GDD §12 vazio → risco de ficar abaixo de 8 | Fatia vertical pequena; motor primeiro, conteúdo depois |
| Âmbito demasiado grande (7 capítulos, eu alternativo, projeção…) | Protótipo incompleto e falha no "cumprimento do GDD" | Prioridades por camadas: primeiro o fluxo completo pouco profundo, depois a profundidade |
| Pausa de Natal sem coordenação | Atrasos no GDD B (3 jan) | Distribuir as tarefas antes de 19 de dezembro, com mini-prazos |
| Código que nem todos os elementos sabem explicar | Má defesa (40% de argumentação) | Convenções das aulas, revisão cruzada, quem defende deve conhecer o código |
| Deploy no GitHub Pages falhar (rotas, caminhos dos JSON) | Protótipo inacessível | Fazer o deploy logo na fase 2 e não deixar para o fim |

---

## 7. Histórico de atualizações
- **2026-12-08:** criação do documento. Princípio do zoom temporal aceite (D-01 em proposta).
- **2026-12-08:** fichas do professor analisadas. Proposta de CSS próprio para a D-13.
- **2026-12-08:** D-02 decidida. Notas de redação integradas no documento de design (regras de escrita, correções para as §8.1/8.2, §8.6, sem mascote). Novas decisões D-17 a D-20. Âmbito por camadas (§3.1).
- **2026-12-08:** D-21 (compras de luxo, camada 1) e D-22 (filho, camada 2). D-20 passou a "em aberto" (dinheiro separado ou partilhado). Critério de aceitação de ideias novas (§3.1).
- **2026-12-08:** D-01 detalhada (plano mensal ✅, caminho do trabalho ✅, regra de equidade, duração 30–40 min). D-23 (momentos sorteados) aprovada. D-24 (fórum) registada em aberto.
- **2026-12-08:** D-24 fechada (a, b e c; c na camada 2). D-25 (hub) aprovada, com o salto de tempo fixo por passo.
- **2026-12-08:** D-12 (responsivo, mobile-first) e D-13 (CSS próprio) fechadas.
- **2026-12-09:** D-04 e D-07 fechadas (salário mínimo verificado, poupança inicial 5 000/1 000/0, catálogos de bens, despesas visíveis). D-14 com proposta de quiz.
- **2026-12-09:** D-14 e subsídios aprovados. Propostas de arranque: D-26 (repositório e deploy), D-16 (áreas de trabalho), D-17 (lista de nomes).
- **2026-12-09:** D-10 e D-11 em proposta (prólogo e capítulos 1–2, com 5 questões para o grupo).
- **2026-12-09:** D-10 e D-11 aprovadas como base (o investir entra no plano só no cap. 3; saída do esquema com 80%). Em aberto: nome da plataforma, escolhas do fim do prólogo.
- **2026-12-09:** projeto criado (D-26), com os documentos em `docs/`. Estados dos títulos do documento de design alinhados com esta tabela (D-01, D-10/D-11, D-14, D-16, D-17, D-26). Formato dos nós documentado no documento de design.
- **2026-12-09:** direção visual escolhida: E (azul-marinho com verde, a partir da "Sala de decisão"). Prólogo completo passado para JSON (`public/data/nodes/prologo.json`) e jogável do princípio ao fim.

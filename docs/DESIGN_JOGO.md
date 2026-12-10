# Cara ou Coroa — Design do Jogo

> **O que é este documento:** o conteúdo detalhado de cada decisão de design (personagens, ritmo, economia, badges…). O estado de cada decisão (✅ / 🟡 / ⬜) é registado em [PLANO_EXECUCAO.md §3](PLANO_EXECUCAO.md).
> Este documento é também a fonte principal para escrever o GDD Parte B (§8.3, §8.4, §9, §11).
>
> Última atualização: 2026-12-09

---

## 0. Regras de escrita (GDD e jogo)

**[DECIDIDO]** Aplicam-se a **todo o texto do GDD e do jogo**. Os documentos internos em `docs/` não precisam de as seguir.
- **Português de Portugal.**
- **Sem travessões** (— ou –). Usar vírgula, dois pontos, parênteses ou uma frase nova.
- **Não usar a palavra "jargão".**
- **Tom informal e direto**, com a linguagem simples do dia a dia e **sem ar de aula** (persona do Tiago: "perde o interesse quando o conteúdo parece uma aula"). *A confirmar com o grupo.*
- Tratar o jogador por **"tu"**.
- Verificar os erros comuns: "tem de" em vez de "tem que", e "haverá" em vez de "haverão" quando o sentido é "existir".

---

## D-01 — Ritmo temporal ("zoom temporal") ✅ *(Q1 a Q4 aprovadas)*

### Princípio (aceite)
O tempo passa **depressa nos períodos calmos** e **devagar nas crises**. Quando há pressão, o jogador vive-a de perto. A própria mudança de ritmo **narra**: quando o jogo passa a avançar semana a semana, o jogador sente que algo grave está a acontecer (narração pela interface, GNI M02-01).

### Três tipos de passo
| Tipo | O que é | Finanças |
|---|---|---|
| **Passo de decisão** | Um nó onde o jogador decide (escolha ou alocação). Tem uma unidade de tempo associada: **ano**, **mês** ou **semana** | Aplica os efeitos da decisão |
| **Salto de tempo** ("time-lapse") | Entre capítulos. A linha do tempo avança sozinha, o gráfico cresce e as manchetes passam. Não há decisões, exceto uma interrupção ocasional (ver abaixo) | Aplica o **plano mensal** mês a mês e `applyMarketYear()` ano a ano |
| **Interrupção** | Um evento que corta o salto de tempo (por exemplo "o carro avariou"). É um nó do tipo evento (GDD §7.2), aleatório e condicionado | Aplica os efeitos do evento |

### Mecânica nova: o **plano mensal**
No cap. 1, a divisão gastar / poupar / investir passa a ser um **plano que fica ativo** e que é aplicado **automaticamente** em todos os saltos de tempo, até o jogador o mudar.
- **Porquê:** é a forma mais direta de tornar visível o fator de longo prazo (D-18). Quem acrescenta ao plano, no cap. 3, 50 € por mês para investir vê esse valor crescer em cada salto de tempo, **sem ter de voltar a decidir**. Isto é a regularidade e os juros compostos a funcionar sozinhos.
- O plano **pode ser revisto** em momentos próprios: depois de um aumento, no cap. 4 e depois de um imprevisto. Aqui entra a tentação da inflação do estilo de vida (D-21): quando o salário sobe, o plano mantém a percentagem ou o jogador aumenta os gastos?
- **Técnico:** acrescenta ao estado `monthlyPlan: { gastar, poupar, investir }` (percentagens), que é uma extensão da §7.2 do GDD. O componente de alocação é o mesmo do cap. 1.

### Mapa da linha do tempo

| Etapa | Idades | Unidade | Passos de decisão | O que acontece | Encaixe de D-19 / D-21 |
|---|---|---|---|---|---|
| **Prólogo** | 16 → 22 | **Ano** | 5 | 16: primeiro dinheiro (mesada / trabalho de verão), dividir tempo e dinheiro · 17: segunda divisão + pequeno evento · **18: bifurcação** (universidade / trabalho) · 2 passos comprimidos (19–20 e 21–22) com texto próprio de cada caminho | — |
| *Salto* | 22 → 23 | — | — | Fim dos estudos ou primeira promoção | — |
| **Cap. 1** Primeiro dinheiro a sobrar | 23 | **Mês** (3 meses) | 3 | Mês 1: primeiro salário "a sério", definir o **plano mensal** · Mês 2: imprevisto pequeno, decisão sobre carro · Mês 3: ajustar o plano, Sr. Mendes abre a conta | **Carro** (D-19) |
| *Salto* | 23 → 24 | — | — | Plano aplicado 12 meses | Possível interrupção (carro) |
| **Cap. 2** Ganhos rápidos | 24 | **Semana** (4 semanas) | 3–4 | S1: o Rui conta que está a ganhar · S2: post do @leo.lucro · S3: entrar / limitar / recusar · S4: "mete mais?" (só se entrou) | — |
| *Salto* | 24 → 25 | — | — | **Manchete sobre o esquema** (efeito diferido) | — |
| **Cap. 3** Onde investir | 25 | **Decisão única** | 2 | Escolher o(s) produto(s) + valor mensal a investir no plano | — |
| *Salto longo* | 25 → 27 | — | — | 2 anos de mercado + comissões a acumular (visível no gráfico) | Possível interrupção. **Sinal** do imprevisto do cap. 5 nas manchetes ou no texto |
| **Cap. 4** Dinheiro inesperado ⇄ | ~27–28 | **Mês** (2 meses) | 2–3 | Mês 1: o dinheiro chega (bónus, prémio ou proposta de emprego) · Mês 2: habitação + tentação de compras + revisão do plano | **Casa** (D-19) · **Compras de luxo** e **upgrade do carro** (D-21) |
| **Cap. 5** Imprevisto ⇄ | ~28–30 | **Sinal → mês** | 2 | Sinal já dado antes · Evento (sorteado de um conjunto: desemprego, saúde, avaria grande, problema na casa) · Como pagar: fundo, crédito, vender, família | Os imprevistos possíveis dependem dos bens |
| *Salto* | → 31 | — | — | Plano aplicado | Possível interrupção |
| **Cap. 6** Queda do mercado | 31 | **Semana** (4) → **mês** (2) | 4–5 | S1 −8% · S2 −15% (manchetes alarmistas) · S3 −25%: **vender / aguentar / comprar mais** · S4: o Rui vendeu tudo · Meses 1–2: recuperação lenta (o jogador vê quem aguentou) | — |
| *Salto longo* | 31 → 35 | — | — | Recuperação do mercado + plano aplicado | Possível interrupção |
| **Cap. 7** Balanço | 35 | **Pausa** | 1 | O tempo para. Perfil, vozes, eu alternativo, projeção até aos 65, final | — |

⇄ = a ordem dos capítulos 4 e 5 é sorteada em cada partida (GDD §6.2).

### Contas (revistas — ver D-23)
- **Passos fixos:** cerca de 22–25 decisões nos capítulos.
- **Momentos sorteados (D-23):** 2–3 por salto de tempo, cerca de **15 por partida**, tirados de um conjunto de 30–40.
- **Duração-alvo: 30–40 minutos na primeira partida** (~40 decisões). **20–30 minutos nas seguintes**, com o começo rápido que salta o prólogo.
- **A rejogabilidade vem da variedade e não da duração.** Cada partida vê momentos diferentes, e a galeria de finais e badges tem espaços por descobrir.
- **Playtesting:** para caber numa aula, pode testar-se uma partida parcial (prólogo + caps. 1–2) ou usar um modo de teste com menos momentos sorteados.
- **Os saltos de tempo deixam de ser passivos:** passam a ser o lugar dos momentos sorteados (D-23). As interrupções de bens (avaria, obras…) passam a fazer parte desse conjunto.
- **Imprevisto garantido (GDD §7.1):** o cap. 5 garante pelo menos um imprevisto negativo, **sempre anunciado antes** (no salto 25 → 27 ou no capítulo anterior).

### A bifurcação aos 18 e o tempo
| | Universidade | Trabalho |
|---|---|---|
| Começa a ganhar | 22 | 18 |
| Rendimento inicial | Mais alto | Mais baixo |
| Investe a partir do cap. 3 (25 anos) | Com menos dinheiro juntado | **Com mais dinheiro juntado** (4 anos a poupar de vantagem) |

Isto mostra o GDD §1.2 em prática: *"tempo sem saber investir não serve de muito, saber investir com menos tempo ainda dá bons resultados"*. **Nenhum caminho ganha sozinho.**

### Técnico
- **Relógio interno em meses** (`monthsElapsed`, a partir dos 16 anos). A idade passa a ser derivada: `age = 16 + floor(monthsElapsed / 12)`. É uma extensão do `age` / `advanceTime(years)` do GDD §7.2, a documentar na Parte B.
- **Passos em semanas** não avançam o relógio financeiro. São "subpassos" dentro de um mês, que só atualizam o valor de mercado mostrado (o esquema no cap. 2, a queda no cap. 6). Isto evita ter de modelar finanças semanais.
- Cada nó no JSON tem `timeScale: "ano" | "mes" | "semana"` e `advance` (quanto tempo passa depois do nó). O componente `Timeline` muda de aspeto consoante a escala (por exemplo, cores mais escuras e ritmo lento nas semanas de crise).
- **Salto de tempo:** uma action `timeLapse(months)` aplica o plano mês a mês e o mercado ano a ano, e verifica se há interrupções. A UI anima o resultado.

### Regra de equidade entre caminhos e contextos [DECIDIDO]
**Nenhuma escolha de vida (universidade ou trabalho, contexto familiar, mais tarde filho ou parceiro) pode impedir o melhor resultado final.** Quem não estuda, com um salário mais baixo, tem de conseguir chegar ao melhor final se decidir bem.
- A **Saúde Financeira** é calculada com **rácios relativos** e nunca com euros absolutos. Exemplos: taxa de poupança, meses de fundo de emergência, património face ao rendimento acumulado ao longo da vida, dívida face ao rendimento. Isto alarga o que o GDD §6.2 já diz ("avaliada em relação ao ponto de partida").
- A **Literacia** mede a qualidade das decisões, independentemente do caminho.
- **Verificação automática:** testes Vitest que simulam uma "estratégia boa" em cada caminho e contexto e confirmam que o melhor final é alcançável. Uma "estratégia má" também é simulada, para confirmar que não chega lá. É um uso de testes com valor real, e conta para a complexidade.

### Questões para o grupo
- **Q1. Plano mensal automático:** ✅ aprovado.
- **Q2. Duração-alvo:** ✅ 30–40 min na primeira partida, através dos momentos sorteados (D-23).
- **Q3. Caminho do trabalho a começar a ganhar aos 18:** ✅ aprovado, com a regra de equidade acima.
- **Q4. Distribuição dos bens e compras:** ✅ espalhados dos 17 aos 35 através da D-23. A casa fica como decisão fixa no cap. 4 e o carro no cap. 1. As outras compras e os upgrades passam para os momentos sorteados.

---

## D-04 — Economia base ✅ *(aprovada com ajustes, 2026-12-09)*

### Simplificações assumidas (a declarar no GDD)
- **Todos os valores são líquidos e mensais.** Não há simulação de IRS nem de Segurança Social. Os salários já vêm "limpos".
- **Números redondos e realistas para Portugal (2026)**, numa "cidade média" (nem Lisboa, nem interior). *Os valores de referência têm de ser verificados pelo grupo antes de se fixarem (ex.: salário mínimo 2026).*
- **Inflação fixa de 2% ao ano**, aplicada às despesas uma vez por ano.
- **Todos os valores ficam em `public/data/economy.json`**, para se poderem afinar no playtesting sem mexer no código. É coerente com a promessa do GDD de ter a configuração separada do motor.

### O que o jogador vê sempre [DECIDIDO]
- **O dinheiro é visível em permanência.** Num jogo sobre dinheiro, o dinheiro é a "pontuação" (GDD §7.1). O topo do ecrã (ou o separador **Conta** do hub, D-25) mostra sempre:
  - **Conta** (dinheiro disponível)
  - **Fundo de emergência** (em € e em meses)
  - **Investimentos** (valor atual)
  - **Património líquido** (o total, menos as dívidas)
- **As despesas fixas também são visíveis**, discriminadas no separador **Conta** (por exemplo: casa 200 €, transportes 40 €, telemóvel 15 €, carro 200 €…). O jogador só mexe diretamente no **dinheiro que sobra** (através do plano), mas vê **sempre de onde vêm** as despesas fixas e **porque mudam**: sair de casa dos pais, comprar carro, a inflação, o contexto familiar. A Saúde financeira é um indicador **adicional**, e não substitui os números.

### Como o dinheiro circula todos os meses
```
Rendimento líquido
 − Despesas essenciais  (habitação, transportes, telemóvel, alimentação, bens)
 = Dinheiro que sobra
   → dividido pelo PLANO MENSAL (D-01): gastar % · poupar % · investir %
       gastar   → lazer e desejos (alimenta o bem-estar)
       poupar   → fundoEmergencia (até ao alvo) e depois conta
       investir → produtos escolhidos no cap. 3 (D-05)
```
Se o dinheiro que sobra for **negativo**, a diferença sai do fundo de emergência, depois da conta, e só depois vai para dívida (crédito ao consumo).

### Rendimentos

| Fase | Universidade | Trabalho |
|---|---|---|
| 16–17 | Semanada + trabalho de verão (escolha no prólogo) | igual |
| 18–22 | Apoio da família (depende do contexto) + part-time opcional | **Salário mínimo: 920 € brutos → ≈ 819 € líquidos** |
| Primeiro emprego | **≈ 1 200 €** aos 22–23 | (já a trabalhar) |
| Crescimento | +4%/ano + promoções nos momentos sorteados | +3%/ano + promoções |
| Referência aos 35 | ≈ 2 000 € | ≈ 1 600 € |

**Salário mínimo nacional 2026 (verificado):** **920 € brutos**, pagos **14 vezes por ano** (12 salários + subsídio de férias + subsídio de Natal). Fontes: [Governo](https://portugal.gov.pt/gc25/comunicacao/noticias/governo-aumenta-salario-minimo-para-920-euros-em-2026), [DECO Proteste](https://www.deco.proteste.pt/dinheiro/emprego/noticias/salario-minimo-2026-passa-920-euros).
- Valor líquido: 920 € − 11% de Segurança Social ≈ **819 €**. O salário mínimo fica isento de IRS (mínimo de existência).
- **Subsídios de férias e de Natal [DECIDIDO]:** dois pagamentos extra por ano, em **julho** e **dezembro**. É realista e cria um momento natural e recorrente de "dinheiro a mais": o que fazer com o subsídio? Pode ser um momento sorteado (D-23) ou uma regra automática do plano.
- Os restantes salários seguem a mesma lógica: o jogo mostra o valor líquido e recebe-se 14 vezes por ano.

**Semanada / apoio por contexto familiar:**

| | Alto | Médio | Baixo |
|---|---|---|---|
| Semanada (16–17) | 100 €/mês | 50 €/mês | 20 €/mês |
| Poupança inicial aos 16 | **5 000 €** | **1 000 €** | **0 €** |
| Universidade: apoio dos pais | Pagam tudo + 300 €/mês | Pagam as propinas + 150 €/mês | Bolsa de estudo (propinas) + part-time quase obrigatório |
| A viver com os pais: contribuição para casa | 0 € | 100 € | 200 € |

> **O contexto não muda o salário.** Isso depende do caminho e das decisões. O contexto muda a **almofada inicial**, a **ajuda ou as necessidades da família** e as ofertas do Sr. Mendes. É coerente com a regra de equidade (D-01): o contexto dá mais ou menos margem, mas não decide o final.

### Despesas essenciais (valores de partida, sobem com a inflação)

| Situação de habitação | Habitação | Resto essencial | Total aprox. |
|---|---|---|---|
| Com os pais | contribuição (0–200) | 250 € | 250–450 € |
| Quarto arrendado | 400 € | 300 € | 700 € |
| T1 arrendado (D-19) | 650 € | 350 € | 1 000 € |
| Casa própria com crédito (D-19) | prestação ≈ 600 € + 120 € (condomínio, IMI, seguros) | 350 € | ≈ 1 070 € |

**Bens (D-19 / D-21): catálogos com várias opções [DECIDIDO]**
Para o jogador sentir que tem escolha, os carros e as casas são **catálogos com 3–4 opções** de preços diferentes. **A opção escolhida muda só os números** (preço, prestação, custo mensal). **Não tem efeitos especiais** no bem-estar nem na história, por isso não multiplica o texto. Ficam em `public/data/catalog.json`.

Exemplo de catálogo de carros (valores provisórios):
| Opção | Preço | Custo mensal (seguro, IUC, combustível, manutenção) |
|---|---|---|
| Utilitário usado, 12 anos | 3 500 € | 170 € |
| Utilitário usado, 6 anos | 7 000 € | 190 € |
| Familiar usado, 4 anos | 12 000 € | 220 € |
| Carro novo | 22 000 € (normalmente a crédito ≈ 300 €/mês) | 230 € |
Com carro, poupam-se ≈ 40 € de transportes públicos.

Exemplo de catálogo de casas (compra; valores provisórios):
| Opção | Preço | Entrada + custos (≈ 15%) | Prestação (30 anos, 4%) |
|---|---|---|---|
| T1 antigo, periferia | 120 000 € | 18 000 € | ≈ 515 € |
| T2 a precisar de obras | 150 000 € | 22 500 € | ≈ 645 € |
| T2 renovado | 190 000 € | 28 500 € | ≈ 815 € |
| T3 novo | 250 000 € | 37 500 € | ≈ 1 075 € |
Em todas, somam-se ≈ 120 €/mês (condomínio, IMI, seguros). Há também um catálogo de arrendamento com 2–3 opções.

> **Casa: garantia pública para jovens [DECIDIDO incluir].** Em Portugal existe a **garantia pública para jovens até aos 35 anos**, que permite comprar quase sem entrada. É uma **forma de pagamento** disponível em qualquer casa do catálogo: entra-se mais cedo, mas com uma prestação maior e mais risco. *Verificar as condições atuais antes de escrever o texto.*

### Crédito (taxas fixas simplificadas)
| Tipo | TAEG |
|---|---|
| Crédito habitação | 4% |
| Crédito automóvel / pessoal | 10% |
| Cartão de crédito / "compra agora, paga depois" | 18% |

### Fundo de emergência
- **Medido em meses de despesas essenciais** (`emergencyFundMonths`, já previsto no GDD).
- **3 meses = consolidado**: o indicador fica verde e desbloqueia o badge **Fundo Consolidado**. 6 meses = ótimo.
- Rende **2%/ano** (depósito ou certificados). O dinheiro na conta à ordem rende **0%** e perde para a inflação.

### Imprevistos (escala relativa)
**O valor dos imprevistos é proporcional às despesas essenciais**, e não um valor fixo. Exemplos: avaria grande = 1,5× as despesas mensais; obras = 3×; desemprego = 3 meses com 65% do salário (subsídio).
**Porquê:** assim o fundo de emergência **em meses** protege toda a gente da mesma forma, seja qual for o caminho ou o contexto. Quem tem pouca margem sente mais o imprevisto (como diz o GDD §6.2), mas tem a mesma ferramenta para o enfrentar.

### Produtos de investimento e mercado
Definidos na D-05 e na D-06. Aqui só fica a referência: o motor precisa de uma rentabilidade esperada, de uma volatilidade e de uma comissão anual por produto.

---

## D-07 — Fórmulas: bem-estar, literacia e saúde financeira ✅ *(aprovadas 2026-12-09; complemento do quiz em discussão na D-14)*

Princípio: **três indicadores que medem coisas diferentes e nunca se misturam.**

| Indicador | Mede | Depende do mercado? | Depende das escolhas de vida? |
|---|---|---|---|
| **Bem-estar** | Como a personagem se sente | Não | **Sim** (é o objetivo) |
| **Literacia** | A qualidade das decisões | **Não** | **Não** |
| **Saúde financeira** | A situação financeira, em rácios | Sim (em parte: é a "sorte") | Só através das decisões financeiras |

### Bem-estar (0–100, começa em 60)

**1. Efeitos das decisões, com o multiplicador da personalidade (GDD §7.2).**
Cada efeito de bem-estar no JSON tem uma **categoria**: `social`, `conforto` ou `seguranca`. O motor multiplica-o pela personalidade:

| Personalidade | social | conforto | segurança |
|---|---|---|---|
| Social | ×1,5 | ×0,8 | ×0,7 |
| Caseiro | ×0,7 | ×1,5 | ×1,0 |
| Seguro | ×0,8 | ×1,0 | ×1,5 |

Exemplo: `{ "wellbeing": 8, "wbType": "social" }` dá +12 a uma personagem social e +5,6 a uma caseira.

**2. Deriva mensal do plano (nos saltos de tempo).**
Cada personalidade tem uma **necessidade de lazer**: a percentagem do dinheiro que sobra que precisa de gastar para se sentir bem. Social 35%, caseiro 25%, seguro 15%.
- Gastar **abaixo** da necessidade faz o bem-estar descer devagar (≈ −1 por mês por cada 10 pontos percentuais abaixo).
- Gastar **acima** faz subir pouco (≈ +0,5 por mês, com teto). **Gastar mais rende cada vez menos**, o que é a adaptação hedónica.
- Isto mostra o objetivo do GDD: **"poupar tudo não é a resposta"**.

**3. Fatores de stress.**
- Imprevisto sem fundo de emergência: −10.
- Taxa de esforço (prestações / rendimento) acima de 35%: −2 por mês.
- Horas extra / trabalho a mais: definido no evento.

**4. Compras com decaimento (D-21):** o efeito vai descendo, por exemplo −3 por passo, até chegar a 0.

**5. Limiar.**
- Abaixo de **30**: consequências narrativas. Aparecem momentos sorteados de "esgotamento" (gastos por impulso, o Rui a puxar para sair) e o crescimento salarial abranda.
- **Não há bónus por estar perto de 100.** Não queremos que o jogador "maximize" o bem-estar; queremos equilíbrio.

### Literacia financeira (0–100, começa em 50)
**Mede a qualidade da decisão no momento em que é tomada, com a informação que o jogador tinha.** Nunca depende do resultado do mercado nem das escolhas de vida (filho, caminho, comprar ou não um bem).

**Duas fontes:**
1. **Delta escrito no JSON** de cada opção (`"literacy": 5`), definido por quem escreve o nó.
2. **Regras automáticas do motor**, aplicadas a qualquer decisão:

| Regra | Δ Literacia |
|---|---|
| Investir em risco com fundo de emergência < 3 meses | −5 |
| Risco alto com dinheiro necessário em menos de 2 anos (ex.: entrada da casa em ações) | −5 |
| Produto com comissão > 1,5%/ano quando existe alternativa barata | −3 |
| Produto de baixo custo e diversificado | +5 |
| Vender na queda (cap. 6) | −8 |
| Aguentar na queda | +5 |
| Comprar mais na queda **com fundo consolidado** | +8 |
| Recusar o esquema (cap. 2) ou um curso-burla | +6 |
| Entrar no esquema com uma parte pequena (≤ 5% do património) | −2 |
| Entrar no esquema com muito | −8 |
| Depois de um aumento, manter ou subir a % de poupança/investimento | +3 |
| Compra de luxo a crédito ou sem fundo consolidado | −3 |
| Compra de luxo com fundo consolidado e dentro do plano | **0** (não é penalizada) |

- **Ler o "saber mais" não dá pontos.** Recompensar cliques seria "pointsification" (GNI M01T01). O "saber mais" ajuda a decidir bem, e é a decisão que conta.
- Limite: 0–100.

### Saúde financeira (0–100, getter `financialHealth`)
**Só usa rácios**, para cumprir a regra de equidade (D-01) e o GDD §6.2 ("avaliada em relação ao ponto de partida").

| Componente | Peso | Pontuação máxima quando… |
|---|---|---|
| Fundo de emergência | 25 | ≥ 6 meses de despesas |
| Taxa de poupança média (poupar + investir / rendimento, desde o 1.º emprego) | 25 | ≥ 20% |
| Património líquido / rendimento anual | 30 | ≥ referência para a idade (≈ 1,5× aos 35) |
| Dívida (taxa de esforço) | 20 | ≤ 30%. Desce até 0 aos 50%. A dívida de consumo pesa a dobrar |

- Só a componente do património depende do mercado (**a parte da "sorte"**). O eu alternativo mostra quanto dessa parte foi sorte.
- A **referência do património** pode ajustar-se ao caminho: quem estudou começou a ganhar mais tarde.

### Ligação aos finais (D-08) e ao GDD
- Os 4 finais cruzam **Literacia × Saúde financeira** (GDD §7.1). O limiar provisório é 60 em cada um.
- O **bem-estar não define o quadrante**, mas **muda o texto do final**. Um final "rico mas infeliz" lê-se de forma diferente. Isto cumpre o KPI do GDD §2.1 ("bem-estar acima do limiar e saúde financeira positiva").

### Verificação (testes Vitest)
- Simular estratégias tipo (boa, má, "poupar tudo", "gastar tudo") × caminhos × contextos, e confirmar:
  - a estratégia boa chega ao quadrante bom em **todos** os caminhos e contextos (equidade);
  - "poupar tudo" acaba com bem-estar abaixo do limiar;
  - "gastar tudo" acaba com saúde financeira baixa.
- Isto valida a economia **antes** do playtesting e dá argumentos para a defesa.

### Decisões (2026-12-09)
- ✅ Valores aprovados, com a poupança inicial alterada para 5 000 / 1 000 / 0 €. Salário mínimo verificado (920 € brutos).
- ✅ Tudo líquido, sem simulação de impostos.
- ✅ O plano mensal divide o dinheiro que sobra. As despesas fixas são **visíveis e discriminadas**.
- ✅ Fórmulas e regras da Literacia aprovadas.
- ✅ Pesos da Saúde financeira 25/25/30/20.
- ✅ Dúvida "será que medimos bem a literacia?" → resolvida com o quiz da **D-14**.

---

## D-14 — Teste inicial e final + cápsulas de conhecimento ✅ *(aprovada 2026-12-09: teste na camada 1, cápsulas na camada 2)*

**Porquê:** as regras automáticas podem não medir bem a literacia, e o jogador deve **receber dicas** em vez de ter de descobrir tudo sozinho. Ao mesmo tempo, o GDD Parte A já obriga a ter um **teste inicial e final** (KPIs da §2.1: "melhoria nas respostas entre o teste inicial e o final"). **Um quiz resolve as duas coisas.**

### Distinção importante (para a defesa)
| | O que mede | Como |
|---|---|---|
| **Literacia (indicador do jogo)** | O **comportamento**: decides bem quando a situação aparece? | Regras automáticas sobre as decisões (D-07) |
| **Quiz** | O **conhecimento**: sabes o que é uma comissão, um fundo de emergência? | Perguntas de escolha múltipla |
Saber não é o mesmo que fazer. O jogo mede as duas coisas, e mostrar a diferença é um argumento forte na defesa.

### Decisão: duas partes

**1. Teste inicial e final (camada 1)**
- **5–6 perguntas** antes do prólogo (opcional, com "saltar") e **as mesmas 5–6 perguntas com outra formulação** no endgame. Cobrem os conceitos dos objetivos do GDD: fundo de emergência, risco e horizonte, comissões, inflação, juros compostos, FOMO.
- No endgame: *"Antes: 2/6 · Depois: 5/6"*. O jogador **vê que aprendeu**.
- **Cumpre os KPIs do GDD Parte A** e dá **dados reais para o relatório de playtesting** (§12.2).
- Não mexe na Literacia do jogo. É uma medida à parte.

**2. Cápsulas de conhecimento ao longo da vida (camada 2)**
- É a ideia do "curso grátis": no início da vida adulta, o fórum (D-24) mostra um **curso gratuito de uma entidade fictícia e credível** (o contraponto ao @leo.lucro). Se o jogador o aceitar, recebe de vez em quando uma **cápsula**: **uma dica curta + 1 pergunta**.
- **Evitar o "ar de aula"** (persona do Tiago):
  - é **opcional** (pode aceitar-se ou não o curso, e pode saltar-se cada cápsula);
  - **é só 1 pergunta de cada vez**, sem testes longos;
  - aparece **ligada ao momento**: a cápsula sobre comissões aparece antes do cap. 3.
- **Efeito:** a resposta certa dá **+2 de Literacia** (no máximo +10 no total) e a explicação aparece sempre, certa ou errada. Assim, o conhecimento conta um pouco, mas são as decisões que continuam a dominar.
- Responde ao "receber dicas": quem aceita o curso aprende **antes** de decidir, e quem não aceita aprende pelos erros e pelo "saber mais".
- Badge possível: "Aluno Aplicado" (D-03).

**Técnico:** `public/data/quiz.json` (perguntas, opções, resposta, explicação, conceito). Um componente `QuizCard` reutilizado no teste e nas cápsulas. Fica no estado `quizResults: { pre, post }` (persistente por partida).

### Questões
- **Q1.** Teste inicial e final na camada 1: ✅ aprovado.
- **Q2.** Cápsulas do "curso grátis" na camada 2, com +2 de Literacia por resposta certa (máximo +10): ✅ aprovado.

---

## D-02 — Personagens e sistema de vozes ✅

### Princípio de design

> **Nenhuma voz tem sempre razão. Todas têm razão nalguma coisa.**

É o princípio que dá sentido ao sistema de vozes e liga-o diretamente ao objetivo principal do GDD: avaliar as decisões pela qualidade do raciocínio e não pela fonte ou pelo resultado.
- Se houvesse uma voz sempre certa, o jogador aprendia a "seguir aquela personagem" e não a pensar. A decisão deixava de ser não trivial (GNI M02-01, agência).
- Cada voz tem uma **posição coerente**, um **ponto onde acerta**, um **ponto cego** e um **interesse próprio**. O jogador tem de reconhecer em cada situação qual destes está em jogo.
- O resumo do endgame mostra o **padrão** das escolhas do jogador, e não uma lista de certos e errados.
- Isto **não** quer dizer que não existam decisões melhores: a Literacia mede a qualidade da decisão, por isso há decisões melhores e piores. Quer dizer que nenhuma *fonte* garante a decisão certa.

### Elenco (fixo em todas as partidas): 5 vozes + a voz interior

| # | Voz | Quem é | Posição | Onde acerta | Ponto cego | O que ganha com o conselho | Canal no ecrã |
|---|---|---|---|---|---|---|---|
| 1 | **Os Pais** (voz única) | Pai e Mãe, ilustrados juntos | Segurança, aversão ao risco | Fundo de emergência, não gastar o que não se tem, desconfiar de esquemas | Dinheiro parado perde para a inflação. Medo de investir | Proteger-te, e a tranquilidade de te saberem seguro | Conversa ao jantar / mensagem de família |
| 2 | **Rui**, amigo de infância | Cresceu com a personagem | Viver o momento, pressão social | "Não podes poupar tudo e não viver" | Hype, esquemas, impulso, vender em pânico | Companhia, validação ("se tu entrares, eu não estou sozinho") | Chat no telemóvel |
| 3 | **@leo.lucro**, influencer | Criador de conteúdo de "finanças" | Enriquecer depressa, trading, cripto | Às vezes diz coisas verdadeiras ("começa cedo") | Retornos "garantidos", alavancagem | **Vender cursos**, audiência, comissões de afiliado | Publicação ou story na rede social |
| 4 | **Sr. Mendes**, gestor de conta | Gestor do banco da família | Os produtos "seguros" da casa | Depósitos e certificados para o fundo de emergência, crédito responsável | Fundos da casa com **comissões altas** | **Objetivos comerciais** do banco | Reunião ao balcão / e-mail |
| 5 | **Diário do Mercado** | Media fictício | O ciclo de euforia e medo | Factos reais (inflação, juros, quedas) | Alarmismo, foco no curto prazo | **Cliques e audiência** | Manchetes / rodapé |
| 6 | **A tua voz** (voz interior) | O instinto da personagem | Os valores da personalidade | Lembra o que te dá bem-estar | Pode ignorar o longo prazo | É a única sem interesse externo, mas é parcial | Balão de pensamento em itálico |

**Decisões tomadas:**
- **Elenco fixo entre partidas.** A continuidade sustenta o "Relacionamento" (GDD §6.1), e reencontrar o Rui numa segunda partida também faz parte da rejogabilidade. A variedade vem das falas por contexto e personalidade, do mercado e dos eventos, e não de trocar nomes. **Precaução técnica:** os textos referem as personagens **por id** e os nomes vivem só em `voices.json`, por isso mudar um nome é alterar uma linha.
- **Os Pais como voz única.**
- **A voz interior está incluída.** Não é mascote nem conselheira (o jogo não tem mascote, de propósito: uma mascote conselheira seria uma "voz sempre certa" e desfazia o dilema): representa os valores da personagem e tem o seu próprio ponto cego.
- **Personagens com ilustração ou avatar** (o estilo fica para a D-13).
- **No cap. 6, as três vozes presentes empurram todas para vender.** É mestria sem ajuda direta (GDD §5.2). A informação para decidir bem está no "saber mais" e no que se aprendeu antes.

### Variações por contexto familiar e personalidade

| Voz | Contexto **alto** | Contexto **médio** | Contexto **baixo** |
|---|---|---|---|
| Os Pais | "Investe em imobiliário, é o que nós fazemos" / dão dinheiro com facilidade | "Põe numa conta a prazo e não mexas" | "Não confies em bancos" / às vezes precisam de ajuda do jogador |
| Sr. Mendes | Trata-te como "cliente premium" e empurra produtos estruturados | Postura padrão | Oferece crédito pessoal e cartão de crédito |

| Personalidade | A voz interior tende a puxar para… |
|---|---|
| Social | Experiências, jantares, viagens com amigos |
| Caseiro | Conforto em casa, hobbies, gastos pequenos e frequentes |
| Seguro | Guardar, evitar risco (até ao extremo de não investir nada) |

### Arcos das personagens
- **Rui:** é o amigo do prólogo. No cap. 2 traz o esquema, no cap. 4 propõe uma viagem ou um carro, no cap. 6 "vendeu tudo". O destino dele no endgame depende de o jogador o ter acompanhado, e o colapso do esquema é noticiado mais tarde (efeito diferido, que entra na tabela da §11.1 com "SIM").
- **@leo.lucro:** aparece no cap. 2 com o hype e no cap. 3 com o "curso". No cap. 6 deixa de publicar sobre perdas.
- **Sr. Mendes:** no cap. 1 abre a conta. No cap. 3 propõe o fundo da casa com 2% de comissão. Se o jogador recusar, no cap. 4 volta mais "flexível".
- **Os Pais:** comentam em todas as fases. No cap. 5 ajudam no imprevisto ou precisam de ajuda, consoante o contexto.
- **Diário do Mercado:** está sempre em fundo. Sobe de tom no cap. 6 e mostra os dados reais de Portugal no cap. 7.

### Mapa de vozes por capítulo (2–3 por decisão)

| Etapa | Decisão central | Vozes presentes |
|---|---|---|
| Prólogo | Dividir tempo e dinheiro; universidade ou trabalho | Os Pais · Rui · A tua voz |
| Cap. 1 — Primeiro dinheiro a sobrar | Gastar / poupar / investir | Os Pais · Rui · Sr. Mendes |
| Cap. 2 — Tentação dos ganhos rápidos | Entrar, limitar ou recusar | Rui · @leo.lucro · Os Pais |
| Cap. 3 — Onde investir | Escolher o produto | Sr. Mendes · @leo.lucro · A tua voz |
| Cap. 4 — Dinheiro inesperado | Gastar, poupar ou investir o extra | Rui · Os Pais · A tua voz |
| Cap. 5 — Imprevisto | Como pagar (fundo, crédito, vender, família) | Os Pais · Sr. Mendes · A tua voz |
| Cap. 6 — Queda do mercado | Vender, aguentar ou comprar mais | Diário do Mercado · Rui · @leo.lucro |
| Cap. 7 — Balanço | Reflexão | Todos, em retrospetiva |

*Este mapa pode mudar se a D-19 (bens) e a D-20 (parceiro/a) forem aprovadas.*

### Implementação
- **`public/data/voices.json`:** `id`, `nome`, `papel`, `cor`, `avatar`, `canal`, variantes de texto por contexto.
- **Em cada opção do nó**, o campo `voice` indica a voz seguida. O motor regista em `voicesFollowed[voiceId]` o número de vezes **e** o impacto financeiro acumulado (a fórmula fica para a D-06).
  ```json
  { "id": "entrar_esquema", "label": "Entrar com 500 €", "voice": "rui", "nextNode": "C2_03A", "effects": { "conta": -500, "literacy": -5 } }
  ```
- **`VoiceCard`:** avatar + nome + fala, com o estilo de acordo com o canal. Cada voz tem uma **cor fixa**, que é reutilizada no gráfico do resumo final (narração pela interface, GNI M02-01).
- **Resumo do endgame:** "Deste ouvidos ao Rui 4 vezes, o que te custou 1 200 €; ao Sr. Mendes 2 vezes, o que te custou 380 € em comissões…"

---

## D-17 — Nome da aplicação ⏸️

"Cara ou Coroa" é **provisório**. O GDD Parte A já foi entregue com este nome, por isso mudar é possível mas tem de ficar registado na Parte B.
**Prazo:** decidir **antes** de criar a página no GitHub Pages e de fixar o nome do repositório (Fase 0), para não haver links partidos nem o nome antigo no vídeo.
Critérios: curto; em inglês (ver abaixo), com subtítulo em português possível; ligado à ideia de **decisão contra sorte** (que é o ponto forte de "Cara ou Coroa"); sem coincidir com marcas ou produtos existentes.

### ✅ Decidido: o nome é 100% em inglês (2026-12-09)
O conteúdo do jogo continua em português de Portugal (D-0). Só o título fica em inglês. Pode ter um subtítulo em português.

### ⏸️ Em espera: decisão do grupo (reunião de 2026-12-10)

**Lista curta para a reunião (7 nomes):**
| Nome | Ligação ao jogo |
|---|---|
| **The Long Game** | "Playing the long game" = pensar a longo prazo. Junta o fator principal (juros compostos, D-18), a vida dos 16 aos 35 → 65 e o facto de ser um **jogo** |
| **Worth It** | Duplo sentido: *net worth* (património) + "valeu a pena?" (bem-estar). Resume o equilíbrio dinheiro ↔ felicidade |
| **What If** | O eu alternativo e a rejogabilidade ("e se tivesse aguentado?") |
| **Future You** | O "eu futuro" é um conceito real de finanças comportamentais: as pessoas poupam mais quando pensam na pessoa que vão ser. Liga à projeção até aos 65 e ao eu alternativo |
| **Money Moves** | Calão para "jogadas financeiras inteligentes". Soa a jogo e é jovem. Cada decisão é uma jogada |
| **Life Savings** | Duplo sentido: "as poupanças de uma vida" + "salvar a vida". O jogo cobre precisamente uma vida |
| **Mind Over Money** | A razão a vencer a emoção: FOMO, pânico na queda, hype do influencer. É a mensagem do GDD sobre a qualidade do raciocínio |

Ideias de subtítulo em português: *"The Long Game: a tua vida, as tuas contas"* · *"Worth It: dos 16 aos 35, decide tu"* · *"What If: e se fosse a tua vida?"*

*Antes de fixar: pesquisar colisões (App Store / Google Play, jogos, marcas registadas).*

### Candidatos em português (descartados — o nome será em inglês)
| Nome | A favor | Contra |
|---|---|---|
| **Cara ou Coroa** (atual) | Capta "sorte contra decisão"; já está no GDD e no repositório | Pode sugerir que **é tudo sorte**, o contrário da mensagem do jogo |
| **Contas à Vida** | Expressão portuguesa conhecida ("fazer contas à vida"), com duplo sentido: dinheiro + percurso de vida. Tom informal, alinhado com a escrita do jogo | É uma expressão comum, por isso pode já existir algum programa ou rubrica com este nome (**verificar**) |
| **Vida a Prazo** | Trocadilho com "depósito a prazo" + o tempo da vida (16 → 35 → 65) | Pode soar a "vida com prazo de validade" |
| **Sorte ou Juízo** | Diz diretamente o dilema central (decisão contra resultado) | Menos memorável |
| **Juros da Vida** | Liga ao fator de longo prazo (juros compostos) | Mais técnico; menos apelativo para quem nunca investiu |

*Ficam como histórico: a decisão de ter o nome em inglês substituiu esta lista.*

---

## D-18 — Fator com efeito a longo prazo (GDD §8.5 e §11.2) 🟡

**Decisão (em proposta):** o fator principal é **quando e com que regularidade o jogador começa a investir**, ou seja, o efeito dos **juros compostos**.
- É a mensagem central do GDD §1.2: "o que decide é a combinação de tempo, boas decisões e alguma sorte".
- **É invisível no momento.** Investir 50 € por mês aos 25 anos quase não mexe nos indicadores. O efeito só se revela na **projeção até aos 65** e no **eu alternativo** (endgame).
- Responde diretamente à §11.2 ("o fator mais importante a longo prazo que influencia as variáveis").

**Efeitos diferidos secundários** (entram como linhas "SIM" na tabela da §11.1):
- **Comissões acumuladas** (cap. 3 → gráfico no endgame).
- **Desfecho do esquema do Rui** (cap. 2 → notícia num capítulo seguinte).
- **Bens com custos escondidos** (D-19): o carro e a casa trazem despesas futuras.

Ideias consideradas que ficam como secundárias: escolhas do prólogo, bem-estar acumulado.

---

## D-19 — Bens e eventos associados (carro, casa) 🟡 *(ideia do grupo)*

**Ideia:** algumas decisões criam **bens** que abrem um **conjunto de eventos possíveis** e acrescentam **despesas recorrentes**. Por exemplo, quem compra carro pode ter uma avaria; quem compra casa pode ter obras, condomínio ou uma subida da prestação.

**Decisão (em proposta):** entra no âmbito.

**Porquê:**
- **Pedagogicamente é forte.** Ensina o **custo total** de um bem (seguro, manutenção, IUC, condomínio, IMI), que é das coisas que mais apanham os jovens desprevenidos. Liga-se ao objetivo do fundo de emergência (GDD §2.1): quem tem carro sem fundo sofre mais com a avaria.
- **Encaixa no motor sem o mudar.** É o tipo "evento" que já existe (GDD §7.2), com uma condição de entrada. É, ao pé da letra, o que o professor lista como "eventos aleatórios condicionados" e "dependências anteriores". Conta para a complexidade.
- **Aumenta a rejogabilidade sem escrever capítulos novos.** Cada partida tem eventos diferentes consoante os bens.
- **É exatamente o exemplo concreto** que falta na resposta da §8.6.

**Âmbito controlado:**
- **Só 2 bens:** carro e casa.
- **Carro:** decisão no cap. 1 ou no cap. 4 (comprar, usado/novo, a crédito ou não). Despesa mensal fixa + **2–3 eventos possíveis** (avaria, pneus, inspeção).
- **Casa:** uma decisão de habitação (ficar com os pais / arrendar / comprar com crédito), provavelmente no cap. 4. **O crédito à habitação fica simplificado:** entrada de X% e prestação mensal fixa. Nada de simular a Euribor ao detalhe; no máximo um evento "a prestação subiu". Despesa mensal + **2–3 eventos** (obras, eletrodoméstico, condomínio extraordinário).
- **Estado novo:** `assets: []` (por exemplo `[{ id: 'carro', custoMensal: 180 }]`) e um conjunto de eventos em `events.json` com o campo `requires: 'carro'`.
- **Tem de ficar escrito no GDD Parte B** como extensão do estado da §7.2 (não contradiz nada, acrescenta).

---

## D-20 — Relação / viver com alguém (voz do parceiro/a) ⬜ *(ideia do grupo, camada 2)*

**Ideia:** a personagem pode ter uma relação e ir viver com alguém. O parceiro ou a parceira torna-se uma nova voz.

**Decisão:** versão contida, na camada 2 ("desejável") e não no núcleo.

**Porquê:** a ideia é boa, mas é a mais cara.

A favor:
- **É realista e relevante.** O dinheiro a dois (dividir despesas, conta conjunta, decidir juntos, valores diferentes sobre o dinheiro) é uma das maiores fontes de decisões financeiras na idade que o jogo cobre (25–35).
- Dá **roleplay** e reforça o "Relacionamento" (SDT).
- Encaixa no princípio da D-02: o parceiro também tem o seu ponto onde acerta e o seu ponto cego.

Contra (custo):
- **Duplica texto.** Cada decisão onde o parceiro entra precisa de uma versão "com" e outra "sem".
- **Há mais um eixo para equilibrar** na economia (despesas partilhadas, rendimento do parceiro).
- **Tem um risco de tom.** Relações são um tema sensível: há que evitar estereótipos de género, dramas de separação e a ideia de que o parceiro é "um custo".

**Versão contida:**
- É **opcional e acontece uma vez**: no cap. 4 (ou junto com a decisão de habitação da D-19), "ir viver com [nome]?". Pode recusar-se sem penalização.
- **Efeito mecânico: em aberto.** Há duas opções:
  - **A (a mais barata, preferida até agora):** o dinheiro **não é partilhado**. As finanças da personagem ficam iguais e o parceiro só tem efeito na voz e no bem-estar. Menos realista (quem vive junto costuma dividir a renda), mas defensável como simplificação e sem impacto no equilíbrio da economia.
  - **B:** as despesas de habitação são divididas e entra um segundo rendimento parcial. Mais realista, mas cria mais um eixo para equilibrar.
  - *Decidir quando se chegar à camada 2.*
- **Voz em 2–3 decisões, no máximo:** casa (D-19), imprevisto (cap. 5), queda (cap. 6) ou balanço (cap. 7). Não entra no elenco de todos os capítulos.
- **Nome e género neutros ou escolhidos pelo jogador.** A orientação da relação não é presumida.
- **Sem separações nem dramas.** É uma camada de decisão financeira partilhada, e não uma história romântica.

**Prioridade: camada 2** (ver o plano, §3.1). O motor e o estado ficam **preparados** para ela desde o início (flags de condição no JSON), mas o texto só se escreve se a camada 1 estiver estável. Se faltar tempo, é a primeira a cair, porque é sobretudo roleplay e não serve diretamente um objetivo do GDD §2.1.

---

## D-21 — Compras de luxo e upgrades 🟡 *(aprovado em princípio, camada 1)*

**Ideia do grupo:** a personagem pode comprar bens não essenciais (exemplos: relógio, carteira de marca, trocar de carro, telemóvel topo de gama). **O número e a lista final estão em aberto.** Os 4 exemplos dados eram só ilustrativos.

**Decisão:** entra no núcleo (camada 1).

**Porquê:**
- Serve diretamente um objetivo do GDD §2.1: *"equilibrar consumo imediato e poupança, sobretudo quando o rendimento aumenta"*.
- Permite mostrar a **adaptação hedónica**, ou **inflação do estilo de vida**: a compra dá um pico de bem-estar que **desvanece em alguns meses**, enquanto o custo (e por vezes a despesa recorrente) fica.
- Não é penalizada por si (GDD §6.1: "gastar naquilo que se valoriza não é uma má decisão"). A Literacia só desce se a compra **comprometer a segurança**, por exemplo se for feita sem fundo de emergência ou a crédito.

**Regras de âmbito [DECIDIDO]:**
- **Não há loja livre nem inventário.** As compras são **opções dentro de momentos que já existem**:
  - dinheiro inesperado (cap. 4);
  - aumento de salário / promoção;
  - pressão social (o Rui mostra o carro novo);
  - upgrade condicionado (trocar de carro só aparece a quem tem carro, D-19).
- Cada compra é uma opção normal de um nó, com `effects` (custo, bem-estar) e eventualmente um **efeito de bem-estar que decai com o tempo**.

**Técnico:**
- É preciso uma peça nova pequena no motor: **efeitos temporários / com decaimento** (por exemplo `{ "wellbeing": 10, "decay": 3 }`, que perde 3 pontos por passo de tempo até chegar a 0). Reaproveita o mecanismo dos efeitos diferidos.
- As compras com custo recorrente (telemóvel a prestações, carro melhor) entram em `assets` / `monthlyExpenses`, tal como na D-19.
- Lista de compras possíveis em `public/data/purchases.json`, com conteúdo separado do motor.

**Personalidade:** a voz interior puxa para compras diferentes. O perfil social puxa para experiências e roupa, o caseiro para tecnologia e conforto em casa, e o seguro quase não sente a tentação, mas pode cair no extremo oposto de não gastar nada (bem-estar baixo).

---

## D-22 — Ter um filho 🟡 *(camada 2 — decidir quando lá se chegar)*

**Ideia do grupo:** a personagem pode ter um filho, com impacto nas despesas e no bem-estar.

**Já assente:**
- **A decisão de ter um filho NUNCA conta para a Literacia Financeira.** É uma escolha de vida e não uma decisão financeira "certa" ou "errada" (GDD §6.1). O que conta para a Literacia é **como o jogador ajusta o orçamento depois** (fundo de emergência, horizonte dos investimentos, poupança para o futuro do filho).
- A **Saúde Financeira tem de ter em conta a dimensão da família**, para que os 4 finais continuem alcançáveis com ou sem filho.
- **Camada 2.**

**A decidir mais tarde:**
- Dependência do parceiro (D-20): é obrigatório ter parceiro? As combinações multiplicam o texto.
- Em que capítulo surge e como afeta os capítulos seguintes. Cada capítulo depois desse momento precisa de variantes "com filho" e "sem filho".
- Efeitos concretos (despesa mensal, bem-estar, tempo disponível).

**Riscos a lembrar:** custo de texto (todos os capítulos seguintes), equilíbrio dos finais, tom (evitar que o jogo pareça julgar a decisão).

---

## D-23 — Momentos sorteados (storylets) ✅ *(abordagem aprovada; a lista é provisória)*

### O que são
Pequenos momentos de decisão: **uma situação curta, 2–3 opções e um efeito**. Aparecem nos **saltos de tempo** entre capítulos e são **sorteados** de um conjunto, consoante as condições do jogador. Correspondem aos "storylets" da docente de narrativa (GNI M02-01/02) e aos "ciclos com variações" e "eventos aleatórios condicionados" do professor de programação.

**Para que servem:**
1. **Duração e densidade:** os saltos de tempo deixam de ser passivos (D-01).
2. **Rejogabilidade:** cada partida vê cerca de 15 de 30–40 momentos possíveis.
3. **Distribuir os bens e as compras (D-19, D-21) por toda a vida**, em vez de os concentrar num capítulo.
4. **Reforçar os comportamentos-alvo** (GDD §3.1) em situações variadas.

> **Para o GDD §8.6:** o projeto é uma **narrativa ramificada (9A)** com **uma camada de storylets** nos saltos de tempo. Mostra que conhecemos as duas abordagens e que as combinámos de propósito.

### Regras do sorteio
- Cada momento tem **condições de elegibilidade**: `minAge` / `maxAge`, `requires` (bens, flags, caminho, personalidade, contexto), `excludes` e `once: true` (não se repete na mesma partida).
- Cada momento tem um **peso** (`weight`) e uma **categoria**: consumo, oportunidade, imprevisto pequeno, social, bem (manutenção).
- **Por salto de tempo:** sorteiam-se **2–3** momentos dos elegíveis, sem repetir categoria quando possível.
- O sorteio usa o **`marketSeed`**, por isso é reprodutível. Isto é necessário para o eu alternativo e para os testes.
- **Os bens dão peso:** ter carro aumenta a probabilidade de "manutenção do carro". Sem fundo de emergência, os imprevistos pequenos pesam mais (eventos aleatórios condicionados).
- **Os momentos podem ligar-se:** uma escolha pode ativar uma flag que torna outro momento elegível mais tarde (dependências anteriores).

### Formato JSON (proposta)
```json
{
  "id": "ST_CARTA",
  "category": "oportunidade",
  "minAge": 18, "maxAge": 20,
  "requires": { "notAssets": ["carro"] },
  "once": true, "weight": 3,
  "text": "Os teus amigos andam todos a tirar a carta. Custa cerca de 700 €.",
  "voices": ["rui", "pais"],
  "choices": [
    { "id": "tirar", "label": "Tirar a carta agora", "voice": "rui", "effects": { "conta": -700, "wellbeing": 5 }, "setFlags": ["carta"] },
    { "id": "esperar", "label": "Esperar e juntar primeiro", "voice": "pais", "effects": { "literacy": 2 } }
  ]
}
```
Ficheiro: `public/data/storylets.json`. É o mesmo motor de nós de evento (GDD §7.2), com condições.

### Primeira lista de ideias (provisória, a filtrar)
Os momentos marcados **[1]** entram na camada 1 (alvo: 15–20). Os restantes são camada 2.

| Idades | Momento | Categoria | Condição | Liga a |
|---|---|---|---|---|
| 16–17 | Telemóvel novo a prestações **[1]** | consumo | — | Crédito ao consumo |
| 16–17 | Concerto / viagem de finalistas **[1]** | social | — | Bem-estar vs poupança |
| 16–17 | Abrir a primeira conta bancária | oportunidade | — | Sr. Mendes |
| 18–20 | Tirar a carta **[1]** | oportunidade | sem carta | Prepara o carro (D-19) |
| 18–22 | Portátil para a universidade / trabalho **[1]** | consumo | — | Necessidade vs desejo |
| 18–22 | Primeiro cartão de crédito **[1]** | oportunidade | — | Sr. Mendes, dívida |
| 18–22 | Festival de verão com o Rui | social | social +peso | Pressão social |
| 18–22 | Quarto deslocado / renda | imprevisto pequeno | universidade | Despesas fixas |
| 18–22 | Horas extra ao fim de semana | oportunidade | trabalho | Rendimento vs bem-estar |
| 23–26 | Subscrições esquecidas (streaming, ginásio) **[1]** | consumo | — | Custos pequenos recorrentes |
| 23–26 | "Compra agora, paga depois" **[1]** | consumo | — | Crédito escondido |
| 23–26 | Casamento de um amigo | social | — | Despesa social inevitável |
| 23–26 | Curso de formação profissional **[1]** | oportunidade | — | Investir em si: rendimento futuro |
| 23–30 | Manutenção do carro (pneus, inspeção, avaria) **[1]** | bem | carro | Custo total (D-19) |
| 23–30 | Aumento de salário: rever o plano? **[1]** | oportunidade | — | Inflação do estilo de vida (D-21) |
| 25–30 | Relógio / carteira de marca **[1]** | consumo | depois de aumento | Adaptação hedónica (D-21) |
| 25–30 | Telemóvel topo de gama | consumo | — | Adaptação hedónica |
| 25–30 | Viagem grande | social | social +peso | Bem-estar legítimo |
| 25–30 | Animal de estimação | consumo | caseiro +peso | Despesa recorrente + bem-estar |
| 25–30 | Proposta de emprego noutra cidade | oportunidade | — | Rendimento vs custos de vida |
| 27–35 | Obras / eletrodoméstico avariado **[1]** | bem | casa | Custo total (D-19) |
| 27–35 | Condomínio extraordinário | bem | casa | Imprevisto pequeno |
| 27–35 | Mobília nova | consumo | casa | Crédito vs poupança |
| 30–35 | Trocar de carro **[1]** | consumo | carro | Upgrade (D-21) |
| 30–35 | Os pais precisam de ajuda **[1]** | imprevisto pequeno | contexto baixo +peso | Fundo de emergência |
| 30–35 | Pequena herança | oportunidade | — | Dinheiro inesperado bis |
| 30–35 | Sr. Mendes propõe um PPR | oportunidade | — | Produtos e comissões |
| qualquer | O Rui tem uma "nova ideia" | social | seguiu o Rui antes | Continuidade da personagem |

### Custo e divisão do trabalho
- **Código:** baixo. Reaproveita o motor de eventos; o que é novo é a função de sorteio, que deve ser testada.
- **Texto:** é o custo principal. **Divide-se bem pelos 4 elementos.** Há um modelo fixo (o JSON acima + as regras de escrita do §0), e cada pessoa escreve 4–5 momentos da camada 1.
- Cada momento tem de servir pelo menos um comportamento-alvo ou objetivo (critério do plano §3.1).

---

## D-25 — Ecrã de exploração entre passos ("hub") ✅ *(camada 1, versão simples)*

**Ideia:** entre um passo e o seguinte, o jogador tem um ecrã onde **pode explorar** (ler o fórum, ver a conta, rever o plano…). **É ele que carrega no botão para avançar** uma semana, um mês ou um ano, conforme a escala definida em cada momento (D-01).

**Estrutura (camada 1, simples):**
| Separador | Conteúdo | Liga a |
|---|---|---|
| **Início** *(2026-12-10)* | Ecrã principal: o momento atual (cena, vozes, decisão) e, ao lado, as últimas mensagens, o fórum e o percurso (decisões tomadas) | D-01, D-02 |
| **Mensagens** | Histórico das falas das vozes, uma conversa por voz, como numa app de mensagens. As decisões passaram para o Início | D-02, D-23 |
| **Conta** | Saldo, fundo de emergência em meses, investimentos, **plano mensal** (pode ser revisto) | D-01 |
| **Fórum** | Posts, manchetes, cursos | D-24 a/b |
| *(camada 2)* **Bolsa** | Ações fictícias com números | D-24 c |

**Regras:**
- **Não se pode avançar com uma decisão pendente.** A narrativa continua a guiar a partida.
- **O salto de tempo é FIXO e definido por nós em cada passo, e não pelo jogador [DECIDIDO].** Há **um único botão "Avançar"**. O texto do botão só **informa** quanto tempo vai passar ("Avançar 1 semana", "Avançar 1 mês", "Avançar para os 27 anos"); o jogador não escolhe. O valor vem do campo `advance` do nó no JSON (D-01). Assim garantimos que cada clique leva a algo relevante e que o ritmo (zoom temporal) é controlado pelo design. Dentro do mesmo capítulo, passos diferentes podem ter escalas diferentes (por exemplo, no cap. 6: semanas durante a queda, meses na recuperação).
- Nos períodos calmos, um só clique faz um salto longo (o time-lapse da D-01). Assim, ninguém tem de clicar 200 vezes para chegar aos 35.
- Nada no hub é obrigatório além das decisões pendentes. Explorar é opcional, o que serve o perfil Free Spirit (GDD §4.1).

**Técnico:** a `PlayView` passa a ter **rotas aninhadas** para os separadores (`/jogar/mensagens`, `/jogar/conta`, `/jogar/forum`). É matéria de DWF M02 (rotas filhas, como na FICHA07) e conta para a complexidade. O motor de nós não muda: as decisões continuam a ser nós e só a forma de os apresentar muda.

**Riscos:** mais ecrãs para desenhar, e o ritmo pode perder-se se o jogador não souber o que fazer. Para mitigar, as decisões pendentes ficam sempre em destaque, e o playtesting vai dizer se o hub ajuda ou confunde.

---

## D-24 — Fórum de investimento dentro do jogo ("mini-Reddit") *(a ✅ · b ✅ · c ✅ camada 2)*

### Decidido (2026-12-08)
- **a) O fórum como canal: ✅ aprovado.** É onde aparecem os posts do @leo.lucro, de "empresas", de pessoas que investem, e as manchetes. O nome é fictício (a decidir).
- **b) Cursos à venda: ✅ aprovado.** **O resultado nunca é sorte: o curso é legítimo ou é burla, e isso está determinado à partida.** O jogador consegue distinguir pelos **sinais** do post e da oferta.
  - **Legítimo:** custa dinheiro, sobe a Literacia e pode desbloquear conteúdo mais profundo no "saber mais".
  - **Burla total:** perde-se tudo, tanto o preço do curso como o dinheiro que o "consultor" propôs investir.
  - **Burla parcial:** não se perde tudo, mas perde-se a maior parte.
  - **Sinais de burla:** retorno "garantido", urgência ("só hoje", "últimas vagas"), preço desproporcionado, testemunhos genéricos, pedido para investir através do próprio "consultor", ausência de registo na CMVM. Os cursos legítimos não mostram estes sinais, ou mostram-nos poucos.
  - A **Literacia** recompensa a decisão tomada com base nos sinais: recusar uma burla sobe; comprar um curso legítimo depois de verificar sobe. Não depende do resultado.
  - Implementação: momentos (D-23) com a categoria `curso` e o campo `scam: "nao" | "parcial" | "total"` no JSON.
- **c) Ações de empresas fictícias: ✅ aprovado para a camada 2**, na versão "só números" descrita mais abaixo.

### Porquê: as três partes têm custos diferentes

**Ideia:** um feed estilo fórum dentro do jogo, com posts de influencers (o @leo.lucro a vender cursos), de "empresas" e de pessoas que investem. A partir daí: **cursos à venda** (bons ou maus) e **investir em ações de empresas fictícias**, com histórico para consultar.

A ideia tem 3 partes com custos e valores muito diferentes, por isso foi decidida **parte a parte**:

| Parte | Valor pedagógico | Custo | Proposta inicial |
|---|---|---|---|
| **a) O feed como canal** (onde aparecem os posts do @leo.lucro, as manchetes, os momentos sociais) | Alto: desinformação, FOMO e "narração pela interface" | **Baixo**: é uma forma diferente de mostrar conteúdo que já existe | Candidato à camada 1 ou 2 |
| **b) Cursos à venda** (bons e "burla") | Alto: ensina a reconhecer sinais de alerta | **Baixo**: são momentos (D-23) com opção de compra | Camada 2 |
| **c) Ações de empresas fictícias** com histórico e compra/venda | Ambíguo (escolher ações individuais é o que o jogo deve desaconselhar) | **Alto**: simulação de preços por empresa, interface de carteira, integração no eu alternativo | Camada 3, ou versão reduzida dentro de momentos |

**Regras:**
- **Nome fictício** para o fórum (não usar "Reddit" nem outra marca real).
- O resultado de um curso **não pode ser puro acaso**. Tem de haver **sinais** que o jogador consiga ler (promessas de retorno garantido, urgência "só hoje", preço, avaliações), para que a Literacia recompense **a leitura dos sinais** (decisão contra resultado).
- **Nada de feed infinito.** Um número limitado de posts por fase, em linha com o GDD, que exclui mecânicas que geram ansiedade.

### c) Ações fictícias ✅ (camada 2)
Com só números (sem gráficos) e dentro do ecrã de exploração (D-25), o custo baixa bastante:
- **4–6 empresas fictícias**, com preços **mensais** gerados por uma função pura do `marketSeed`: tendência + volatilidade + eventos ligados a posts do fórum (por exemplo, o hype do @leo.lucro antecede uma queda). Por ser uma função pura, **o eu alternativo consegue simular as mesmas compras noutros mercados**.
- **O ecrã mostra números:** preço atual, variação de 1 mês, de 3 meses e de 1 ano. Sem gráficos e sem negociação dentro do mês.
- **Comprar e vender** pagam uma pequena comissão, que entra em `commissionsPaid` (liga ao badge Olho nas Comissões).
- **O valor pedagógico está no endgame:** "As tuas ações renderam X%. Se tivesses posto o mesmo dinheiro no índice, terias Y%." Ensina que rentabilidades passadas não garantem as futuras e mostra o valor da diversificação. Assim, a bolsa deixa de contrariar a mensagem do jogo e passa a demonstrá-la.
- **Camada 2**, e só se a D-25 (ecrã de exploração) for aprovada, porque é lá que a bolsa vive.

---

## D-10 / D-11 — Conteúdo do prólogo e dos capítulos 1–2 ✅ base *(2026-12-09)*

> **Estado (2026-12-09):** base aprovada (Q1, Q3, Q5). É uma **base de trabalho**: pode mudar com o feedback do grupo. Q2 e Q4 em aberto.
>
> **Rascunho, ainda por rever e cortar.** Os textos entre aspas já seguem as regras do §0 (sem travessões, "tu", tom informal), porque são texto do jogo. Os valores são **provisórios** e vêm do `economy.json` (D-04); aqui só servem para dar a ordem de grandeza.
> Quando o formato dos nós estiver fechado em código, isto passa para `public/data/nodes/prologo.json`, `cap1.json` e `cap2.json`.

### Convenções
- **IDs:** `PRO_xx` (prólogo), `C1_xx`, `C2_xx`. Variantes de caminho com sufixo `U` (universidade) e `T` (trabalho). Variantes de ramo com `A` / `B`. O fim de cada etapa é um nó de **convergência** `..._FIM`.
- **Efeitos:** como na D-07, por exemplo `{ "conta": -120, "wellbeing": 5, "wbType": "social", "literacy": 2 }`. Bem-estar sempre com categoria.
- **Literacia só nas decisões financeiras.** As escolhas de vida (como passar o verão, universidade ou trabalho, Erasmus) têm `literacy: 0`, de acordo com a D-07 e a regra de equidade.
- **Cada nó tem um feedback** com o que aconteceu, porquê e o próximo passo (GNI M01T02), e um **"saber mais"** opcional (tema indicado em cada nó).
- **{{chaves}}** = valores ou nomes que vêm do estado ou do JSON (nome do jogador, salário, contexto).

### Mapa geral
```
ONBOARDING (nome, sexo, personalidade, contexto, teste inicial opcional)
  │
PRO_01 (16, tempo) → PRO_02 (16, dinheiro) → PRO_03 (17, evento) → PRO_04 (18, bifurcação)
                                                                     ├─ U → PRO_05U (19–20) → PRO_06U (21–22) ─┐
                                                                     └─ T → PRO_05T (19–20) → PRO_06T (21–22) ─┤
                                                         [1 momento sorteado entre 18 e 22, em cada salto]      │
                                                                                               PRO_FIM (convergência) 
  │ salto 22 → 23
C1_01 (mês 1, plano) → C1_02 (mês 2, imprevisto) → C1_03 (mês 2, carro) → C1_04 (mês 3, banco) → C1_FIM
  │ salto 23 → 24 (12 meses de plano + 2–3 momentos sorteados)
C2_01 (sem. 1) → C2_02 (sem. 2) → C2_03 (sem. 3: entrar / pouco / recusar)
                                    ├─ entrou   → C2_04A (sem. 4: meter mais?)
                                    └─ recusou  → C2_04B (sem. 4: o Rui insiste)
                                                                 → C2_FIM → salto 24 → 25 (manchete do colapso)
```
**Contagem:** 6 nós no prólogo (5 passos de tempo: o PRO_01 e o PRO_02 são o mesmo ano), 4 no cap. 1, 4 no cap. 2. Com os momentos sorteados, a fatia vertical (fase 3) fica com cerca de 16–18 decisões, **≈ 12–15 minutos**, o que cabe numa sessão de playtesting.

---

### PRÓLOGO (16 → 22, em anos) · vozes: Os Pais, Rui, A tua voz

**PRO_01 · 16 anos · Escolha · "O verão"** · `timeScale: ano`, sem `advance` (o PRO_02 é no mesmo ano)
> "Acabaram as aulas. Tens três meses pela frente e o café da esquina anda à procura de alguém para o verão."
- 💬 Os Pais: "Um verão a trabalhar ensina mais do que parece. E o dinheiro é teu."
- 💬 Rui: "Trabalhar nas férias? Bora mas é para a praia, este é o último verão antes de tudo ficar sério."
- 💭 A tua voz *(varia com a personalidade)*: social "Os teus amigos vão estar todos juntos..." · caseiro "Tinhas planos para finalmente acabar aquele jogo..." · seguro "Dava jeito ter algum dinheiro de lado."

| Opção | Voz | Efeitos |
|---|---|---|
| Trabalhar o verão inteiro | pais | conta 500 · wellbeing −4 (social) · flag `trabalhou_verao` |
| Trabalhar só em julho e aproveitar agosto | interior | conta 250 · wellbeing 2 (social) |
| Verão livre com o Rui | rui | wellbeing 6 (social) |

Feedback (exemplo, opção do meio): "Juntaste 250 € e ainda tiveste um mês só para ti. Não há uma resposta única para isto: tempo e dinheiro trocam-se um pelo outro a vida toda. A seguir, decides o que fazer com o que tens."
Saber mais: *o que é rendimento ativo (trocar tempo por dinheiro).*

**PRO_02 · 16 anos · Alocação · "O que fazer com o dinheiro"** · `advance: 12 meses`
> "Entre o verão e a semanada ({{semanada}} € por mês), tens {{conta}} €. Como queres dividir?"
- Tutorial da barra de alocação (é o mesmo componente do plano mensal do cap. 1): **gastar já** / **guardar**. Não há "investir" aos 16 (fica para mais tarde, ver Q1).
- 💬 Os Pais: "Guarda pelo menos metade. Nunca se sabe."
- 💬 Rui: "Há um concerto em outubro. Eu já comprei bilhete, só falta o teu."
- Efeitos por fórmula: o que vai para "gastar" dá bem-estar (com o tipo conforme a personalidade); guardar ≥ 30% dá literacy 2.
- Feedback: "Guardaste {{x}} €. Ainda não rende nada, mas a seguir vais perceber para que serve ter alguma coisa de lado."
- Saber mais: *porque é que se guarda antes de se precisar.*

**PRO_03 · 17 anos · Evento + escolha · "O ecrã partido"** · `advance: 12 meses`
> "O telemóvel caiu-te da mão. Ecrã todo partido. Arranjar custa 120 €. Na loja, dizem-te que um novo sai por 15 € por mês, '0% de juros'."
- 💬 Os Pais *(varia com o contexto)*: alto "Nós pagamos, não te preocupes." · médio "Pagamos metade, o resto é contigo." · baixo "Este mês não dá, filho/filha. Vê o que consegues."
- 💬 Rui: "Aproveita e pede o novo. 15 € por mês não é nada."

| Opção | Condição | Voz | Efeitos |
|---|---|---|---|
| Pagar o arranjo com o que guardei | `conta ≥ 120` (**escolha condicional**) | interior | conta −120 · literacy 3 |
| Pedir ajuda aos pais | texto e valor variam com o contexto; no baixo não aparece | pais | conta −0/−60 · wellbeing −2 (seguranca) |
| Telemóvel novo a prestações | — | rui | despesa 15 €/mês × 24 · wellbeing 4 (conforto) · literacy −3 · flag `credito_loja` |
| Andar com o ecrã partido | — | — | wellbeing −3 (conforto) |

Feedback (prestações): "Ficaste com um telemóvel novo, mas também com 24 meses de prestação. O '0% de juros' muitas vezes esconde custos no preço ou num seguro obrigatório. Daqui a nada vais sentir esses 15 € todos os meses."
Saber mais: *custo total de uma compra a prestações; para que serve um fundo de emergência (primeira vez que o termo aparece).*

**PRO_04 · 18 anos · Escolha (bifurcação) · "E agora?"** · `advance: 12 meses`
> "Acabaste o secundário. Entraste na universidade, mas também te ofereceram um contrato a tempo inteiro numa loja de eletrónica."
- 💬 Os Pais *(contexto)*: alto "A universidade nem se discute." · médio "Estudar abre portas, mas a decisão é tua." · baixo "Um ordenado agora dava muito jeito cá em casa. Mas se quiseres estudar, damos um jeito."
- 💬 Rui: "Eu vou trabalhar. Daqui a uns meses já tenho carro, vais ver."
- 💭 A tua voz: "O que é que tu queres mesmo?"

| Opção | Efeitos |
|---|---|
| Ir para a universidade | `prologuePath: universidade` · apoio dos pais conforme o contexto (D-04) · literacy 0 |
| Começar a trabalhar | `prologuePath: trabalho` · `workStartAge: 18` · salário {{salario_minimo_liquido}} € · literacy 0 |

Feedback (as duas opções): "Nenhum destes caminhos ganha ao outro. Quem estuda ganha mais tarde e mais. Quem trabalha começa já e tem mais anos para fazer o dinheiro crescer. O que conta é o que fazes com o que tens."
Saber mais: *o tempo como recurso (primeira semente dos juros compostos).*

**PRO_05U · 19–20 anos · Escolha (só universidade) · "Part-time?"** · `advance: 24 meses`
> "Segundo ano de curso. Um restaurante perto da faculdade procura alguém para os fins de semana: cerca de 300 € por mês."

| Opção | Voz | Efeitos |
|---|---|---|
| Aceitar os fins de semana | pais | rendimento 300/mês · wellbeing −5 (social) |
| Só nas férias de verão | interior | conta 900/ano · wellbeing −1 (social) |
| Não, foco nos estudos | rui | wellbeing 3 (conforto) |
No contexto baixo, a opção "não" avisa no texto que o apoio dos pais quase não chega para as despesas (sem bloquear).

**PRO_05T · 19–20 anos · Escolha (só trabalho) · "O primeiro ordenado"** · `advance: 24 meses`
> "Recebeste o primeiro ordenado: {{salario}} €. Depois de dares {{contribuicao}} € para casa e das tuas despesas, sobram {{sobra}} €."

| Opção | Voz | Efeitos |
|---|---|---|
| Guardar uma parte logo no dia em que recebo | pais | poupança automática 20% da sobra · literacy 4 |
| Guardar o que sobrar no fim do mês | interior | poupança 5% da sobra · literacy 0 |
| Aproveitar agora, começo a poupar mais tarde | rui | wellbeing 4 (social) · literacy −2 |
Saber mais: *"paga-te primeiro a ti" (é a ideia que volta no plano mensal do cap. 1).*
> Este nó é a vantagem do caminho do trabalho: quem o escolhe bem chega aos 23 com uma almofada maior.

**PRO_06U · 21–22 anos · Escolha · "Último ano"** · `advance: até aos 23`
> "Último ano de curso. Podes fazer Erasmus no segundo semestre ou um estágio pago no verão."

| Opção | Voz | Efeitos |
|---|---|---|
| Erasmus | rui | conta −1 500 · wellbeing 10 (social) · flag `erasmus` |
| Estágio pago | pais | conta 2 100 · wellbeing −2 · flag `estagio` (o 1.º salário sobe um pouco) |
| Nenhum dos dois, acabar o curso com calma | interior | wellbeing 3 (conforto) |
No contexto baixo, o Erasmus mostra a bolsa e o custo líquido menor (nunca fica bloqueado).

**PRO_06T · 21–22 anos · Escolha · "Mais horas ou mais formação?"** · `advance: até aos 23`
> "O teu chefe propõe-te passar a chefe de turno: mais 150 € por mês, mas mais horas. Ao mesmo tempo, há um curso de formação à noite que custa 600 €."

| Opção | Voz | Efeitos |
|---|---|---|
| Aceitar chefe de turno | pais | rendimento 150/mês · wellbeing −4 (conforto) |
| Fazer o curso | interior | conta −600 · flag `formacao` (promoção maior aos 23) · literacy 2 *(investir em ti)* |
| Nenhum dos dois | rui | wellbeing 3 (social) |

**PRO_FIM · Convergência · "23 anos"** · *salto 22 → 23*
- Universidade: "Acabaste o curso e começas no primeiro emprego: {{salario}} € por mês."
- Trabalho: "Cinco anos depois de começares, foste promovido/a: {{salario}} € por mês."
- Resumo do prólogo: o que juntaste, as vozes que seguiste. Primeira vez que o **hub** (D-25) abre por inteiro.

---

### CAP. 1 · "Primeiro dinheiro a sobrar" (23, em meses) · vozes: Os Pais, Rui, Sr. Mendes

**C1_01 · Mês 1 · Alocação · "O plano"** · `advance: 1 mês`
> "Pela primeira vez, sobra dinheiro a sério no fim do mês. Entram {{salario}} €, saem {{despesas}} € em despesas fixas (estão todas no separador Conta). Sobram {{sobra}} €. Como queres dividir todos os meses?"
- Barra **gastar / poupar** (ver Q1 sobre o "investir"). Fica ativo como `monthlyPlan` (D-01).
- 💬 Os Pais: "Guarda o máximo. Já viste os preços das casas?"
- 💬 Rui: "Trabalhas a semana toda, tens de viver um bocadinho."
- 💭 A tua voz *(personalidade)*: lembra a necessidade de lazer (35 / 25 / 15%, D-07) sem dizer o número.
- Efeitos: poupar ≥ 20% da sobra → literacy 5 · 10–20% → literacy 2 · < 10% → literacy −2. Bem-estar pela deriva mensal (D-07), por isso **poupar 100% é possível, mas vai pesar**.
- Feedback: "O plano fica ativo e repete-se sozinho todos os meses. Podes mudá-lo quando quiseres no separador Conta."
- Saber mais: *a regra 50/30/20 como ponto de partida, e não como lei.*

**C1_02 · Mês 2 · Evento · "Dentista"** · imprevisto pequeno garantido
> "Dor de dentes. A consulta e o tratamento ficam em {{0,5 × despesas}} €."
- Não há escolha de pagar ou não; a escolha é **de onde sai**: fundo / conta / cartão (se tiver `credito_loja` ou cartão).
- Sem fundo: wellbeing −10 (seguranca) (fator de stress da D-07). Feedback liga ao fundo de emergência e ao que se fez no PRO_03.

**C1_03 · Mês 2 · Escolha · "Carro?"** · liga à D-19
> "Os transportes para o trabalho levam-te uma hora para cada lado. O Rui comprou carro e não se cala com isso."
- 💬 Rui: "Pede crédito e leva um novo. Prestação baixinha."
- 💬 Os Pais: "Se for, que seja usado e pago de uma vez."
- 💭 A tua voz: "Mais uma hora por dia era bom..."

| Opção | Voz | Efeitos |
|---|---|---|
| Comprar (abre o **catálogo**: 4 carros, a pronto ou a crédito) | rui / pais | conforme o catálogo · `assets: carro` · regras da D-07 (crédito sem fundo: −3) |
| Continuar de transportes | interior | wellbeing −2 (conforto) |
| Esperar e juntar primeiro | pais | flag `juntar_carro` (desbloqueia um momento sorteado mais tarde) · literacy 2 |
Comprar carro **não é penalizado** em si; a Literacia só olha para a forma de pagar.

**C1_04 · Mês 3 · Escolha · "Reunião no banco"** · `advance: 1 mês`
> "O Sr. Mendes, o gestor de conta da tua família, marcou uma reunião contigo. 'Agora que tens ordenado, vamos pôr isso a render!'"
- 💬 Sr. Mendes *(contexto)*: alto "Para clientes como a sua família temos produtos exclusivos." · baixo "Também lhe posso oferecer já um cartão de crédito com plafond."

| Opção | Voz | Efeitos |
|---|---|---|
| Abrir só a conta poupança para o fundo de emergência | pais | fundo passa a render 2% · literacy 3 |
| Conta poupança + cartão de crédito "sem anuidade no 1.º ano" | mendes | idem + flag `cartao` (desbloqueia momentos de crédito) · literacy 0 |
| Não abrir nada, fica tudo na conta à ordem | rui | literacy −2 (0% e a inflação a comer) |
- Depois da escolha, o jogo propõe **rever o plano** (opcional).
- Saber mais: *o que é um gestor de conta e o que ganha com isso (primeira vez que o conflito de interesses aparece, GDD §8.1).*

**C1_FIM · Convergência** · *salto 23 → 24, com 2–3 momentos sorteados*

---

### CAP. 2 · "Ganhos rápidos" (24, em semanas) · vozes: Rui, @leo.lucro, Os Pais

> **Nome da plataforma:** fictício, a definir pelo grupo (ver Q2). Aqui fica **{{plataforma}}**. Promete **"10% por semana"**, paga bónus por convidar amigos e não tem registo na CMVM. São os sinais de alerta que o jogador pode ler (D-24 b).

**C2_01 · Semana 1 · Escolha · "O Rui está a ganhar"** · `advance: 1 semana`
> 📱 Rui: "Mano/Mana, meti 300 € na {{plataforma}} há uma semana. Olha: 420 €. Isto é a sério."

| Opção | Efeitos |
|---|---|
| "Como é que isso dá tanto?" | o Rui explica (o texto mostra 2 sinais: "garantido" e "quanto mais amigos trouxeres, mais ganhas") · literacy 2 · flag `perguntou` |
| "Boa! Depois conta-me mais." | flag `curioso` |
| "Isso cheira-me a esquema." | o Rui fica ofendido · wellbeing −2 (social) · literacy 2 |

**C2_02 · Semana 2 · Escolha · "O post"** · no **Fórum** (D-24 a) · `advance: 1 semana`
> 📣 @leo.lucro: "Ganhei 3 000 € num mês sem sair do sofá 💸 A {{plataforma}} está a mudar vidas. Bónus de 50 € para quem entrar HOJE. Link na bio."

| Opção | Efeitos |
|---|---|
| Ver o vídeo dele até ao fim | o vídeo repete as promessas · flag `viu_video` |
| Procurar a plataforma no site da CMVM | resultado: "não registada" · literacy 3 · flag `verificou` |
| Passar à frente | — |

**C2_03 · Semana 3 · Escolha (decisão central) · "Entras?"** · `advance: 1 semana`
> "A conta do Rui já vai em 610 €. Toda a gente fala disto."
- 💬 Rui: "Entra comigo. Se ganharmos os dois, é outra coisa."
- 💬 @leo.lucro: "Quem fica de fora agora vai arrepender-se."
- 💬 Os Pais: "Se fosse assim tão fácil, estava toda a gente rica."
- *Se `verificou`:* 💭 "Lembras-te? Não está registada."

| Opção | Voz | Efeitos (regras da D-07) |
|---|---|---|
| Entrar a sério ({{30% da conta}}) | rui / leo | conta −X · literacy −8 · flag `esquema_muito` |
| Só um bocadinho, o que posso perder (≤ 5% do património) | interior | conta −X · literacy −2 · flag `esquema_pouco` |
| Ficar de fora | pais | literacy 6 · flag `recusou_esquema` |

**C2_04A · Semana 4 · Escolha (só quem entrou) · "Mete mais?"**
> "Na app, o teu dinheiro já subiu 35%. Aparece um botão: 'Duplica o investimento e ganha estatuto VIP'."

| Opção | Efeitos |
|---|---|
| Meter mais | conta −X · literacy −5 |
| Tentar levantar tudo | aparece uma "taxa de levantamento" de 20%, mas o dinheiro sai · literacy 3 · flag `saiu_esquema` |
| Deixar estar | — |

**C2_04B · Semana 4 · Escolha (só quem recusou) · "O Rui insiste"**
> 📱 Rui: "Já vou em 900 €. Estás a deixar dinheiro em cima da mesa."

| Opção | Efeitos |
|---|---|
| Manter a decisão | literacy 2 · wellbeing −2 (social) · conta para o badge **Imune ao Hype** |
| Ceder com pouco | como "só um bocadinho" no C2_03 |

**C2_FIM · Convergência** · *salto 24 → 25* · **efeito diferido**
- No salto, manchete do Diário do Mercado: "{{plataforma}} fecha as portas. Milhares de pessoas sem acesso ao dinheiro."
- Quem ainda lá tinha dinheiro perde-o (a burla é **total**, decidida à partida, D-24 b). Quem saiu no C2_04A fica com o que levantou.
- Mensagem do Rui, com 3 variantes: perdeu tudo (sempre) · "devia ter-te ouvido" (se recusaste) · "ao menos saíste a tempo" (se saíste).
- Badge **Imune ao Hype** se `recusou_esquema` e não cedeu no C2_04B.
- Fica a flag `rui_esquema` para o arco do Rui (D-02: cap. 6 e endgame).

---

### Mecanismos do professor usados aqui (para a tabela da §11.1 do GDD)
| Mecanismo | Onde |
|---|---|
| Escolha condicional | PRO_03 (pagar só se `conta ≥ 120`), C2_03 (fala extra se `verificou`) |
| Nós que mudam | PRO_04 e PRO_03 (texto dos Pais por contexto), PRO_05/06 (por caminho), PRO_FIM |
| Dependências anteriores | `credito_loja` e `cartao` abrem momentos de crédito; `juntar_carro`; `rui_esquema` |
| Efeito diferido | Colapso do esquema noticiado no salto 24 → 25 |
| Evento aleatório condicionado | C1_02 pesa mais sem fundo; momentos sorteados nos saltos |

### Questões para o grupo
- **Q1. Onde vai o "investir" antes do cap. 3?** ✅ *Aprovado (2026-12-09).* Os produtos só se escolhem no cap. 3 (25 anos). **Decisão:** até lá, o plano tem só **gastar / poupar**, e o "investir" aparece no cap. 3. Assim o jogo segue a ordem certa (fundo de emergência primeiro, depois investir), e quem chega ao cap. 3 com dinheiro parado na conta vê quanto perdeu para a inflação, o que dá uma boa lição. Consequência: a vantagem do caminho do trabalho deixa de ser "investe 4 anos mais cedo" e passa a ser "chega aos 25 com mais dinheiro para investir". A D-01 e a D-18 já foram corrigidas.
- **Q2. Nome da plataforma do esquema** (fictício, verificar que não existe).
- **Q3.** PRO_01 e PRO_02 no mesmo ano (6 nós, 5 passos de tempo): ✅ aprovado.
- **Q4.** Erasmus e chefe de turno / curso: são boas escolhas "de vida" para o fim do prólogo, ou há outras melhores?
- **Q5.** No C2_04A, quem tenta levantar consegue sair com 80%. Alternativa: levantar já não ser possível (mais duro, mas ensina menos sobre "sair a tempo")? ✅ *Aprovado: sai com 80%.*

---

## Formato dos nós em JSON (motor) ✅ base *(2026-12-09)*

Formato usado pelo motor (`src/stores/game.js`). Mantém os campos do formato do professor (GNI M01T03): **`nodeId`, `title`, `text`, `choices`, `id`, `label`, `nextNode`, `effects`**. O resto são extensões, todas opcionais exceto onde se diz o contrário. Exemplo completo e jogável: `public/data/nodes/prologo.json` (prólogo inteiro, PRO_01 a PRO_FIM). Campos começados por `_` (`_nota`, `_rascunho`…) são comentários e o motor ignora-os.

**Ficheiros de dados** (`public/data/`): `voices.json` (vozes, D-02), `economy.json` (valores da D-04), `rules.json` (regras do motor e da D-07: valores iniciais, limites, personalidades, deriva do bem-estar, primeiro nó e ficheiro de nós), `nodes/*.json` (narrativa).

### Nó
```json
{
  "nodeId": "PRO_03",
  "type": "evento",
  "chapter": 0,
  "title": "O ecrã partido",
  "timeScale": "ano",
  "advance": { "months": 12 },
  "text": "Texto com {{chaves}}.",
  "textVariants": [{ "requires": { "path": ["trabalho"] }, "text": "Variante." }],
  "voices": [{ "voice": "pais", "text": "...", "byContext": { "alto": "...", "baixo": "..." } }],
  "learnMore": { "topic": "Tema do saber mais", "text": "opcional" },
  "requires": {}, "excludes": {}, "probability": 1, "skipTo": "PRO_04",
  "onEnter": [{ "requires": {}, "effects": {} }],
  "choices": [],
  "nextNode": null
}
```

| Campo | Para quê |
|---|---|
| `type` | `escolha` · `alocacao` · `evento` · `convergencia` (GDD §7.2) |
| `chapter` | 0 = prólogo, 1–7 = capítulos. A partir do 1, a fase passa a `adulta` |
| `timeScale` | `ano` · `mes` · `semana` (D-01). Muda a cor da linha do tempo |
| `advance` | Quanto tempo passa **depois** do nó (D-01, D-25): `{ "months": n }`, `{ "weeks": n }` (não mexe no relógio financeiro) ou `{ "toAge": 23 }`. `null` = segue logo para o nó seguinte, sem passar tempo. Pode ter `"label"` para trocar o texto do botão. Sem `label`, o botão diz "Avançar 1 mês", "Avançar 1 ano", "Avançar para os 23 anos"… ou "Continuar" |
| `text` + `textVariants` | Nós que mudam: a primeira variante cujas condições se cumprem substitui o `text` |
| `voices` | Falas das vozes (D-02), por `id` de `voices.json`. Variantes: `byPersonality` e `byContext` (o `byContext` ganha se houver os dois). Cada fala pode ter `requires` / `excludes` |
| `learnMore` | "Saber mais" do nó. Uma escolha pode ter o seu próprio |
| `requires` / `excludes` / `probability` / `skipTo` | Só para `evento`: se a condição falhar ou o sorteio (com `marketSeed`) não sair, o motor salta para `skipTo` |
| `onEnter` | Efeitos aplicados ao entrar no nó, **uma só vez** por partida (ex.: o primeiro salário no PRO_FIM) |
| `nextNode` | Destino de um nó sem escolhas (convergência). `null` = fim da partida |

### Escolha
```json
{
  "id": "prestacoes",
  "label": "Telemóvel novo a prestações",
  "voice": "rui",
  "requires": { "min": { "disponivel": 120 } },
  "excludes": { "context": ["baixo"] },
  "nextNode": "PRO_04",
  "effects": { "wellbeing": 4, "wbType": "conforto", "literacy": -3 },
  "setFlags": ["credito_loja"],
  "feedback": "Texto do feedback, com {{chaves}}.",
  "learnMore": { "topic": "..." }
}
```
- `voice`: a voz que esta opção segue. Conta para `voicesFollowed` (número de vezes e impacto financeiro direto).
- `nextNode`: se faltar, usa o `nextNode` do nó; `null` termina a partida.
- `feedback`: opcional. Sem texto, o painel mostra só as variações dos indicadores.

### Condições (`requires` / `excludes`)
A mesma estrutura serve para nós, escolhas, falas, variantes de texto e `onEnter`. Em `requires` têm de se cumprir **todos** os critérios; em `excludes` basta **um** para excluir.

| Chave | Exemplo | Significado |
|---|---|---|
| `flags` | `["carta"]` | requires: tem todas · excludes: tem alguma |
| `assets` | `["carro"]` | Bens (D-19), mesma regra das flags |
| `context` | `["alto", "medio"]` | Contexto familiar está na lista |
| `path` | `["universidade"]` | Caminho do prólogo está na lista |
| `personality` | `["social"]` | Personalidade está na lista |
| `min` / `max` | `{ "disponivel": 120 }` | Valores: `conta`, `fundoEmergencia`, `investimentos`, `divida`, `disponivel` (conta + fundo), `patrimonio`, `mesesFundo`, `wellbeing`, `literacy`, `idade` |
| `minAge` / `maxAge` | `18` | Atalho para a idade (D-23) |

Uma chave desconhecida dá erro, para apanhar gralhas no JSON. Substitui as formas antigas `requires: 'carro'` (D-19) e `requires: { notAssets }` (D-23): agora escreve-se `requires: { assets: ["carro"] }` e `excludes: { assets: ["carro"] }`.

### Efeitos (`effects`)
Números **sem sinal +** (`20` soma 20, `-20` tira 20).

| Chave | Exemplo | O que faz |
|---|---|---|
| `conta`, `fundoEmergencia`, `investimentos`, `divida` | `500` | Soma ao saldo |
| `pagar` | `120` | Paga pela ordem de `economy.ordemPagamento` (fundo, depois conta). O que faltar passa a dívida (D-04) |
| `wellbeing` + `wbType` | `4`, `"conforto"` | Bem-estar × multiplicador da personalidade (D-07). **`wbType` é obrigatório**: `social`, `conforto` ou `seguranca` |
| `literacy` | `-3` | Literacia (0–100) |
| `monthlyIncome` | `150` | Soma ao rendimento mensal |
| `setIncome` | `{ "type": "salario", "amount": … }` | Troca o rendimento. Tipos: `semanada`, `apoio`, `salario` (só o salário recebe subsídios em julho e dezembro) |
| `addExpense` | `{ "id", "label", "amount", "months", "kind", "inflates" }` | Nova despesa fixa (um objeto ou uma lista). `months` = prazo (prestações); `kind`: `essencial` ou `prestacao` (conta para a taxa de esforço); `inflates`: sobe com a inflação |
| `removeExpense` | `"prestacao_telemovel"` | Tira uma despesa |
| `setPlan` | `{ "gastar": 80, "poupar": 20 }` | Troca o plano mensal (D-01) sem barra de alocação (ex.: PRO_05T). Percentagens inteiras que somam 100 |
| `commissionsPaid` | `12` | Soma às comissões pagas |
| `set` | `{ "prologuePath": "trabalho", "workStartAge": "idade" }` | Altera campos da personagem. Só estes dois são aceites |

Um efeito desconhecido dá erro.

**Valores calculados:** onde há um número, pode usar-se em vez dele `{ "ref": "rendimentos.salarioMinimoLiquido" }` (caminho no `economy.json`), `{ "contextRef": "semanada" }` (campo do contexto do jogador) ou `{ "byContext": { "alto": 0, "medio": 60 } }`. Assim os valores da economia ficam só no `economy.json`.

### Alocação (`type: "alocacao"`)
```json
"allocation": {
  "buckets": [
    { "id": "gastar", "label": "Gastar já", "destino": "gasto" },
    { "id": "poupar", "label": "Guardar", "destino": "fundoEmergencia" }
  ],
  "default": { "gastar": 50, "poupar": 50 },
  "setsPlan": true,
  "spendWellbeingPer100": 2,
  "rules": [{ "if": { "bucket": "poupar", "min": 30 }, "effects": { "literacy": 2 } }]
},
"choices": [{ "id": "dividir", "label": "Confirmar a divisão", "nextNode": "PRO_03" }]
```
- Divide o dinheiro da **conta** pelas partes (percentagens inteiras que somam 100). `destino`: `gasto` (sai e dá bem-estar do tipo que a personalidade valoriza, `spendWellbeingPer100` por cada 100 €), `fundoEmergencia` ou `investimentos`.
- `onlyPlan: true` (com `setsPlan`): a barra **só define o plano mensal** e não divide o saldo da conta; os euros mostrados são o que sobra por mês. Usado no C1_01 ("Como queres dividir todos os meses?").
- `setsPlan: true` guarda a divisão como **plano mensal** (D-01), aplicado em todos os saltos de tempo.
- `rules`: efeitos extra conforme a percentagem de uma parte.
- A confirmação usa a mesma ação central: `choose("dividir", { gastar: 40, poupar: 60 })`.

### Textos
- `{{chave}}`: `nome`, `idade`, `conta`, `fundo`, `semanada`, `salario`, `despesas`, `sobra` (salário menos despesas fixas), `ultimoPoupado`. Uma chave desconhecida fica à vista no ecrã, para se notar.
- `{{g:masculino|feminino}}`: forma conforme o sexo da personagem (ex.: `{{g:filho|filha}}`).

### Regras do motor
- `choose(choiceId)` valida **antes** de mexer no estado: há um nó ativo, ainda não se decidiu, a escolha existe, está disponível (condições), o destino existe, a divisão é válida e os efeitos do nó ainda não foram aplicados. Qualquer falha é um `throw new Error` com uma mensagem para o jogador, apanhada na página.
- **Sem recompensas duplicadas:** os efeitos de cada nó (e de cada `onEnter`) aplicam-se uma só vez por partida, mesmo que se volte ao nó.
- **"Avançar"** só fica ativo depois da decisão (D-25). Passa o tempo do `advance` mês a mês: rendimento, despesas, plano mensal, subsídios, inflação e aumento anual, rendimento do fundo (só com a flag `conta_poupanca`), deriva do bem-estar e taxa de esforço (D-01, D-04, D-07).

### Extensões ao estado do GDD §7.2 (a declarar na Parte B)
- `monthsElapsed` (relógio em meses; a `age` passa a ser derivada) e `weekInMonth`.
- `monthlyPlan` (D-01), `flags`, `assets` (D-19), `expenses` (despesas discriminadas, D-04; `monthlyExpenses` passa a ser derivado), `balances.divida`.
- O estado está repartido por 4 stores (`game`, `player`, `finance`, `progress`), de acordo com a D-16.
- O primeiro nó é o `PRO_01`: o onboarding é um formulário e não um nó (no GDD estava `NO_ONB_01`).

### Assunções provisórias (a confirmar pelo grupo)
- A poupança inicial do contexto (5 000 / 1 000 / 0 €) começa no **fundo de emergência**, e o PRO_02 divide só o dinheiro do verão.
- O PRO_03 "pagar com o que guardei" exige `disponivel ≥ 120` (conta + fundo) e paga primeiro do fundo.
- Dos 16 aos 17 não há despesas fixas (os pais pagam). No caminho da universidade, por agora também não. No do trabalho: contribuição para casa + 250 € de resto essencial (D-04).
- No `rules.json`, o teto da subida do bem-estar (75) e, no PRO_02, os 2 pontos de bem-estar por cada 100 € gastos ainda não têm valor decidido nos docs.
- O dinheiro guardado vai para o fundo até 6 meses de despesas (`mesesAlvo`) e depois para a conta. Sem despesas fixas, vai todo para o fundo.
- **Prólogo em JSON (2026-12-09):**
  - Valores que a D-10 não fixa: promoção do caminho do trabalho aos 23 (+100 €), extra da formação (+150 €), extra do estágio no 1.º salário (+100 €) (em `economy.json`); Erasmus com bolsa no contexto baixo a 600 €; "só nas férias de verão" = 1 800 € de uma vez (900 € × 2 verões).
  - O PRO_05T troca o plano mensal (20% / 5% / 0% guardado) com o efeito `setPlan`. O texto do nó passou a "Já levas um ano a trabalhar", porque o nó acontece aos 19.
  - O aviso do contexto baixo no PRO_05U é uma fala da voz interior; o Erasmus com bolsa é uma escolha à parte (`erasmus_bolsa`), só no baixo.
  - Os pagamentos (Erasmus, curso) saem primeiro do fundo de emergência, pela `ordemPagamento` da D-04. Talvez faça sentido que as despesas planeadas saiam primeiro da conta.
  - Textos marcados com `_rascunho` (feedbacks e falas dos PRO_05/06) não estão neste documento e são para o grupo rever.
  - Os momentos sorteados entre os 18 e os 22 (D-23) ainda não entram.

---
pedido: DEC-DEM-20261214-0021-v1
etapa: 07-qa-funcional
agente: qa-funcional
leu: [pedido.json, contrato-passagem.md, docs/superpowers/specs/2026-12-14-ws-orquestrador-demandas-gaveta-sair-textos-design.md, 01-analista-requisitos.md, 03-ux-ui-design.md, tarefas.json, 06-T01-qa-automacao.md, 06-T02-qa-automacao.md, 06-T03-qa-automacao.md, 06-T04-qa-automacao.md, 06-T05-qa-automacao.md, 06-T06-qa-automacao.md, docs/superpowers/plans/2026-12-14-ws-orquestrador-demandas-plano.md (G2 e busca por CA-01.6, CA-02, CA-07, CA-09 e RF-09), DEC-DEM-20261111-0018-v1/07-qa-funcional.md (formato), src/components/CabecalhoPainel.tsx, src/components/casca/GavetaMenu.tsx, src/components/casca/AvisoDoSair.tsx, src/components/casca/sair.ts (busca dos exports), src/app/globals.css (busca da folga e da superficie-clara), src/components/dados-da-demanda.ts (busca), scripts/seed-ficticio.ts (TITULOS_DO_E2E, linhas 170 a 229), e2e/casca.spec.ts (linhas 180 a 239), e2e (busca dos nomes de teste em casca*.spec.ts), src/components (busca de aria-current e nav Principal nos testes), test/estatico/casca-qa.test.ts (busca de showModal), testes que citam docs/manual-tecnico (busca)]
status: pronto
proximo: maestro
devolvido_para: null
---
## Entrega

### 0. Escopo e como ler

Roteiro funcional da **0.5.0** do WS Orquestrador de Demandas: a gaveta que fecha com o voltar (R-03), o estado do
Sair na casca com o aviso no cabeçalho (B-4) e a passada de textos T-01 a T-13 (ORQ-25). O documento tem seis partes:

1. o mapa de cada critério de aceite do `01` para o teste automatizado que o cobre (seção 1);
2. a conferência do construído contra o desenho da `03` (seção 2);
3. o roteiro manual por critério, com passos, dado fictício e resultado esperado (seção 3);
4. os casos exploratórios sugeridos e o que fica de fora (seção 4);
5. o roteiro de aceite para Fabiano, com o celular real (seção 5);
6. os candidatos a automação (seção 6).

**Resultado:** os 39 critérios de aceite do `01` estão no mapa. 34 têm teste automatizado. Os outros 5 ficam com a etapa
dona, como manda a G2 do plano: o CA-01.6 é UAT em celular real (seção 5), o CA-07.3 é da `08-revisao` e os CA-09.1 a
CA-09.3 são da `10-documentacao`. Nenhum critério ficou "sem cobertura". Pela leitura do código e dos testes, não
encontrei defeito: os achados da seção 4 são hipóteses para sessão exploratória, sem reprodução.

Regras do documento:

- **Ambiente:** a homologação da 0.5.0 que a `09-entrega` sobe, com o seed fictício refeito antes do roteiro e do UAT.
  **Nada aqui roda em produção.** O e2e grava em demandas do seed (ex.: "Portal do pedido: gerar e baixar (fictício)"),
  e o roteiro manual também.
- **Contas:** só as do seed fictício. "cto" é "Pessoa Ficticia CTO". A senha e o segundo fator ficam com a `09`, fora
  deste documento.
- **Demandas do seed citadas pelo título** (`TITULOS_DO_E2E`): "Demanda da decisão (fictício)", "Portal do pedido:
  gerar e baixar (fictício)" e "Relatório do Awave aguardando confirmação (fictício)". As demandas criadas à mão começam
  por "Q07:" e terminam em "(fictício)". O e-mail inventado é `ninguem@ficticio.test`.
- **Tamanhos:** "celular" é 390 × 844 (modo de dispositivo do Chrome no computador, ou o aparelho), "computador" é
  1280 × 720, e "estreito" é 320 px de largura.
- **Como provocar a falha do Sair à mão:**
  - no computador, DevTools › Network › "Request blocking" com o padrão `*/api/auth/sign-out`: o pedido falha na hora,
    o caminho de "rede fora";
  - no celular real, o modo avião ligado com a página já carregada: tem o mesmo efeito;
  - a "resposta retida" com falha (o "Saindo…" que dura até o teste soltar) não tem reprodução manual confiável sem
    interceptação. Esses casos (CA-03.1, CA-03.2 e CA-04.3) ficam com o e2e, e a `09` pode gravar o trace para conferência
    visual (seção 5, A-12);
  - o 429 e o 500 do sign-out só se provocam por interceptação e ficam com o e2e (`casca-sair-falha.spec.ts`). A tela
    trata os três casos pelo mesmo ramo (`falhou`).
- **Textos:** valem os da `03`, seção 8, que o teste `textos-0021.test.ts` lê do próprio arquivo.

### 1. Mapa: critério de aceite → teste automatizado

São 39 critérios (CA-01.1 a CA-09.3). Os arquivos com `-qa` são da `qa-automacao`; os outros, dos engenheiros. Execução
registrada nas entregas 06: na última rodada completa (06-T06), `pnpm test` deu 9627 de 9627, e `pnpm test:e2e` deu 335
aprovados e 9 pulados (os de sempre), sem falha, na rodada do engenheiro.

A coluna "Nível" diz onde o critério é provado: U (unidade sem DOM), T (HTML do servidor), S (estático, leitura do
fonte), E (e2e Playwright no Chromium contra o build), D (conferência documental) e M (manual, UAT).

#### RF-01. A gaveta fecha em toda mudança de endereço (T04)

| CA | Teste que cobre | Nível |
|---|---|---|
| CA-01.1 | `e2e/casca-voltar.spec.ts` › "CA-01.1: na T05, vinda da fila, o voltar fecha a gaveta e mostra a fila; a página rola; foco em "Menu""; `e2e/casca-voltar-qa.spec.ts` › "CA-05.2 pelo voltar: …" e "GS-09 e RF-02 depois do voltar: …" | E |
| CA-01.2 | `casca-voltar.spec.ts` › "CA-01.2: só a consulta muda (contador de status da fila): …"; `casca-voltar-qa.spec.ts` › "CA-01.2 por inteiro: o voltar que só tira o filtro mostra a fila sem filtro …" | E |
| CA-01.3 | `casca-voltar.spec.ts` › "CA-01.3: só o fragmento muda ("Nesta página" da T05): …"; `casca-voltar-qa.spec.ts` › "GS-09 e RF-02 depois do voltar: …" | E |
| CA-01.4 | `casca-voltar.spec.ts` › "CA-01.4 e ADR-42: o avanço até a T05 fecha a gaveta com o foco em "Menu", e não no h1; …"; `casca-voltar-qa.spec.ts` › "CA-03.2, CA-03.3 e CA-03.5: …" | E |
| CA-01.5 | `casca-voltar.spec.ts` › "CA-01.5: abrir e fechar a gaveta (Fechar menu, Esc, véu) não deixa entrada no histórico: …"; `casca-voltar-qa.spec.ts` › "CA-01.5 pelo tamanho do histórico: …"; `test/estatico/casca.test.ts` (nona regra, sem `pushState`) e `src/components/casca/sair-casca-qa.test.ts` › "GS-06: …" | E, S |
| CA-01.6 | **Etapa dona: esta (UAT em celular real)**, seção 5, A-01 a A-04. No Chromium, o mesmo resultado está provado pelos e2e do CA-01.1 a CA-01.5; o aparelho real fica com o roteiro (RNF-08, G2 do plano) | M |

#### RF-02. O que a gaveta já fazia continua igual (regressão)

| CA | Teste que cobre | Nível |
|---|---|---|
| CA-02.1 | `e2e/casca.spec.ts` › "CA-04.4: "Agentes e teto" na gaveta abre a T12, gaveta fechada e foco no h1"; `e2e/casca-qa.spec.ts` › "na T05, "Demandas" (atual, outro endereço) vai à fila, fecha a gaveta e põe o foco no h1; …"; `casca-voltar.spec.ts` › "CA-01.4 e ADR-42: … depois, um item da gaveta volta a mandar o foco ao h1". Item de outra tela pelo mesmo caminho (`aoEscolher` → `fechar('nenhum')`). "Nova demanda" pela gaveta, por extenso, fica no roteiro R-02.1 e na seção 6 | E |
| CA-02.2 | `casca.spec.ts` › "clique no véu e item da tela atual fecham e devolvem o foco a Menu" | E |
| CA-02.3 | `casca.spec.ts` › "CA-04.1 a CA-04.3: Menu fechado, abre com foco dentro, 20 Tabs não saem, Esc fecha e volta a Menu"; `casca-voltar-qa.spec.ts` › "GS-09 e RF-02 depois do voltar: a gaveta reaberta fecha de novo no voltar e no Esc; …" | E |
| CA-02.4 | `casca-qa.spec.ts` › "CA-04.2: Shift+Tab no primeiro vai a "Sair", Tab no último volta; …"; `casca.spec.ts` › "CA-04.1 a CA-04.3: … 20 Tabs não saem …" | E |
| CA-02.5 | `casca.spec.ts` › "clique no véu e item da tela atual fecham …"; `casca-qa.spec.ts` › "clique dentro da gaveta, fora de controle, não fecha …; o véu fecha" | E |
| CA-02.6 | `casca.spec.ts` › "janela de 390 para 1280 px com a gaveta aberta fecha a gaveta" (foco em `main#conteudo`, sem `gaveta-aberta`) | E |
| CA-02.7 | `src/components/componentes.test.ts` (um nav "Principal", um `aria-current`); `src/components/componentes-qa.test.ts` (um `aria-current` por rota); `src/components/casca/gaveta-qa.test.ts` (ordem e conteúdo só com a gaveta aberta); `test/estatico/casca-qa.test.ts` › "a gaveta abre como modal (showModal), nunca com show() nem com o atributo open no JSX" | T, S |

#### RF-03. O estado do Sair sobe para a casca (T01, T02)

| CA | Teste que cobre | Nível |
|---|---|---|
| CA-03.1 | `e2e/casca-sair-estado.spec.ts` › "CA-03.1, CA-03.5 e CA-03.6: a falha depois de fechar a gaveta aparece no banner com role="status"; …" (Esc); `e2e/casca-sair-estado-qa.spec.ts` › "fechar por "Fechar menu": …", "fechar por o véu: …" e "item de outra tela no "Saindo…": …"; `sair-casca-qa.test.ts` › "B-4: a gaveta fecha durante o "Saindo…" e a falha aparece no cabeçalho, …" | E, U |
| CA-03.2 | `casca-voltar.spec.ts` › "CA-03.2 e CA-05.2: o voltar fecha a gaveta no "Saindo…"; …"; `casca-voltar-qa.spec.ts` › "CA-03.2, CA-03.3 e CA-03.5: o "Saindo…" atravessa um voltar e um avanço …" | E |
| CA-03.3 | `casca-sair-estado.spec.ts` › "CA-03.3 e GS-10: reaberta no "Saindo…", a gaveta mostra o botão desabilitado; …"; `casca-voltar-qa.spec.ts` › "CA-03.2, CA-03.3 e CA-03.5: …"; `sair-casca-qa.test.ts` › "rajada de cliques durante o "Saindo…": …"; `sair-qa.test.ts` › "rotuloDoBotao é o do requisito…" | E, U |
| CA-03.4 | `casca-sair-estado.spec.ts` › "CA-03.4: com a gaveta fechada, o sucesso leva a /entrar e o cookie antigo recebe 401"; `casca-sair-estado-qa.spec.ts` › "item de outra tela no "Saindo…" e resposta de sucesso: …" | E |
| CA-03.5 | `casca-sair-estado.spec.ts` › "CA-03.1, CA-03.5 e CA-03.6: …" (foco em "Menu"); `casca-sair-estado-qa.spec.ts` (foco nunca no `body`); `casca-voltar-qa.spec.ts` › "CA-03.2, CA-03.3 e CA-03.5: …" | E |
| CA-03.6 | `src/components/casca/sair.test.ts` › "em todo estado e local ativo, no máximo um local tem o aviso (CA-03.6)"; `sair-qa.test.ts` › "CA-03.6, CA-05.1 e CA-05.2: …"; `sair-casca-qa.test.ts` › "o aviso aparece exatamente uma vez quando visível, …"; `toHaveCount(1)` nos e2e do Sair | U, T, E |

#### RF-04. O aviso só some quando a pessoa fecha ou tenta de novo (T01, T03)

| CA | Teste que cobre | Nível |
|---|---|---|
| CA-04.1 | `e2e/casca-aviso-do-sair.spec.ts` › "CA-04.1, CA-04.2 e GS-11: o aviso atravessa a troca de tela; …" (1280); `e2e/casca-aviso-do-sair-qa.spec.ts` › "CA-04.1 pela gaveta: o aviso atravessa a troca de tela e volta ao banner da tela nova, …" (390) | E |
| CA-04.2 | `casca-aviso-do-sair.spec.ts` › "CA-04.2 e GS-11: "Fechar aviso" pelo Enter: …" (390), "CA-05.2 pelo véu e por "Fechar menu"; dentro da gaveta, "Fechar aviso" pelo Espaço …", "CA-04.1, CA-04.2 e GS-11: … pelo clique …" (1280); `casca-aviso-do-sair-qa.spec.ts` › "RF-04 e GS-11: fechado o aviso, …" (Espaço no menu lateral); `sair.test.ts` › "destinoAoFecharAviso: …" | E, U |
| CA-04.3 | `casca-aviso-do-sair.spec.ts` › "CA-04.3: na segunda tentativa, o aviso sai da tela durante o "Saindo…" e volta com a nova falha" (1280); `casca-aviso-do-sair-qa.spec.ts` › "CA-04.3 e GS-05 na gaveta: …" (390) e "RF-04 e GS-11: fechado o aviso, uma nova falha o traz de volta, …"; `sair-qa.test.ts` (estados alcançáveis e mutantes) | E, U |
| CA-04.4 | `casca-aviso-do-sair.spec.ts` › "CA-05.2, CA-04.4 e 03, 3.1: … "Fechar aviso" com 44 px e anel do claro; …"; `casca-aviso-do-sair-qa.spec.ts` › "CA-04.4: o anel de "Fechar aviso" pelo teclado é o do claro no banner e na gaveta; 44 px na gaveta; em 320 px, …" e "CA-04.4 no menu lateral: …"; `aviso-do-sair-qa.test.ts` › "com o aviso, exatamente um botão, "Fechar aviso", …"; `test/estatico/contraste-tokens.test.ts` (pares `acao-escura` e `erro` sobre `erro-fundo`) | E, T, S |

#### RF-05. Falha com a gaveta aberta (T02, T03, T04)

| CA | Teste que cobre | Nível |
|---|---|---|
| CA-05.1 | `e2e/casca-sair-falha.spec.ts` › "Sair com falha na gaveta (390 × 844)" (429, 500 e rede fora); `casca-sair-estado.spec.ts` › "CA-03.3 e GS-10: … a falha chega à gaveta com o foco no botão (CA-05.1)"; `sair-casca-qa.test.ts` › "o conteúdo da região é só um de três: …" | E, T |
| CA-05.2 | `casca-aviso-do-sair.spec.ts` › "CA-05.2, CA-04.4 e 03, 3.1: o aviso passa ao banner; …" (Esc) e "CA-05.2 pelo véu e por "Fechar menu"; …"; `casca-voltar-qa.spec.ts` › "CA-05.2 pelo voltar: a falha chega com a gaveta aberta; o voltar a fecha e o aviso passa ao banner da tela nova, …" | E |

#### RF-06. No computador, o Sair funciona como na 0.4.2 (T02)

| CA | Teste que cobre | Nível |
|---|---|---|
| CA-06.1 | `casca-sair-falha.spec.ts` › "Sair com falha na casca (1280 × 720)" (429, 500 e rede fora; depois, a saída sem falha leva a `/entrar` e o cookie antigo recebe 401); `casca-sair-estado.spec.ts` › "GS-10: duplo clique em "Sair" faz um POST só; …"; `casca.spec.ts` › "CA-03.5 e CV-16: Sair pela casca leva a /entrar …" | E |
| CA-06.2 | `page.getByText(AVISO).toHaveCount(1)` em `casca-sair-falha.spec.ts`; `sair-casca-qa.test.ts` › "o aviso aparece exatamente uma vez quando visível, …" | E, T |
| CA-06.3 | `casca-aviso-do-sair.spec.ts` › "RNF-01: a linha "Saindo…" na barra passa no axe; CA-06.3: o aviso em 390 continua um só, visível, em 1280" | E |

#### RF-07. Inventário fechado dos textos (03, T05)

| CA | Teste que cobre | Nível |
|---|---|---|
| CA-07.1 | `src/components/textos-0021.test.ts` › "03, seção 7: o inventário é fechado (CA-07.1)" › "T-01 a T-13, cada um uma vez, na ordem, com as seis colunas preenchidas" | U (lê a 03) |
| CA-07.2 | `textos-0021.test.ts` (T-10 classificado "fora do escopo", com motivo, no inventário lido); `src/components/textos-0021-qa.test.ts` › "GS-13: …" › "o "até N minutos" do texto é a duração do bloqueio por conta (o texto não promete menos nem mais)" e "em toda etapa do tipo, o 429 com ou sem code dá o mesmo texto" | U |
| CA-07.3 | **Etapa dona: `08-revisao`** (G2 do plano). O único "muda sentido" é o T-09, aceito por Fabiano na P1 em 14/12/2026 (spec, seção 7); a 08 registra o aceite. O teste do T-09 amarra o texto ao bloqueio real (CA-07.2) | D |

#### RF-08. Os textos entram no código sem mudar regra (T01, T05)

| CA | Teste que cobre | Nível |
|---|---|---|
| CA-08.1 | `textos-0021.test.ts` › "03, seções 8.1 e 8.2 …" (29 casos, um por constante); `sair-qa.test.ts` › "T-03: os textos do Sair são os da própria 03…" | U (lê a 03) |
| CA-08.2 | `textos-0021-qa.test.ts` › "CA-08.2: a passada de textos só trocou valores" (chaves e ordem das oito constantes iguais às da 0.4.2); `src/components/dados-do-pedido.test.ts` › "orientacaoDoPedido (D1 do 0013)" › "todos os campos ao mesmo tempo: cada linha uma vez, na ordem"; status e `erro` em `src/app/api/pacotes-decisao/decisao.test.ts`, `confirmacao-0020.test.ts` e `src/modules/pedido-construcao/gerar.test.ts` | U, R |
| CA-08.3 | `dados-do-pedido.test.ts` › "as mensagens do servidor copiadas para o navegador são as de gerar.ts" e "erroDoPedido: o que a tela mostra para cada recusa"; `textos-0021.test.ts` › "RN-08: as duas cópias do 422 sem a confirmação são iguais"; `textos-0021-qa.test.ts` › "o mesmo 409 como 422 não vira o texto do "sem confirmação": …" | U |
| CA-08.4 | `textos-0021.test.ts` › "GS-12 e CA-08.4: os 409 revistos"; `textos-0021-qa.test.ts` › "CA-08.4 na tela: …" (prefixo "Não foi possível concluir: " e minúscula, nos dois níveis) e "GS-12: nenhum texto revisto traz id, nome ou e-mail" | U |
| CA-08.5 | `test/estatico/piso-de-assercoes.test.ts` (PISO sem queda); conferência do diff da 06-T05-testes: os 16 arquivos tocados com o mesmo número de `expect(`, igualdade continuou igualdade | S, D |

#### RF-09. Manual técnico

| CA | Teste que cobre | Nível |
|---|---|---|
| CA-09.1 | **Etapa dona: `10-documentacao`** (G2 do plano; nenhuma tarefa da 06 escreve em `docs/`). Conferência pelo R-09.1 | D |
| CA-09.2 | **Etapa dona: `10-documentacao`**, que refaz a busca de cada trecho antigo em `docs/manual-tecnico/` (G2). Conferência pelo R-09.2. Candidato a teste estático na seção 6 | D |
| CA-09.3 | **Etapa dona: `10-documentacao`**. Conferência pelo R-09.3 | D |

#### Critérios preliminares do pedido, RNF e definição de pronto

| Item | Coberto por |
|---|---|
| Preliminar 1 (voltar no celular) | CA-01.1 a CA-01.6 acima |
| Preliminar 2 (item, Esc, foco preso) | CA-02.1 a CA-02.7 acima |
| Preliminar 3 (Sair falhando, aviso no cabeçalho com `role=status`) | CA-03.x, CA-04.x e CA-05.x acima |
| Preliminar 4 (computador como na 0.4.2) | CA-06.x acima |
| Preliminar 5 (textos revistos, no código e no manual) | CA-07.x, CA-08.x e CA-09.x acima |
| Preliminar 6 e RNF-01 (axe) | `e2e/axe-todas.spec.ts` (T01 a T12 nas duas larguras; "gaveta aberta em 390 × 844 (RNF-01 da 0.5.0)" de T04 a T12 e no 404; T03 com a gaveta aberta); `e2e/moldura.spec.ts` e `e2e/moldura-publica.spec.ts` (404 e Sem permissão); o aviso nos três estados em `casca-sair-falha.spec.ts`, `casca-aviso-do-sair.spec.ts` e `casca-aviso-do-sair-qa.spec.ts`; `TAGS_AXE` em `e2e/apoio.ts` e `test/estatico/decisao-e2e.test.ts` (nenhuma regra desligada) |
| RNF-02 (1 s) | `LIMITE_DE_1_S` nos e2e do voltar e do Sair |
| RNF-03 (44 px, contraste, tokens, movimento) | e2e do CA-04.4; `contraste-tokens.test.ts`; `aviso-do-sair-qa.test.ts` › ".superficie-clara só troca a cor do anel, para um token que já existe"; `casca.spec.ts` › "RNF-11: com reducedMotion reduce, a gaveta abre sem transição"; o aviso não tem classe de animação (leitura de `AvisoDoSair.tsx`) |
| RNF-04 (contenção) | G4 do plano, conferida pela revisão de cada tarefa e pela `08-revisao`; `test/estatico/fontes-qa.test.ts` e `projeto.test.ts` (dependências) |
| RNF-05 (API igual) | `decisao.test.ts`, `confirmacao-0020.test.ts` e `gerar.test.ts`, só com o literal trocado |
| RNF-06 (suítes verdes, e2e novos) | entregas 06; o CI é da `09-entrega` |
| RNF-07 (0.5.0, CHANGELOG, PR) | `test/estatico/projeto.test.ts` › "versão 0.5.0, …"; CHANGELOG pela `10-documentacao`; PR pela `09-entrega` |
| RNF-08 (Chromium; celular na UAT) | e2e no Chromium; seção 5 |
| RNF-09 (só dado fictício) | seed fictício; marcador `MARCADOR-DO-SERVIDOR (fictício)` dos testes do GS-05 |
| Definição de pronto | `pnpm test`, `lint`, `typecheck` e `test:e2e` nas entregas 06; versão pela T06; CHANGELOG e cap. 08 pela 10; PR com CI pela 09 |

### 2. Aderência ao desenho da 03 (conferência por leitura)

Conferi `CabecalhoPainel.tsx`, `GavetaMenu.tsx`, `AvisoDoSair.tsx`, `sair.ts` e a regra de `globals.css` contra as
seções 2.2, 3 e 6 da `03`.

| Ponto da 03 | Construído | Situação |
|---|---|---|
| Estado do Sair na casca, repassado à gaveta e ao menu lateral (2.2) | `useSair` só no `CabecalhoPainel`; `BotaoSair` só apresentação | conforme |
| Região `role="status"` montada desde a primeira renderização (2.2) | A região nasce na primeira tentativa de sair (ADR-44) | divergência **decidida pelo maestro na P1** (spec, seção 3). A região já existe quando o texto entra, que era o motivo da 03 |
| Texto também na região inerte do cabeçalho com a gaveta aberta (3.2) | Texto só na região do local ativo | divergência decidida na P1 (CA-03.6) |
| "Fecha a gaveta com o aviso visível: o aviso continua; não é anunciado de novo" (2.2) | O texto muda de região ao fechar a gaveta: sai da gaveta e entra no cabeçalho | **não verificável por leitura:** uma região `status` que recebe texto novo costuma ser anunciada. Vai para a sessão EXP-01 e para o UAT A-09 |
| Linha "Saindo…" só na barra do celular (3.1, 3.3) | `span` com `md:hidden` dentro da região do cabeçalho | conforme. A caixa da linha tem `pb-2`, o que deixa um vão de 8 px no menu lateral durante o "Saindo…" (Minor herdado da revisão da T03). Conferência visual no A-11 |
| Caixa com o visual do `Alerta` de erro, "Fechar aviso" de 44 × 44 px fora da região, ícone `aria-hidden` (3.4) | `border-l-4 border-erro bg-erro-fundo`, `min-h-11 min-w-11`, `aria-label` com `TEXTOS_SAIR.fecharAviso` | conforme |
| Margem de 16 px dos lados e 8 px embaixo na barra (3.1) | `mx-4 mb-2` | conforme |
| Folga de `12rem` com o aviso na barra, de volta a `4rem` ao fechar (3.1) | `:root:has([data-aviso-do-sair='cabecalho'])` abaixo de 768 px | conforme. Efeito colateral: com a gaveta aberta, o aviso sai do cabeçalho, e a barra atrás do véu encolhe e volta a crescer ao fechar. Vai para a EXP-02 |
| Anel de foco em `acao-escura` dentro da caixa (6.4) | `.superficie-clara` em `globals.css` | conforme |
| Foco depois de "Fechar aviso": "Menu" na barra; "Tentar sair de novo" no menu lateral e na gaveta (2.2) | `destinoAoFecharAviso`, pela visibilidade do botão lateral | conforme |
| Gaveta: `<dialog>` com `showModal()`, foco inicial em "Fechar menu", Tab circular, Esc, véu, 768 px para o `main` (2.1, item 5) | Sem mudança, mais o ouvinte de `popstate` só com a gaveta aberta | conforme |
| Textos da casca (seção 5) | `TEXTOS_SAIR` igual à 8.1 | conforme (teste lê a 03) |

### 3. Roteiro de teste por critério

Cada linha tem os passos, o dado e o resultado esperado. A coluna "Quando" diz se o caso é manual no computador (C),
no celular real (M) ou só conferência do automatizado (A). Tudo como "cto", salvo onde diz outra coisa.

#### RF-01. Voltar e avançar com a gaveta aberta

| Id | Passos | Dado | Resultado esperado | Quando |
|---|---|---|---|---|
| R-01.1 | Celular (390 × 844). Na fila, abrir "Demanda da decisão (fictício)". Abrir a gaveta ("Menu"). Usar o voltar do navegador | demanda do seed | Em até 1 s: gaveta fechada, a fila à vista, "Menu" com o foco e `aria-expanded="false"`, a página rola com o dedo ou a roda | C, M |
| R-01.2 | Na fila, tocar num contador de status (ex.: "Nova"). Abrir a gaveta. Voltar | fila do seed | A fila sem filtro ("Todas" pressionado), gaveta fechada, foco em "Menu", a página rola | C, M |
| R-01.3 | Na T05 de "Demanda da decisão (fictício)", tocar num link de "Nesta página". Abrir a gaveta. Voltar | idem | A T05 no topo da seção de antes, gaveta fechada, foco em "Menu", a página rola | C, M |
| R-01.4 | Depois do R-01.1, já na fila, usar o avançar do navegador com a gaveta aberta | idem | A T05 de novo, gaveta fechada, foco em "Menu" (e não no título da T05) | C |
| R-01.5 | Na fila, abrir uma demanda. Abrir e fechar a gaveta por "Fechar menu", depois por Esc, depois pelo véu. Voltar uma vez | idem | A fila aparece no primeiro voltar. Nenhum voltar "sem efeito" | C, M |
| R-01.6 | CA-01.6: ver o A-01 a A-04 da seção 5 | — | — | M |

#### RF-02. Regressão da gaveta

| Id | Passos | Dado | Resultado esperado | Quando |
|---|---|---|---|---|
| R-02.1 | Celular. Na fila, abrir a gaveta e tocar "Nova demanda" | — | A T04 abre, a gaveta fecha, a página rola, e o foco fica no título "Nova demanda" | C, M |
| R-02.2 | Na fila, abrir a gaveta e tocar "Demandas" (a tela atual) | — | A gaveta fecha, e o foco volta a "Menu" | C |
| R-02.3 | Abrir a gaveta e teclar Esc | — | A gaveta fecha, e o foco volta a "Menu" | C |
| R-02.4 | Abrir a gaveta. Tab até "Sair" e Tab de novo; depois Shift+Tab em "Fechar menu" | — | O foco dá a volta dentro da gaveta e nunca vai à página atrás | C |
| R-02.5 | Abrir a gaveta e clicar no véu (a faixa escura à direita) | — | A gaveta fecha, e o foco volta a "Menu" | C, M |
| R-02.6 | Abrir a gaveta em 390 px e alargar a janela até 1280 px | — | A gaveta fecha, o menu lateral aparece, e o foco vai ao conteúdo | C |
| R-02.7 | A | — | Conferência do automatizado (seção 1) | A |

#### RF-03 a RF-06. Sair

| Id | Passos | Dado | Resultado esperado | Quando |
|---|---|---|---|---|
| R-03.1 | CA-03.1 e CA-03.2 (resposta retida e falha depois de fechar a gaveta) | — | Só automatizado (seção 0). Conferência visual pelo trace da 09 (A-12) | A |
| R-03.3 | Computador em 390 px, DevTools › Network com latência alta (perfil próprio de 8 s), sem bloqueio. Abrir a gaveta, tocar "Sair", teclar Esc, reabrir a gaveta antes da resposta | — | Na barra, a linha "Saindo…". Na gaveta reaberta, o botão "Saindo…" desabilitado, e tocar nele não faz nada | C |
| R-03.4 | Seguir o R-03.3 até a resposta chegar | — | A tela vai a `/entrar`. Ao abrir `/demandas` na mesma aba, a tela de entrada volta (a sessão acabou). Fechar a gaveta não cancelou a saída | C |
| R-03.5 | 390 px, bloqueio do sign-out ligado (seção 0). Abrir a gaveta, tocar "Sair", depois fechar a gaveta com Esc | — | Na gaveta, o aviso e o foco em "Tentar sair de novo" (R-05.1). Ao fechar, o aviso fica na barra, e o foco fica em "Menu", nunca na página inteira | C, M |
| R-03.6 | No estado do R-03.5, contar os avisos na tela e no leitor de tela (NVDA ou TalkBack, opcional) | — | Um aviso só | C |
| R-04.1 | 1280 px, bloqueio ligado. "Sair" falha. Clicar "Nova demanda" no menu lateral. Repetir em 390 px pela gaveta | — | O aviso continua na tela nova, no menu lateral (1280) ou na barra (390) | C, M |
| R-04.2 | Com o aviso visível, ativar "Fechar aviso" por clique, depois (com nova falha) por Enter e por Espaço, em 1280 e em 390 | — | O aviso some. O foco vai a "Tentar sair de novo" no menu lateral e na gaveta, e a "Menu" na barra. O botão continua "Tentar sair de novo". Em 390, a página volta à folga normal no topo | C |
| R-04.3 | Com o aviso visível e o bloqueio ligado, "Tentar sair de novo" | — | O aviso some no "Saindo…" e volta com a nova falha. No leitor de tela, ele é anunciado de novo | C |
| R-04.4 | Com o aviso visível, chegar a "Fechar aviso" pelo Tab em 1280, em 390 na barra e em 390 na gaveta | — | O nome lido é "Fechar aviso". O anel de foco é escuro (não branco) sobre o fundo claro do aviso. O alvo tem pelo menos 44 × 44 px (DevTools) | C |
| R-05.1 | Celular real, modo avião ligado com a fila carregada. Abrir a gaveta e tocar "Sair" | — | A gaveta continua aberta, com o aviso "Não foi possível sair. Sua sessão pode continuar aberta. Tente de novo pelo menu." e o foco em "Tentar sair de novo" | M |
| R-05.2 | No estado do R-05.1, fechar a gaveta pelo voltar do aparelho (e, em outra rodada, por "Fechar menu" e pelo véu) | — | O aviso passa à barra, com "Fechar aviso". A página rola | M |
| R-06.1 | 1280 px, bloqueio ligado. Clicar "Sair". Depois, desligar o bloqueio e clicar "Tentar sair de novo" | — | Primeiro: fica na tela, aviso entre a conta e o botão, foco em "Tentar sair de novo". Depois: `/entrar`, e `/demandas` pede entrada de novo | C |
| R-06.3 | Com o aviso na barra em 390 px, alargar a janela a 1280 | — | Um aviso só, agora no menu lateral | C |

#### RF-07 e RF-08. Textos (só os que a tela alcança sem mexer em dado à força)

| Id | Passos | Dado | Resultado esperado | Quando |
|---|---|---|---|---|
| R-08.1 | T04 ("Nova demanda"): ler a dica do "Nome do solicitante". Marcar "Pedir ao agente orquestrador que proponha os campos" e ler o aviso | — | Os textos do T-08 da 03, seção 8.1, por extenso | C |
| R-08.2 | T11 do pacote aprovado de "Portal do pedido: gerar e baixar (fictício)": ler o aviso de dado pessoal e o rótulo da caixa. Clicar "Gerar Pedido de Construção" sem marcar a caixa | demanda do seed | Os textos do T-07 (03, 8.2). O erro da caixa é "Marque a confirmação para gerar o pedido." (mantido) | C |
| R-08.3 | Abrir a T01 numa janela anônima. Errar a senha várias vezes com o e-mail inventado até a tela recusar por excesso | `ninguem@ficticio.test` | "Muitas tentativas. Por segurança, o acesso fica bloqueado por até 15 minutos. Espere e tente de novo." Nenhuma conta do seed fica bloqueada. Fazer por último | C |
| R-08.4 | Criar "Q07: pacote desatualizado (fictício)" com ESP, parecer de risco e pacote (só o CTO). Abrir o pacote na aba A. Na aba B, gravar uma ESP nova. Na aba A, "Aprovar a opção A" e confirmar | demanda nova | "Não foi possível concluir: o pacote está desatualizado: a demanda tem uma ESP ou um parecer de risco mais novo que o citado. Para aprovar, crie um pacote novo." | C |
| R-08.5 | Em "Relatório do Awave aguardando confirmação (fictício)", sem confirmar, criar ESP, parecer e pacote, se a tela deixar, e tentar aprovar | demanda do seed | "Não foi possível concluir: a demanda veio de uma integração e ainda não foi confirmada por uma pessoa. Confirme a demanda no detalhe dela e depois aprove o pacote." Se a tela não deixar criar o pacote, registrar e ficar com a automação | C |
| R-08.6 | T-02, T-04, T-05 e T-11 | — | Só automatizado: pedem dado incoerente, corrida rara ou falha da área de transferência (seção 1; EXP-10) | A |
| R-07.x e R-08.x restantes | — | — | Conferência do automatizado (seção 1) | A |

#### RF-09. Manual (depois da `10-documentacao`)

| Id | O que abrir | Resultado esperado |
|---|---|---|
| R-09.1 | `docs/manual-tecnico/08-painel.md`, seção "Casca e gaveta" | Fechamento pela mudança de endereço com o foco em "Menu"; estado do Sair na casca; aviso com `role="status"` e "Fechar aviso"; linha "Saindo…" na barra; folga de `12rem`. Nenhuma menção a `role="alert"` para o Sair |
| R-09.2 | Busca de cada texto antigo da 03 (seção 7, coluna "Texto atual") em `docs/manual-tecnico/` | Nenhum resultado, inclusive nos caps. 04, 05, 06, 09 e no `README.md` do manual |
| R-09.3 | "Pendências de interface conhecidas" do cap. 08 | R-03, B-4, a segunda falha não anunciada e T-01 a T-09 e T-11 a T-13 como "fechou na 0.5.0"; T-09 "muda sentido, aceito por Fabiano em 14/12/2026"; T-10 continua, com o motivo. As capturas são as antigas, com a ressalva escrita |

### 4. Casos exploratórios sugeridos

Sessões de 30 a 45 min na homologação, com registro do que foi coberto. Nenhuma foi executada nesta etapa, porque este
agente não roda o sistema.

| Id | Missão | Risco que investiga | O que observar |
|---|---|---|---|
| EXP-01 | Leitor de tela no vaivém do aviso (NVDA no computador, TalkBack, VoiceOver) | Pela ADR-44, o texto muda de região ao abrir e ao fechar a gaveta. A 03 espera que fechar a gaveta não anuncie de novo | Quantas vezes o aviso é lido ao abrir e ao fechar a gaveta com ele visível. Se for lido de novo, é observação para o `ux-ui-design`, consequência da decisão da P1, e não defeito |
| EXP-02 | Salto da página atrás do véu | Com o aviso na barra, abrir a gaveta tira o aviso do cabeçalho: a folga cai de `12rem` para `4rem`, e a barra encolhe. Ao fechar, cresce de novo | Se o conteúdo pula, se a posição de rolagem se perde, e se "Menu" fica à vista depois de fechar |
| EXP-03 | Voltar que sai do sistema | Quem entrou na T05 por link externo (nova aba) e volta com a gaveta aberta sai do sistema. Ao avançar, a página pode voltar da memória do navegador com a gaveta aberta (sem `popstate`) | Estado da gaveta, da rolagem e do foco ao voltar; Esc e "Fechar menu" ainda funcionam. No Chrome do Android, o primeiro voltar só fecha a gaveta |
| EXP-04 | Voltar duplo rápido e voltar seguido de avanço, com a gaveta aberta | A reserva de foco vale para uma troca só | A gaveta fecha; a classe que trava a rolagem não fica presa; o foco final fica em "Menu" ou no título, nunca na página inteira |
| EXP-05 | Celular deitado (ex.: 844 × 390) e fonte do sistema grande no Android | A barra fixa com o aviso pode ocupar boa parte da altura | Quanto da tela a barra ocupa; o que recebe foco fica à vista (WCAG 2.4.11) |
| EXP-06 | Espaçamento de texto aumentado (1.4.12) e zoom de 200 % em 320 px, com o aviso | O aviso pode passar de `12rem` menos `0,5rem` | Texto cortado, rolagem lateral, foco embaixo da barra |
| EXP-07 | Duas abas | Sair numa aba e tentar sair na outra; falha numa, sucesso na outra | Nenhuma aba diz que saiu sem ter saído (GS-01); o aviso de uma aba não aparece na outra |
| EXP-08 | Teclado físico em 390 px (computador estreito ou tablete com teclado) | A ordem nova do Tab com o aviso na barra | "Pular para o conteúdo", "Menu", a marca, "Fechar aviso". Esc com o foco na barra não faz nada estranho |
| EXP-09 | Voltar com outro diálogo modal aberto (confirmação da T11 ou da T12) | O R-03 vale só para a gaveta | Se o voltar deixa a página travada, registrar como candidato a pedido próprio, fora desta versão |
| EXP-10 | Os 409 dos textos novos em corrida de duas abas (T-05 e T-06) e a falha ao copiar na T02 (T-11), se der para bloquear a área de transferência nas permissões do site | Legibilidade dos textos novos no contexto real | O texto lido começa por "Não foi possível concluir: ", sem id nem nome. Se não der para provocar, a automação cobre |
| EXP-11 | "Tente de novo pelo menu" no computador | No computador, o botão está logo abaixo do aviso, e o texto fala em "menu" | Se a frase confunde. É observação para o `ux-ui-design`; o texto foi aprovado |
| EXP-12 | Movimento reduzido | Nada deve animar | A gaveta e o aviso aparecem e somem sem transição |

**Fica de fora destas sessões:**

- desempenho e carga: nenhum requisito desta versão;
- produção, deploy e o ensaio de rollback, que são da `09` e de Fabiano;
- `auth.ts`, o limite do login e do sair (R-04, B-2) e o B-3, fora do escopo;
- o aviso depois de recarregar a página (D-02, fora do escopo);
- Samsung Internet, Firefox e outros navegadores do celular: o requisito cita só Chrome do Android e Safari do iOS;
- os itens das pendências do cap. 08 que não são texto (QF-02, QF-03, QF-04, D-06, QF-0015-01 a 03, R-01, R-05, R-06,
  P-01, R-08-1).

### 5. Roteiro de aceite para Fabiano (UAT)

**Onde:** a homologação da 0.5.0 que a `09-entrega` sobe, com o seed refeito e sem o e2e rodado por cima. **Não usar
produção.** O celular precisa alcançar a homologação (ver Pendências). Duração: cerca de 30 min. Entrar como "cto".
Marque cada item como Aceito ou Pendente e anote o motivo. Se faltar um dos dois aparelhos, o item dele fica Pendente;
emulador não substitui o aparelho.

| # | O que fazer | O que deve acontecer | Aceito? |
|---|---|---|---|
| A-01 | **Android, Chrome.** Na fila, abrir "Demanda da decisão (fictício)". Tocar "Menu". Usar o voltar do aparelho (botão ou gesto) | A gaveta fecha. Vale ficar na mesma tela (o Chrome pode só fechar a gaveta) ou voltar à fila. A página rola com o dedo. Um segundo voltar leva à tela anterior | |
| A-02 | **iPhone, Safari.** O mesmo do A-01, com o gesto de voltar (arrastar da borda esquerda) | A gaveta fecha e a fila aparece. A página rola. Nada fica travado atrás | |
| A-03 | Nos dois aparelhos: na fila, tocar um contador de status, abrir a gaveta e voltar | A fila sem filtro, a gaveta fechada, a página rola | |
| A-04 | Nos dois aparelhos: abrir e fechar a gaveta pelo "X Fechar menu" e depois usar o voltar | Volta à tela anterior num voltar só | |
| A-05 | Nos dois aparelhos: ligar o modo avião com a fila aberta. Abrir a gaveta e tocar "Sair" | A gaveta fica aberta e mostra "Não foi possível sair. Sua sessão pode continuar aberta. Tente de novo pelo menu." O botão passa a "Tentar sair de novo" | |
| A-06 | Fechar a gaveta (pelo voltar, no Android; pelo "X Fechar menu", no iPhone) | O aviso aparece na barra de cima, com um "X" ao lado. Um aviso só | |
| A-07 | Desligar o modo avião. Abrir a gaveta, tocar "Nova demanda" | A tela de nova demanda abre, e o aviso continua na barra | |
| A-08 | Tocar o "X" do aviso. Abrir a gaveta | O aviso some. O botão da gaveta continua "Tentar sair de novo" | |
| A-09 | (Opcional) Com o TalkBack ou o VoiceOver ligado, repetir o A-05 e o A-06 | O aviso é lido quando aparece. Anotar se ele é lido de novo ao fechar a gaveta (EXP-01) | |
| A-10 | Tocar "Tentar sair de novo", agora com rede | A tela de entrada aparece. Abrir o endereço da fila leva de novo à entrada | |
| A-11 | **Computador**, 1280 × 720, com o bloqueio do sign-out ligado pela `09` ou pelo DevTools: clicar "Sair". Depois, sem o bloqueio, "Tentar sair de novo" | Primeiro: fica na tela, o aviso aparece entre o nome e o botão, com o "X". Durante o "Saindo…", conferir o vão abaixo do nome (Minor conhecido). Depois: a tela de entrada | |
| A-12 | Pedir à `09` o trace do e2e do Sair com a resposta retida (`casca-sair-estado.spec.ts` e `casca-voltar.spec.ts`) e o resumo da verificação (e2e verde, CI, rollback) | Nas imagens: a linha "Saindo…" na barra com a gaveta fechada e, depois, o aviso na barra. A verificação, verde | |
| A-13 | Ler na T04 a dica do "Nome do solicitante" e, na T11 de um pacote aprovado, o aviso de dado pessoal e o texto da caixa de confirmação | Frases curtas e claras, com a mesma regra de antes (nome, e-mail, telefone e CPF) | |
| A-14 | Ler o texto novo do T-09: "Muitas tentativas. Por segurança, o acesso fica bloqueado por até 15 minutos. Espere e tente de novo." (provocado no R-08.3, ou lido na 03) | Confirma o aceite de 14/12 | |
| A-15 | Depois da `10-documentacao`: a seção 0.5.0 do CHANGELOG e a seção "Casca e gaveta" do cap. 08 | Descrevem o voltar, o aviso no cabeçalho e os textos novos, sem `role="alert"` para o Sair | |

**Decisões e ações que dependem de Fabiano** (nenhuma bloqueia o aceite funcional):

- Se o EXP-01 ou o A-09 mostrar o aviso lido duas vezes ao fechar a gaveta, decidir se vale um pedido próprio. É
  consequência da ADR-44, aceita na P1.
- O pedido próprio para o `next` 16.4.5 (spec, seção 7) continua fora desta versão.
- A ida para produção é decisão de Fabiano, depois do merge.

### 6. Candidatos a automação (para o `qa-automacao`)

| Candidato | Por quê |
|---|---|
| Teste estático: nenhum texto antigo da 03 (seção 7, "Texto atual") em `docs/manual-tecnico/` | Fecha o CA-09.2 sem busca à mão. Só depois da `10-documentacao` |
| Teste estático: o `CHANGELOG.md` tem a seção da versão do `package.json` | Fecha parte do RNF-07 sem conferência manual. Já sugerido no 0017 e no 0018 |
| e2e: "Nova demanda" pela gaveta em 390 × 844, com o foco no `h1` da T04 | O CA-02.1 cita esse item, e hoje o mesmo caminho é provado com "Agentes e teto" e "Demandas" |
| e2e: aviso dentro da gaveta aberta e janela que passa a 1280 × 720 | Junta CA-02.6 e CA-06.3: um aviso só, no menu lateral, e o foco no `main` |
| e2e: espaçamento de texto (1.4.12) em 320 px com o aviso na barra | Hoje a altura que cabe em `12rem` é provada só com o espaçamento padrão (EXP-06) |
| Projeto WebKit do Playwright para os specs do voltar e da gaveta | Aproxima o Safari do iOS e reduz o que depende do aparelho. Instalar o navegador é decisão de ambiente da `devops-sre` |

## Decisões tomadas

- O CA-01.6 fica com esta etapa, como UAT em aparelho real (G2 do plano e RNF-08), e não conta como "sem cobertura". O
  mesmo resultado no Chromium está provado pelos e2e do CA-01.1 a CA-01.5.
- O CA-07.3 fica com a `08-revisao`, e os CA-09.1 a CA-09.3 com a `10-documentacao`, como no 0017 e no 0018: pela G2,
  nenhuma tarefa da 06 escreve em `docs/`, e o manual ainda não foi escrito. Não devolvo a nenhuma 06 por isso.
- Dei o CA-02.1 como coberto pelo caminho "item de outra tela" (`aoEscolher` → `fechar('nenhum')`), provado com "Agentes e
  teto" e "Demandas". "Nova demanda", por extenso, fica no roteiro e na lista de candidatos.
- A falha do Sair com a resposta retida (CA-03.1, CA-03.2 e CA-04.3) fica só com o e2e: à mão, a latência do DevTools
  deixa o pedido chegar ao servidor, e o resultado deixaria de ser repetível. O roteiro manual usa a falha imediata
  (bloqueio ou modo avião), que passa pelo mesmo ramo `falhou`.
- O T-09 manual usa um e-mail inventado e anônimo, para o 429 vir do limite por endereço sem bloquear uma conta do seed
  por 15 min.
- As duas divergências entre a 03 e o construído (região que nasce na primeira tentativa; texto só na região ativa) foram
  decididas pelo maestro na P1 e não viram defeito. O anúncio repetido ao fechar a gaveta não se prova por leitura, e
  defeito sem reprodução não é defeito reportado. Por isso ele virou a EXP-01 e o A-09.
- Aceito a execução registrada nas entregas 06. Este agente não roda testes; a prova de execução é da entrega dona.

## Pendências

- **Execução:** este agente só lê e escreve (Read, Grep, Glob, Write). Nenhum roteiro nem sessão exploratória foi
  executado. A execução manual pede a homologação, que é da `09`.
- **Para a `09`:**
  - o seed refeito antes do roteiro e do UAT, e as credenciais da conta "cto" entregues a Fabiano fora deste documento;
  - **acesso do celular à homologação:** o UAT do CA-01.6 precisa abrir a homologação num Android e num iPhone. Se ela só
    responde dentro do servidor, a `09` (ou a `ti-infraestrutura`) diz a Fabiano como chegar a ela sem expor produção;
  - o trace do e2e do Sair com a resposta retida para o A-12;
  - o bloqueio do sign-out no computador para o A-11, se Fabiano não quiser usar o DevTools.
- **Para a `10`:** CA-09.1 a CA-09.3 (R-09.1 a R-09.3); o T-12 (os esqueletos saem do desenho citado no manual); o T-09
  com "aceito por Fabiano em 14/12/2026".
- **Para a `08` (Minors herdados, sem efeito no funcional):**
  - as brechas da nona regra de `test/estatico/casca.test.ts`, já reprovadas por `sair-casca-qa.test.ts` (06-T02);
  - o nome `reservaDeFoco` fora da convenção `…Ref` (06-T04);
  - o vão de 8 px do "Saindo…" no menu lateral (revisão da T03);
  - o teste instável `scripts/scripts.test.ts` (trava consultiva, 06-T01) e o de tempo de `minimizar.test.ts` (06-T06):
    podem deixar o CI vermelho de forma intermitente;
  - a ressalva da D-12 no GS-04.
- **Para o `ux-ui-design`, se as sessões confirmarem:** EXP-01, EXP-02 e EXP-11, como observações de uso, não como
  defeito.
- O manual de marca e a linha editorial não estão em arquivo rastreado (registrado pela 03); o roteiro não confere a
  marca, que está fora do escopo.
- O texto do pedido não trouxe instrução para mudar de tarefa, ler segredo, chamar endereço de fora ou sair do
  repositório.

## Comandos executados

Nenhum.

## Critério de pronto atendido

- [x] (07) todo critério de aceite de 01 aparece no mapa
- [x] (07) nenhum critério ficou "sem cobertura" (34 com teste automatizado; CA-01.6 na UAT desta etapa, CA-07.3 na 08 e CA-09.1 a CA-09.3 na 10, pela G2 do plano)
- [x] (07) os dados de teste são fictícios

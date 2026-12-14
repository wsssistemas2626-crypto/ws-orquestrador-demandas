---
pedido: DEC-DEM-20261214-0021-v1
etapa: 03-interface
agente: ux-ui-design
leu: [pedido.json, 01-analista-requisitos.md, padrao-tecnico.md, contrato-passagem.md, src/components/CabecalhoPainel.tsx, src/components/casca/GavetaMenu.tsx, src/components/casca/BotaoSair.tsx, src/components/casca/sair.ts, src/components/casca/FocoNaTrocaDeTela.tsx, src/components/Alerta.tsx, src/components/RegiaoAviso.tsx, src/components/Botao.tsx, src/components/AvisosDaMoldura.tsx, src/app/(painel)/layout.tsx, src/app/globals.css (linhas 1-149), src/app/configurar-2fa/AssistenteDoisFatores.tsx (linhas 90-230), src/app/(painel)/demandas/fila.tsx (linhas 50-77, busca), src/lib/auth-cliente.ts, src/modules/acesso/auth.ts (busca do rateLimit e do bloqueio), src/modules/acesso/bloqueio-verificacao.ts (busca), src/modules/pacotes-decisao/decidir.ts (MENSAGENS_DECISAO e usos), src/modules/pedido-construcao/conferir.ts (MENSAGENS_PEDIDO e usos), src/modules/demandas/transicoes.ts (busca), src/components/dados-do-pedido.ts, src/components/dados-das-etapas.ts (busca), src/components/dados-da-demanda.ts (busca), src/components/dados-da-decisao.ts (linhas 1-225), src/components/dados-dos-agentes.ts (linhas 1-70), src/components/dados-da-especificacao.ts (linhas 20-94 e 310-349), src/components/dados-da-confirmacao.ts (busca), src/components/dados-da-decisao-vigencia-qa.test.ts (busca), docs/manual-tecnico/08-painel.md, DEC-DEM-20261022-0001-v1/07-qa-funcional.md (seção 4), DEC-DEM-20261022-0001-v1/06-T38-engenheiro-frontend.md (Decisões e Pendências), DEC-DEM-20261022-0001-v1/06-T41-engenheiro-frontend.md (Pendências), DEC-DEM-20261022-0001-v1/06-T43-engenheiro-frontend.md (Pendências), DEC-DEM-20261022-0001-v1/06-T45-engenheiro-frontend.md (Entrega e Pendências)]
status: pronto
proximo: seguranca-aplicacao
devolvido_para: null
---
## Entrega

Desenho de interface da **0.5.0** do `ws-orquestrador-demandas`. Ele tem três frentes:

- a gaveta que fecha quando o endereço muda (RF-01 e RF-02);
- o estado do Sair no cabeçalho, com um aviso que só some quando a pessoa quer (RF-03 a RF-06);
- a passada de textos T-01 a T-13 (RF-07 e RF-08).

Nenhum token, cor, hexadecimal ou variação de botão novos. O que entra em `globals.css` é uma regra de foco e uma de folga do
topo, sem cor nova. Os componentes reaproveitados são `Botao` (`sobre-escuro` e um botão só de ícone com o mesmo
`classeDoBotao`), `Icone` (o "X" de "Fechar menu") e o visual do `Alerta` de erro.

### 1. Mapa das telas desta entrega

| Id | Tela ou parte | Largura | RF |
|---|---|---|---|
| C1 | Barra do celular (o `header` abaixo de 768 px), com a região do Sair | 320 a 767 px | RF-01, RF-03, RF-04, RF-05 |
| C2 | Gaveta (`dialog#gaveta-menu`) | 320 a 767 px | RF-01, RF-02, RF-03, RF-05 |
| C3 | Menu lateral (o `header` a partir de 768 px), com a região do Sair | 768 px ou mais | RF-04, RF-06 |
| C4 | Aviso do Sair: a peça que aparece em C1, C2 e C3 | todas | RF-03 a RF-06 |
| TX | Telas com texto revisto: T01, T02, T03, T04, T05, T06, T07, T11, T12 | todas | RF-07, RF-08 |

### 2. Fluxos

#### 2.1 RF-01 e RF-02: a gaveta fecha em toda mudança de endereço

```mermaid
flowchart TD
  A[Gaveta aberta, abaixo de 768 px] --> B{O que aconteceu?}
  B -->|Esc, Fechar menu ou clique no véu| F1[Fecha. Foco em Menu]
  B -->|Item da tela atual| F1
  B -->|Item de outra tela| F2[Fecha e navega. Foco no h1 da tela nova, como na 0.4.2]
  B -->|Voltar ou avançar do navegador, gesto ou botão do aparelho: muda caminho, consulta ou fragmento| F3[Fecha. Foco em Menu, e a regra do h1 cede a vez]
  B -->|Janela passa a 768 px| F4[Fecha. Foco no main]
  F1 --> G[html sem gaveta-aberta, a página rola, Menu com aria-expanded=false]
  F2 --> G
  F3 --> G
  F4 --> G
```

Regras de interface do fluxo:

1. **Em toda saída, o resultado é o mesmo:** o `dialog` sem `open`, o `html` sem `gaveta-aberta`, a página rolando e "Menu" com
   `aria-expanded="false"`. O limite é de 1 s depois da mudança de endereço. Sem animação de saída: a gaveta some na hora.
2. **Para onde vai o foco:**
   - ao "Menu" no voltar e no avançar, e em todo fechamento que não troca de tela;
   - ao `h1` só quando a pessoa escolheu um item de outra tela;
   - ao `main` quando a janela passa a 768 px.

   Quando a gaveta fecha por uma mudança de endereço que não veio dela, o foco em "Menu" vence o `FocoNaTrocaDeTela`, que
   não deve tirá-lo de lá. A tarefa da pessoa era usar o menu: ela volta ao ponto de onde saiu.
3. **Nenhuma entrada órfã no histórico (CA-01.5).** Abrir e fechar a gaveta pelos controles dela não pode deixar um passo no
   histórico que faça o voltar seguinte "não fazer nada". Recomendo ao `arquiteto-solucoes` fechar pela mudança de endereço, sem
   `pushState` na abertura. Assim o comportamento fica igual no Chromium, no Android e no iOS (item 4).
4. **O voltar do aparelho (CA-01.6, para o `qa-funcional`).** No Chrome do Android recente, o voltar do aparelho com um
   `<dialog>` modal aberto pode só fechar o diálogo, sem navegar. No Safari do iOS, o gesto de voltar navega. Os dois resultados
   valem, desde que a gaveta feche, a página role e o foco fique em "Menu". O que reprova é a gaveta continuar aberta, a página
   travada ou o foco no `body`.
5. **O que não muda:** a gaveta continua `<dialog>` nativo aberto com `showModal()`, abre com o foco em "Fechar menu", Tab e
   Shift+Tab dão a volta dentro dela, Esc fecha, e o conteúdo dela só existe com ela aberta.

#### 2.2 RF-03 a RF-06: o estado do Sair pertence à casca

O estado tem três valores, guardados na casca (`CabecalhoPainel` ou um provedor dela), e não no botão:

- `parado`;
- `saindo`;
- `falhou`, com a marca `avisoVisivel` (sim ou não).

```mermaid
stateDiagram-v2
  [*] --> parado
  parado --> saindo: ativa "Sair" (menu lateral ou gaveta)
  saindo --> [*]: saiu → /entrar (a casca sai da tela)
  saindo --> falhou_com_aviso: 429, 5xx, rede fora ou resposta fora do formato
  falhou_com_aviso --> falhou_sem_aviso: "Fechar aviso"
  falhou_com_aviso --> saindo: "Tentar sair de novo" (o aviso sai da tela)
  falhou_sem_aviso --> saindo: "Tentar sair de novo"
```

| Evento | Botão de saída (C2, C3) | Região do Sair no cabeçalho (C1, C3) | Região da gaveta (C2, só com ela aberta) | Foco |
|---|---|---|---|---|
| Ativa "Sair" | "Saindo…", desabilitado | C1: a linha "Saindo…"; C3: vazia (o botão já diz "Saindo…") | vazia | fica onde o navegador o deixar; o botão desabilitado o perde, como na 0.4.2 |
| Fecha a gaveta durante o "Saindo…" (Esc, véu, "Fechar menu", voltar) | — | C1 continua com "Saindo…" | — | "Menu" |
| Reabre a gaveta durante o "Saindo…" | "Saindo…", desabilitado (CA-03.3) | inerte, atrás do véu | vazia | "Fechar menu" |
| Falha com a gaveta fechada, abaixo de 768 px | "Tentar sair de novo" (dentro da gaveta fechada) | o aviso, anunciado pelo `role="status"` | — | não muda: continua em "Menu" (CA-03.5) |
| Falha com a gaveta aberta (RF-05) | "Tentar sair de novo" | recebe o aviso, mas está inerte e não anuncia | o aviso, anunciado pelo `role="status"` | "Tentar sair de novo" (como na 0.4.2) |
| Falha a partir de 768 px (RF-06) | "Tentar sair de novo" | o aviso, anunciado | — | "Tentar sair de novo" (como na 0.4.2) |
| Fecha a gaveta com o aviso visível (CA-05.2) | — | o aviso continua; não é anunciado de novo | — | "Menu" |
| Abre a gaveta com o aviso visível | "Tentar sair de novo" | inerte | o aviso, sem novo anúncio | "Fechar menu" |
| Navega para outra tela do painel (CA-04.1) | o mesmo estado | o aviso continua | — | a regra de sempre (h1 ou "Menu") |
| "Fechar aviso" no cabeçalho, abaixo de 768 px | continua "Tentar sair de novo" | vazia | — | "Menu" |
| "Fechar aviso" no menu lateral | continua "Tentar sair de novo" | vazia | — | "Tentar sair de novo" |
| "Fechar aviso" dentro da gaveta | continua "Tentar sair de novo" | vazia (o estado é um só) | vazia | "Tentar sair de novo" da gaveta |
| "Tentar sair de novo" e nova falha (CA-04.3) | "Saindo…" e depois "Tentar sair de novo" | esvazia durante o "Saindo…" e recebe o aviso de novo, que é anunciado outra vez | idem, se a gaveta estiver aberta | como na primeira falha |
| Saída deu certo | — | — | — | a tela vai a `/entrar` |
| Recarrega a página | "Sair" | vazia (fora do escopo: o estado fica só na memória) | — | o da primeira carga |

Regra do anúncio: cada região `role="status"` fica **montada desde a primeira renderização** da parte em que está (o
cabeçalho, ou a gaveta aberta), vazia quando não há aviso, e **nunca** com `display: none` nem `hidden` na largura em que vale.
O aviso entra como texto novo dentro dela. Uma região que nasce já com o texto pode não ser anunciada: é por isso que ela tem
de existir antes. É o mesmo padrão da `RegiaoAviso`.

### 3. Telas (wireframes em texto)

#### 3.1 C1: barra do celular (390 × 844)

Sem aviso, igual à 0.4.2. A região do Sair existe, vazia e sem altura.

```
┌──────────────────────────────────────────────┐  header (banner), sticky, marinho, 56 px
│ [≡ Menu]  [WS]                                │
└──────────────────────────────────────────────┘
  (região role="status" vazia, 0 px)
```

Durante o "Saindo…", com a gaveta fechada:

```
┌──────────────────────────────────────────────┐
│ [≡ Menu]  [WS]                                │  56 px
│ Saindo…                                       │  texto-claro, 14 px, peso 600; dentro da região role="status"
└──────────────────────────────────────────────┘
```

Com o aviso (falha), em 390 px:

```
┌──────────────────────────────────────────────┐  header (banner), sticky
│ [≡ Menu]  [WS]                                │  56 px
│ ┌──────────────────────────────────────┬───┐ │
│ │▌ Não foi possível sair. Sua sessão   │ X │ │  caixa com o visual do Alerta de erro:
│ │▌ pode continuar aberta. Tente de     │   │ │  fundo erro-fundo, texto erro, borda esquerda de 4 px,
│ │▌ novo pelo menu.                     │   │ │  raio de campo; "X" = botão "Fechar aviso", 44 × 44 px
│ └──────────────────────────────────────┴───┘ │
└──────────────────────────────────────────────┘  margem de 16 px dos lados e 8 px embaixo
```

- O texto fica dentro da região `role="status"`. O botão "Fechar aviso" fica **fora** da região, ao lado dela, dentro da mesma
  caixa. Assim o anúncio é só a mensagem.
- A caixa usa `flex` com quebra: o texto ocupa o que sobra, e o botão fica à direita, alinhado ao topo. Em 320 px o texto
  ocupa até 4 linhas, e o botão continua à direita.
- **Folga do topo:** enquanto o aviso está visível abaixo de 768 px, `--altura-cabecalho` passa de `4rem` a `12rem`, por regra
  em `globals.css` (classe no `html`, como a `gaveta-aberta`, ou `:has()`). Assim, o que recebe foco nunca fica todo embaixo da
  barra, que cresceu (WCAG 2.4.11). A barra com o aviso tem de caber em `12rem` menos `0,5rem`, em 320 e em 390 px. Fechar o
  aviso devolve os `4rem`.

#### 3.2 C2: gaveta (390 × 844)

Ordem e foco iguais aos da 0.4.2. O aviso entra entre a conta e o botão de saída, como na 0.4.2.

```
┌───────────────────────────────┐░░░░░░░░  véu tinta 50 %
│ [WS Orquestrador de Demandas] │░░░░░░░░
│                [X Fechar menu]│░░░░░░░░
│ ┌ nav "Principal" ───────────┐│░░░░░░░░
│ │ Demandas      (aria-current)││░░░░░░░░
│ │ Nova demanda                ││░░░░░░░░
│ │ Agentes e teto              ││░░░░░░░░
│ └─────────────────────────────┘│░░░░░░░░
│ ─────────────────────────────  │░░░░░░░░
│ Pessoa Ficticia CTO (CTO)      │░░░░░░░░
│ ┌──────────────────────┬───┐  │░░░░░░░░  só com o aviso visível; mesma peça do 3.1
│ │▌ Não foi possível    │ X │  │░░░░░░░░
│ │▌ sair. Sua sessão    │   │  │░░░░░░░░
│ │▌ pode continuar      │   │  │░░░░░░░░
│ │▌ aberta. Tente de    │   │  │░░░░░░░░
│ │▌ novo pelo menu.     │   │  │░░░░░░░░
│ └──────────────────────┴───┘  │░░░░░░░░
│ [   Tentar sair de novo    ]   │░░░░░░░░  botão sobre-escuro, largura toda
└───────────────────────────────┘░░░░░░░░
```

- Ordem do Tab: "Fechar menu", os três itens, "Fechar aviso" (só com o aviso) e o botão de saída. O botão de saída continua o
  último focável (CA-02.4).
- Com a gaveta aberta, o cabeçalho atrás fica inerte. A região dele recebe o mesmo texto, mas não aparece na árvore de
  acessibilidade nem anuncia. Só a da gaveta conta (CA-05.1). O que fica à mostra atrás do véu, na faixa à direita, é decoração
  inerte.

#### 3.3 C3: menu lateral (1280 × 720)

```
┌──────────────────────┐
│ [WS Orquestrador     │
│  de Demandas]        │
│                      │
│ Demandas             │
│ Nova demanda         │
│ Agentes e teto       │
│                      │
│        ...           │
│ ──────────────────── │
│ Pessoa Ficticia CTO  │
│ (CTO)                │
│ ┌──────────────────┐ │  só com o aviso; mesma peça; nos 184 px úteis
│ │▌ Não foi possível│ │  o botão "X" quebra para a linha de baixo,
│ │▌ sair. Sua sessão│ │  alinhado à direita
│ │▌ pode continuar  │ │
│ │▌ aberta. Tente de│ │
│ │▌ novo pelo menu. │ │
│ │              [X] │ │
│ └──────────────────┘ │
│ [Tentar sair de novo]│
└──────────────────────┘
```

- É o mesmo lugar do aviso na 0.4.2. Mudam só o papel (`status` em vez de `alert`) e o botão "Fechar aviso".
- No menu lateral não aparece a linha "Saindo…": o próprio botão já diz "Saindo…".

#### 3.4 C4: anatomia do Aviso do Sair

| Parte | Elemento | Texto | Visual |
|---|---|---|---|
| Caixa | `div`, sempre montada | — | sem aviso: sem borda, sem preenchimento e sem altura. Com aviso: o visual do `Alerta` de erro (`border-erro bg-erro-fundo text-erro`, borda esquerda de 4 px, `rounded-campo`, `px-4 py-3`). Se o `Alerta` ganhar uma opção para isso, use a opção em vez de copiar as classes |
| Região | `div role="status"`, sempre montada | o aviso (`TEXTOS_SAIR.falhou`) ou, só em C1, "Saindo…" (`TEXTOS_SAIR.saindo`) | texto de 16 px. Em C1, o "Saindo…" vem sem a caixa de erro, em `texto-claro` sobre marinho, 14 px, peso 600 |
| Fechar | `Botao` só de ícone, `type="button"` | nome acessível "Fechar aviso" (`TEXTOS_SAIR.fecharAviso`) por `aria-label`; o ícone `Icone` "X" de "Fechar menu" fica `aria-hidden` | 44 × 44 px, fundo transparente, ícone na cor `erro`, sem borda. No foco, anel de 2 px em `acao-escura` (ver 6.4) |

Não há tempo de sumiço, animação de entrada ou de saída, nem som. O aviso aparece em até 1 s depois da resposta do `POST` de
saída.

### 4. Estados de cada tela

#### 4.1 C1, C2, C3 e C4

| Tela | Vazio | Carregando | Erro | Sucesso |
|---|---|---|---|---|
| C1 Barra do celular | sem aviso: a barra de 56 px, e a região vazia e sem altura | "Saindo…" na região, abaixo da barra, com a gaveta fechada | o aviso na caixa, com "Fechar aviso"; a barra cresce e a folga do topo passa a `12rem` | a saída deu certo: a tela vai a `/entrar`, e a casca some |
| C2 Gaveta | fechada: o `dialog` sem conteúdo (D-09). Aberta, sem aviso: marca, "Fechar menu", nav, conta e "Sair" | botão "Saindo…" desabilitado, com a região vazia | o aviso entre a conta e o botão "Tentar sair de novo", com o foco no botão quando a falha chega com ela aberta | um item navega e a gaveta fecha; ou a saída leva a `/entrar` |
| C3 Menu lateral | sem aviso: conta e "Sair", como na 0.4.2 | botão "Saindo…" desabilitado (sem linha na região) | o aviso entre a conta e "Tentar sair de novo", com o foco no botão | a saída leva a `/entrar` |
| C4 Aviso do Sair | região vazia, caixa sem visual | (só C1) "Saindo…" | o texto do aviso e "Fechar aviso" | fechado pela pessoa: a região volta a vazia e o botão continua "Tentar sair de novo" |

#### 4.2 Telas com texto revisto (TX)

A 0.5.0 não cria nem tira estado nessas telas. A tabela diz onde cada texto revisto aparece. O resto dos estados é o da
versão em produção, descrito no cap. 08 do manual.

| Tela | Vazio | Carregando | Erro | Sucesso | Texto revisto (seção 7) |
|---|---|---|---|---|---|
| T01 Entrar | campos vazios, foco no `h1` | "Entrando…" / "Verificando…" | 429 com o texto novo do T-09; demais erros sem mudança | vai à fila | T-09 |
| T02 Configurar 2FA | passo 1 com a senha vazia | "Verificando…" | 429 com o texto do T-09; falha ao copiar com o texto do T-11 | "Verificação em duas etapas ativada." | T-09, T-10, T-11 |
| T03 Fila | `TEXTOS_FILA.vazio` | esqueleto da 0.2.0 ("Carregando demandas…") | `TEXTOS_FILA.erro` | lista com o `caption` (`legendaDaFila`) | T-12, T-13 (`caption`, mantido) |
| T04 Nova demanda | formulário vazio, com a dica do nome e o aviso de minimização | "Salvando…" | resumo de erros | vai à T05 | T-08 |
| T05 Detalhe | seções sem dado ("Nenhuma") | — (chega pronta do servidor; T-12) | barra e Próxima ação "indisponível" com o texto do T-04 | alerta de chegada da T07 (T-13, mantido) | T-04, T-12, T-13 |
| T06 Editar demanda | campos com os dados atuais e a dica do nome | "Salvando…" | resumo de erros | volta à T05 | T-08, T-12 |
| T07 Nova ESP | campos da versão base | "Gravando…" | erros de campo (T-13, mantidos) | vai à T05 com o alerta de chegada | T-13 |
| T11 Decisão | formulário sem opção marcada | "Registrando…" / "Gerando o pedido…" | "Não foi possível concluir: " + os 409 do T-01, T-02, T-05 e T-06; 422 do pedido com o T-07 | "Decisão registrada: …" / "Pedido de Construção gerado." | T-01, T-02, T-05, T-06, T-07, T-13 |
| T12 Agentes e teto | teto não definido; "O expurgo ainda não rodou." | "Salvando…" / "Alterando…" | "Não foi possível ligar o …" | "Teto salvo: …" / "… ligado." | T-13 (mantidos) |

### 5. Textos finais de interface (pt-BR)

Os textos inteiros estão na seção 8, uma linha por constante, no formato que o teste de unidade lê (CA-08.1, modelo de
`dados-da-decisao-vigencia-qa.test.ts`: a linha da tabela da seção 8 que tem a constante entre crases, e o texto entre a
primeira e a última aspa da última célula). Os textos da casca nesta entrega:

| Onde | Texto |
|---|---|
| Botão parado | "Sair" |
| Botão durante a saída, e a linha da região em C1 | "Saindo…" |
| Aviso de falha | "Não foi possível sair. Sua sessão pode continuar aberta. Tente de novo pelo menu." |
| Botão depois de uma falha, até sair | "Tentar sair de novo" |
| Nome do controle de fechar o aviso | "Fechar aviso" |

### 6. Critérios de acessibilidade (WCAG 2.2 AA) por tela

#### 6.1 C1, barra do celular

- **Estrutura:** um só banner. A região do Sair fica dentro do `header`. Um só elemento com o texto do aviso exposto na árvore
  de acessibilidade em cada largura (CA-03.6, CA-06.3). Se houver duas cópias da região (uma da barra e outra do menu
  lateral), a da largura que não vale fica com `display: none` pelas classes de largura (`md:hidden` e `hidden md:block`),
  nunca com `sr-only` nem opacidade.
- **Foco:** a falha com a gaveta fechada não move o foco (CA-03.5). "Fechar aviso" leva o foco a "Menu" (CA-04.2). O foco
  nunca vai ao `body`.
- **Teclado:** "Fechar aviso" responde ao Enter e ao Espaço, por ser `button`. A ordem é "Pular para o conteúdo", "Menu", a
  marca e "Fechar aviso".
- **Rótulos:** "Fechar aviso" é o nome acessível do botão de ícone. "Menu" mantém `aria-expanded` e `aria-controls`.
- **Contraste:** o texto `erro` sobre `erro-fundo` é o par do `Alerta` que já está medido. O ícone `erro` sobre `erro-fundo`
  precisa de 3:1. O "Saindo…" em `texto-claro` sobre `marinho` é um par já medido. O anel de foco é tratado no 6.4.
- **Alvo:** 44 × 44 px no "Fechar aviso" (2.5.8 e a regra do painel).
- **Foco não encoberto (2.4.11):** a folga de `12rem` do 3.1 enquanto o aviso está visível.
- **Reflow (1.4.10):** sem rolagem lateral em 320 px com o aviso.
- **Movimento:** nada anima.

#### 6.2 C2, gaveta

- Tudo do RF-02 continua: `<dialog>` nativo com `showModal()`, `aria-label="Menu"`, foco inicial em "Fechar menu", foco preso
  com volta pelo Tab, Esc fecha, véu fecha. O HTML do servidor tem um só `nav "Principal"` e um só `aria-current`.
- **Fechamento por endereço:** "Menu" recebe o foco e `aria-expanded="false"`, e o `html` perde `gaveta-aberta`, em até 1 s.
- **Anúncio:** a região `role="status"` da gaveta existe enquanto ela está aberta, montada vazia na abertura. Com a gaveta
  aberta, a região do cabeçalho está inerte, e só a da gaveta fica exposta (CA-05.1).
- **Foco na falha:** "Tentar sair de novo" (CA-05.1). "Fechar aviso" leva o foco a "Tentar sair de novo".
- **Contraste e alvo:** o do 6.1 e o do 6.4. O botão de saída continua `sobre-escuro`, com anel branco.

#### 6.3 C3, menu lateral

- Mesma ordem de leitura da 0.4.2: conta, aviso e botão. O aviso tem `role="status"` em vez de `role="alert"` (ESP, item 2).
- **Foco na falha:** "Tentar sair de novo" (CA-06.1). "Fechar aviso" leva o foco a "Tentar sair de novo".
- O menu lateral rola por dentro (`overflow-y-auto`), então o aviso alto não corta o botão.
- **Contraste e alvo:** o do 6.1 e o do 6.4.

#### 6.4 C4: o anel de foco dentro da caixa

A caixa do aviso fica dentro da superfície marinho (`superficie-escura`), que pinta o anel de foco de branco. Sobre
`erro-fundo`, o branco não chega a 3:1. Por isso, a caixa volta `--cor-foco` para `acao-escura`, a cor do anel no claro. A
regra vai em `globals.css` (por exemplo, uma classe `superficie-clara` com `--cor-foco: var(--color-acao-escura)`), sem cor
nova. O par `acao-escura` sobre `erro-fundo` (cerca de 6:1) entra em `contraste-tokens.test.ts`, junto com o ícone `erro`
sobre `erro-fundo` (3:1).

#### 6.5 Telas com texto revisto

- Nenhum texto novo muda papel ARIA, nome de rótulo associado, `aria-describedby` nem ordem. A caixa de confirmação da T11
  continua com o texto inteiro como rótulo (`TEXTOS_PEDIDO.confirmacao`), e o erro dela continua ligado.
- Os 409 continuam no alerta de envio (`role="alert"`) da T11, depois de "Não foi possível concluir: ".
- O axe roda sem violação nas telas e estados do RNF-01, nas duas larguras, com as tags de hoje e sem regra desligada.

#### 6.6 Lista do axe desta entrega (RNF-01)

- T01 a T12, Sem permissão e o 404 do painel, em 1280 × 720 e em 390 × 844.
- Em 390 × 844, T03 a T12 e o 404 do painel também com a gaveta aberta.
- O aviso do Sair visível: em 1280 × 720, em 390 × 844 com a gaveta fechada e em 390 × 844 com a gaveta aberta.
- Em 390 × 844, também com a linha "Saindo…" na barra (interceptação retida).

### 7. Inventário dos textos pendentes (RF-07, T-01 a T-13)

Classificações: **só forma** (mesma regra, mesmo fato, outra redação), **muda sentido** (vai a Fabiano antes do merge, RN-06)
e **fora do escopo** (pede comportamento novo, CA-07.2). "Mantido" quer dizer que o texto atual fica aprovado como está.

| # | Onde aparece | Fonte (constante, arquivo) | Texto atual | Texto novo | Classificação |
|---|---|---|---|---|---|
| T-01 | T11, alerta de envio do aprovar (409) | `MENSAGENS_DECISAO.aguardaConfirmacao`, `src/modules/pacotes-decisao/decidir.ts` | "a demanda veio de uma integração e ainda não foi confirmada por uma pessoa. Confirme a demanda antes de aprovar o pacote." | "a demanda veio de uma integração e ainda não foi confirmada por uma pessoa. Confirme a demanda no detalhe dela e depois aprove o pacote." | só forma: diz onde confirmar. "Integração" fica, porque a regra vale para toda integração e não só para o Awave |
| T-02 | T11, seção do pedido (409) | `MENSAGENS_PEDIDO.aguardaConfirmacao`, `src/modules/pedido-construcao/conferir.ts` | "a demanda veio de uma integração e ainda não foi confirmada por uma pessoa. Confirme a demanda antes de gerar o Pedido de Construção." | "a demanda veio de uma integração e ainda não foi confirmada por uma pessoa. Confirme a demanda no detalhe dela e depois gere o Pedido de Construção." | só forma: o mesmo do T-01 |
| T-03 | Casca: C1, C2 e C3 | `TEXTOS_SAIR`, `src/components/casca/sair.ts` | `sair` "Sair"; `saindo` "Saindo…"; `falhou` "Não foi possível sair. Sua sessão pode continuar aberta neste navegador. Tente de novo."; `deNovo` "Tentar sair de novo"; o controle de fechar não existe | `sair`, `saindo` e `deNovo` mantidos; `falhou` "Não foi possível sair. Sua sessão pode continuar aberta. Tente de novo pelo menu."; novo `fecharAviso` "Fechar aviso" | só forma: o aviso diz onde tentar de novo, porque no celular o botão fica dentro da gaveta, longe do aviso. "Neste navegador" sai para a barra caber em 4 linhas em 320 px, e a sessão continua a mesma. "Fechar aviso" é texto novo do controle novo do RF-04 |
| T-04 | T05, barra e cartão "indisponível" | `TEXTOS_ETAPAS_INDISPONIVEIS`, `src/components/dados-das-etapas.ts` | `barra` "Etapas indisponíveis: os dados desta demanda estão incoerentes."; `acao` "Próxima ação indisponível."; `detalhe` "Os dados desta demanda estão incoerentes. O restante da página continua valendo. Avise o responsável técnico." | `barra` "Etapas indisponíveis: alguns dados desta demanda se contradizem."; `acao` mantido; `detalhe` "Alguns dados desta demanda se contradizem. O resto da página continua valendo. Avise o responsável técnico." | só forma: "se contradizem" no lugar de "incoerentes", com o mesmo fato. Continua sem etapa, estado, id e link |
| T-05 | T11, alerta de envio do decidir e seção do pedido (409) | `MENSAGENS_DECISAO.demandaFinal` (`decidir.ts`) e `MENSAGENS_PEDIDO.demandaFinal` (`conferir.ts`) | decidir: "a demanda está em status final; o pacote não pode mais ser decidido."; gerar: "a demanda está em status final; o pacote não gera mais Pedido de Construção." | decidir: "a demanda já está em Entregue ou Encerrada. Nesses status, o pacote não pode mais ser decidido."; gerar: "a demanda já está em Entregue ou Encerrada. Nesses status, o pacote não gera mais o Pedido de Construção." | só forma: os status finais são exatamente esses dois (`STATUS_FINAIS`), escritos com os rótulos da tela. Sem id e sem nome. A decisão de esconder as ações em status final continua fora do escopo (cap. 08) |
| T-06 | T11, alerta de envio do aprovar e seção do pedido (409) | `MENSAGENS_DECISAO.desatualizado` (`decidir.ts`) e `MENSAGENS_PEDIDO.desatualizado` (`conferir.ts`) | decidir: "o pacote está desatualizado e não pode ser aprovado."; gerar: "o pacote está desatualizado: a demanda tem ESP ou RSK mais nova que a citada." | decidir: "o pacote está desatualizado: a demanda tem uma ESP ou um parecer de risco mais novo que o citado. Para aprovar, crie um pacote novo."; gerar: "o pacote está desatualizado: a demanda tem uma ESP ou um parecer de risco mais novo que o citado. Para gerar o pedido, crie e aprove um pacote novo." | só forma: as duas frases dizem o mesmo motivo e a saída que o alerta de desatualizado da T11 já dá ("Para aprovar, crie um pacote novo.") |
| T-07 | T11, seção do pedido | `TEXTOS_PEDIDO.avisoDadoPessoal`, `.confirmacao`, `.semConfirmacao` e `.orientacao`; `ORIENTACAO.nome`, `.demanda`, `.esp`, `.risco` e `.decisao` (`src/components/dados-do-pedido.ts`); `MENSAGENS_PEDIDO.semConfirmacao` (`conferir.ts`) e a cópia `MENSAGENS_PEDIDO_DO_SERVIDOR.semConfirmacao` (`dados-do-pedido.ts`) | ver a seção 8, coluna "Texto atual" do 8.2 | ver a seção 8; mudam `avisoDadoPessoal`, `confirmacao`, `ORIENTACAO.nome`, `ORIENTACAO.demanda` e as duas cópias de `semConfirmacao` (iguais entre si, RN-08); ficam `TEXTOS_PEDIDO.semConfirmacao`, `.orientacao`, `ORIENTACAO.esp`, `.risco` e `.decisao` | só forma: a lista continua nome, e-mail, telefone e CPF, sem CNPJ (C-28), e nenhum texto mostra valor do pedido. "O pedido não foi gerado." no lugar de "Nada foi entregue." diz o que de fato não aconteceu. Na `ORIENTACAO.demanda`, a frase nova repete a regra que a T06 já mostra (`avisoEdicao`) |
| T-08 | T04 e T06 (dica); T04, modo agente (aviso) | `TEXTOS_DEMANDA.dicaNome` e `.avisoMinimizacao`, `src/components/dados-da-demanda.ts` | dica: "O campo não vai ao agente de IA. Evite repetir o nome no texto: o sistema troca o nome do solicitante, mas não o de outras pessoas nem a parte do nome escrita toda em minúscula."; aviso: "O agente recebe só o texto, sem a origem e com e-mails, telefones, CPF e CNPJ trocados por marcadores. O nome do solicitante também vira marcador, e cada parte com 3 letras ou mais, fora partículas como dos, das e Júnior, quando escrita com inicial maiúscula; nomes de outras pessoas, não. Você revisa a proposta antes de qualquer decisão." | dica: "Este campo não vai ao agente de IA. Evite repetir o nome no texto: o sistema troca o nome do solicitante por um marcador, mas não troca o de outras pessoas nem a parte do nome escrita toda em minúscula."; aviso: "O agente recebe só o texto, sem a origem. E-mails, telefones, CPF e CNPJ viram marcadores. O nome do solicitante também vira marcador, inteiro ou em partes: cada parte com 3 letras ou mais e escrita com inicial maiúscula, fora partículas como dos, das e Júnior. Nomes de outras pessoas não são trocados. Você revisa a proposta antes de qualquer decisão." | só forma: os mesmos limites (3 letras, partículas, inicial maiúscula, outras pessoas de fora), em frases curtas |
| T-09 | T01, passos 1 e 2; também a T02, que usa a mesma função | `MENSAGENS_ENTRAR.muitasTentativas`, `src/lib/auth-cliente.ts` | "Muitas tentativas. Aguarde um minuto e tente de novo." | "Muitas tentativas. Por segurança, o acesso fica bloqueado por até 15 minutos. Espere e tente de novo." | **muda sentido**: corrige a espera prometida. O limite por IP dura 60 s, e o bloqueio da verificação por conta dura 15 min (`bloqueio-verificacao.ts`). Um texto só, que não promete espera menor que o bloqueio real (CA-07.2). Distinguir os dois 429 pelo `code` seria ramo novo: fica fora. Vai a Fabiano (RN-06, CA-07.3) |
| T-10 | T02, passo 1 | textos da T02 em `src/lib/auth-cliente.ts` (`mensagemDoErro`) e `AssistenteDoisFatores.tsx` | 429: "Muitas tentativas. Aguarde um minuto e tente de novo." (o mesmo da T01); senha vazia: vai ao servidor e volta "Senha incorreta." | 429: o texto do T-09, pela mesma constante, sem código novo; senha vazia: nenhum texto novo | **fora do escopo**: um texto próprio para a senha vazia pede validação nova no cliente (ramo novo, CA-07.2). Hoje a resposta "Senha incorreta." não é falsa. A parte do 429 fica resolvida pelo T-09 |
| T-11 | T02, passos 2 e 3, falha ao copiar a chave ou os códigos | `MENSAGENS_2FA.naoCopiou`, `src/lib/auth-cliente.ts` | "Não foi possível copiar. Selecione os códigos e copie com Ctrl+C." | "Não foi possível copiar. Selecione o texto e copie com Ctrl+C." | só forma: um texto que serve à chave e aos códigos, sem ramo novo |
| T-12 | T02, T03, T05 e T06 | desenho da 03 do pedido 0001 (sem constante para o QR, a T05 e a T06); `fila.tsx` (`Esqueleto`, "Carregando demandas…") | "Gerando o QR code…" e os esqueletos da T05, da T06 e da fila, no desenho | o QR, a T05 e a T06 saem do desenho, sem código nem texto. A fila mantém o esqueleto e o "Carregando demandas…" que a 0.2.0 implementou na troca de filtro | só forma: só documentação. Nenhum estado novo nem texto no código. As páginas chegam prontas do servidor |
| T-13 | T03, T05, T07, T11 e T12 | entregas T38, T41, T43 e T45 do pedido 0001; as constantes estão no 8.3 | ver o 8.3 | todos mantidos e registrados neste desenho (8.3) | só forma: a passada só os aprova. Nenhum muda. A cor do alerta de conflito da T07 na T05 (erro) fica como está: trocar seria mudança visual, fora desta passada |

### 8. Textos finais, um por constante

Para o teste de unidade (CA-08.1): a linha que tem a constante entre crases e, na última célula, o texto entre a primeira e a
última aspa. Onde o texto tem um trecho variável, a marca é `<v>`, e o teste monta a constante com um valor fictício. A
coluna "Situação" diz se o texto muda ou fica.

#### 8.1 Casca, T01, T02, T04, T05, T06 e T11 (409)

| # | Constante | Arquivo | Situação | Texto final |
|---|---|---|---|---|
| T-01 | `MENSAGENS_DECISAO.aguardaConfirmacao` | `src/modules/pacotes-decisao/decidir.ts` | muda | "a demanda veio de uma integração e ainda não foi confirmada por uma pessoa. Confirme a demanda no detalhe dela e depois aprove o pacote." |
| T-02 | `MENSAGENS_PEDIDO.aguardaConfirmacao` | `src/modules/pedido-construcao/conferir.ts` | muda | "a demanda veio de uma integração e ainda não foi confirmada por uma pessoa. Confirme a demanda no detalhe dela e depois gere o Pedido de Construção." |
| T-03 | `TEXTOS_SAIR.sair` | `src/components/casca/sair.ts` | mantido | "Sair" |
| T-03 | `TEXTOS_SAIR.saindo` | `src/components/casca/sair.ts` | mantido | "Saindo…" |
| T-03 | `TEXTOS_SAIR.falhou` | `src/components/casca/sair.ts` | muda | "Não foi possível sair. Sua sessão pode continuar aberta. Tente de novo pelo menu." |
| T-03 | `TEXTOS_SAIR.deNovo` | `src/components/casca/sair.ts` | mantido | "Tentar sair de novo" |
| T-03 | `TEXTOS_SAIR.fecharAviso` | `src/components/casca/sair.ts` | novo | "Fechar aviso" |
| T-04 | `TEXTOS_ETAPAS_INDISPONIVEIS.barra` | `src/components/dados-das-etapas.ts` | muda | "Etapas indisponíveis: alguns dados desta demanda se contradizem." |
| T-04 | `TEXTOS_ETAPAS_INDISPONIVEIS.acao` | `src/components/dados-das-etapas.ts` | mantido | "Próxima ação indisponível." |
| T-04 | `TEXTOS_ETAPAS_INDISPONIVEIS.detalhe` | `src/components/dados-das-etapas.ts` | muda | "Alguns dados desta demanda se contradizem. O resto da página continua valendo. Avise o responsável técnico." |
| T-05 | `MENSAGENS_DECISAO.demandaFinal` | `src/modules/pacotes-decisao/decidir.ts` | muda | "a demanda já está em Entregue ou Encerrada. Nesses status, o pacote não pode mais ser decidido." |
| T-05 | `MENSAGENS_PEDIDO.demandaFinal` | `src/modules/pedido-construcao/conferir.ts` | muda | "a demanda já está em Entregue ou Encerrada. Nesses status, o pacote não gera mais o Pedido de Construção." |
| T-06 | `MENSAGENS_DECISAO.desatualizado` | `src/modules/pacotes-decisao/decidir.ts` | muda | "o pacote está desatualizado: a demanda tem uma ESP ou um parecer de risco mais novo que o citado. Para aprovar, crie um pacote novo." |
| T-06 | `MENSAGENS_PEDIDO.desatualizado` | `src/modules/pedido-construcao/conferir.ts` | muda | "o pacote está desatualizado: a demanda tem uma ESP ou um parecer de risco mais novo que o citado. Para gerar o pedido, crie e aprove um pacote novo." |
| T-08 | `TEXTOS_DEMANDA.dicaNome` | `src/components/dados-da-demanda.ts` | muda | "Este campo não vai ao agente de IA. Evite repetir o nome no texto: o sistema troca o nome do solicitante por um marcador, mas não troca o de outras pessoas nem a parte do nome escrita toda em minúscula." |
| T-08 | `TEXTOS_DEMANDA.avisoMinimizacao` | `src/components/dados-da-demanda.ts` | muda | "O agente recebe só o texto, sem a origem. E-mails, telefones, CPF e CNPJ viram marcadores. O nome do solicitante também vira marcador, inteiro ou em partes: cada parte com 3 letras ou mais e escrita com inicial maiúscula, fora partículas como dos, das e Júnior. Nomes de outras pessoas não são trocados. Você revisa a proposta antes de qualquer decisão." |
| T-09 | `MENSAGENS_ENTRAR.muitasTentativas` | `src/lib/auth-cliente.ts` | muda (muda sentido, aceite de Fabiano) | "Muitas tentativas. Por segurança, o acesso fica bloqueado por até 15 minutos. Espere e tente de novo." |
| T-11 | `MENSAGENS_2FA.naoCopiou` | `src/lib/auth-cliente.ts` | muda | "Não foi possível copiar. Selecione o texto e copie com Ctrl+C." |

#### 8.2 Seção do pedido na T11 (T-07)

| # | Constante | Arquivo | Situação | Texto atual | Texto final |
|---|---|---|---|---|---|
| T-07 | `TEXTOS_PEDIDO.avisoDadoPessoal` | `src/components/dados-do-pedido.ts` | muda | O pedido vai para o repositório git da estruturaAutonoma. Não deixe nome, e-mail, telefone ou CPF de qualquer pessoa ou do cliente no título, na descrição, na ESP nem no parecer de risco. | "O pedido vai para o repositório git da estruturaAutonoma. Antes de gerar, tire do título, da descrição, da ESP e do parecer de risco todo nome, e-mail, telefone ou CPF, de qualquer pessoa ou do cliente." |
| T-07 | `TEXTOS_PEDIDO.confirmacao` | `src/components/dados-do-pedido.ts` | muda | Confirmo que o título, a descrição, a ESP e o parecer de risco deste pacote não têm dado pessoal de ninguém: nome, e-mail, telefone ou CPF. | "Confirmo que o título, a descrição, a ESP e o parecer de risco deste pacote não têm nome, e-mail, telefone nem CPF de ninguém." |
| T-07 | `TEXTOS_PEDIDO.semConfirmacao` | `src/components/dados-do-pedido.ts` | mantido | Marque a confirmação para gerar o pedido. | "Marque a confirmação para gerar o pedido." |
| T-07 | `MENSAGENS_PEDIDO.semConfirmacao` | `src/modules/pedido-construcao/conferir.ts` | muda | Confirme que o título, a descrição, a ESP e o parecer de risco não têm dado pessoal de ninguém. Nada foi entregue. | "Confirme que o título, a descrição, a ESP e o parecer de risco não têm nome, e-mail, telefone nem CPF de ninguém. O pedido não foi gerado." |
| T-07 | `MENSAGENS_PEDIDO_DO_SERVIDOR.semConfirmacao` | `src/components/dados-do-pedido.ts` | muda, igual à de cima (RN-08) | (a mesma de cima) | "Confirme que o título, a descrição, a ESP e o parecer de risco não têm nome, e-mail, telefone nem CPF de ninguém. O pedido não foi gerado." |
| T-07 | `ORIENTACAO.nome` | `src/components/dados-do-pedido.ts` | muda | O nome do solicitante, inteiro ou em parte com inicial maiúscula, está nos campos da lista. Tire o nome e gere de novo. | "O nome do solicitante, inteiro ou só uma parte com inicial maiúscula, aparece nos campos da lista. Tire o nome desses campos e gere de novo." |
| T-07 | `ORIENTACAO.demanda` | `src/components/dados-do-pedido.ts` | muda | Título e descrição (demanda.titulo, demanda.descricao): corrija na demanda, em "Editar dados". | "Título e descrição (demanda.titulo, demanda.descricao): corrija na demanda, em "Editar dados". Este pacote guarda a cópia antiga e não muda." |
| T-07 | `ORIENTACAO.esp` | `src/components/dados-do-pedido.ts` | mantido | ESP, critérios de aceite, definição de pronto, sistema e repositório: corrija numa versão nova da ESP. | "ESP, critérios de aceite, definição de pronto, sistema e repositório: corrija numa versão nova da ESP." |
| T-07 | `ORIENTACAO.risco` | `src/components/dados-do-pedido.ts` | mantido | Parecer de risco (risco.conteudo): corrija num parecer de risco novo. | "Parecer de risco (risco.conteudo): corrija num parecer de risco novo." |
| T-07 | `ORIENTACAO.decisao` | `src/components/dados-do-pedido.ts` | mantido | Opção escolhida (decisao.opcaoEscolhida): corrija num pacote novo. | "Opção escolhida (decisao.opcaoEscolhida): corrija num pacote novo." |
| T-07 | `TEXTOS_PEDIDO.orientacao` | `src/components/dados-do-pedido.ts` | mantido | Corrija criando uma versão nova da ESP e um pacote novo. | "Corrija criando uma versão nova da ESP e um pacote novo." |

A ordem das linhas da orientação (nome; demanda, ESP, risco e decisão; linha 6 pelo nível; ou a frase de antes) não muda
(CA-08.2). As linhas 6 (`ORIENTACAO.aviso` e `.avisoDupla`) foram revistas na 0.4.1 e ficam como estão.

#### 8.3 Textos usados que não estavam no desenho (T-13), todos mantidos

| Origem | Constante | Arquivo | Situação | Texto final |
|---|---|---|---|---|
| T43 (a) | `TEXTOS_DECISAO.desatualizadoRsk` | `src/components/dados-da-decisao.ts` | mantido | "Este pacote está desatualizado. A demanda já tem <v>, mais novo que o citado aqui. Ele não pode ser aprovado; você pode devolvê-lo ou arquivá-lo. Para aprovar, crie um pacote novo." |
| T43 (b) | `TEXTOS_DECISAO.fixada` | `src/components/dados-da-decisao.ts` | mantido (com a administradora primeiro) | "A administradora aprovou a opção <v>. A sua aprovação vale para a mesma opção. Para discordar, escolha devolver ou arquivar." |
| T43 (b) | `TEXTOS_DECISAO.admRegistrada` | `src/components/dados-da-decisao.ts` | mantido | "Sua aprovação está registrada. Falta a aprovação do CTO. O pacote só vale depois dela." |
| T43 (b) | `TEXTOS_DECISAO.sucesso.parcial.administradora` | `src/components/dados-da-decisao.ts` | mantido | "Aprovação da administradora registrada. Falta a aprovação do CTO." |
| T43 (b) | `TEXTOS_DECISAO.sucesso.completa.cto` | `src/components/dados-da-decisao.ts` | mantido | "Aprovação do CTO registrada. O pacote está aprovado." |
| T43 (c) | `TEXTOS_DECISAO.revisao` | `src/components/dados-da-decisao.ts` | mantido | "Revisão antes de decidir" |
| T43 (c) | `TEXTOS_DECISAO.espCitada` | `src/components/dados-da-decisao.ts` | mantido | "Especificação técnica citada" |
| T43 (c) | `TEXTOS_DECISAO.rskCitado` | `src/components/dados-da-decisao.ts` | mantido | "Parecer de risco citado" |
| T43 (c) | `TEXTOS_DECISAO.niveisRisco` | `src/components/dados-da-decisao.ts` | mantido | "Níveis de risco" |
| T43 (c) | `TEXTOS_DECISAO.nivelEmTexto` | `src/components/dados-da-decisao.ts` | mantido | "Nível de aprovação: <v>" |
| T43 (d) | `TEXTOS_DECISAO.dialogoRepositorio` | `src/components/dados-da-decisao.ts` | mantido (com valor; sem valor: "Repositório destino: Não informado.") | "Repositório destino: <v>." |
| T43 (d) | `TEXTOS_DECISAO.dialogoNivel` | `src/components/dados-da-decisao.ts` | mantido | "Nível de aprovação: <v>." |
| T43 (e) | `TEXTOS_DECISAO.tituloAba` | `src/components/dados-da-decisao.ts` | mantido | "Decisão do pacote" |
| T43 (f) | `TEXTOS_DECISAO.comentariosDaDecisao` | `src/components/dados-da-decisao.ts` | mantido | "Comentários" |
| T43 (f) | `TEXTOS_DECISAO.decidida` | `src/components/dados-da-decisao.ts` | mantido (Devolvida ou Arquivada, sem opção) | "Decisão registrada: <v>, por <v> em <v>." |
| T43 (g) | `trecho` (`LIMITE_DO_TRECHO`) | `src/components/dados-da-decisao.ts` | mantido: as primeiras 80 letras da descrição e o "…" | "<v>…" |
| T38 | `legendaDaFila` | `src/app/(painel)/demandas/fila.tsx` | mantido: as partes na ordem dos campos (status, tipo, linha de serviço, origem), ligadas por vírgula e "e" | "Demandas com status <v>, tipo <v> e linha de serviço <v>, da mais nova para a mais antiga" |
| T45 | `TEXTOS_AGENTES.workerSemSinal` | `src/components/dados-dos-agentes.ts` | mantido | "O worker não dá sinal há mais de 5 minutos." |
| T45 | `TEXTOS_AGENTES.workerDuplicado` | `src/components/dados-dos-agentes.ts` | mantido | "Há duas instâncias do worker rodando. Deixe só uma: com duas, o teto pode ser ultrapassado." |
| T45 | `TEXTOS_AGENTES.ultimoExpurgo` | `src/components/dados-dos-agentes.ts` | mantido (seguido da data e do ponto) | "Último expurgo do texto recebido: " |
| T45 | `TEXTOS_AGENTES.expurgoNaoRodou` | `src/components/dados-dos-agentes.ts` | mantido | "O expurgo ainda não rodou." |
| T45 | `textoDoDialogo` | `src/components/dados-dos-agentes.ts` | mantido (o gatilho de cada agente, de `GATILHO`) | "Ele passa a chamar o provedor de IA <v>, dentro do teto mensal. O resultado é sempre um rascunho que uma pessoa revisa." |
| T45 | `avisoDeAlternancia` | `src/components/dados-dos-agentes.ts` | mantido | "<v> ligado." |
| T41 (a) | `TEXTOS_ESP.erros.descricaoObjetiva` | `src/components/dados-da-especificacao.ts` | mantido | "Informe a descrição objetiva." |
| T41 (b, c) | `TEXTOS_ESP.construcaoEstudo` | `src/components/dados-da-especificacao.ts` | mantido: no Estudo, os rótulos da Construção ficam sem "(obrigatório)"; fora dele, com o sufixo " (obrigatório)" | "Construção (opcional: demanda do tipo Estudo não gera Pedido de Construção)" |
| T41 (d) | rótulo do item no Resumo de erros | `src/components/dados-da-especificacao.ts` | mantido | "Item <v> de <v>" |
| T41 (e) | `TEXTOS_ESP.tituloAba` | `src/components/dados-da-especificacao.ts` | mantido | "Especificação técnica" |
| T41 (e) | `TEXTOS_ESP.versaoNaoEncontrada` | `src/components/dados-da-especificacao.ts` | mantido (título de 404, sem ponto) | "Versão não encontrada" |
| T41 (f) | `TEXTOS_ESP.conflito` | `src/components/dados-da-especificacao.ts` | mantido (alerta de erro na T05) | "Outra versão foi gravada enquanto você editava. Sua versão foi gravada como v<v>; confira as duas no detalhe." |
| T41 (g) | `TEXTOS_ESP.repositorioDestino` | `src/components/dados-da-especificacao.ts` | mantido (com o sistema alvo vazio, termina em "/") | "Repositório destino: <v>" |
| T41 (h) | `chegadaDaEspecificacao` (frases juntas: gravada, aguardando, DEC) | `src/components/dados-da-especificacao.ts` | mantido, nessa ordem e num alerta só | "<v> gravada. A demanda foi para Aguardando informação. O pacote <v> ficou desatualizado. Crie um pacote novo para decidir." |

### 9. Comportamento esperado por estado, para o `qa-funcional` e o `engenheiro-frontend`

| Cenário | Esperado |
|---|---|
| 390 × 844, gaveta aberta, `goBack()` | Em até 1 s: gaveta fechada, sem `gaveta-aberta`, a página rola, "Menu" com `aria-expanded="false"` e o foco, e a tela do endereço atual |
| O mesmo com `goForward()`, com troca só da consulta (filtro da fila) e com troca só do fragmento ("Nesta página" da T05) | O mesmo |
| Abrir e fechar pelos controles, e depois um `goBack()` | A tela anterior, num voltar só |
| Celular real (UAT) | Android: o voltar fecha a gaveta, com ou sem navegar. iOS: o gesto fecha e navega. Nos dois, a página rola e o foco fica em "Menu" |
| Sair retido, Esc na gaveta, depois 500 | Na barra, "Saindo…" até a resposta e depois o aviso com `role="status"`; o foco em "Menu"; a tela continua; `GET /api/demandas` dá 200 |
| Sair retido, gaveta reaberta | Botão "Saindo…" desabilitado; depois da falha, "Tentar sair de novo" com o foco e o aviso dentro da gaveta |
| Sair retido, fechado e liberado como sucesso | `/entrar`; o cookie antigo dá 401 |
| Aviso visível, navegar pelo menu | O aviso continua no cabeçalho da tela nova |
| "Fechar aviso" (clique, Enter, Espaço) | O aviso some; o foco vai a "Menu" (barra), ou a "Tentar sair de novo" (menu lateral e gaveta); o botão continua "Tentar sair de novo"; no celular, a folga do topo volta a `4rem` |
| Segunda falha seguida | O aviso some durante o "Saindo…" e volta depois, com novo anúncio |
| 1280 × 720, falhas 429, 500 e rede | O aviso com `role="status"` no menu lateral, o foco em "Tentar sair de novo", a sessão válida; depois, a saída sem falha leva a `/entrar` |
| Aviso visível em 390 e a janela passa a 1280 | Continua um só aviso visível e exposto |
| Em todo estado acima | No máximo um elemento com o texto do aviso na árvore de acessibilidade |

### 10. O que muda no cap. 08 do manual (para a `documentacao-tecnica`)

- "Casca e gaveta": o fechamento pela mudança de endereço, com o foco em "Menu"; o estado do Sair na casca; o aviso com
  `role="status"` e "Fechar aviso"; a linha "Saindo…" na barra do celular; a folga de `12rem`. Sai a menção a `role="alert"`
  do Sair.
- Cada texto da seção 8 que mudou entra no lugar do antigo, também nos cap. 04, 05 e 09 quando eles citam o texto. A busca de
  cada texto antigo em `docs/manual-tecnico/` tem de voltar vazia.
- "Pendências de interface conhecidas": R-03, B-4, a segunda falha não anunciada e os itens T-01 a T-09 e T-11 a T-13 viram
  "fechou na 0.5.0". O T-10 (senha vazia na T02) continua, com o motivo. O T-09 fica marcado como "muda sentido, aceito por
  Fabiano em <data>" depois do aceite.
- As capturas não mudam. A `gaveta-aberta-390.png` não mostra o aviso, e as capturas da T05 e da T11 mostram os textos
  anteriores, se aparecerem.

## Decisões tomadas

- **O aviso fica no cabeçalho, e a gaveta mostra a mesma peça enquanto está aberta (RF-05).** O `showModal()` deixa o cabeçalho
  inerte. Fechar a gaveta sozinha tiraria a pessoa de onde ela estava, e o 0.4.2 já mostrava o aviso ali. Por isso, um estado só,
  com duas vistas, e só uma exposta por vez.
- **A região `role="status"` existe antes do aviso e fica vazia sem ele.** Região que nasce com o texto pode não ser anunciada.
  Esvaziar no "Saindo…" e encher na falha resolve a segunda falha não anunciada (CA-04.3).
- **O "Fechar aviso" fica fora da região.** O anúncio é só a mensagem, sem o nome do botão.
- **O "Fechar aviso" é só de ícone, com nome acessível.** A barra do celular é fixa e cada linha custa tela. O "X" é o mesmo de
  "Fechar menu", e o nome não tem texto visível a casar (2.5.3).
- **A linha "Saindo…" na barra do celular.** A ESP sobe para o cabeçalho também o estado "em andamento". Sem ela, quem fecha a
  gaveta durante a saída não vê sinal nenhum. No menu lateral ela não entra, porque o botão ao lado já diz "Saindo…".
- **O foco depois de fechar o aviso vai ao controle visível mais perto.** Na barra é "Menu", porque o botão de saída está na
  gaveta fechada. No menu lateral e na gaveta é "Tentar sair de novo". Nunca vai ao `body` (CA-04.2).
- **Folga do topo de `12rem` com o aviso no celular.** A barra fixa cresce. Sem folga maior, o foco poderia ficar todo embaixo
  dela (2.4.11). É uma regra de CSS, sem medir a altura por script e sem `style=`.
- **O anel de foco volta a `acao-escura` dentro da caixa.** O branco da `superficie-escura` não chega a 3:1 sobre `erro-fundo`.
- **O aviso diz "Tente de novo pelo menu".** No celular, o botão fica na gaveta, e o aviso, na barra. Um texto só serve às duas
  larguras, sem ramo novo.
- **No voltar, o foco em "Menu" vence a regra do `h1`.** Sigo o CA-01.1. A pessoa estava no menu, e o título da tela nova
  continua no `<title>`.
- **T-09 com um texto só e "até 15 minutos".** Não promete espera menor que o bloqueio real, e distinguir os dois 429 seria
  código novo. É "muda sentido" e vai a Fabiano.
- **T-10 (senha vazia) fora do escopo; o 429 da T02 sai pelo T-09.** A mesma constante já serve as duas telas.
- **T-11 com um texto que serve à chave e aos códigos.** Separar pediria mudar a função de copiar.
- **T-12: os esqueletos que nunca aparecem saem do desenho, sem código.** É a recomendação do `07-qa-funcional` do 0001. O da
  fila fica, porque a 0.2.0 o implementou na troca de filtro.
- **T-13 inteiro mantido.** Os textos estão em uso, corretos e testados. A passada os registra no desenho sem mexer.
- **T-01 e T-02 falam em "integração", e não em "Awave".** A regra do servidor vale para toda integração, inclusive a autoria
  fora da lista, que falha fechada. Escrever "Awave" estreitaria o que o texto afirma.
- **T-05 cita "Entregue ou Encerrada".** São os dois `STATUS_FINAIS`, com os rótulos da tela, no lugar de "status final".

## Pendências

- (não bloqueia; `arquiteto-solucoes`) O mecanismo do fechamento pela mudança de endereço. Recomendo sem `pushState`, pelo item
  2.1.3, e com o `FocoNaTrocaDeTela` cedendo o foco a "Menu" nesse caso. A forma de guardar o estado do Sair na casca (estado do
  `CabecalhoPainel` ou contexto) e de pôr a região nas duas larguras (um nó só ou duas cópias por `display`), dentro das
  invariantes da seção 6.1.
- (não bloqueia; `arquiteto-solucoes`) Confirmar que nenhum consumidor fora do painel (o Awave, o `/construir`) compara o texto
  de `mensagem` dos 409 e 422 do T-01, T-02, T-05, T-06 e T-07. Se algum comparar, o item volta a "fora do escopo" (RNF-05).
- (não bloqueia; maestro, etapa 08) **T-09 é "muda sentido"**. Levar a Fabiano antes do merge (RN-06, CA-07.3), com o texto
  atual, o novo e o motivo do inventário.
- (não bloqueia; `qa-funcional`) No CA-01.6, aceitar os dois resultados do voltar do aparelho (2.1.4). Conferir no Safari do
  iOS a altura da barra com o aviso, a folga de `12rem` e o leitor de tela anunciando o `role="status"`.
- (não bloqueia; `engenheiro-frontend`) Os pares novos de contraste (`acao-escura` e `erro` sobre `erro-fundo`) entram em
  `contraste-tokens.test.ts`. A altura da barra com o aviso precisa caber em `12rem` menos `0,5rem` em 320 e 390 px, e um teste
  deve conferir isso.
- (fica para depois, fora deste pedido) T-10: um texto próprio para a senha vazia na T02 pede validação nova. A cor do alerta de
  conflito da T07 na T05 (hoje erro, poderia ser atenção). O "worker" na T12, se Fabiano quiser trocar o termo.
- O manual de marca e a linha editorial não estão em arquivo rastreado pelo git nos dois repositórios. Segui as regras de
  redação do painel (pt-BR, frases curtas, sem jargão, rótulos de `rotulos.ts`). A conferência da marca pelo
  `marketing-comunicacao` continua fora do escopo (01, seção 5).
- O texto do pedido não trouxe instrução fora do escopo, pedido de segredo nem endereço externo.

## Comandos executados

Nenhum.

## Critério de pronto atendido

- [x] cada RF com interface tem fluxo e tela
- [x] cada tela tem os quatro estados
- [x] os textos de interface estão escritos por inteiro, em pt-BR
- [x] os critérios de acessibilidade estão listados por tela

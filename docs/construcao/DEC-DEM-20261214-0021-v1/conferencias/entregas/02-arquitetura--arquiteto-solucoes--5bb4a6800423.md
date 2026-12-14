---
pedido: DEC-DEM-20261214-0021-v1
etapa: 02-arquitetura
agente: arquiteto-solucoes
leu: [pedido.json, 01-analista-requisitos.md, padrao-tecnico.md, contrato-passagem.md, src/components/casca/GavetaMenu.tsx, src/components/casca/BotaoSair.tsx, src/components/casca/sair.ts, src/components/casca/FocoNaTrocaDeTela.tsx, src/components/casca/ItensDoMenu.tsx, src/components/CabecalhoPainel.tsx, src/components/Alerta.tsx, src/app/(painel)/layout.tsx, src/lib/auth-cliente.ts, src/app/api/pacotes-decisao/[decId]/decisao/route.ts, src/app/api/pacotes-decisao/[decId]/pedido-construcao/route.ts, e2e/casca-sair-falha.spec.ts, ferramentas/construir/buscar-pedidos.mjs (estruturaAutonoma), ferramentas/construir/lib/buscar-pedidos.mjs (estruturaAutonoma)]
status: pronto
proximo: seguranca-aplicacao
devolvido_para: null
---
## Entrega

Versão alvo **0.5.0** do `ws-orquestrador-demandas`. O pedido mexe só no cliente: a casca do painel e os textos.
Servidor, banco, fila, API, CSP e dependências ficam como estão. Os ADRs continuam a numeração do manual
(`docs/manual-tecnico/01-arquitetura.md` vai até o ADR-40) e começam no **ADR-41**.

### 1. Visão da solução

São três frentes independentes. Elas só se cruzam no `CabecalhoPainel`, que passa a ser o único dono de três estados
da casca: a gaveta aberta (já era dele), o estado do Sair (hoje fica dentro de cada `BotaoSair`) e a reserva de foco
do voltar (nova).

```
(painel)/layout.tsx  [servidor, sem mudança]
└── CabecalhoPainel  [cliente; dono de: gavetaAberta, estado do Sair (useSair), reservaDeFoco]
    ├── FocoNaTrocaDeTela  ← lê e consome reservaDeFoco
    ├── <header> (banner)
    │   ├── barra < 768 px: "Menu"
    │   ├── bloco ≥ 768 px: nav, conta, BotaoSair (apresentação)
    │   └── AvisoDoSair local="cabecalho"   ← fora dos dois blocos de largura (um elemento só)
    └── GavetaMenu (<dialog> + showModal(), como hoje)
        ├── ouve popstate enquanto aberta → fecha com destino "menu" e grava reservaDeFoco
        └── (conteúdo só com a gaveta aberta) nav, conta, AvisoDoSair local="gaveta", BotaoSair (apresentação)
```

Fluxo do voltar (R-03): a pessoa volta ou avança no histórico com a gaveta aberta. O `popstate` chega à gaveta, que
fecha pelo caminho de sempre (`fechar('menu')`, evento `close`, a classe `gaveta-aberta` sai do `html`). Quando o
caminho mudou, a gaveta também grava a reserva de foco, e o `FocoNaTrocaDeTela` põe o foco em "Menu" e não no `h1`.

Fluxo do Sair (B-4): os dois `BotaoSair` disparam a mesma ação do `useSair`, que roda o `tentarSair` de hoje. O
resultado vai para um redutor puro, e o aviso aparece num só lugar: na gaveta, se ela está aberta, ou no cabeçalho,
se não está. Fechar a gaveta só troca o lugar do aviso; o estado continua no `CabecalhoPainel`.

Textos (ORQ-25): a 03 entrega a tabela T-01 a T-13. A construção troca só o valor de literais em constantes que já
existem (ADR-45), e os testes conferem igualdade exata com a tabela da 03.

### 2. Componentes e responsabilidades

| # | Componente | Arquivo | Muda | Responsabilidade |
|---|---|---|---|---|
| C1 | CabecalhoPainel | `src/components/CabecalhoPainel.tsx` | altera | Dono de `gavetaAberta`, do estado do Sair (chama `useSair`) e de `reservaDeFoco` (`useRef<string \| null>`). Decide o local do aviso (`gavetaAberta ? 'gaveta' : 'cabecalho'`). Renderiza o `AvisoDoSair` do cabeçalho como filho direto do `header`, fora da barra `md:hidden` e do bloco `hidden md:flex`, para existir nas duas larguras (CA-06.3). |
| C2 | GavetaMenu | `src/components/casca/GavetaMenu.tsx` | altera | Continua `<dialog>` nativo com `showModal()`, Tab circular, Esc, véu e 768 px como hoje. Novo: enquanto aberta, ouve `popstate` em `window` e fecha com destino `menu`; se `location.pathname` difere do `caminho` da prop, grava o novo caminho em `reservaDeFoco`. Recebe por prop o estado e as ações do Sair e as repassa ao `BotaoSair` e ao `AvisoDoSair` (local `gaveta`). Não guarda estado do Sair. |
| C3 | FocoNaTrocaDeTela | `src/components/casca/FocoNaTrocaDeTela.tsx` | altera | Na troca de caminho: se `reservaDeFoco.current === caminho`, limpa a reserva e foca "Menu" (o `botaoMenu` vem por prop); senão, limpa a reserva e foca o `h1`, como hoje. Continua sendo o único lugar dessa regra. |
| C4 | sair.ts | `src/components/casca/sair.ts` | altera | Mantém `tentarSair` sem mudança. Ganha o redutor puro `proximoEstadoDoSair(estado, evento)` e os rótulos derivados (`rotuloDoBotao`, `avisoVisivel`). Sem DOM, com teste em `sair.test.ts`. `TEXTOS_SAIR` ganha a chave do nome do controle de fechar o aviso (texto da 03). |
| C5 | useSair | `src/components/casca/useSair.ts` (novo) | novo | Hook que liga o redutor ao mundo: `sair()` ignora a chamada se a fase já é `saindo`, despacha `iniciou`, chama `tentarSair(() => authClient().signOut())`; com `saiu`, faz `router.replace('/entrar')` e `router.refresh()` (como hoje); com `falhou`, despacha `falhou`. Expõe `estado`, `sair` e `fecharAviso`. |
| C6 | BotaoSair | `src/components/casca/BotaoSair.tsx` | altera | Só apresentação: recebe `estado` e `aoSair`. "Saindo…" desabilitado durante a saída, "Tentar sair de novo" depois da primeira falha. Pega o foco quando `estado.pedidoDeFoco` muda **depois** de ele estar montado e o próprio botão está visível (`getClientRects().length > 0`). Ao montar, guarda o `pedidoDeFoco` atual e não age sobre ele, para a gaveta reaberta não roubar o foco do "Fechar menu". Não renderiza mais o aviso. |
| C7 | AvisoDoSair | `src/components/casca/AvisoDoSair.tsx` (novo) | novo | Uma região `role="status"` que existe a partir da primeira tentativa de sair (`fase !== 'parado'`) e tem o texto só quando o aviso está visível **e** o local dela é o local ativo. O controle de fechar é um botão irmão da região, fora dela, com alvo de 44 × 44 px e o nome da 03. Ao fechar, o foco vai ao `BotaoSair` visível do mesmo local; sem ele (cabeçalho abaixo de 768 px), vai a "Menu". |
| C8 | Constantes de texto | `src/modules/pacotes-decisao/decidir.ts`, `src/modules/pedido-construcao/conferir.ts` (e `gerar.ts` só se reexportar), `src/components/dados-do-pedido.ts`, `src/components/dados-das-etapas.ts`, `src/components/dados-da-demanda.ts`, `src/lib/auth-cliente.ts`, `src/components/casca/sair.ts` | altera | Só valores de literal (ADR-45). As cópias servidor/tela (`MENSAGENS_PEDIDO` e `MENSAGENS_PEDIDO_DO_SERVIDOR`) mudam no mesmo commit. |
| C9 | Testes | `src/components/casca/sair.test.ts`, testes de texto ao lado das constantes, `e2e/casca-sair-falha.spec.ts` (de `alert` para `status`), e2e novos do voltar e do Sair com a gaveta, `e2e/axe-todas.spec.ts` ampliado | altera/novo | Verificam RF-01 a RF-08 e RNF-01, RNF-02 e RNF-06. |
| C10 | Documentação e versão | `docs/manual-tecnico/08-painel.md` (e cap. 04, 05 e 09 onde citam texto antigo), `docs/manual-tecnico/01-arquitetura.md` (ADR-41 a ADR-46 na tabela), `CHANGELOG.md`, `package.json` | altera | RF-09 e RNF-07. |

#### Rastreabilidade RF → componente

| RF | Componente responsável |
|---|---|
| RF-01 (fecha em toda mudança de endereço) | C2 (fechamento por `popstate`), C3 + C1 (foco em "Menu" pela reserva) |
| RF-02 (o que a gaveta já fazia) | C2, sem mudança de comportamento; C9 (regressão) |
| RF-03 (estado do Sair no cabeçalho) | C4 (redutor), C5 (ação), C1 (dono do estado), C6 (botões das duas áreas) |
| RF-04 (o aviso só some quando a pessoa fecha ou tenta de novo) | C4 (`avisoAberto`, `iniciou` esconde, `falhou` mostra), C7 (fechar e destino do foco) |
| RF-05 (falha com a gaveta aberta) | C1 (escolha do local), C7 (região na gaveta), C6 (foco no botão visível da gaveta) |
| RF-06 (computador como na 0.4.2) | C6 + C7 no `header`, C5 (mesmo `tentarSair` e mesmo destino); C9 (`casca-sair-falha.spec.ts`) |
| RF-07 (inventário de textos) | `ux-ui-design` (etapa 03) produz a tabela; C8 é onde cada item mora |
| RF-08 (textos no código sem mudar regra) | C8 + C9 (igualdade exata com a 03 e as cópias iguais) |
| RF-09 (manual) | C10 |

### 3. Modelo de dados preliminar

Não há entidade nova, tabela, coluna, migration nem armazenamento no navegador. O único modelo novo é o estado em
memória do Sair, que vive no `CabecalhoPainel` e some quando a casca sai da tela (o aviso não sobrevive ao recarregar,
como diz o Fora do escopo da 01).

```ts
type FaseDoSair = 'parado' | 'saindo' | 'falhou';
type EstadoDoSair = {
  fase: FaseDoSair;
  falhas: number;        // > 0: o botão diz "Tentar sair de novo" até a saída dar certo
  avisoAberto: boolean;  // o aviso está para ser mostrado (no local ativo)
  pedidoDeFoco: number;  // muda a cada falha; o BotaoSair visível o atende uma vez
};
type EventoDoSair = { tipo: 'iniciou' } | { tipo: 'falhou' } | { tipo: 'fechouAviso' };
```

| Estado atual | Evento | Próximo estado |
|---|---|---|
| `parado` ou `falhou` | `iniciou` | `fase: 'saindo'`, `avisoAberto: false` (CA-04.3: o aviso sai durante o "Saindo…") |
| `saindo` | `iniciou` | sem mudança (proteção contra o POST duplo; o botão já está desabilitado) |
| `saindo` | `falhou` | `fase: 'falhou'`, `falhas + 1`, `avisoAberto: true`, `pedidoDeFoco + 1` |
| `falhou` | `fechouAviso` | `avisoAberto: false`; `falhas` fica, e o botão continua "Tentar sair de novo" |
| outro | `fechouAviso` | sem mudança |

O sucesso não vira evento: a tela vai a `/entrar` e a casca sai da tela. Derivados: o aviso aparece quando
`fase === 'falhou' && avisoAberto`; o rótulo do botão é "Saindo…" na fase `saindo`, "Tentar sair de novo" com
`falhas > 0` e "Sair" nos outros casos.

Reserva de foco: `useRef<string | null>` no `CabecalhoPainel`. Ela guarda o caminho de destino de um voltar ou avançar
que fechou a gaveta, e é consumida (volta a `null`) na primeira troca de caminho, seja qual for.

### 4. Integrações

Nenhuma integração externa nova ou alterada. Este pedido toca três pontos de contato, todos já existentes:

| Ponto | O que muda | Falha | Tempo limite |
|---|---|---|---|
| `POST /api/auth/sign-out` (o próprio app, pelo cliente do Better Auth) | Nada no pedido nem na resposta; só quem guarda o resultado | Erro devolvido (429, 5xx), exceção (rede fora) ou resposta fora do formato → `falhou` (o `tentarSair` da 0.4.2, sem mudança): a tela fica onde está, o aviso aparece e o botão vira "Tentar sair de novo" | Nenhum tempo limite próprio no cliente, como na 0.4.2: vale o do navegador. Continua igual de propósito (ADR-46) |
| Integração `construir` (`/construir` busca pedidos e chama `POST /api/pedidos-construcao/<DEC>/entrega`) | O texto de `mensagem` dos 409 e 422 que vêm de `MENSAGENS_PEDIDO` (T-05, T-06) pode mudar | O `/construir` decide só pelo status HTTP (`entrega respondeu HTTP <status>`, em `ferramentas/construir/lib/buscar-pedidos.mjs`) e nunca lê `mensagem`. Status e `erro` ficam iguais (RNF-05) | O do `/construir`, `TEMPO_LIMITE_MS = 15000`, sem mudança |
| Integração `awave` | Nada | Não chega a decidir nem a gerar: as ações `registrar_decisao` e `gerar_pedido_construcao` estão em `QUALQUER_PESSOA_SEM_AGENTE` na matriz (`src/modules/acesso/matriz.ts`), sem agente nem integração | — |

Isso fecha a pendência da 01: nenhum consumidor fora do painel compara o texto de `mensagem` dos 409 e 422 de decidir
e de gerar. A única comparação é a do próprio painel (`MENSAGENS_PEDIDO_DO_SERVIDOR`), coberta pela RN-08.

### 5. ADRs

#### ADR-41: a gaveta fecha pelo `popstate`, sem entrada própria no histórico

- **Contexto.** Com a gaveta aberta, o voltar do navegador muda o endereço e o `<dialog>` fica aberto (R-03). A 01 conta
  como mudança de endereço também a consulta (`?`, filtros da fila) e o fragmento (`#`, "Nesta página" da T05). Enquanto
  a gaveta está aberta, o `showModal()` deixa o resto da página inerte. Por isso, as únicas mudanças de endereço
  possíveis são as da própria gaveta (item do menu, que já fecha) e as da travessia do histórico (voltar, avançar,
  gesto).
- **Opções.**
  1. Ouvir `popstate` em `window` só enquanto a gaveta está aberta e fechar com destino `menu`. **Escolhida.**
  2. Fechar por efeito sobre `usePathname()` + `useSearchParams()`. Descartada: não vê o fragmento, `useSearchParams`
     no cliente da casca pede fronteira de `Suspense`, e o efeito roda depois da renderização da tela nova.
  3. `history.pushState` ao abrir, para o voltar "consumir" essa entrada. Descartada: deixa a entrada órfã quando a
     gaveta fecha pelos próprios controles, que é o que o CA-01.5 proíbe, e briga com o roteador do Next, que também
     escreve no `history.state`.
- **Decisão.** Opção 1. O ouvinte é registrado num `useEffect` dependente de `aberta`, como o da largura de 768 px, e
  chama o `fechar('menu')` que já existe. O caminho do fechamento é o mesmo de Esc e véu: evento `close`, classe
  `gaveta-aberta` fora do `html`, `aoFechar`.
- **Consequências.** Cobre caminho, consulta e fragmento, porque a travessia do histórico sempre dispara `popstate`.
  Não cria entrada no histórico (CA-01.5). Navegação programática que não seja travessia não fecha a gaveta, mas com
  a página inerte ela não acontece; se um dia houver, é ela que fecha a gaveta. No Chrome do Android, o voltar do
  aparelho com um `<dialog>` modal aberto dispara o `cancel`/`close` do próprio diálogo, e não a navegação: a gaveta
  fecha pelo caminho do Esc, sem sair da tela. No Safari do iOS, o gesto navega, e vale o `popstate`. Os dois casos
  atendem o CA-01.6, e a UAT precisa saber dessa diferença.

#### ADR-42: reserva de foco única na casca entre a gaveta e o `FocoNaTrocaDeTela`

- **Contexto.** O CA-01.1 quer o foco em "Menu" depois do voltar. Quando o voltar troca o caminho, o
  `FocoNaTrocaDeTela` põe o foco no `h1` da tela nova, e a ordem entre o `close` do diálogo (que é assíncrono) e o efeito
  do caminho novo não é garantida.
- **Opções.** (1) Reserva explícita gravada pela gaveta e consumida pelo `FocoNaTrocaDeTela`. **Escolhida.** (2) Não
  focar o `h1` em nenhuma travessia do histórico. Descartada: muda a regra da 0.1.13 também com a gaveta fechada, fora
  do escopo. (3) Adiar o foco em "Menu" com `setTimeout` ou `requestAnimationFrame`. Descartada: depende do relógio e
  fica intermitente no e2e.
- **Decisão.** No `popstate` com a gaveta aberta, se `location.pathname` difere do `caminho` atual, a gaveta grava
  `reservaDeFoco.current = location.pathname`. O `FocoNaTrocaDeTela`, na troca de caminho, consome a reserva: se ela é
  igual ao caminho novo, foca "Menu"; em qualquer caso, a limpa. Quando só a consulta ou o fragmento mudam, nada é
  reservado (o `FocoNaTrocaDeTela` não roda) e o `close` põe o foco em "Menu".
- **Consequências.** O resultado é "Menu" nas duas ordens possíveis. Se o efeito do caminho vier antes do `close`, o
  foco em "Menu" falha porque o botão ainda está inerte, e o `close` o refaz. Se vier depois, o foco já está em "Menu" e
  continua lá. Item da gaveta (`pushState`, sem `popstate`) não grava reserva e continua mandando o foco ao `h1`
  (CA-02.1). O `FocoNaTrocaDeTela` ganha duas props (`reserva`, `botaoMenu`).

#### ADR-43: estado do Sair num redutor puro, no `CabecalhoPainel`; `BotaoSair` só de apresentação

- **Contexto.** Hoje cada `BotaoSair` tem o próprio estado, e o da gaveta é desmontado quando ela fecha. Fechar a
  gaveta no "Saindo…" descarta o resultado (B-4). Há dois `BotaoSair` montados abaixo de 768 px: o do bloco lateral
  (escondido por CSS) e o da gaveta.
- **Opções.** (1) `useReducer` no `CabecalhoPainel`, passado por prop às duas áreas. **Escolhida.** (2) Contexto React
  da casca. Descartada: um só nível de repasse não justifica um provedor, e a prop deixa a dependência à vista. (3)
  Manter a gaveta montada sempre (sem desmontar o conteúdo). Descartada: volta a haver dois `nav "Principal"` no HTML do
  servidor, contra o D-09 e o CA-02.7.
- **Decisão.** Opção 1. O redutor fica em `sair.ts`, sem DOM e com teste de unidade; o hook `useSair` faz a chamada e
  despacha os eventos; `tentarSair` e o destino `/entrar` ficam como estão. O foco depois da falha passa a ser um
  pedido (`pedidoDeFoco`) que só o `BotaoSair` visível atende, e só se ele já estava montado quando o pedido mudou.
- **Consequências.** Os dois botões mostram o mesmo estado (CA-03.3), e o estado atravessa a navegação entre telas,
  porque o layout do grupo `(painel)` não é remontado (CA-04.1). Com a gaveta fechada abaixo de 768 px, nenhum botão
  visível atende o pedido e o foco fica onde estava, em "Menu" (CA-03.5). No computador, o botão lateral atende
  (CA-06.1). A proteção contra o POST duplo passa a estar também no redutor, além do `disabled`.

#### ADR-44: o aviso numa região `role="status"` por local, com o texto só no local ativo

- **Contexto.** O ESP manda o aviso para o cabeçalho com `role="status"`. Só que, com a gaveta aberta, o `showModal()`
  deixa o cabeçalho inerte (RF-05), e o aviso tem de aparecer uma vez só na árvore de acessibilidade (CA-03.6, risco (b)
  do RSK). Além disso, `pedido-construcao.spec.ts` usa `page.getByRole('status')` na página inteira, em modo estrito:
  uma região `status` a mais, sempre presente, quebraria esses testes.
- **Opções.**
  1. Duas regiões, uma no `header` e uma na gaveta, com o texto só na do local ativo; as regiões existem a partir da
     primeira tentativa de sair. **Escolhida.**
  2. Fechar a gaveta sozinha na falha. Descartada: contraria o CA-05.1 ("como na 0.4.2": o aviso é visto sem fechar a
     gaveta e o foco vai a "Tentar sair de novo").
  3. Renderizar o aviso nos dois lugares e esconder um deles com `aria-hidden`. Descartada: são duas cópias do texto
     no DOM, o risco (b) do RSK.
  4. Aviso em `popover` acima da gaveta. Descartada: um elemento fora do diálogo modal continua inerte, e o suporte no
     Safari do iOS é recente; é complexidade sem ganho.
  5. Região `status` sempre presente no `header`. Descartada: quebra o `getByRole('status')` de página inteira dos e2e
     de hoje.
- **Decisão.** Opção 1. A região do cabeçalho é filha direta do `header`, fora dos dois blocos de largura, e passa a
  existir quando a fase deixa `parado`, isto é, no clique em "Sair", antes da resposta. Assim ela já está no DOM quando
  o texto entra, e o anúncio é confiável. A região da gaveta existe enquanto a gaveta está aberta e a fase não é
  `parado`. Só a região ativa (`gavetaAberta ? 'gaveta' : 'cabecalho'`) recebe o texto. O controle de fechar fica fora
  da região, para o anúncio ser só a frase. Posição e aparência ficam com a 03, dentro destas restrições.
- **Consequências.** Um só elemento com o texto em qualquer estado e largura (CA-03.6, CA-05.1, CA-06.2, CA-06.3).
  Quando a gaveta fecha com o aviso aberto, o texto passa à região do cabeçalho e pode ser anunciado de novo, o que é
  aceitável. A segunda falha é anunciada, porque o texto sai no `iniciou` e volta no `falhou` (CA-04.3). O
  `role="alert"` deixa de existir no Sair, e o `Alerta` comum não muda. As páginas sem tentativa de sair não ganham
  região nova, e os e2e de hoje seguem como estão. Os e2e novos localizam o aviso dentro do `banner` ou do `dialog`.

#### ADR-45: passada de textos só por literal, nas constantes que já existem

- **Contexto.** ORQ-25 revê textos de T-01 a T-13 sem mudar regra, rota, dado nem contrato (RN-05, RNF-04, RNF-05).
  Alguns textos estão no servidor e têm cópia na tela (RN-08).
- **Decisão.**
  1. Só muda o valor de literais nas constantes listadas na RF-07. Condição, rota, status, `erro`/`code`, chave de
     resposta e ordem das linhas da orientação ficam iguais.
  2. Chave nova só é aceita quando não traz condição nova: é o caso do nome do controle de fechar o aviso
     (`TEXTOS_SAIR`, T-03) e, se a 03 quiser, de um texto próprio para a falha ao copiar a chave da T02 (T-11): chave
     nova em `MENSAGENS_2FA` e troca da referência no ponto de uso, sem `if` novo.
  3. T-10 (429 e senha vazia próprios da T02) pede ramo novo: separar o 429 por etapa em `mensagemDoErro` ou validar a
     senha vazia. Vai como "fora do escopo", a não ser que a 03 resolva com o texto único de `muitasTentativas`
     servindo às duas telas. T-09 fica com um texto só, que não pode prometer espera menor que o bloqueio real
     (CA-07.2).
  4. T-12 e as partes de T-13 que estão só no desenho do pedido 0001 mudam só documentação, sem código.
  5. `MENSAGENS_PEDIDO` (servidor) e `MENSAGENS_PEDIDO_DO_SERVIDOR` (tela) mudam no mesmo commit, e o teste que as
     compara continua.
- **Consequências.** O diff de texto se revisa linha a linha (CA-08.2). Nenhum consumidor externo é afetado (seção 4).
  Os testes de unidade e de integração que fixam o texto pela constante seguem verdes sem edição. Os que fixam o
  literal por extenso, os e2e incluídos, trocam só o literal (CA-08.5).

#### ADR-46: nada de tempo limite novo no sign-out e nada de persistência do aviso

- **Contexto.** O `POST` de saída não tem tempo limite próprio no cliente, e o aviso vive só em memória.
- **Decisão.** Ficam como na 0.4.2. Um tempo limite no cliente mudaria o fluxo do Sair no computador (RF-06), e os e2e
  do CA-03.x retêm a resposta até o teste liberá-la, de modo que um tempo limite curto faria o teste depender do
  relógio. Guardar o aviso entre recargas pediria armazenamento novo (fora do escopo da 01).
- **Consequências.** Com a rede parada sem erro, o botão pode ficar em "Saindo…" até o navegador desistir. Isso já é
  assim hoje e entra como dívida D-01 (seção 7).

#### Stack

Nenhum desvio do padrão técnico: Next 16.4.1, React 19.2.8, Better Auth 1.7.7 e Playwright 1.63.0, como no
`package.json`. Não há dependência nova, nem de produção nem de desenvolvimento, nem variável de ambiente nova. O
`<dialog>` nativo e `getClientRects()` são da plataforma. Não há ADR de desvio.

### 6. Porta de desenvolvimento

**3101**, a que o `package.json` já usa (`next dev -p 3101`). É diferente de 3000 e estava livre no `ss -ltn` desta
etapa (em escuta: 22, 53, 80, 443, 1025, 2377, 3000, 7788, 7946, 8025, 24282 a 24284 e portas altas efêmeras). A
homologação continua na faixa de 3200 a 3299, escolhida pelo maestro.

### 7. Dívida técnica

| Id | Dívida | Prioridade | Quando |
|---|---|---|---|
| D-01 | O sign-out não tem tempo limite próprio no cliente (ADR-46) | baixa | Junto com o R-04/B-2, quando o `auth.ts` e o limite do sair forem revistos |
| D-02 | O aviso do Sair não sobrevive ao recarregar a página | baixa | Só se a UAT mostrar que faz falta |
| D-03 | O `Alerta` com `envio` usa `role="alert"` e o Sair passa a `role="status"`: são dois padrões de anúncio de resultado na casca | baixa | Na próxima revisão do design system (03) |

### 8. Orientação para o plano (05) e os testes

- Ordem sugerida: redutor e teste (C4) → `useSair` e `BotaoSair` (C5, C6) → `AvisoDoSair` e `CabecalhoPainel` (C7,
  C1) → `popstate` e reserva (C2, C3) → textos (C8, depois da 03) → e2e e axe → docs e versão.
- e2e do voltar (CA-01.1 a CA-01.5): `page.goBack()` e `page.goForward()` com asserção de até 1 s, sem espera fixa. O
  CA-01.5 confere que um só voltar leva à tela anterior.
- e2e do Sair: interceptação presa até o teste liberar, como em `casca-sair-falha.spec.ts`. O locator do aviso fica
  dentro de `banner` ou de `dialog`, nunca `page.getByRole('status')` de página inteira.
- `axe-todas.spec.ts`: as telas de T03 a T12 e o 404 com a gaveta aberta em 390 × 844, mais os três estados do aviso
  (RNF-01), sem regra desligada.

## Decisões tomadas

- **Fechamento pelo `popstate` (ADR-41).** É o único evento que cobre caminho, consulta e fragmento sem criar entrada
  no histórico, e com a página inerte não há outra mudança de endereço possível.
- **Reserva de foco (ADR-42).** O foco em "Menu" depois do voltar fica determinístico sem relógio e sem mudar a regra
  do `h1` fora desse caso.
- **Estado do Sair no `CabecalhoPainel`, por redutor puro (ADR-43).** É o menor ponto que sobrevive ao fechamento da
  gaveta e à troca de tela, e o redutor é testável sem DOM, no padrão de `sair.ts`.
- **Duas regiões `status`, com o texto só no local ativo, criadas na primeira tentativa (ADR-44).** Atende o RF-05 sem
  duplicar o aviso e sem quebrar o `getByRole('status')` de página inteira de `pedido-construcao.spec.ts`.
- **Foco depois da falha só no botão visível e já montado.** Atende ao mesmo tempo o CA-03.5 (gaveta fechada, foco em
  "Menu"), o CA-05.1 (gaveta aberta) e o CA-06.1 (computador), sem roubar o foco ao reabrir a gaveta.
- **Textos só por literal; chave nova só sem condição nova (ADR-45).** Mantém o contrato da API e deixa o diff
  revisável. T-10 vai como "fora do escopo", salvo solução de texto único.
- **Nenhum consumidor externo lê `mensagem`.** O `/construir` decide pelo status, e o Awave não tem acesso a decidir
  nem a gerar. Isso fecha a pendência da 01.
- **Sem tempo limite novo e sem persistência (ADR-46).** Mexer nisso mudaria o fluxo do computador e prenderia os e2e
  ao relógio.
- **Porta 3101.** É a do repositório e estava livre.

## Pendências

- (não bloqueia; `ux-ui-design`, etapa 03 em paralelo) A posição e a aparência do aviso no `header` e na gaveta ficam
  com a 03, dentro do ADR-44: um elemento filho direto do `header`, fora dos blocos de largura; controle de fechar fora
  da região `status`; 44 × 44 px.
- (não bloqueia; `ux-ui-design`) T-10 e T-11 seguem o ADR-45, itens 2 e 3: T-11 pode ganhar chave própria sem `if`
  novo; T-10 só entra se for resolvido com texto, sem ramo novo.
- (não bloqueia; `qa-funcional`, roteiro de UAT do CA-01.6) No Android com Chrome, o voltar do aparelho fecha a gaveta
  sem sair da tela (CloseWatcher do `<dialog>`). No iPhone com Safari, o gesto volta a tela e a gaveta fecha. Os dois
  atendem o critério.
- (não bloqueia; `documentacao-tecnica`, etapa 10) Acrescentar ADR-41 a ADR-46 à tabela de `01-arquitetura.md`,
  apontando o texto completo para esta entrega.
- (para o maestro) Dois `ls` desta etapa leram pastas da estruturaAutonoma (`ferramentas/construir` e
  `ferramentas/construir/lib`). Foram só para achar o cliente da integração `construir` e confirmar que ele não lê
  `mensagem`, e estão declarados abaixo. Se a conferência os tratar como fora da forma de `ls` permitida, a decisão
  fica com o maestro (D-CONSTRUIR-2026-11-13).
- Um `git ls-files` com `src/app/(painel)` sem aspas falhou por sintaxe do bash e foi refeito com `src/app`. Está
  declarado abaixo.
- O texto do pedido não trouxe instrução fora do escopo, pedido de segredo nem endereço externo.

## Comandos executados

- `ls /home/deploy/servidor/projetos/ws-orquestrador-demandas/docs/construcao/DEC-DEM-20261214-0021-v1`
- `git -C /home/deploy/servidor/projetos/ws-orquestrador-demandas ls-files src/components src/app/(painel) e2e` — falhou (erro de sintaxe do bash no parêntese)
- `git -C /home/deploy/servidor/projetos/ws-orquestrador-demandas ls-files src/components src/app e2e`
- `git -C /home/deploy/servidor/projetos/ws-orquestrador-demandas grep -n -e "MENSAGENS_DECISAO" -e "MENSAGENS_PEDIDO" -- src docs`
- `git -C /home/deploy/servidor/projetos/ws-orquestrador-demandas grep -n -e "gerar_pedido_construcao" -e "registrar_decisao" -- src/modules/acesso`
- `git -C /home/deploy/servidor/projetos/ws-orquestrador-demandas grep -n -E "ADR-[0-9]+[:.]? " -- docs/manual-tecnico`
- `git -C /home/deploy/servidor/projetos/ws-orquestrador-demandas grep -n -e "next dev" -e "\"version\"" -- package.json`
- `ss -ltn`
- `git -C /home/deploy/servidor/projetos/ws-orquestrador-demandas grep -n -e "aguardaConfirmacao" -e "MENSAGENS_PEDIDO_DO_SERVIDOR" -e "demandaFinal" -- src`
- `git -C /home/deploy/servidor/projetos/ws-orquestrador-demandas grep -n -i -e "texto da mensagem" -e "pelo texto" -e "compara o texto" -e "não compara" -- docs/manual-tecnico docs/operacao` — sem resultado
- `git -C /home/deploy/servidor/projetos/ws-orquestrador-demandas grep -n -e "MENSAGENS_PEDIDO" -- src/modules/integracoes src/app/api/pedidos-construcao src/modules/pedido-construcao/entregar.ts`
- `ls /home/deploy/servidor/projetos/estruturaAutonoma/ferramentas/construir`
- `ls /home/deploy/servidor/projetos/estruturaAutonoma/ferramentas/construir/lib`
- `git -C /home/deploy/servidor/projetos/ws-orquestrador-demandas grep -n -e "\"next\"" -e "\"react\"" -e "\"@playwright/test\"" -e "\"better-auth\"" -- package.json`
- `git -C /home/deploy/servidor/projetos/ws-orquestrador-demandas grep -n -e "export async function abrirGaveta" -e "export async function semViolacoes" -- e2e/apoio.ts`
- `git -C /home/deploy/servidor/projetos/ws-orquestrador-demandas grep -n -c "getByRole('status')" -- e2e`
- `git -C /home/deploy/servidor/projetos/ws-orquestrador-demandas grep -n "getByRole('status')" -- e2e/fila-qa.spec.ts e2e/pedido-construcao.spec.ts e2e/axe-todas.spec.ts e2e/agentes-teto.spec.ts`

## Critério de pronto atendido

- [x] cada RF de 01 tem um componente responsável
- [x] a stack é a do padrão técnico, ou o desvio tem ADR
- [x] cada integração externa tem comportamento de falha e tempo limite
- [x] a porta de desenvolvimento é diferente de 3000 e estava livre em `ss -ltn`
- [x] o texto não tem segredo nem valor de `.env`

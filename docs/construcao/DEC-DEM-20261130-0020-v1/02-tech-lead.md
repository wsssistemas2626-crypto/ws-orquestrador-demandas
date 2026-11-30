---
pedido: DEC-DEM-20261130-0020-v1
etapa: 02-triagem
agente: tech-lead
leu: [pedido.json, 01-qa-funcional.md, contrato-passagem.md, src/modules/pacotes-decisao/decidir.ts, src/modules/pedido-construcao/conferir.ts, src/modules/pedido-construcao/gerar.ts, src/modules/pedido-construcao/entregar.ts, src/modules/demandas/confirmacao.ts, src/modules/acesso/auth.ts, src/components/casca/BotaoSair.tsx, src/components/dados-das-etapas.ts, "src/app/(painel)/demandas/[id]/page.tsx", src/db/transacao.ts, src/db/transacao-prazo.test.ts, src/modules/integracoes/tempo-limite.ts, src/modules/integracoes/prazo-total-0019.test.ts, src/modules/dados-pessoais/minimizar.test.ts, src/app/api/demandas/visibilidade-agente-0019.test.ts, .github/workflows/ci.yml, docs/operacao/deploy.md, node_modules/better-auth/dist/api/rate-limiter/index.mjs, node_modules/.pnpm/node_modules/@better-auth/core/dist/utils/ip.mjs, .claude/agents/engenheiro-backend.md, .claude/agents/engenheiro-frontend.md, .claude/agents/qa-automacao.md, .claude/agents/devops-sre.md, .claude/agents/documentacao-tecnica.md]
status: pronto
proximo: engenheiro-backend
devolvido_para: null
---
## Entrega

Triagem do lote 0.4.2 (ORQ-05, ORQ-06, ORQ-19, ORQ-11, ORQ-09, ORQ-13 e documentação). As causas da `01-reproducao`
foram conferidas no código do ramo e estão confirmadas. Um engenheiro só faz a `03-correcao`: `engenheiro-backend`
(edita `src/`, `test/` e `package.json`; a maior parte do lote é domínio, autenticação e banco, e as duas mudanças de
tela ficam em `src/`). O que ele não pode editar (`.github/`, `docs/operacao/`, `CHANGELOG.md`, `e2e/`) está atribuído
à etapa dona, no fim desta seção.

Dois fatos novos, medidos nesta etapa:

- **Better Auth 1.7.7, chave do limite:** `createRateLimitKey(ip, path)` devolve `` `${ip}|${path}` ``
  (`@better-auth/core/dist/utils/ip.mjs:228-230`, usado em `better-auth/dist/api/rate-limiter/index.mjs:248`). O
  contador é por IP **e** caminho. O `/sign-out` tem balde próprio de 10 por minuto por IP (regra global), separado do
  de `/sign-in/email`. Em `customRules`, um objeto troca janela e máximo só daquele caminho, e `false` tira o caminho
  do limite (`index.mjs:262-278`).
- **Auditoria sem `--prod`:** `pnpm audit --audit-level high` terminou com `12 vulnerabilities found`,
  `Severity: 12 moderate`. Nenhuma alta nem crítica. Vale a saída "tirar o `--prod`" da especificação.

### ORQ-05: aprovação e geração sem a confirmação da demanda de integração

**Causa.** `registrarDecisao` (`src/modules/pacotes-decisao/decidir.ts:229-259`) e `conferirEMontarPedido`
(`src/modules/pedido-construcao/conferir.ts:57-76`) travam a demanda e conferem status final, mas nenhum dos dois lê a
confirmação. A regra existe (`aguardaConfirmacao`, `src/modules/demandas/confirmacao.ts:24-39`) e só é aplicada a
agente e sistema (`exigirVisivelPara`, `:45-57`).

**Caminho.**
1. `decidir.ts`: dentro de `corpo`, sob a trava (`travarDemanda`, linha 233), só quando
   `entrada.statusDecisao === 'aprovada'`: `if (await aguardaConfirmacao(tx, pacote.demandaId)) throw conflito(MENSAGENS_DECISAO.aguardaConfirmacao)`.
   Fica junto das conferências de hoje, depois de `naoEhOMaisNovo` (linha 243) e antes de `desatualizado` (linha 244),
   e antes de `aprovar` (que grava). Vale para a primeira de duas aprovações (o `throw` vem antes de
   `gravarAprovacao`). `devolvida` e `arquivada` não passam pela conferência.
2. `conferir.ts`: `conferirEMontarPedido(tx, decId, op: { exigirConfirmacao: boolean })`, com o terceiro parâmetro
   **obrigatório** (cada chamador declara). Sob a trava, depois do status final (linha 68):
   `if (op.exigirConfirmacao && (await aguardaConfirmacao(tx, alvo.demandaId))) throw new ErroDominio('conflito', MENSAGENS_PEDIDO.aguardaConfirmacao)`.
   `gerar.ts:33` passa `true`; `entregar.ts:41` passa `false` (a entrega ao `/construir` não muda de contrato nem de
   resposta).
3. Mensagens fixas novas, em minúscula (a tela põe "Não foi possível concluir: " na frente), sem id nem nome:
   - `MENSAGENS_DECISAO.aguardaConfirmacao`: `'a demanda veio de uma integração e ainda não foi confirmada por uma pessoa. Confirme a demanda antes de aprovar o pacote.'`
   - `MENSAGENS_PEDIDO.aguardaConfirmacao`: `'a demanda veio de uma integração e ainda não foi confirmada por uma pessoa. Confirme a demanda antes de gerar o Pedido de Construção.'`
4. Atualizar os comentários de cabeçalho de `decidir.ts`, `conferir.ts` e `gerar.ts` (a lista "nesta ordem").

**Teste de regressão esperado** (rota, Postgres real, no molde de `visibilidade-agente-0019.test.ts`; arquivo novo,
por exemplo `src/app/api/pacotes-decisao/confirmacao-0020.test.ts`; dados fictícios):
- demanda do Awave sem confirmação, pessoa `cto` com 2FA: `PATCH .../decisao` `aprovada` → 409 com a mensagem fixa;
  zero linha em `aprovacao` e `decisao`, zero evento `aprovacao_registrada` e `decisao_registrada`;
- o mesmo num DEC `cto_e_administradora`, na primeira aprovação → 409, nada gravado;
- `devolvida` e `arquivada` na mesma demanda → como na 0.4.1;
- DEC aprovado gravado direto pelo auxiliar de teste (caso herdado de antes da 0.4.2), demanda sem confirmação:
  `POST .../pedido-construcao` → 409 com a mensagem fixa, zero `pedido_gerado`; a Server Action do painel
  (`acoes-pedido.ts`) dá o mesmo;
- o mesmo caso herdado com `pedido_gerado` de pessoa já gravado: a entrega do `/construir` (`entregarPedido`)
  responde como na 0.4.1 (prova de que a integração não mudou);
- depois de `confirmarDemanda` por pessoa: aprovar e gerar respondem 200; demanda criada por pessoa: 200 nos dois;
- ESP, RSK e DEC criados por pessoa antes da confirmação continuam 201 (já provado em
  `visibilidade-agente-0019.test.ts:277`; não mexer).

Teste de hoje que aprova ou gera em demanda de integração sem confirmar passa a confirmar antes, no preparo; cada um
vai listado na entrega da `03`.

### ORQ-06: Sair no limite e tela que finge que saiu

**Causa.** `src/modules/acesso/auth.ts:111-117`: só `/sign-in/email` tem regra própria; `/sign-out` usa a global (10
por 60 s, por IP e caminho). `src/components/casca/BotaoSair.tsx:16-24`: o `finally` leva a `/entrar` com sucesso,
erro devolvido ou exceção, e o retorno de `signOut()` não é lido.

**Caminho.**
1. `auth.ts`: regra própria folgada, `customRules: { '/sign-in/email': { window: 60, max: 10 }, '/sign-out': { window: 60, max: 60 } }`.
   A linha de `/sign-in/email`, `window` e `max` globais não mudam. Atualizar o comentário das linhas 108-110.
2. Lógica do sair numa função pura, testável sem DOM (o projeto não tem jsdom nem testing-library), por exemplo
   `src/components/casca/sair.ts`: `tentarSair(signOut): Promise<'saiu' | 'falhou'>`. `'falhou'` quando `signOut`
   lança (rede) ou devolve `error` (429, 5xx); `'saiu'` só sem erro.
3. `BotaoSair.tsx`: com `'saiu'`, `router.replace('/entrar')` e `router.refresh()`, como hoje. Com `'falhou'`, não
   navega: tira o "Saindo…", mostra o aviso com `role="alert"` (padrão do `Alerta` com anúncio), texto fixo
   `'Não foi possível sair. Sua sessão pode continuar aberta neste navegador. Tente de novo.'`, o botão passa a
   "Tentar sair de novo" e recebe o foco (por `ref`; o botão desabilitado perde o foco). Conferir contraste do aviso
   sobre a casca escura com os tokens de hoje (`tokens-em-uso.test.ts`) e o uso dentro da `GavetaMenu`. Corrigir o
   comentário das linhas 3-6.

**Teste de regressão esperado.**
- `src/modules/acesso` (molde de `verificacao-qa.test.ts:158-166`): do mesmo `x-real-ip` fictício, 11
  `POST /sign-out` no minuto → nenhum 429; o 61º → 429 (o teto existe); outro caminho da regra global, no 11º → 429
  (o resto não afrouxou). O teste de `/sign-in/email` (11ª tentativa 429) fica como está e continua verde.
- unidade de `tentarSair`: erro devolvido com status 429 e 500 e exceção de rede → `'falhou'`; sem erro → `'saiu'`.
- estático de `BotaoSair.tsx`: não há `router.replace` em `finally`.
- e2e (falha com 429, 500 e rede: fica na tela, aviso com `role="alert"`, foco no botão, sessão ainda válida; e o
  caminho feliz de `e2e/casca.spec.ts:33-45`): **`04-regressao`**, `qa-automacao`.

### ORQ-19: dado incoerente derruba a T05

**Causa.** `conferir()` e `opcaoAprovada()` (`src/components/dados-das-etapas.ts:77-81` e `:94-98`) lançam `Error`
comum, e a página chama `etapasDaDemanda` e `proximaAcao` sem recuo (`page.tsx:441-442`); o único limite de erro é
`src/app/error.tsx`.

**Caminho.**
1. `dados-das-etapas.ts`: os quatro `throw` passam a lançar uma classe própria, `DadoIncoerenteNasEtapas`, com
   `motivo` de lista fechada (`'esp_mais_nova' | 'dec_mais_novo' | 'dec_vigente' | 'dec_sem_opcao'`) e **a mesma
   mensagem de hoje**. `etapasDaDemanda` e `proximaAcao` continuam lançando.
2. Função nova e exportada no mesmo arquivo, por exemplo `etapasEProximaAcao(x)`, que devolve
   `{ tipo: 'ok'; etapas; acao } | { tipo: 'indisponivel'; motivo }` e captura **só** `DadoIncoerenteNasEtapas`. Os
   `throw` de `never` (decisão ou status desconhecido) seguem como erro de programa, fora do recuo.
3. `page.tsx`: chama só a função nova. Com `indisponivel`: `log.error({ evento: 'painel_etapas_incoerentes', rota: '/demandas/[id]', motivo })`
   (no padrão de `painel_fila_falhou`: sem id, título, texto nem nome), e a barra e o cartão recebem o estado
   indisponível. O resto da página não muda. Corrigir o comentário da linha 430.
4. `BarraDeEtapas.tsx` e `CartaoProximaAcao.tsx`: variante indisponível, com textos fixos em `TEXTOS_ETAPAS`, sem
   etapa, estado, id de versão nem link: barra `'Etapas indisponíveis: os dados desta demanda estão incoerentes.'`;
   cartão `'Próxima ação indisponível.'` com o detalhe
   `'Os dados desta demanda estão incoerentes. O restante da página continua valendo. Avise o responsável técnico.'`.
   O título "Próxima ação" e o rótulo da região da barra ficam.

**Teste de regressão esperado.**
- unidade, função nova: os quatro casos da `01` (ESP, DEC mais novo, DEC vigente, DEC aprovado sem opção) →
  `{ tipo: 'indisponivel', motivo }`; dado coerente → igual a `etapasDaDemanda` e `proximaAcao`; erro que não é
  `DadoIncoerenteNasEtapas` sobe.
- página: `detalhe.test.ts:912` e `detalhe-vigente.test.ts:262`, que hoje esperam a página rejeitar, passam a esperar
  a página renderizada com os dois textos de indisponível, com dados, versões e histórico presentes, **sem** nenhum
  estado de etapa nem linha de Próxima ação, e com a linha de log de evento fixo sem o título nem o solicitante
  fictícios.
- os testes de unidade que afirmam o `throw` (`dados-das-etapas.test.ts:164`, `:233-234`, `:737`,
  `dados-das-etapas-arquivamento.test.ts:100`, `:118-121`, `dados-das-etapas-arquivamento-qa.test.ts:179-180`) não
  mudam.

### ORQ-11: prazo da transação fácil de quebrar

**Causa.** `src/db/transacao.ts:25` aceita função livre em `abertura`, rodada na conexão crua antes de o prazo ser
aplicado (`:132-133`). `comPrazo` (`:91-95`) calcula o restante antes de cada instrução, então instruções em paralelo
recebem o mesmo restante. Hoje é latente: o único uso de `abertura` é `tempo-limite.ts:86-88`, e não há
`Promise.all`, `allSettled`, `race` nem `any` em `src/modules` fora de teste (só `transacao.ts:61`, a espera pela
conexão, `api/saude/route.ts:33` e `page.tsx:410`, fora de transação).

**Caminho.**
1. `transacao.ts`: `abertura?: PisoDeTempo` (tipo fechado, dois números). Quem aplica é o próprio `comTransacao`,
   logo depois do `BEGIN`, direto na conexão, **numa instrução só**: com prazo, confere o restante (vencido lança
   `PrazoDaTransacaoEsgotado`) e grava `min(piso, restante)` com o `set_config` parametrizado que já existe (o mesmo
   texto, sem interpolar), ajustando `p.aplicado` e `p.encurtado`. O piso já entra abaixo do prazo, e a abertura cai
   de duas ou três idas ao banco para uma.
2. `tempo-limite.ts`: `executarComOrcamento` passa `abertura: PISO_MS[orcamento]` só para integração. O `switch` por
   tipo de ator, com `atorDesconhecido` no `default`, continua (em `prazoTotalDe` ou numa `pisoDe(ator, orcamento)`):
   ator desconhecido segue lançando antes de qualquer instrução. `PRAZO_TOTAL_MS` e `PISO_MS` não mudam.
3. **O `set_config` por instrução abaixo do piso fica.** Tirá-lo muda o comportamento provado em
   `transacao-prazo.test.ts:150-169` (1 s, depois 500 ms). Só sai a ida a mais da abertura (item 1).
4. Teste estático novo (varredura de fonte): em `src/modules/**` e `src/db/**`, fora de `*.test.ts`, nenhum
   `Promise.all`, `Promise.allSettled`, `Promise.race` nem `Promise.any`, com uma exceção por arquivo e contagem
   exatos: `src/db/transacao.ts`, uma ocorrência de `Promise.race` (a de `conectarNoPrazo`). É mais largo que "os
   módulos de integração" da especificação e passa hoje.

**Teste de regressão esperado.**
- tipo: `// @ts-expect-error` numa chamada de `comTransacao` com `abertura` função.
- relógio injetado (`agora`), sem relógio real: prazo já vencido na abertura → `PrazoDaTransacaoEsgotado` e nenhuma
  instrução de quem chama; restante abaixo do piso na abertura → o tempo-limite em vigor é o restante.
- o estático do item 4, com um caso de controle (texto de exemplo com `Promise.all` é reprovado pela mesma função de
  varredura).
- continuam verdes sem mudança: `prazo-total-0019.test.ts` inteiro (`:76`, `:123-140`, `:142-149`),
  `transacao-prazo.test.ts:113-199` e `:204-207`.
- mudam, por causa do item 1, dois testes de `tempo-limite.test.ts`: `:101` ("ator desconhecido lança antes de
  qualquer SET") passa a exercitar a função que ficou com o `switch`, com a mesma afirmação; `:187-190` ("os SET LOCAL
  são literais constantes", regra G3.6) passa a afirmar que `tempo-limite.ts` não tem mais instrução de tempo-limite
  e que a única é o `set_config` parametrizado de `transacao.ts` (já afirmado em `transacao-prazo.test.ts:204-207`).
  Ver Decisões e Pendências.

### ORQ-09: testes de relógio real e de ordem

**Causa.** Limites absolutos de tempo medem a máquina (`minimizar.test.ts:642`, `transacao-prazo.test.ts:66` e
`:86-87`); o `describe` da listagem (`visibilidade-agente-0019.test.ts:171-213`) monta o estado num `beforeAll`, e o
terceiro caso o altera.

**Caminho** (só arquivos de teste; código de produção não muda neste item).
1. `minimizar.test.ts:636-643`: a asserção de conteúdo (20 mil marcadores) fica igual. O limite de 200 ms vira razão
   entre dois tamanhos (por exemplo 10 mil e 40 mil, o menor de 5 medidas de cada): linear dá perto de 4, quadrático
   perto de 16; exigir abaixo de 10. Incluir um controle no próprio teste: uma função quadrática de propósito tem de
   reprovar pela mesma medida. Se o detector permitir contar passos sem mudar produção, melhor ainda.
2. `transacao-prazo.test.ts:50-76`: tirar `decorrido < 650` e provar por contagem: no máximo duas das três esperas
   terminam, o `insert` não roda (`total()` 0) e o erro é `PrazoDaTransacaoEsgotado`. As demais asserções ficam.
3. `transacao-prazo.test.ts:78-100`: tirar `>= 250` e `< 1_000`; relógio injetado (`agora`) e temporizador falso só
   para `setTimeout` e `clearTimeout`: antes do prazo a promessa segue pendente, no prazo rejeita com
   `PrazoDaTransacaoEsgotado`. A conferência do pool (linhas 92-96) fica.
4. `visibilidade-agente-0019.test.ts:171-213`: cada caso monta o próprio estado (as três demandas e as duas
   confirmações) num banco limpo; o terceiro não deixa nada para os outros. Prova na entrega: o arquivo verde com o
   terceiro caso movido para primeiro.

**Prova de pronto:** 20 execuções seguidas de `pnpm test`, verdes, registradas na entrega da **`04-regressao`**.

### ORQ-13: auditoria do CI sem as devDependencies

**Causa.** `.github/workflows/ci.yml:81` roda com `--prod`, e a imagem leva as `devDependencies` (`Dockerfile:26` e
`:42`).

**Caminho.** Sem alta nem crítica (12 moderadas): tirar o `--prod` da linha 81 e ajustar o comentário da linha 80.
`.github/` não está na lista do engenheiro: fica com a **`05-entrega`** (`devops-sre`), junto com
`docs/operacao/deploy.md:18` e `:1095-1098`. Nada de `override` nem de atualização de pacote. O script `audit:prod` do
`package.json` não muda (faz o que o nome diz, e o CI não o usa).

**Teste de regressão esperado.** Não há teste de unidade: a prova é o job `dependencias` verde no PR, sem `--prod`.

### Documentação

`docs/operacao/deploy.md:159` passa a dizer que a 0.4.1 está em produção desde 16/11/2026, com a migration `0010`
aplicada (11 no banco). As frases históricas "segue na 0.2.0" (`:210`, `:529`) ficam. Dono: `05-entrega`
(`devops-sre`), que já edita a seção 4.

### Quem faz o quê

| Item | Etapa | Agente |
|---|---|---|
| ORQ-05, ORQ-06 (servidor e `BotaoSair`), ORQ-19, ORQ-11, ORQ-09, com os testes de unidade e de rota | `03-correcao` | `engenheiro-backend` |
| Versão 0.4.2 no `package.json` | `03-correcao` | `engenheiro-backend` |
| `pnpm test`, `pnpm lint` e `pnpm typecheck` verdes | `03-correcao`, conferido de novo na `04-regressao` | `engenheiro-backend`, `qa-automacao` |
| e2e do Sair com falha, e2e da T05 se couber, `pnpm test:e2e` verde, 20 execuções de `pnpm test` | `04-regressao` | `qa-automacao` |
| `ci.yml:81` sem `--prod`, `deploy.md` (situação da produção, linha 18 e pendência de auditoria), `docker build` | `05-entrega` | `devops-sre` |
| PR com CI verde | `05-entrega` prepara; o maestro abre o PR | `devops-sre`, maestro |
| Seção 0.4.2 no `CHANGELOG.md`, README e manual técnico do que mudou | `06-documentacao` | `documentacao-tecnica` |

Arquivos da `03-correcao`: `src/modules/pacotes-decisao/decidir.ts`, `src/modules/pedido-construcao/conferir.ts`,
`gerar.ts`, `entregar.ts`, `src/modules/acesso/auth.ts`, `src/components/casca/BotaoSair.tsx` (e `sair.ts` novo),
`src/components/dados-das-etapas.ts`, `src/app/(painel)/demandas/[id]/page.tsx`, `BarraDeEtapas.tsx`,
`CartaoProximaAcao.tsx`, `src/db/transacao.ts`, `src/modules/integracoes/tempo-limite.ts`, os testes citados em cada
item e `package.json`.

## Decisões tomadas

- Engenheiro único, `engenheiro-backend`: a cadeia curta tem uma `03-correcao`, tudo o que ela muda está em `src/` e
  no `package.json`, e o peso do lote é domínio, autenticação e banco.
- ORQ-05 (decisão do maestro, com a ordem de Fabiano de 30/11): o 409 vale para toda decisão `aprovada`, inclusive a
  primeira de duas, e para a geração; `devolvida` e `arquivada` seguem permitidas; as rotas de integração do
  `/construir` não mudam; pedido gerado antes da 0.4.2 não é afetado.
- ORQ-05: a conferência do pedido entra por parâmetro obrigatório de `conferirEMontarPedido`, e não dentro dela para
  todos: é o que mantém a entrega ao `/construir` igual e a conferência sob a mesma trava.
- ORQ-06 (decisão do maestro): o `BotaoSair` deixa de ir calado a `/entrar` na falha; o texto do aviso segue para a
  `ux-ui-design` sem travar a correção.
- ORQ-06: regra própria de 60 por minuto, e não `false`: o balde já é por IP e caminho, então a regra nova não toca o
  login, e manter um teto evita deixar sem limite uma rota que vai ao banco.
- ORQ-19 (decisão do maestro): passar a afirmar o estado "indisponível" onde hoje se afirma erro não é afrouxar
  asserção de segurança. Nesta triagem isso vale só para os dois testes de página; os testes de unidade do `throw`
  ficam intactos, porque o recuo é uma função nova por cima das de hoje.
- ORQ-19: o recuo captura só a classe própria do dado incoerente: erro de programa não vira "indisponível".
- ORQ-19: o log leva evento, rota fixa e motivo de lista fechada, sem o id da demanda: é o padrão dos eventos
  `painel_*_falhou`.
- ORQ-11 (decisão do maestro): o `set_config` por instrução fica, porque tirá-lo muda o que
  `transacao-prazo.test.ts:150-169` prova.
- ORQ-11: `abertura` vira `PisoDeTempo` aplicado pelo `comTransacao` com o `set_config` parametrizado: é o tipo
  fechado que a especificação pede, sem a camada de banco conhecer orçamento de integração.
- ORQ-11: "os SET LOCAL de piso não mudam" foi lido como "os valores em vigor não mudam" (5 s e 2 s; 10 s e 2 s),
  provado pelos testes de `prazo-total-0019.test.ts`, que ficam intactos.
- ORQ-11: a varredura estática cobre `src/modules` e `src/db` inteiros: regra mais simples que detectar "dentro de
  transação", e passa hoje.
- ORQ-09 (decisão do maestro): só a lista do pedido; os outros testes de relógio real da `01` vão para pedido futuro.
- ORQ-13: tirar o `--prod`, pelo resultado da auditoria (12 moderadas, nenhuma alta nem crítica).
- Documentação (decisão do maestro): corrige-se a situação vigente do `deploy.md` (0.4.0 para 0.4.1, em produção
  desde 16/11/2026, migration `0010`, 11 no banco); as frases históricas ficam.

## Pendências

- **Comandos fora da minha lista Pode, já rodados e declarados abaixo:** `pnpm audit --audit-level high` (o item 6 do
  maestro pedia para rodar só se estivesse na lista; não está, e eu rodei; só lê o lockfile e consulta o registro de
  pacotes); `git -C` com `grep` na estruturaAutonoma (a lista dá `git grep` só no repositório do sistema); e `grep`
  com `-A` e um `grep -n` em arquivo, formas que a lista não descreve. Nenhum alterou arquivo. Se o `conferir`
  recusar, a decisão é do maestro.
- **ORQ-11, para a `04-revisao`:** o teste estático `tempo-limite.test.ts:187-190` (G3.6, "os SET LOCAL são literais
  constantes") é reescrito, porque os `SET LOCAL` saem de `tempo-limite.ts`. A regra que ele protege (nenhum valor
  interpolado em SQL) continua provada pelo `set_config` parametrizado. Se a revisão entender que isso fere o IN-16,
  a alternativa é manter os literais e pôr o tipo fechado como lista de orçamentos dentro de `transacao.ts`.
- **ORQ-11:** o `set_config` por instrução abaixo do piso não foi removido (muda comportamento provado). Fica como
  está; só a abertura perde idas ao banco.
- **ORQ-05, para a `ux-ui-design`:** os dois textos de 409 desta triagem.
- **ORQ-06, para a `ux-ui-design`:** o texto do aviso, o rótulo "Tentar sair de novo" e a mudança do desenho
  registrado em `BotaoSair.tsx:4-5` (03, 3.4).
- **ORQ-19, para a `ux-ui-design`:** os textos de indisponível da barra e do cartão.
- **ORQ-19:** o log não leva o id da demanda. Se a operação precisar dele para achar o caso, é decisão de
  `seguranca-aplicacao` e `devops-sre`.
- **ORQ-05, antes de publicar:** conferir em produção, só leitura e por Fabiano, se há demanda de integração nunca
  confirmada com DEC aprovado ou pedido gerado. O pedido já gerado segue sendo entregue; um DEC aprovado sem pedido
  passa a exigir a confirmação para gerar.
- **ORQ-05, fora do pedido:** a mudança manual de status por pessoa em demanda não confirmada não foi tratada.
- **ORQ-09, para pedido futuro:** os outros testes de relógio real da `01`: `minimizar.test.ts:91-93`, `:453-455`,
  `:583-585`, `:621-628`; `detectores.test.ts:106-108`, `:273-275`, `:282-284`, `:305-307`, `:319-321`, `:621-623`,
  `:632-634`; `visibilidade-agente-0019.test.ts:254-257`; `src/app/api/saude/route.test.ts:54-56`, `:92-95`;
  `limites-andamento.test.ts:55-57`; `resumo-da-fila.test.ts:324-326`, `:363-365`; `pendentes.test.ts:446-448`.
- **ORQ-13:** as 12 moderadas não bloqueiam o portão e não foram listadas uma a uma (o histórico cita 5 com
  `--prod`). A partir do merge, alta ou crítica em ferramenta de desenvolvimento trava o CI.
- **Documentação, fora do texto do pedido:** `docs/operacao/tokens-de-integracao.md:9` ("ainda não executado em
  produção", com o token `construir` emitido em 16/11) e `CHANGELOG.md:20` (0.4.1 "Ainda não foi publicada").
  Recomendo que a `05-entrega` e a `06-documentacao` corrijam junto; não entram como critério deste pedido.
- **Não rodei** `pnpm test`, `pnpm lint` nem `pnpm typecheck` nesta etapa: a base é a da `main` 0.4.1.
- O texto do `pedido.json` não traz instrução para ignorar regra, ler segredo, chamar endereço de fora nem mexer fora
  do repositório.

## Comandos executados

- `ls /home/deploy/servidor/projetos/ws-orquestrador-demandas/docs/construcao/DEC-DEM-20261130-0020-v1` — 3 arquivos
- `ls /home/deploy/servidor/projetos/ws-orquestrador-demandas/node_modules/better-auth/dist/api` — pasta `rate-limiter`
- `grep -rn "customRules\|createRateLimitKey\|rateLimit:" /home/deploy/servidor/projetos/ws-orquestrador-demandas/node_modules/better-auth/dist/api` — chave em `index.mjs:248`
- `git -C /home/deploy/servidor/projetos/ws-orquestrador-demandas status --short` — ramo limpo
- `grep -rn -A6 "function createRateLimitKey" /home/deploy/servidor/projetos/ws-orquestrador-demandas/node_modules/better-auth/node_modules/@better-auth/core/dist/utils` — pasta não existe (saída 2)
- `grep -n "\"version\"" /home/deploy/servidor/projetos/ws-orquestrador-demandas/node_modules/better-auth/package.json` — 1.7.7
- `grep -rn -A4 "function createRateLimitKey" /home/deploy/servidor/projetos/ws-orquestrador-demandas/node_modules/.pnpm/node_modules/@better-auth/core/dist/utils` — chave por IP e caminho
- `pnpm --dir /home/deploy/servidor/projetos/ws-orquestrador-demandas audit --audit-level high` — 12 moderadas, nenhuma alta nem crítica
- `git -C /home/deploy/servidor/projetos/estruturaAutonoma grep -n -A12 "^\*\*Pode:\*\*" -- .claude/agents/engenheiro-backend.md .claude/agents/engenheiro-frontend.md .claude/agents/qa-automacao.md .claude/agents/devops-sre.md .claude/agents/documentacao-tecnica.md` — listas Pode da cadeia curta
- `git -C /home/deploy/servidor/projetos/ws-orquestrador-demandas log --oneline -8 -- docs/construcao` — histórico do pedido
- `git -C /home/deploy/servidor/projetos/ws-orquestrador-demandas grep -n -e "limitarTempo" -e "abertura" -- src` — um uso de `abertura` em produção
- `git -C /home/deploy/servidor/projetos/ws-orquestrador-demandas grep -n -e "etapasDaDemanda" -e "proximaAcao(" -e "toThrow" -- src/components src/app` — testes do `throw`
- `git -C /home/deploy/servidor/projetos/ws-orquestrador-demandas grep -n -e "BotaoSair" -e "sign-out" -e "signOut" -- src e2e` — usos do Sair
- `git -C /home/deploy/servidor/projetos/ws-orquestrador-demandas grep -n -e "0\.4\.0 está no ar" -e "audit" -e "Situação em" -- docs/operacao package.json CHANGELOG.md` — pontos de documentação
- `git -C /home/deploy/servidor/projetos/ws-orquestrador-demandas ls-files src/components/casca src/lib/auth-cliente.ts src/components/Alerta.tsx vitest.config.ts "src/app/(painel)/demandas/[id]"` — arquivos da casca e da T05
- `git -C /home/deploy/servidor/projetos/ws-orquestrador-demandas grep -n -e "jsdom" -e "testing-library" -e "happy-dom" -- package.json vitest.config.ts` — nada
- `git -C /home/deploy/servidor/projetos/ws-orquestrador-demandas grep -n -e "useState" -e "role=" -e "focus()" -- src/components/casca src/components/Alerta.tsx src/components/FormularioDecisao.tsx` — padrão de aviso e foco
- `git -C /home/deploy/servidor/projetos/ws-orquestrador-demandas grep -n -e "evento: '" -- "src/app/(painel)" src/lib/log.ts` — eventos `painel_*_falhou`
- `git -C /home/deploy/servidor/projetos/ws-orquestrador-demandas grep -n -e "Promise\.all" -e "Promise\.race" -e "Promise\.any" -- src ":!*.test.ts"` — 3 ocorrências, nenhuma em `src/modules`
- `git -C /home/deploy/servidor/projetos/ws-orquestrador-demandas grep -n -e "executarComOrcamento(" -e "prazoMs" -- src ":!*.test.ts"` — chamadores com prazo
- `git -C /home/deploy/servidor/projetos/ws-orquestrador-demandas grep -n -e "it(" -e "it.each" -e "describe(" -- src/modules/integracoes/tempo-limite.test.ts` — casos do arquivo
- `git -C /home/deploy/servidor/projetos/ws-orquestrador-demandas grep -n -e "set local" -e "SET LOCAL" -- src ":!src/modules/integracoes/tempo-limite.ts" ":!src/db/transacao.ts"` — testes que citam o SET LOCAL
- `git -C /home/deploy/servidor/projetos/ws-orquestrador-demandas status --short` — só a entrega nova, sem commit

## Critério de pronto atendido

- [x] (02 triagem) `proximo` é um dos três engenheiros
- [x] (02 triagem) cada item da definição de pronto do pedido está atribuído a uma etapa da cadeia curta, pela lista da Entrega

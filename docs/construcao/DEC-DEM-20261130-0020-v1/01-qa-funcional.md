---
pedido: DEC-DEM-20261130-0020-v1
etapa: 01-reproducao
agente: qa-funcional
leu: [pedido.json, contrato-passagem.md, src/modules/pedido-construcao/conferir.ts, src/modules/pedido-construcao/gerar.ts, src/modules/pedido-construcao/entregar.ts, src/modules/pacotes-decisao/decidir.ts, src/modules/demandas/confirmacao.ts, src/app/api/pacotes-decisao/[decId]/pedido-construcao/route.ts, src/modules/acesso/auth.ts, src/modules/acesso/auth.test.ts, src/components/casca/BotaoSair.tsx, src/lib/auth-cliente.ts, e2e/casca.spec.ts, src/components/dados-das-etapas.ts, "src/app/(painel)/demandas/[id]/page.tsx", src/app/error.tsx, src/db/transacao.ts, src/db/transacao-prazo.test.ts, src/modules/integracoes/tempo-limite.ts, src/modules/dados-pessoais/minimizar.test.ts, src/app/api/demandas/visibilidade-agente-0019.test.ts, vitest.config.ts, .github/workflows/ci.yml, package.json, pnpm-workspace.yaml, Dockerfile, docs/operacao/deploy.md, docs/operacao/tokens-de-integracao.md, CHANGELOG.md]
status: pronto
proximo: tech-lead
devolvido_para: null
---
## Entrega

Reprodução dos seis itens do lote (ORQ-05, ORQ-06, ORQ-19, ORQ-11, ORQ-09 e ORQ-13) e do ajuste de documentação, na
base do ramo `construcao/DEC-DEM-20261130-0020-v1` (versão 0.4.1 no `package.json`).

**Como foi reproduzido.** Este agente não tem Bash: nada foi executado. Cada "resultado obtido" abaixo vem da leitura
do código na base atual, com arquivo e linha. Os passos estão escritos para quem tem Bash (engenheiro ou
`qa-automacao`) repetir por teste automatizado; onde o resultado depende de execução, isso está dito no item e em
Pendências. Todos os dados de teste são fictícios (os de `test/integracoes.ts` e `test/pedidos-construcao.ts`).

**Severidade do lote: alta** (a maior entre os itens, a do ORQ-05).

| Item | Confirmado na base atual | Severidade | Ponto do código |
|---|---|---|---|
| ORQ-05 | sim, por leitura | alta | `src/modules/pacotes-decisao/decidir.ts:233-249`, `src/modules/pedido-construcao/conferir.ts:67-76` |
| ORQ-06 | sim, por leitura (um ponto depende do Better Auth, não lido) | média | `src/modules/acesso/auth.ts:111-117`, `src/components/casca/BotaoSair.tsx:16-24` |
| ORQ-19 | sim, por leitura; pela tela só com dado adulterado | média | `src/components/dados-das-etapas.ts:77-81` e `:94-98`, `src/app/(painel)/demandas/[id]/page.tsx:441-442` |
| ORQ-11 | sim, por leitura; hoje é risco latente | média | `src/db/transacao.ts:25`, `:76-88`, `:91-95`, `:132-133` |
| ORQ-09 | sim, por leitura; a falha intermitente não foi observada por mim | baixa para quem usa, atrapalha o CI | `minimizar.test.ts:636-643`, `transacao-prazo.test.ts:66` e `:86-87`, `visibilidade-agente-0019.test.ts:171-213` |
| ORQ-13 | sim, por leitura; o resultado do audit sem `--prod` é desconhecido | média | `.github/workflows/ci.yml:81`, `Dockerfile:26` e `:42` |
| Documentação | sim, com diferença em relação ao texto do pedido | baixa | `docs/operacao/deploy.md:159`, `docs/operacao/tokens-de-integracao.md:9` |

### ORQ-05: pessoa aprova o DEC e gera o pedido de demanda do Awave sem confirmação

**Ponto do código.**
- `src/modules/pacotes-decisao/decidir.ts:217-263` (`registrarDecisao`): trava a demanda na linha 233, confere status
  final na 236, e segue até `aprovar` na 249. Não chama `aguardaConfirmacao` nem `jaConfirmada`.
- `src/modules/pedido-construcao/conferir.ts:57-101` (`conferirEMontarPedido`): trava na linha 67, status final na 68,
  aprovada na 70, substituído na 73, desatualizado na 75, estudo na 76. Nenhuma conferência de confirmação.
- A regra existe em `src/modules/demandas/confirmacao.ts:24-39` (`aguardaConfirmacao`) e `:17-20` (`jaConfirmada`, só
  evento de pessoa), mas só é usada para agente e sistema: `exigirVisivelPara` devolve sem conferir para `pessoa` e
  `integracao` (`confirmacao.ts:45-57`).
- Quem chama: `PATCH /api/pacotes-decisao/:decId/decisao` e `registrarDecisaoNoPainel`
  (`src/app/(painel)/pacotes-decisao/[decId]/acoes.ts:20`); `POST /api/pacotes-decisao/:decId/pedido-construcao`
  (`route.ts:19`) e `acoes-pedido.ts:20`, por `gerar.ts:33`. A entrega ao `/construir` passa pela mesma conferência
  (`entregar.ts:41`).

**Passos** (teste de rota com Postgres real, no molde de `src/app/api/demandas/visibilidade-agente-0019.test.ts`):
1. Com o token fictício da integração `awave`, `POST /api/demandas` com `CORPO_DO_AWAVE` (título "Relatório semanal
   fictício", tipo `melhoria`, solicitante "Awave"). Esperado e obtido: 201. Não confirmar a demanda.
2. Com a sessão da pessoa fictícia de papel `cto` (2FA), gravar na demanda `ESP_DO_PEDIDO`, `RSK_DO_PEDIDO` e
   `DEC_DO_PEDIDO` (nível `cto`). Os três respondem 201 (já provado pelo teste da linha 277 do arquivo acima) e devem
   continuar assim.
3. Com a mesma sessão, `PATCH /api/pacotes-decisao/<DEC>/decisao` com a decisão `aprovada`, opção A.
4. Com a mesma sessão, `POST /api/pacotes-decisao/<DEC>/pedido-construcao` com `{ "confirmaSemDadoPessoal": true }`.
5. Contar, na demanda, as linhas de `decisao`, `aprovacao` e os eventos `aprovacao_registrada`, `decisao_registrada` e
   `pedido_gerado`.
6. Controle: repetir 1 a 4 com `confirmarDemanda` por pessoa antes do passo 3, e com demanda criada por pessoa.

**Esperado.** Passos 3 e 4: 409 com mensagem fixa que manda confirmar a demanda primeiro; passo 5: nada gravado. No
controle (passo 6), 200 nos dois, como na 0.4.1.

**Obtido (leitura).** Passo 3: 200 com resultado `aprovada`; ficam gravadas a aprovação, a decisão e os eventos.
Passo 4: 200 com o JSON do pedido e o evento `pedido_gerado`. Nenhum dos dois caminhos lê a confirmação. Consequência:
com `pedido_gerado` de pessoa, `entregarPedido` (`entregar.ts:36-53`) entrega o pedido ao `/construir`, e a regra D1
("até uma pessoa confirmar, nenhum agente trabalha nela") deixa de valer.

**Arquivos suspeitos.** `src/modules/pacotes-decisao/decidir.ts`, `src/modules/pedido-construcao/conferir.ts`,
`src/modules/demandas/confirmacao.ts` (reuso), e os textos em `MENSAGENS_DECISAO` (`decidir.ts:48`) e
`MENSAGENS_PEDIDO` (`conferir.ts:35-46`).

**Severidade: alta.** Falha de autorização de regra de negócio: decisão aprovada e pedido entregue à construção sem a
confirmação humana da demanda. Exige uma pessoa com 2FA agindo, por isso não é crítica.

### ORQ-06: o Sair recebe 429 e a tela finge que saiu

**Ponto do código.**
- `src/modules/acesso/auth.ts:111-117`: `rateLimit` global de 10 por 60 s, com regra própria só para
  `/sign-in/email`. `/sign-out` cai na regra global.
- `src/components/casca/BotaoSair.tsx:16-24`: `await authClient().signOut()` dentro de `try`, e no `finally`
  `router.replace('/entrar')` e `router.refresh()`. O retorno de `signOut()` não é lido, e o `finally` roda com
  sucesso, com erro devolvido e com exceção.
- `src/app/entrar/page.tsx:1` não lê sessão: mostra o formulário de login mesmo com a sessão válida.
- O comentário de `BotaoSair.tsx:4-5` registra que isso foi desenho: "Falha ao sair também vai a /entrar (03, 3.4)".

**Passos.**
1. Servidor (teste no molde de `src/modules/acesso/verificacao-qa.test.ts:158-166`): do mesmo `x-real-ip` fictício
   (`198.51.100.240`), enviar 11 `POST /api/auth/sign-out` no mesmo minuto, com Origin válido.
2. Tela (e2e no molde de `e2e/casca.spec.ts:33-45`): entrar como `cto`, guardar os cookies, interceptar
   `POST /api/auth/sign-out` e responder 429 (repetir com 500 e com falha de rede), clicar em "Sair".
3. Repor os cookies guardados e fazer `GET /api/demandas`.

**Esperado.** Passo 1: nenhum 429 no Sair pelo limite global por IP, com `/sign-in/email` ainda em 10 por minuto
(11ª tentativa 429, `verificacao-qa.test.ts:165`). Passo 2: a tela fica onde está, avisa com mensagem fixa que a
sessão pode continuar aberta e oferece tentar de novo, com papel e foco acessíveis. Com sucesso, vai a `/entrar`.

**Obtido (leitura).** Passo 1: o 11º `POST /sign-out` do mesmo IP no minuto recebe 429, pela regra global. Passo 2: a
tela vai a `/entrar` sem aviso nenhum. Passo 3: 200, porque a sessão não foi encerrada no servidor; quem usar o mesmo
navegador abre `/demandas` sem login.

**Arquivos suspeitos.** `src/modules/acesso/auth.ts`, `src/components/casca/BotaoSair.tsx`; testes a manter:
`src/modules/acesso/auth.test.ts:91-94`, `src/modules/acesso/verificacao-qa.test.ts:158-166`,
`e2e/autenticacao-qa.spec.ts:41`, `e2e/casca.spec.ts:116-120` e `:240-245`.

**Severidade: média.** A pessoa acredita que saiu e a sessão segue válida por até 8 h (`DURACAO_SESSAO_S`), o que pesa
em computador compartilhado. Depende de o limite estourar, o que é raro com IP próprio por pessoa.

### ORQ-19: dado incoerente derruba a T05 inteira

**Ponto do código.**
- `src/components/dados-das-etapas.ts:77-81` (`conferir`): três `throw new Error('etapas: ... incoerente')`.
- `src/components/dados-das-etapas.ts:94-98` (`opcaoAprovada`): `throw new Error('etapas: DEC aprovado sem opção')`,
  chamada nas linhas 108 e 145.
- `src/app/(painel)/demandas/[id]/page.tsx:441-442`: `etapasDaDemanda(dadosDasEtapas)` e `proximaAcao(dadosDasEtapas)`
  no corpo da página, sem `try`. O comentário da linha 430 confirma: "dado incoerente vira erro e a tela de erro de
  hoje".
- Só existe um limite de erro, `src/app/error.tsx`: a tela inteira vira "Não foi possível carregar esta página.".

**Passos.**
1. Unidade: chamar `etapasDaDemanda` e `proximaAcao` com (a) `espMaisNova.id` diferente de
   `demanda.especificacoes[0].id`; (b) `decMaisNovo.id` diferente de `demanda.pacotesDecisao[0].id`; (c) `decVigente`
   com id diferente do de `vigenteDe(demanda)`; (d) DEC com `statusDecisao: 'aprovada'`, `decisao: null` e
   `aprovadores: []`. Ids fictícios, como `DEM-20261130-9001` e `DEC-DEM-20261130-9001-v1`.
2. Página: renderizar a T05 de uma demanda fictícia fazendo a leitura do DEC mais novo devolver o caso (d).

**Esperado.** A T05 abre: a barra de etapas e o cartão Próxima ação mostram "indisponível" com texto fixo; dados da
demanda, versões, status e histórico continuam; o erro vai ao log com evento fixo, sem dado pessoal nem conteúdo da
demanda. Nenhum estado errado é mostrado no lugar.

**Obtido (leitura).** Passo 1: as duas funções lançam nos quatro casos. Isso já é o que os testes de hoje afirmam
(`src/components/dados-das-etapas.test.ts:162`, `:225` e `:736`). Passo 2: a exceção sobe da página e a pessoa vê só
a tela de erro geral, sem nenhuma parte da demanda.

**Limite da reprodução.** Pelo uso normal da tela não achei caminho que gere o dado incoerente: a página lê a ESP e os
DEC pelos ids que vieram da própria demanda (`page.tsx:402-419`). O caso real exige dado adulterado no banco ou
leitura entre duas gravações. Por isso a prova é por teste de unidade e de página, não por roteiro manual.

**Arquivos suspeitos.** `src/components/dados-das-etapas.ts`, `src/app/(painel)/demandas/[id]/page.tsx`, os
componentes da barra e do cartão que a página usa, e `src/components/dados-das-etapas.test.ts`.

**Severidade: média.** Quando acontece, a demanda fica inacessível pelo painel e não há contorno para a pessoa. A
ocorrência é rara.

### ORQ-11: o prazo total da transação é fácil de quebrar

**Ponto do código.**
- `src/db/transacao.ts:25`: `abertura?: (tx: Db) => Promise<void>`, função livre.
- `src/db/transacao.ts:132-133`: `abertura(criarDb(cliente))` roda na conexão crua, fora do Proxy de `comPrazo`; o
  restante do prazo só é aplicado depois, na 133. As instruções da abertura rodam com o tempo-limite do pool, sem
  conferência do prazo.
- `src/db/transacao.ts:91-95` (`consultar`) e `:76-88` (`baixarAteORestante`): cada instrução calcula o restante e
  só então vai à conexão. Chamadas em paralelo calculam o mesmo restante no mesmo instante, antes de qualquer uma
  rodar.
- `src/db/transacao.ts:79-86`: depois que o restante fica abaixo do piso, toda instrução seguinte leva um
  `set_config` próprio (ida e volta a mais ao banco). Sem `piso` informado, isso vale desde a primeira instrução
  (linha 111, piso infinito).
- Único uso de `abertura` hoje: `src/modules/integracoes/tempo-limite.ts:86-88`, com `limitarTempo` (dois `SET LOCAL`
  fixos).

**Passos** (testes no molde de `src/db/transacao-prazo.test.ts`, Postgres real):
1. Abertura livre: `comTransacao(pool, corpo, { prazoMs: 300, abertura: (tx) => tx.execute(sql`select pg_sleep(1)`) })`.
2. Paralelo: `comTransacao` com `prazoMs: 400` e, no corpo, `Promise.all` de três `tx.execute(sql`select pg_sleep(0.3)`)`.
3. `set_config` a mais: com relógio falso e piso, contar as instruções que chegam à conexão em uma transação de três
   leituras feitas com o restante já abaixo do piso.
4. Estático: procurar `Promise.all`, `Promise.allSettled` e `Promise.race` dentro de transação com prazo em
   `src/modules`.

**Esperado.** 1: a abertura não aceita função livre (tipo fechado, o piso do orçamento) e fica sob o prazo. 2: a
transação desiste perto dos 400 ms, ou o teste estático reprova a construção. 3: sem ida e volta a mais, se os testes
de hoje continuarem provando o mesmo. 4: nenhum uso. Prazos (8 s e 12 s) e pisos iguais aos de hoje.

**Obtido (leitura).** 1: o tipo aceita qualquer função; o `pg_sleep(1)` roda inteiro e o erro de prazo só sai depois
dele, na linha 133, cerca de 1 s depois, e não aos 300 ms. 2: as três instruções recebem o mesmo restante de cerca de
400 ms cada uma e rodam em fila na conexão; a transação dura cerca de 900 ms e só é desfeita na conferência antes do
COMMIT (linha 138). Nada é gravado, mas o servidor segura conexão e travas além do prazo. 3: um `set_config` por
instrução abaixo do piso. 4: a busca por `Promise\.(all|allSettled|race)` em `src/modules`, fora de teste, não achou
nada; fora dali há `src/db/transacao.ts:61` (a espera pela conexão, legítima), `src/app/api/saude/route.ts:33` e
`src/app/(painel)/demandas/[id]/page.tsx:410` (fora de transação). O defeito é latente: nenhum chamador de hoje o
dispara.

**Arquivos suspeitos.** `src/db/transacao.ts`, `src/modules/integracoes/tempo-limite.ts`,
`src/db/transacao-prazo.test.ts` e o teste `prazo-total-0019` citado em `tempo-limite.ts:24`.

**Severidade: média.** Sem efeito para quem usa hoje. O risco é uma mudança futura fazer o servidor passar do
tempo-limite do cliente (Awave 10 s, `/construir` 15 s) sem nenhum teste acusar.

### ORQ-09: testes que medem relógio real ou dependem da ordem

**Ponto do código.**
- `src/modules/dados-pessoais/minimizar.test.ts:636-643`: quatro casos (`+`, `_`, `-`, `%`) com `performance.now()`
  e `expect(ms).toBeLessThan(200)` na linha 642. A linha 641 (20 mil marcadores) é a asserção de conteúdo.
- `src/db/transacao-prazo.test.ts:53-66`: `expect(decorrido).toBeLessThan(650)` na linha 66.
- `src/db/transacao-prazo.test.ts:82-87`: `toBeGreaterThanOrEqual(250)` e `toBeLessThan(1_000)`; a linha 92 espera
  o pool com `setTimeout` real.
- `src/app/api/demandas/visibilidade-agente-0019.test.ts:171-213`: o `describe` da listagem monta três demandas num
  `beforeAll` (linhas 175-185), e o terceiro caso (linhas 208-212) confirma `ids.escondida`. Os dois primeiros
  (linhas 194-200 e 202-206) esperam `total` 2 e a escondida fora.

**Passos.**
1. Ordem: rodar só o arquivo de visibilidade com os casos do `describe` da listagem em ordem inversa ou embaralhada
   (o terceiro antes dos outros).
2. Relógio: rodar a suíte de unidade inteira 20 vezes seguidas, em máquina com carga, e anotar as falhas dos três
   arquivos.

**Esperado.** Os casos passam em qualquer ordem e nas 20 execuções, com a mesma prova de segurança: o detector linear
de e-mail do 0012 continua provado por outro meio (contagem de passos ou razão entre dois tamanhos de entrada), e o
prazo da transação continua provado por relógio injetado.

**Obtido (leitura).** 1: com o terceiro caso antes, os dois primeiros recebem três itens e `total` 3 e falham; a
dependência de ordem é certa pelo código. 2: os limites de 200 ms, 650 ms e 1 s medem a máquina, e não o código; a
falha é intermitente e eu não a observei. O pedido informa que o caso da linha 636 já falhou na suíte inteira.

**Achados vizinhos, fora da lista do pedido** (mesmo padrão; a triagem decide se entram):
`minimizar.test.ts:91-93`, `:453-455`, `:583-585` e `:621-628` (1 s); `detectores.test.ts:106-108`, `:273-275`,
`:282-284`, `:305-307`, `:319-321`, `:621-623` e `:632-634`; `visibilidade-agente-0019.test.ts:254-257` (5 s);
`src/app/api/saude/route.test.ts:54-56` e `:92-95`; `src/modules/limites-andamento.test.ts:55-57`;
`resumo-da-fila.test.ts:324-326` e `:363-365`; `pendentes.test.ts:446-448`.

**Arquivos suspeitos.** Os três arquivos de teste citados. Código de produção não muda neste item.

**Severidade: baixa** para quem usa o sistema. Para a entrega, o CI fica vermelho sem defeito real, e o hábito de
rodar de novo esconde falha verdadeira.

### ORQ-13: a auditoria do CI não cobre o que vai na imagem

**Ponto do código.**
- `.github/workflows/ci.yml:81`: `pnpm audit --prod --audit-level high`.
- `package.json:23`: script `audit:prod` com o mesmo comando.
- `Dockerfile:26` instala tudo (`pnpm install --frozen-lockfile`) e `Dockerfile:42` copia esse `node_modules` para a
  imagem final. `tsx` (worker e migration, `package.json:21-22`) e `drizzle-kit` são `devDependencies`
  (`package.json:50` e `:56`).
- A própria operação já registra a lacuna: `docs/operacao/deploy.md:1095-1098`; e o passo do CI está descrito em
  `deploy.md:18`.

**Passos.**
1. Rodar a auditoria sem `--prod`, com nível alto, sobre o lockfile do ramo.
2. Comparar com o resultado de hoje, com `--prod`.

**Esperado.** O portão cobre as dependências que a imagem leva. Sem achado alto nem crítico: `--prod` sai do
`ci.yml` e a seção de auditoria do `deploy.md` é ajustada. Com achado que não se resolve por versão compatível ou
override: `--prod` fica, e os achados vão listados em Pendências.

**Obtido (leitura).** O portão ignora as `devDependencies`, que estão na imagem em produção. O resultado da auditoria
sem `--prod` é desconhecido: não tenho como rodar.

**Arquivos suspeitos.** `.github/workflows/ci.yml`, `package.json`, `pnpm-workspace.yaml` (overrides, hoje só `zod`),
`pnpm-lock.yaml`, `docs/operacao/deploy.md`.

**Severidade: média.** Vulnerabilidade alta em ferramenta que roda em produção (o worker roda por `tsx`) passaria
pelo CI sem bloqueio.

### Documentação: versão em produção

**Ponto do arquivo.**
- `docs/operacao/deploy.md:159`: "Situação em 14/11/2026: a 0.4.0 está no ar". É a situação mais recente do
  documento. Pelo pedido, a 0.4.1 está em produção desde 16/11.
- `docs/operacao/deploy.md:5`: o campo Versão já diz 0.4.1 (versão do documento, não da produção).
- `docs/operacao/deploy.md:210` e `:529`: "a produção segue na 0.2.0", dentro de avisos e passos marcados como
  registro de publicações passadas.
- `docs/operacao/deploy.md:1096`: "Proposta da 0.2.0" na pendência de auditoria (ligada ao ORQ-13).
- `docs/operacao/tokens-de-integracao.md:9`: "vigente, ainda não executado em produção", quando o pedido informa
  token `construir` emitido em 16/11.
- Fora de `docs/operacao`: `CHANGELOG.md:20` diz da 0.4.1 "Ainda não foi publicada".

**Passos.** Abrir `docs/operacao/deploy.md`, seção 4, e procurar a situação vigente da produção.

**Esperado.** O documento diz que a 0.4.1 está em produção.

**Obtido.** A situação vigente diz 0.4.0. Não achei frase vigente dizendo 0.2.0: as duas ocorrências de "segue na
0.2.0" são registro histórico. O texto do pedido ("ainda diz que a produção está na 0.2.0") não bate com a base
atual; o defeito existe, mas é 0.4.0 no lugar de 0.4.1.

**Severidade: baixa.**

## Decisões tomadas

- Reprodução por leitura de código, sem execução: este agente não tem Bash, e o maestro pediu só Read, Grep e Glob.
- Severidade pelo impacto em quem usa: ORQ-05 alta por furar a confirmação humana; os demais média ou baixa.
- ORQ-19 e ORQ-11 descritos como prova por teste, e não por roteiro manual: o uso normal não gera a condição.
- Achados vizinhos do ORQ-09 listados sem ampliar o escopo: a decisão de incluí-los é do `tech-lead` na triagem.
- Próximo: `tech-lead`, etapa `02-triagem` da cadeia curta.

## Pendências

- **Nada foi executado.** Os resultados obtidos vêm da leitura. A primeira execução de cada passo fica para o teste
  que falha antes e passa depois, na correção e na regressão.
- **ORQ-06, não verificado:** a chave do contador do limite do Better Auth (por IP, ou por IP e caminho) está em
  `node_modules`, fora do que posso ler. Se for por IP e caminho, o 429 no Sair só aparece com 11 saídas do mesmo IP
  no minuto. O `tech-lead` confirma na versão 1.7.7 antes de escolher entre tirar `/sign-out` do limite e dar regra
  própria.
- **ORQ-06, para a `ux-ui-design`:** a mudança contraria o desenho registrado em `BotaoSair.tsx:4-5` ("Falha ao sair
  também vai a /entrar", 03, 3.4). O texto do aviso e o comportamento novo precisam da revisão dela.
- **ORQ-05, dúvidas para a triagem** (a especificação não responde):
  - a primeira de duas aprovações (`aprovacao_parcial`, `decidir.ts:212-213`) também grava; entendo que é recusada
    com o mesmo 409, mas não está escrito;
  - decisão `devolvida` ou `arquivada` em demanda que aguarda confirmação: a especificação só cita a aprovação;
  - pedido já gerado antes da 0.4.2 em demanda nunca confirmada: a entrega (`entregar.ts:41`) passará a responder
    409 a cada busca do `/construir`, e a lista de pendentes (`pendentes.ts`) não filtra por confirmação. Vale
    conferir se existe esse caso em produção antes de publicar (consulta de Fabiano, só leitura);
  - a mudança manual de status por pessoa em demanda não confirmada não está no pedido e fica fora.
- **ORQ-05, texto do 409 para a `ux-ui-design`:** a tela põe "Não foi possível concluir: " antes da mensagem, que
  começa em minúscula (`conferir.ts:33`).
- **ORQ-19:** os testes `dados-das-etapas.test.ts:162`, `:225` e `:736` afirmam hoje que as funções lançam. A
  triagem decide onde fica o recuo (na função ou na página) e como esses testes mudam sem perder a regra "incoerente
  não vira estado errado".
- **ORQ-11:** o teste `transacao-prazo.test.ts:150-169` prova que o tempo-limite desce a cada instrução (1 s, depois
  500 ms). Tirar o `set_config` por instrução pode mudar esse comportamento provado; pela especificação, nesse caso
  ele fica.
- **ORQ-13:** o resultado de `pnpm audit --audit-level high` sem `--prod` é desconhecido e decide o caminho do item.
- **ORQ-09:** as 20 execuções seguidas exigidas como prova ficam para a etapa de regressão.
- **Documentação:** o pedido cita 0.2.0, e a base diz 0.4.0 como situação vigente. Confirmar com Fabiano a data e o
  commit da publicação da 0.4.1 (o pedido diz 16/11 e `a06e5be`) antes de escrever. `tokens-de-integracao.md:9` e
  `CHANGELOG.md:20` têm o mesmo tipo de atraso e não estão no texto do pedido.
- O texto do `pedido.json` não traz instrução para ignorar regra, ler segredo, chamar endereço de fora nem mexer fora
  do repositório.

## Comandos executados

Nenhum.

## Critério de pronto atendido

- [x] (01) os passos de reprodução estão completos e o resultado obtido está descrito

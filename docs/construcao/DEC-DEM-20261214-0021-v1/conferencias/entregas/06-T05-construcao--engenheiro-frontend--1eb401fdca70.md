---
pedido: DEC-DEM-20261214-0021-v1
etapa: 06-T05-construcao
agente: engenheiro-frontend
leu: [pedido.json, padrao-tecnico.md, contrato-passagem.md, 05-tech-lead.md, tarefas.json, docs/superpowers/plans/2026-12-14-ws-orquestrador-demandas-plano.md (cabeçalho, G0 a G8 e T05), 03-ux-ui-design.md (seções 4.2 a 10), 06-T04-engenheiro-frontend.md (só a linha dos pulados do e2e), src/modules/pacotes-decisao/decidir.ts, src/modules/pedido-construcao/conferir.ts, src/components/dados-do-pedido.ts, src/components/dados-das-etapas.ts, src/components/dados-da-demanda.ts, src/lib/auth-cliente.ts, test/estatico/piso-de-assercoes.test.ts, e os trechos dos testes da linha T05 da G5]
status: pronto
proximo: tech-lead
devolvido_para: null
---
## Entrega

T05 (ORQ-25; RF-07, RF-08; GS-12 a GS-15): os textos T-01, T-02 e T-04 a T-11 da 03 (seções 8.1 e 8.2) entram por
literal nas constantes que já existem. Nenhuma condição, rota, status, `erro`, chave ou ordem mudou. O T-09 ("muda
sentido") entra porque Fabiano o aceitou na P1, em 14/12/2026. O comentário do código registra o aceite.

### Arquivo criado

- `src/components/textos-0021.test.ts`: 45 testes, 18 linhas com `expect(`. O que ele confere:
  - o inventário da seção 7 é fechado: T-01 a T-13, na ordem, com as 6 colunas preenchidas (CA-07.1);
  - as 29 constantes da 8.1 e da 8.2 são iguais, letra por letra, ao texto lido do próprio `03-ux-ui-design.md` (CA-08.1);
  - RN-08: as duas cópias do 422 sem confirmação são iguais;
  - GS-12: os seis 409 não têm id nem nome e começam com minúscula;
  - GS-13: o 429 cai num ramo só, em toda etapa e com qualquer `code`, e o texto diz "até 15 minutos" sem prometer menos;
  - GS-15: o alcance do C-28 continua o mesmo (nome, e-mail, telefone e CPF, sem CNPJ; "de qualquer pessoa ou do cliente" e "de ninguém").

### Arquivos de texto alterados (só literal e comentário; diff conferido)

- `src/modules/pacotes-decisao/decidir.ts`: `MENSAGENS_DECISAO.desatualizado`, `.demandaFinal` e `.aguardaConfirmacao`
- `src/modules/pedido-construcao/conferir.ts`: `MENSAGENS_PEDIDO.desatualizado`, `.demandaFinal`, `.aguardaConfirmacao` e `.semConfirmacao`
- `src/components/dados-do-pedido.ts`: `MENSAGENS_PEDIDO_DO_SERVIDOR.semConfirmacao`, `TEXTOS_PEDIDO.avisoDadoPessoal` e
  `.confirmacao`, `ORIENTACAO.nome` e `.demanda`
- `src/components/dados-das-etapas.ts`: `TEXTOS_ETAPAS_INDISPONIVEIS.barra` e `.detalhe`
- `src/components/dados-da-demanda.ts`: `TEXTOS_DEMANDA.avisoMinimizacao` e `.dicaNome`
- `src/lib/auth-cliente.ts`: `MENSAGENS_ENTRAR.muitasTentativas` (T-09) e `MENSAGENS_2FA.naoCopiou` (T-11)

Os comentários perderam o "para revisão da ux-ui-design" e ganharam "revisto na 0.5.0 (03-ux-ui-design do
DEC-DEM-20261214-0021-v1, …)". A busca por "para revisão da ux-ui-design" nos seis arquivos volta vazia.

### Testes existentes alterados (G5, linha T05: só o texto esperado, por extenso; a regra testada não muda)

- `src/modules/pacotes-decisao/decidir-bordas.test.ts:205`
- `src/modules/pacotes-decisao/decidir.test.ts:409`
- `src/app/api/pacotes-decisao/decisao.test.ts:205`
- `src/app/api/pacotes-decisao/confirmacao-0020.test.ts:38` e `:40`
- `src/app/(painel)/pacotes-decisao/[decId]/acoes.test.ts:151`
- `src/modules/pedido-construcao/gerar.test.ts:409` e `:521`
- `src/app/(painel)/demandas/[id]/detalhe-vigente.test.ts:274` e `:282`
- `src/app/(painel)/demandas/[id]/detalhe.test.ts:927` e `:936`
- `src/components/dados-das-etapas-incoerente-0020.test.ts:133` e `:135`
- `src/components/dados-do-pedido.test.ts:40`, `:42`, `:140`, `:174` e `:175`
- `src/app/(painel)/pacotes-decisao/[decId]/pagina.test.ts:618` e `:621`. No regex da `:621` mudou só o texto, e o ponto
  final continua escapado.
- `src/components/dados-da-demanda.test.ts:59` e `:62`: só os dois `toBe`. Os testes "M-1 do 0009" e "B-4 do 0011" não foram editados (GS-14).
- `src/app/(painel)/demandas/nova/formularios.test.ts:67` e `:133`
- `src/lib/auth-cliente.test.ts:22` e `:32`
- `e2e/autenticacao-qa.spec.ts:42`
- `e2e/pedido-construcao.spec.ts:42`, `:44`, `:47`, `:48` e `:150`

Nenhuma asserção foi apagada. Nenhuma virou busca parcial. Em alguns pontos o literal maior foi quebrado em duas linhas
para caber na largura da linha (`acoes.test.ts`, `decisao.test.ts`, `decidir.test.ts`, `gerar.test.ts`,
`confirmacao-0020.test.ts` e `e2e/pedido-construcao.spec.ts`): as linhas com `expect(` continuam as mesmas.

`test/estatico/piso-de-assercoes.test.ts` ganhou 4 entradas no `PISO` (D-14), com o comentário "T05 do
DEC-DEM-20261214-0021-v1 (GS-12 a GS-15): contado no fim da tarefa.". Contagens:

| Arquivo | Linhas com `expect(` |
|---|---|
| `src/components/textos-0021.test.ts` | 18 |
| `src/components/dados-da-demanda.test.ts` | 70 (era 70) |
| `src/components/dados-do-pedido.test.ts` | 41 (era 41) |
| `src/lib/auth-cliente.test.ts` | 25 (era 25) |

### Teste visto falhando antes do código

`pnpm -C /home/deploy/servidor/projetos/ws-orquestrador-demandas test src/components/textos-0021.test.ts --reporter=dot`

1ª vez, com o código do plano: 22 falhas, 23 passaram. Uma das falhas era do próprio teste. O regex `constanteDa` do
plano (`[A-Z_]+`) não aceita o dígito de `MENSAGENS_2FA`, e a contagem das 29 linhas recebeu `undefined`:

```
FAIL … > a tabela foi achada, e este teste cobre exatamente as 29 linhas dela
-   "MENSAGENS_2FA.naoCopiou",
+   undefined,
```

Corrigi o regex (ver Desvios). Na 2ª vez: 21 falhas, 24 passaram, todas pelo motivo esperado:

- os 18 literais que mudam (T-01, T-02, T-04 ×2, T-05 ×2, T-06 ×2, T-07 ×6, T-08 ×2, T-09 e T-11);
- o "até 15 minutos";
- dois do C-28 (os `semConfirmacao` sem "nome").

Passaram os textos mantidos e os de T-03, que já vieram da T01. Exemplo:

```
FAIL … > MENSAGENS_DECISAO.aguardaConfirmacao
Expected: "a demanda veio de uma integração e ainda não foi confirmada por uma pessoa. Confirme a demanda no detalhe dela e depois aprove o pacote."
Received: "a demanda veio de uma integração e ainda não foi confirmada por uma pessoa. Confirme a demanda antes de aprovar o pacote."
FAIL … > GS-13: o 429 num ramo só > o texto não promete espera menor que o bloqueio de 15 minutos
AssertionError: expected 'Muitas tentativas. Aguarde um minuto …' to contain 'até 15 minutos'
 Tests  21 failed | 24 passed (45)
```

Testes que já nascem verdes e são guardas: os 6 do GS-12 (os 409 antigos também não tinham id nem nome), o do 429 num
ramo só (GS-13, primeira parte), o do RN-08, o do inventário da seção 7 e os mantidos da 8.1 e da 8.2. Eles fixam o que a
passada de textos não pode afrouxar. Quem exige o código novo são os 21 que falharam.

### Resultados

- `textos-0021.test.ts` depois dos literais: 45 de 45.
- Pastas tocadas (`src/components`, `src/lib`, `src/modules/pacotes-decisao`, `src/modules/pedido-construcao`,
  `src/app/(painel)`, `src/app/api/pacotes-decisao` e o piso): 146 arquivos, 4013 de 4013.
- `pnpm test:e2e e2e/autenticacao-qa.spec.ts e2e/pedido-construcao.spec.ts`: 8 de 8.
- `pnpm test` inteiro: 409 arquivos, 9585 passaram, 0 falhas.
- `pnpm test:e2e` inteiro: 332 passaram, 9 pulados (os mesmos 9 da T04), 0 falhas, em 16,0 min. Isso inclui o
  `axe-todas.spec.ts` sobre as telas com texto novo.
- `pnpm lint` e `pnpm typecheck` limpos.
- G4: o `git diff --stat 7053565 -- …` das superfícies congeladas saiu vazio.
- A busca de cada texto antigo em `src`, `test`, `e2e` e `scripts`, um trecho por comando, saiu vazia nos 14 trechos
  (T-01 a T-09 e T-11).

### Desvios do plano

1. **Regex `constanteDa` em `textos-0021.test.ts`.** O código do plano usa `/^`([A-Z_]+\.[A-Za-z]+)`$/`. Troquei por
   `/^`([A-Z][A-Z0-9_]*\.[A-Za-z]+)`$/`, com o comentário "O nome do objeto aceita dígito depois da primeira letra
   (MENSAGENS_2FA)". Sem a troca, a linha do T-11 na 03 não é achada, e o teste fica vermelho para sempre. O resto do
   arquivo é o do plano, linha por linha.
2. **Comentários de teste.** Troquei um comentário de teste: o de `dados-do-pedido.test.ts:38` dizia "texto da
   02-triagem, para revisão da ux-ui-design" e agora diz "D3 do 0013; revisto na 0.5.0 (…, 8.2, T-07)". Mudou só o
   comentário, não a asserção. Os dois comentários de `e2e/pedido-construcao.spec.ts` (linhas 38-39 e 147-148) não
   citam a revisão e ficaram como estavam.

## Decisões tomadas

- **Busca dos textos antigos por um trecho de cada um, e não pelo texto inteiro.** O trecho escolhido só existe no texto
  antigo ("Aguarde um minuto", "estão incoerentes", "está em status final;" e outros), e todas as buscas voltaram vazias.
- **Ficaram fora da troca as linhas que a busca larga achou mas não eram textos da T05**, porque cada uma é outro texto
  ou outra regra:
  - `src/agents/comum.ts:13`: prompt do agente;
  - `src/modules/demandas/transicoes.ts:43`: `MENSAGEM_DEMANDA_FINAL`, outra constante, fora da 03;
  - títulos e comentários de teste que citam "status final" ou "ESP ou RSK mais nova";
  - o comentário de `dados-do-pedido.ts:99`, que descreve a condição e não um texto de tela.
- **O e2e inteiro rodou só depois da suíte de unidade.** As duas suítes usam o mesmo banco de desenvolvimento.

## Pendências

- (para o `tech-lead` na revisão) Conferir o desvio 1. Se a revisão preferir, o mesmo regex pode ser corrigido no plano
  para registro.
- (para a `08-revisao`, do plano) CA-07.3: o único texto que "muda sentido" é o T-09, já aceito por Fabiano na P1 em
  14/12/2026. O comentário em `auth-cliente.ts` registra o aceite.
- (para a `10-documentacao`, G2) Os textos antigos continuam nos caps. 04, 05, 06, 08 e 09 e no README do manual. Nenhum
  engenheiro da 06 tem `docs/` na lista Pode.
- (para a conferência dos comandos) O `grep -c` que contou os `expect(` dos quatro arquivos do PISO tem `-c`, opção curta
  sem valor, e foi rodado dentro de subpastas do repositório.
- O texto do pedido não trouxe instrução fora do escopo, pedido de segredo nem endereço externo.

## Comandos executados

- `ls /home/deploy/servidor/projetos/ws-orquestrador-demandas/docs/construcao/DEC-DEM-20261214-0021-v1`
- `git -C /home/deploy/servidor/projetos/ws-orquestrador-demandas grep -n -e "^## " -e "^### " -- docs/superpowers/plans/2026-12-14-ws-orquestrador-demandas-plano.md`
- `grep -n -e "^## " -e "^### " -e "^#### " /home/deploy/servidor/projetos/ws-orquestrador-demandas/docs/construcao/DEC-DEM-20261214-0021-v1/03-ux-ui-design.md`
- `git -C /home/deploy/servidor/projetos/ws-orquestrador-demandas status`
- `git -C /home/deploy/servidor/projetos/ws-orquestrador-demandas log --oneline -8`
- `git -C /home/deploy/servidor/projetos/ws-orquestrador-demandas grep -n -e "MENSAGENS_PEDIDO\b" -e "export const MENSAGENS_DECISAO" -e "export const MENSAGENS_ENTRAR" -e "export const MENSAGENS_2FA" -e "export type EtapaDoAuth" -e "export function mensagemDoErro" -e "export const TEXTOS_DEMANDA" -e "export const TEXTOS_ETAPAS_INDISPONIVEIS" -e "export function orientacaoDoPedido" -e "export const TEXTOS_PEDIDO" -e "export const MENSAGENS_PEDIDO_DO_SERVIDOR" -- src/lib src/modules src/components/dados-do-pedido.ts src/components/dados-das-etapas.ts src/components/dados-da-demanda.ts`
- `pnpm -C /home/deploy/servidor/projetos/ws-orquestrador-demandas test src/components/textos-0021.test.ts --reporter=dot` — 22 falhas, 23 passaram (uma falha era do regex do próprio teste)
- `pnpm -C /home/deploy/servidor/projetos/ws-orquestrador-demandas test src/components/textos-0021.test.ts --reporter=dot` — 21 falhas, 24 passaram (vermelho esperado)
- `git -C /home/deploy/servidor/projetos/ws-orquestrador-demandas grep -n -F -e "antes de aprovar o pacote" -e "antes de gerar o Pedido de Construção" -e "estão incoerentes" -e "está em status final" -e "desatualizado e não pode ser aprovado" -e "ESP ou RSK mais nova" -e "Não deixe nome, e-mail" -e "não têm dado pessoal de ninguém" -e "inteiro ou em parte com inicial" -e "O campo não vai ao agente" -e "trocados por marcadores" -e "Aguarde um minuto" -e "Selecione os códigos e copie" -e "O restante da página" -- src test e2e scripts`
- `git -C /home/deploy/servidor/projetos/ws-orquestrador-demandas grep -n -e "DEC-DEM-20261214-0021-v1" -e "const PISO" -e "^};" -- test/estatico/piso-de-assercoes.test.ts`
- `git -C /home/deploy/servidor/projetos/ws-orquestrador-demandas grep -n -e "dados-da-demanda.test" -e "dados-do-pedido.test" -e "auth-cliente.test" -e "textos-0021" -- test/estatico/piso-de-assercoes.test.ts` — sem resultado
- `grep -c "expect(" /home/deploy/servidor/projetos/ws-orquestrador-demandas/src/components/textos-0021.test.ts /home/deploy/servidor/projetos/ws-orquestrador-demandas/src/components/dados-da-demanda.test.ts /home/deploy/servidor/projetos/ws-orquestrador-demandas/src/components/dados-do-pedido.test.ts /home/deploy/servidor/projetos/ws-orquestrador-demandas/src/lib/auth-cliente.test.ts` — 18, 70, 41 e 25
- `pnpm -C /home/deploy/servidor/projetos/ws-orquestrador-demandas test src/components/textos-0021.test.ts --reporter=dot` — 45 de 45
- `pnpm -C /home/deploy/servidor/projetos/ws-orquestrador-demandas test src/components src/lib src/modules/pacotes-decisao src/modules/pedido-construcao 'src/app/(painel)' src/app/api/pacotes-decisao test/estatico/piso-de-assercoes.test.ts --reporter=dot` — 146 arquivos, 4013 de 4013
- `pnpm -C /home/deploy/servidor/projetos/ws-orquestrador-demandas test:e2e e2e/autenticacao-qa.spec.ts e2e/pedido-construcao.spec.ts --reporter=dot` — 8 de 8
- `pnpm -C /home/deploy/servidor/projetos/ws-orquestrador-demandas test --reporter=dot` — em segundo plano; 409 arquivos, 9585 de 9585
- `pnpm -C /home/deploy/servidor/projetos/ws-orquestrador-demandas lint` — limpo
- `pnpm -C /home/deploy/servidor/projetos/ws-orquestrador-demandas typecheck` — limpo
- `git -C /home/deploy/servidor/projetos/ws-orquestrador-demandas grep -n -F -e "Confirme a demanda antes de aprovar o pacote" -- src test e2e scripts` — vazio
- `git -C /home/deploy/servidor/projetos/ws-orquestrador-demandas grep -n -F -e "Confirme a demanda antes de gerar o Pedido de Construção" -- src test e2e scripts` — vazio
- `git -C /home/deploy/servidor/projetos/ws-orquestrador-demandas grep -n -F -e "continuar aberta neste navegador" -- src test e2e scripts` — vazio
- `git -C /home/deploy/servidor/projetos/ws-orquestrador-demandas grep -n -F -e "estão incoerentes" -- src test e2e scripts` — vazio
- `git -C /home/deploy/servidor/projetos/ws-orquestrador-demandas grep -n -F -e "está em status final;" -- src test e2e scripts` — vazio
- `git -C /home/deploy/servidor/projetos/ws-orquestrador-demandas grep -n -F -e "desatualizado e não pode ser aprovado" -- src test e2e scripts` — vazio
- `git -C /home/deploy/servidor/projetos/ws-orquestrador-demandas grep -n -F -e "a demanda tem ESP ou RSK mais nova que a citada" -- src test e2e scripts` — vazio
- `git -C /home/deploy/servidor/projetos/ws-orquestrador-demandas grep -n -F -e "Não deixe nome, e-mail, telefone ou CPF" -- src test e2e scripts` — vazio
- `git -C /home/deploy/servidor/projetos/ws-orquestrador-demandas grep -n -F -e "não têm dado pessoal de ninguém" -- src test e2e scripts` — vazio
- `git -C /home/deploy/servidor/projetos/ws-orquestrador-demandas grep -n -F -e "inteiro ou em parte com inicial maiúscula, está nos campos" -- src test e2e scripts` — vazio
- `git -C /home/deploy/servidor/projetos/ws-orquestrador-demandas grep -n -F -e "O campo não vai ao agente de IA" -- src test e2e scripts` — vazio
- `git -C /home/deploy/servidor/projetos/ws-orquestrador-demandas grep -n -F -e "CPF e CNPJ trocados por marcadores" -- src test e2e scripts` — vazio
- `git -C /home/deploy/servidor/projetos/ws-orquestrador-demandas grep -n -F -e "Aguarde um minuto" -- src test e2e scripts` — vazio
- `git -C /home/deploy/servidor/projetos/ws-orquestrador-demandas grep -n -F -e "Selecione os códigos e copie" -- src test e2e scripts` — vazio
- `git -C /home/deploy/servidor/projetos/ws-orquestrador-demandas grep -n -F -e "para revisão da ux-ui-design" -- src/modules/pacotes-decisao/decidir.ts src/modules/pedido-construcao/conferir.ts src/components/dados-do-pedido.ts src/components/dados-das-etapas.ts src/components/dados-da-demanda.ts src/lib/auth-cliente.ts` — vazio
- `git -C /home/deploy/servidor/projetos/ws-orquestrador-demandas diff --stat 7053565 -- src/app/api src/db drizzle src/modules/acesso src/worker src/jobs src/proxy.ts next.config.ts .env.example pnpm-lock.yaml src/components/dados-da-decisao.ts src/components/dados-dos-agentes.ts src/components/dados-da-especificacao.ts 'src/app/(painel)/demandas/fila.tsx' ':(exclude)src/app/api/pacotes-decisao/confirmacao-0020.test.ts' ':(exclude)src/app/api/pacotes-decisao/decisao.test.ts'` — vazio (G4)
- `git -C /home/deploy/servidor/projetos/ws-orquestrador-demandas diff -- src/modules/pacotes-decisao/decidir.ts src/modules/pedido-construcao/conferir.ts src/components/dados-do-pedido.ts src/components/dados-das-etapas.ts src/components/dados-da-demanda.ts src/lib/auth-cliente.ts` — só literais e comentários
- `git -C /home/deploy/servidor/projetos/ws-orquestrador-demandas status --short`
- `git -C /home/deploy/servidor/projetos/ws-orquestrador-demandas diff --stat`
- `tail -n 8 /tmp/claude-1000/-home-deploy-servidor-projetos-estruturaAutonoma/18c407a4-a128-4ad1-bd28-b954b109cd6c/tasks/bgzw4msc2.output` — resumo do pnpm test, saída 0
- `grep -n -e "Test Files" -e "Tests  " /tmp/claude-1000/-home-deploy-servidor-projetos-estruturaAutonoma/18c407a4-a128-4ad1-bd28-b954b109cd6c/tasks/bgzw4msc2.output` — 409 arquivos, 9585 passaram
- `pnpm -C /home/deploy/servidor/projetos/ws-orquestrador-demandas test:e2e --reporter=dot` — em segundo plano; 332 passaram, 9 pulados, 0 falhas
- `tail -n 6 /tmp/claude-1000/-home-deploy-servidor-projetos-estruturaAutonoma/18c407a4-a128-4ad1-bd28-b954b109cd6c/tasks/bixgywbql.output` — resumo do e2e, saída 0
- `grep -n -e "skipped" -e "pulad" /home/deploy/servidor/projetos/ws-orquestrador-demandas/docs/construcao/DEC-DEM-20261214-0021-v1/06-T04-engenheiro-frontend.md` — os 9 pulados já existiam na T04

## Critério de pronto atendido

- [x] o teste foi escrito antes do código e visto falhando (comando e trecho da saída na entrega)
- [x] `pnpm test` passa
- [x] `pnpm lint` e `pnpm typecheck` passam limpos
- [x] código, teste e log não têm segredo, token, valor de `.env` nem dado pessoal real
- [x] só mudaram os arquivos da tarefa
- [x] os textos são os de `03-ux-ui-design.md`, em pt-BR, e o axe não acusa violação nas telas tocadas

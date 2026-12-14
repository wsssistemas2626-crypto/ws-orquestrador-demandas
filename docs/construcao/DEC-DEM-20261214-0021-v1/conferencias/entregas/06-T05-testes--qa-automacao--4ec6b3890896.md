---
pedido: DEC-DEM-20261214-0021-v1
etapa: 06-T05-testes
agente: qa-automacao
leu: [pedido.json, contrato-passagem.md, tarefas.json, docs/superpowers/plans/2026-12-14-ws-orquestrador-demandas-plano.md (G3 a G8 e T05), 01-analista-requisitos.md (RF-07 e RF-08), 04-seguranca-aplicacao.md (GS-12 a GS-15), 06-T05-engenheiro-frontend.md, 06-T05-tech-lead.md, 06-T04-qa-automacao.md (cabeçalho), git show 9ab81fc (src, test e e2e), src/components/textos-0021.test.ts, src/components/dados-do-pedido.test.ts, src/components/dados-do-pedido.ts (linhas 1 a 137), src/components/dados-da-demanda.ts (linhas 1 a 60), src/components/dados-da-decisao.test.ts (linhas 405 a 434), src/components/dados-da-decisao.ts (linhas 380 a 409), src/components/formulario.ts (linhas 1 a 60), src/lib/auth-cliente.ts, src/modules/pacotes-decisao/decidir.ts (linhas 48 a 88), src/modules/pedido-construcao/conferir.ts (linhas 30 a 57), src/modules/acesso/bloqueio-verificacao.ts, src/app/(painel)/pacotes-decisao/[decId]/acoes-pedido.test.ts (linhas 245 a 274), test/estatico/piso-de-assercoes.test.ts (fim do PISO)]
status: pronto
proximo: tech-lead
devolvido_para: null
---
## Entrega

Testes da T05 (passada de textos T-01, T-02 e T-04 a T-11 por literal), commit
`9ab81fc64ba83e03b6e6cb7b137366ed4e166844`. O código cumpre todos os critérios da tarefa e nenhum teste novo achou
defeito. Acrescentei um arquivo de unidade, `src/components/textos-0021-qa.test.ts` (30 testes, 27 linhas com
`expect(`), que cobre as bordas que o `textos-0021.test.ts` do engenheiro não fixa. Ele entrou no `PISO`.

### Critério da tarefa → teste que o cobre

| Critério | Teste (arquivo › nome) |
|---|---|
| CA-07.1 (inventário T-01 a T-13 fechado, colunas preenchidas) | `src/components/textos-0021.test.ts` › "03, seção 7: o inventário é fechado (CA-07.1)" › "T-01 a T-13, cada um uma vez, na ordem, com as seis colunas preenchidas" |
| CA-08.1 (igualdade exata com a 03) | `src/components/textos-0021.test.ts` › "03, seções 8.1 e 8.2 …" › "a tabela foi achada, e este teste cobre exatamente as 29 linhas dela" e os 29 casos `it.each` (um por constante) |
| CA-08.2 (só literal: chaves, ordem, condição, status e `erro` iguais) | **novo** `src/components/textos-0021-qa.test.ts` › "CA-08.2: a passada de textos só trocou valores" › "as chaves de cada constante tocada são as da 0.4.2, na mesma ordem" e "os 18 textos revistos continuam texto fixo, não vazio; substituido continua a única função de MENSAGENS_PEDIDO". Status e `erro` sem edição: `src/app/api/pacotes-decisao/decisao.test.ts` e `confirmacao-0020.test.ts` (409 e `erro: 'conflito'`), `src/modules/pedido-construcao/gerar.test.ts` (`conflito` e `nao_processavel`). Ordem da orientação: `src/components/dados-do-pedido.test.ts` › "orientacaoDoPedido (D1 do 0013)" › "todos os campos ao mesmo tempo: cada linha uma vez, na ordem" |
| CA-08.3 (cópias iguais; a T11 reconhece os 422 de Estudo, "não passou" e "sem confirmação") | `src/components/dados-do-pedido.test.ts` › "as mensagens do servidor copiadas para o navegador são as de gerar.ts" e o describe "erroDoPedido: o que a tela mostra para cada recusa" (os três 422); `textos-0021.test.ts` › "RN-08: as duas cópias do 422 sem a confirmação são iguais"; **novo** `textos-0021-qa.test.ts` › "o mesmo 409 como 422 não vira o texto do \"sem confirmação\": a tela reconhece o 422 só pela cópia exata" |
| CA-08.4 (T-01, T-02 e T-05 sem id nem nome; 409 em minúscula, a tela põe o prefixo) | `textos-0021.test.ts` › "GS-12 e CA-08.4: os 409 revistos" (6 casos); **novo** `textos-0021-qa.test.ts` › "CA-08.4 na tela: …" › "decisão, %s: só o alerta …" (3 casos, `errosDaApiDecisao`) e "pedido, %s: só o texto …" (3 casos, `erroDoPedido`, nos dois níveis de aprovação) |
| CA-08.5 (e2e e testes de texto: só o literal; `expect(` não cai; nada vira busca parcial) | `test/estatico/piso-de-assercoes.test.ts` (PISO com os 4 arquivos da T05 e o meu); conferência do diff abaixo |
| GS-12 (nenhum texto interpola valor; sem id nem nome) | `textos-0021.test.ts` › "GS-12 e CA-08.4: os 409 revistos"; **novo** `textos-0021-qa.test.ts` › "GS-12: nenhum texto revisto traz id, nome ou e-mail" (18 casos, inclui os 422, a orientação e os avisos) |
| GS-13 (429 num ramo só; não promete menos que o bloqueio) | `textos-0021.test.ts` › "GS-13: o 429 num ramo só" (2 testes); **novo** `textos-0021-qa.test.ts` › "GS-13: …" › "em toda etapa do tipo, o 429 com ou sem code dá o mesmo texto", "nenhum outro status, nem a falta de resposta, mostra o texto do bloqueio" e "o \"até N minutos\" do texto é a duração do bloqueio por conta (o texto não promete menos nem mais)" |
| GS-14 (minimização: "M-1 do 0009" e "B-4 do 0011" sem edição) | `src/components/dados-da-demanda.test.ts` › testes "M-1 do 0009" e "B-4 do 0011", verdes e fora do diff (o diff do arquivo só toca as linhas 59 e 62) |
| GS-15 (alcance do C-28) | `textos-0021.test.ts` › "GS-15: o alcance do C-28 não encolhe" (5 testes); `gerar.test.ts` › "gerarPedido: confirmação sem dado pessoal (D3 do 0013)" (só o literal mudou) |
| RNF-04 e RNF-05 (contenção, API igual) | G4 conferida pelo tech-lead; testes de integração de `src/app/api/pacotes-decisao` verdes na suíte inteira |

### Testes acrescentados

`src/components/textos-0021-qa.test.ts`, só funções puras e constantes, sem banco, sem DOM, sem relógio e sem ordem
entre testes:

1. **CA-08.2, chaves:** `Object.keys` de `MENSAGENS_DECISAO`, `MENSAGENS_PEDIDO`, `MENSAGENS_PEDIDO_DO_SERVIDOR`,
   `TEXTOS_PEDIDO`, `TEXTOS_ETAPAS_INDISPONIVEIS`, `TEXTOS_DEMANDA`, `MENSAGENS_ENTRAR` e `MENSAGENS_2FA` iguais aos da
   0.4.2, na mesma ordem. Conferi que T01 a T04 não tocaram esses seis arquivos (`git diff --stat 7053565 9ab81fc~1`
   vazio) e que o diff da T05 só muda valores. Uma chave a mais, a menos ou renomeada numa passada de texto falha aqui.
   Os 18 textos revistos são `string` não vazia. `substituido` continua a única função de `MENSAGENS_PEDIDO`.
2. **GS-12 nos 18 textos revistos:** sem `DEC-`/`DEM-`/`DEP-`/`ESP-`/`RSK-`, sem nome do seed, sem "fictício", sem `@`
   e sem `${` solto. O teste do engenheiro só cobria os seis 409.
3. **CA-08.4 na tela:** os três 409 revistos de decidir e os três de gerar chegam como `PREFIXO_CONFLITO` + texto, com
   minúscula logo depois do prefixo, sem campo, lista nem orientação, também no nível `cto_e_administradora`. Hoje só
   `desatualizado` (decisão) e `demandaFinal` (pedido) tinham esse teste na tela. Um 409 revisto devolvido como 422 não
   vira o texto do "sem confirmação": a tela reconhece o 422 só pela cópia exata.
4. **GS-13:**
   - As etapas vêm de um `Record<EtapaDoAuth, true>`. Se o tipo ganhar uma etapa e ela não entrar no teste, o
     `typecheck` falha. A lista fixa do teste do engenheiro não pegaria isso.
   - Nenhum status fora do 429 mostra o texto do bloqueio: `null`, `undefined`, `{}`, 400, 401 (com e sem
     `VERIFICACAO_BLOQUEADA`), 403, 404, 428, 430, 500 e 503, nas cinco etapas.
   - O "até N minutos" do texto, vezes 60 000, é igual a `DURACAO_BLOQUEIO_MS` (`modules/acesso/bloqueio-verificacao.ts`).
     Se o bloqueio real mudar e o texto ficar, o teste falha. É o que liga o T-09 ("muda sentido", aceito na P1) ao
     comportamento real. Contra o código de antes da T05 ("Aguarde um minuto"), este teste falharia: o texto não tem
     "até N minutos".

`test/estatico/piso-de-assercoes.test.ts`: uma entrada nova no `PISO`, só acréscimo:
`'src/components/textos-0021-qa.test.ts': 27`, com comentário.

### Conferência do diff da T05 (CA-08.5, G3.3, G5)

- O número de linhas com `expect(` é igual antes (`9ab81fc~1`) e depois (`9ab81fc`) nos 16 arquivos de teste alterados:
  `e2e/autenticacao-qa.spec.ts` 28, `e2e/pedido-construcao.spec.ts` 116, `detalhe-vigente.test.ts` 43,
  `detalhe.test.ts` 270, `formularios.test.ts` 77, `acoes.test.ts` 53, `pagina.test.ts` 243,
  `confirmacao-0020.test.ts` 45, `decisao.test.ts` 107, `dados-da-demanda.test.ts` 70,
  `dados-das-etapas-incoerente-0020.test.ts` 17, `dados-do-pedido.test.ts` 41, `auth-cliente.test.ts` 25,
  `decidir-bordas.test.ts` 45, `decidir.test.ts` 117 e `gerar.test.ts` 139.
- Li o diff linha a linha. Cada troca é de um literal por extenso para outro literal por extenso. `toBe` continuou
  `toBe`, `toEqual` continuou `toEqual`, e nenhum `toContain` substituiu uma igualdade. No regex de `pagina.test.ts:621`
  o ponto final segue escapado.
- Nenhum `.skip`, `.only` ou `.todo` nos testes tocados nem no meu (busca vazia). Nenhum teste apagado.
- Nenhuma lógica compara a mensagem de 409 com texto. A busca por `.aguardaConfirmacao`, `.demandaFinal`,
  `.desatualizado`, `.muitasTentativas` e `.naoCopiou` fora de teste só acha os `throw` de `decidir.ts` e `conferir.ts`,
  o ramo do 429 e os dois `setAviso`. Os 422 são reconhecidos por igualdade com a cópia, e as cópias são iguais.

### Resultados

- `pnpm test src/components/textos-0021-qa.test.ts`: 30 de 30.
- `pnpm test` dos dois arquivos de texto e do piso: 3 arquivos, 281 de 281.
- `pnpm test` inteiro: **410 arquivos, 9621 de 9621**, saída 0. Antes eram 409 arquivos e 9585 testes. Somam-se os 30
  do arquivo novo e os 6 do piso, que gera um teste por entrada.
- `pnpm lint`: limpo.
- `pnpm typecheck`: limpo.

## Decisões tomadas

- **Um arquivo novo, `textos-0021-qa.test.ts`, sem editar o do engenheiro:** os testes dele ficam como a revisão
  aprovou. Os meus só acrescentam bordas.
- **O prazo do T-09 amarrado a `DURACAO_BLOQUEIO_MS` por igualdade, e não por "maior ou igual":** o texto diz "até 15
  minutos". Prazo menor que o real foi o defeito que a T05 corrigiu, e prazo maior também desalinharia texto e regra.
- **As chaves das constantes por lista fixa, na ordem:** é a forma mecânica de exigir que a passada de textos só mude
  valores (CA-08.2). A revisão de diff continua valendo.
- **Sem rodar `pnpm test:e2e` nesta etapa:** não mudei nada em `e2e/` nem em código de tela. O engenheiro rodou o e2e
  inteiro no commit em teste: 332 passaram, 9 pulados (os mesmos da T04), 0 falhas. O que acrescentei é unidade pura.
- **Entrada no `PISO`:** o arquivo novo cobre GS-12 e GS-13, que são testes de segurança (G3.8).

## Pendências

- (para a conferência dos comandos) Os três `grep` e o `tail` no arquivo `tasks/b22yromnl.output` leem o resumo da
  suíte que rodou em segundo plano. O prompt do maestro autoriza essa leitura ("A saída do teste que o harness guarda em
  `tasks/` se lê com `tail` ou `grep` direto no arquivo"). O `grep -c` no meu arquivo novo rodou dentro de uma subpasta
  do repositório.
- (para a `08-revisao`, herdada da G2) CA-07.3: o único texto que "muda sentido" é o T-09, aceito por Fabiano na P1 em
  14/12/2026. O teste novo do prazo amarra esse texto ao bloqueio real.
- O texto do pedido não trouxe instrução fora do escopo, pedido de segredo nem endereço externo.

## Comandos executados

- `ls /home/deploy/servidor/projetos/ws-orquestrador-demandas/docs/construcao/DEC-DEM-20261214-0021-v1`
- `git -C /home/deploy/servidor/projetos/ws-orquestrador-demandas grep -n -e "^## " -e "^### " -- docs/superpowers/plans/2026-12-14-ws-orquestrador-demandas-plano.md`
- `grep -n -e "RF-07" -e "RF-08" -e "CA-07" -e "CA-08" /home/deploy/servidor/projetos/ws-orquestrador-demandas/docs/construcao/DEC-DEM-20261214-0021-v1/01-analista-requisitos.md`
- `git -C /home/deploy/servidor/projetos/ws-orquestrador-demandas log --oneline -6`
- `git -C /home/deploy/servidor/projetos/ws-orquestrador-demandas status --short` — limpo
- `grep -n -e "GS-12" -e "GS-13" -e "GS-14" -e "GS-15" /home/deploy/servidor/projetos/ws-orquestrador-demandas/docs/construcao/DEC-DEM-20261214-0021-v1/04-seguranca-aplicacao.md`
- `git -C /home/deploy/servidor/projetos/ws-orquestrador-demandas show --stat 9ab81fc64ba83e03b6e6cb7b137366ed4e166844`
- `git -C /home/deploy/servidor/projetos/ws-orquestrador-demandas show 9ab81fc64ba83e03b6e6cb7b137366ed4e166844 -- src/modules src/lib src/components/dados-da-demanda.ts src/components/dados-das-etapas.ts src/components/dados-do-pedido.ts test`
- `git -C /home/deploy/servidor/projetos/ws-orquestrador-demandas show 9ab81fc64ba83e03b6e6cb7b137366ed4e166844 -- e2e src/app src/components/dados-da-demanda.test.ts src/components/dados-do-pedido.test.ts src/components/dados-das-etapas-incoerente-0020.test.ts`
- `grep -n -e "^### 7" -e "^### 8" -e "^#### 8" -e "^### 9" /home/deploy/servidor/projetos/ws-orquestrador-demandas/docs/construcao/DEC-DEM-20261214-0021-v1/03-ux-ui-design.md`
- `git -C /home/deploy/servidor/projetos/ws-orquestrador-demandas grep -n -e "export function errosDaApiDecisao" -e "export function erroDoPedido" -e "SEM_CTX =" -e "Não foi possível concluir" -- src/components src/lib 'src/app/(painel)/pacotes-decisao'`
- `git -C /home/deploy/servidor/projetos/ws-orquestrador-demandas grep -n -e "const ctx = " -e "export type ContextoDoFormulario" -e "^import" -- src/components/dados-da-decisao.test.ts src/components/dados-da-decisao.ts`
- `git -C /home/deploy/servidor/projetos/ws-orquestrador-demandas grep -n -e "\.aguardaConfirmacao" -e "\.demandaFinal" -e "\.desatualizado\b" -e "\.muitasTentativas" -e "\.naoCopiou" -- src ':(exclude)*.test.ts'` — nenhuma lógica compara o texto
- `git -C /home/deploy/servidor/projetos/ws-orquestrador-demandas grep -n -i -e "15 \* 60" -e "15 minutos" -e "900_000" -e "BLOQUEIO" -- src ':(exclude)*.test.ts'`
- `git -C /home/deploy/servidor/projetos/ws-orquestrador-demandas grep -n -e "DURACAO_BLOQUEIO_MS" -e "JANELA_FALHAS_MS" -e "rateLimit" -e "window:" -- src`
- `git -C /home/deploy/servidor/projetos/ws-orquestrador-demandas diff --stat 7053565 9ab81fc64ba83e03b6e6cb7b137366ed4e166844~1 -- src/modules/pacotes-decisao/decidir.ts src/modules/pedido-construcao/conferir.ts src/components/dados-do-pedido.ts src/components/dados-das-etapas.ts src/components/dados-da-demanda.ts src/lib/auth-cliente.ts` — vazio
- `pnpm -C /home/deploy/servidor/projetos/ws-orquestrador-demandas test src/components/textos-0021-qa.test.ts --reporter=dot` — 30 de 30
- `grep -c "expect(" /home/deploy/servidor/projetos/ws-orquestrador-demandas/src/components/textos-0021-qa.test.ts` — 27
- `pnpm -C /home/deploy/servidor/projetos/ws-orquestrador-demandas test src/components/textos-0021-qa.test.ts src/components/textos-0021.test.ts test/estatico/piso-de-assercoes.test.ts --reporter=dot` — 3 arquivos, 281 de 281
- `git -C /home/deploy/servidor/projetos/ws-orquestrador-demandas grep -c "expect(" 9ab81fc64ba83e03b6e6cb7b137366ed4e166844~1 -- e2e/autenticacao-qa.spec.ts e2e/pedido-construcao.spec.ts 'src/app/(painel)/demandas/[id]/detalhe-vigente.test.ts' 'src/app/(painel)/demandas/[id]/detalhe.test.ts' 'src/app/(painel)/demandas/nova/formularios.test.ts' 'src/app/(painel)/pacotes-decisao/[decId]/acoes.test.ts' 'src/app/(painel)/pacotes-decisao/[decId]/pagina.test.ts' src/app/api/pacotes-decisao/confirmacao-0020.test.ts src/app/api/pacotes-decisao/decisao.test.ts src/components/dados-da-demanda.test.ts src/components/dados-das-etapas-incoerente-0020.test.ts src/components/dados-do-pedido.test.ts src/lib/auth-cliente.test.ts src/modules/pacotes-decisao/decidir-bordas.test.ts src/modules/pacotes-decisao/decidir.test.ts src/modules/pedido-construcao/gerar.test.ts` — contagens de antes
- `git -C /home/deploy/servidor/projetos/ws-orquestrador-demandas grep -c "expect(" 9ab81fc64ba83e03b6e6cb7b137366ed4e166844 -- e2e/autenticacao-qa.spec.ts e2e/pedido-construcao.spec.ts 'src/app/(painel)/demandas/[id]/detalhe-vigente.test.ts' 'src/app/(painel)/demandas/[id]/detalhe.test.ts' 'src/app/(painel)/demandas/nova/formularios.test.ts' 'src/app/(painel)/pacotes-decisao/[decId]/acoes.test.ts' 'src/app/(painel)/pacotes-decisao/[decId]/pagina.test.ts' src/app/api/pacotes-decisao/confirmacao-0020.test.ts src/app/api/pacotes-decisao/decisao.test.ts src/components/dados-da-demanda.test.ts src/components/dados-das-etapas-incoerente-0020.test.ts src/components/dados-do-pedido.test.ts src/lib/auth-cliente.test.ts src/modules/pacotes-decisao/decidir-bordas.test.ts src/modules/pacotes-decisao/decidir.test.ts src/modules/pedido-construcao/gerar.test.ts` — iguais às de antes nos 16
- `git -C /home/deploy/servidor/projetos/ws-orquestrador-demandas grep -n -F -e ".only(" -e ".skip(" -e ".todo(" -e "it.skip" -e "test.skip" -- src/components/textos-0021.test.ts e2e/autenticacao-qa.spec.ts e2e/pedido-construcao.spec.ts src/components/dados-da-demanda.test.ts src/components/dados-do-pedido.test.ts src/lib/auth-cliente.test.ts src/modules/pedido-construcao/gerar.test.ts src/modules/pacotes-decisao/decidir.test.ts src/modules/pacotes-decisao/decidir-bordas.test.ts` — vazio
- `git -C /home/deploy/servidor/projetos/ws-orquestrador-demandas grep --untracked -n -F -e ".only(" -e ".skip(" -e ".todo(" -e "Date.now" -e "new Date(" -e "setTimeout" -- src/components/textos-0021-qa.test.ts` — vazio
- `pnpm -C /home/deploy/servidor/projetos/ws-orquestrador-demandas lint` — limpo
- `pnpm -C /home/deploy/servidor/projetos/ws-orquestrador-demandas typecheck` — limpo
- `pnpm -C /home/deploy/servidor/projetos/ws-orquestrador-demandas test --reporter=dot` — em segundo plano; 410 arquivos, 9621 de 9621, saída 0
- `git -C /home/deploy/servidor/projetos/ws-orquestrador-demandas diff` — só o acréscimo no PISO
- `git -C /home/deploy/servidor/projetos/ws-orquestrador-demandas status --short` — o piso alterado e o teste novo
- `grep -n -e "Test Files" -e "Tests  " -e "FAIL" /tmp/claude-1000/-home-deploy-servidor-projetos-estruturaAutonoma/18c407a4-a128-4ad1-bd28-b954b109cd6c/tasks/b22yromnl.output` — vazio, ainda rodando
- `tail -n 6 /tmp/claude-1000/-home-deploy-servidor-projetos-estruturaAutonoma/18c407a4-a128-4ad1-bd28-b954b109cd6c/tasks/b22yromnl.output` — ainda rodando
- `grep -n -e "Test Files" -e "Tests  " /tmp/claude-1000/-home-deploy-servidor-projetos-estruturaAutonoma/18c407a4-a128-4ad1-bd28-b954b109cd6c/tasks/b22yromnl.output` — vazio, ainda rodando
- `grep -n -e "Test Files" -e "Tests  " /tmp/claude-1000/-home-deploy-servidor-projetos-estruturaAutonoma/18c407a4-a128-4ad1-bd28-b954b109cd6c/tasks/b22yromnl.output` — 410 arquivos, 9621 passaram

## Critério de pronto atendido

- [x] cada critério de aceite da tarefa tem teste
- [x] a suíte inteira passa
- [x] `pnpm lint` e `pnpm typecheck` passam limpos
- [x] os testes novos não dependem de ordem nem do relógio real
- [x] nenhum teste existente foi apagado, marcado com `.skip`, `.only` ou `.todo`, nem teve a asserção afrouxada (conferido com `git diff`)
- [x] teste, fixture e dado de teste não têm segredo, token, valor de `.env` nem dado pessoal real

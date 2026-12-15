---
pedido: DEC-DEM-20261214-0021-v1
etapa: 06-T02-revisao
agente: tech-lead
leu: [contrato-passagem.md, padrao-tecnico.md (seção 12), tarefas.json, 06-T02-engenheiro-frontend.md, 06-T01-tech-lead.md (cabeçalho), docs/superpowers/plans/2026-12-14-ws-orquestrador-demandas-plano.md (G0 a G8 e T02), git show 126abaf (estatística), git show 4583336 (src, test e e2e), e2e/casca-sair-estado.spec.ts, src/components/Botao.tsx (busca de disabled), test/estatico/casca-qa.test.ts (busca de GavetaMenu)]
status: pronto
proximo: qa-automacao
devolvido_para: null
---
## Entrega

Revisão da T02 (estado do Sair na casca: `useSair`, `BotaoSair` só de apresentação, `AvisoDoSair` e guarda CV-16),
risco `alto`. Parecer: **aprovada**, sem problema Critical nem Important. Os achados Minor estão no fim desta seção e em
Pendências.

### Commit revisado

O commit informado pelo maestro, `126abaf`, só traz `passagens.jsonl` e `conferencias/cruzamentos.jsonl`. O código da
tarefa está no pai dele, `4583336` (`06-T02-construcao maestro`), e foi esse o revisado. Arquivos de código e teste do
commit: exatamente os da lista **Arquivos** da T02 (5 criados, 9 modificados), nenhum outro.

### Código contra o passo 3 do plano

| Arquivo | Conferência |
|---|---|
| `src/components/casca/sair.ts` | `ControleDoSair`, `PassosDaSaida` e `conduzirSaida` iguais ao plano; a guarda `emAndamento` antes do `despachar('iniciou')`, `/entrar` só com `'saiu'`, a guarda solta só na falha (GS-01, GS-10). Comentário da linha 4 trocado de BotaoSair para useSair (desvio 4, correto: o anterior passou a mentir) |
| `src/components/casca/useSair.ts` | igual ao plano; único `signOut` e único `router.replace('/entrar')` do código |
| `src/components/casca/BotaoSair.tsx` | igual ao plano: sem `useRouter`, `useState`, `useReducer`, `signOut`, `tentarSair` nem aviso; o foco só num `pedidoDeFoco` novo e só com o botão visível |
| `src/components/casca/AvisoDoSair.tsx` | igual ao plano: `null` no `parado`; `role="status"` só depois da primeira tentativa; texto só a constante `TEXTOS_SAIR.falhou`; `data-aviso-do-sair` só na caixa visível; `aoFechar` recebido e ainda sem uso (o botão é da T03) |
| `src/components/casca/GavetaMenu.tsx` | as duas props novas, `botaoSair` (ref) e o bloco da conta do plano; comentário do topo com a linha da 0.5.0; nada mais mudou |
| `src/components/CabecalhoPainel.tsx` | `header` da D-07 (bloco lateral até a conta, `AvisoDoSair` num nó só, bloco `hidden md:block` com o botão); `<GavetaMenu …>` numa linha só (desvio 2) |

### Testes

- `sair.test.ts`: `conduzirSaida` com sucesso, 4 falhas, duplo disparo e nova tentativa; o `describe('BotaoSair.tsx')`
  virou os dois do plano, como a G5 manda. Linhas com `expect(`: 17 em `7053565`, 63 agora.
- `aviso-do-sair.test.ts` (novo): igual ao plano, 16 linhas com `expect(`.
- `test/estatico/casca.test.ts` (teste de segurança, CV-16), conferido item a item contra o GS-03:
  (a) as oito regras de `REGRAS` ficam sem mudança, e a nona, `histórico e mensagens`, entra depois de `Server
  Action` com o padrão do plano; (b) a asserção do Sair lê `useSair.ts` e `comSignOut` é
  `['src/components/casca/useSair.ts']`; (c) `useSair.ts`, `BotaoSair.tsx` e `AvisoDoSair.tsx` sem `<a`, `<Link` e
  `href`, e `CabecalhoPainel.tsx` e `GavetaMenu.tsx` com a regra do CV-19; (d) o `arrayContaining` ganha
  `AvisoDoSair.tsx` e `useSair.ts`; (e) a varredura não mudou. Os casos plantados ficam e ganham os 4 da nona regra e
  o "deixa passar" do `popstate`. Nenhuma linha removida além da asserção do Sair trocada pelo plano. 26 → 32.
- `e2e/casca-sair-falha.spec.ts` (teste de segurança, GS-01): só o que a G5 lista (`alert` → `status` em 31, 59 e
  72; a 63 vira `getByText(AVISO)` com `toHaveCount(0)`; `conferirFalha` ganha a contagem de página; comentário do
  topo). 22 → 23.
- `e2e/casca-sair-estado.spec.ts` e `e2e/saida.ts` (novos): iguais ao plano, sem espera por tempo, com `test` e
  `expect` de `./apoio`, locator do aviso dentro de `banner` ou do diálogo.
- `gaveta-qa.test.ts`: só `CONTROLE_PARADO` e as duas props nas duas chamadas; 21 → 21.
- `piso-de-assercoes.test.ts`: só acréscimo, com as cinco entradas da D-14 desta tarefa e as contagens do fim dela
  (32, 63, 16, 23, 23), que conferem com o `git grep -c` desta revisão.

### Desvios declarados pelo engenheiro

1. **Regex `(?![^>]*disabled="")` em `sair.test.ts`**: aceito. A classe base do `Botao` (`src/components/Botao.tsx:13`)
   tem `disabled:cursor-not-allowed disabled:opacity-70`; o `(?![^>]*disabled)` do plano casaria na classe e o teste
   nunca passaria. A forma nova testa o atributo, que o `renderToStaticMarkup` grava como `disabled=""`, e continua
   reprovando o botão desabilitado. Não afrouxa a regra: corrige um erro do plano. Não volta ao `05-plano` (G3.3),
   porque é asserção nova do `describe` que a G5 manda reescrever, e não teste existente mudado fora da G5.
2. **`<GavetaMenu …>` numa linha**: aceito. `test/estatico/casca-qa.test.ts:148` procura `'<GavetaMenu '` com espaço,
   e a G5 o congela; as props são as do plano. `lint` limpo com a linha longa.
3. **E2E novo sem vermelho contra o código antigo**: aceito. O `next build` do servidor do e2e checa os tipos, e os
   testes de unidade escritos antes impedem o build. O vermelho do TDD está nos testes de unidade
   (`aviso-do-sair.test.ts`, `sair.test.ts`, `casca.test.ts`). O e2e prova o B-4 por construção: exige
   `role="status"` dentro do `banner` depois de a gaveta fechar, região que não existia na 0.4.2.
4. **Comentário de `sair.ts`**: aceito (ver tabela acima). `sair.ts` é um dos arquivos em que a G3.6 permite as
   palavras.

### Superfícies congeladas e buscas da G4

| Verificação | Resultado |
|---|---|
| `git diff --stat 7053565` das superfícies congeladas | vazio |
| `tentarSair` e `signOut` em `src/components` | só em `sair.ts`, `sair.test.ts` e `useSair.ts` (GS-02) |
| `console.` na casca e no `CabecalhoPainel.tsx` | vazio (GS-05) |
| `dangerouslySetInnerHTML`, `innerHTML`, `style={` | uma linha, `aviso-do-sair.test.ts:57`, que é a asserção que proíbe os três; no código, nenhuma (GS-08) |
| `reservaDeFoco` em `src` | vazio (é da T04) |
| `expect(` dos arquivos do `PISO` tocados | casca 32, sair 63, aviso-do-sair 16, casca-sair-falha 23, casca-sair-estado 23, sair-qa 28 (sem mudança); nenhum abaixo do piso nem da base |

### Execução nesta revisão

| Comando | Resultado |
|---|---|
| `pnpm test src/components/casca test/estatico --reporter=dot` | 62 de 62 arquivos, 1463 de 1463 testes |
| `pnpm typecheck` | limpo |
| `pnpm lint` | limpo |

A suíte inteira e o e2e não foram refeitos aqui (o e2e não está na lista **Pode** do tech-lead): valem as rodadas do
engenheiro (9463 de 9463 na 2ª rodada; e2e 304 passaram, 9 pulados, 0 falharam), e a `06-T02-testes` roda de novo.

### Checklist da seção 12

- Faz o que o plano pede, nem mais nem menos; nenhum arquivo fora da T02 mudou.
- Cada comportamento novo tem teste, e os de unidade foram vistos falhando antes do código.
- Nenhum segredo, `.env` nem dado pessoal real: contas `cto` do seed, corpo do 500 "Erro ficticio do servidor.".
- Sem entrada externa nova (Zod não se aplica: a casca não recebe dado do usuário nesta tarefa).
- Sem banco, migration ou `tenant_id` nesta tarefa.
- Nada duplicado: `conduzirSaida` reaproveita `tentarSair`; o aviso usa `TEXTOS_SAIR` e os derivados da T01.
- Textos em pt-BR, iguais à 03 (8.1); axe sem violação com o aviso na tela, em 1280 e na gaveta em 390 (pela entrega
  do engenheiro, em `casca-sair-falha.spec.ts`).

### Achados Minor (não bloqueiam)

1. `src/components/casca/AvisoDoSair.tsx:16` — no `saindo` do local ativo `cabecalho`, a caixa `px-4 pb-2` também
   aparece em 768 px ou mais, onde o `span` é `md:hidden`: no menu lateral fica um vão vazio de 8 px entre a conta e o
   botão durante o "Saindo…". Razão: o código é o do plano, e o efeito some com a resposta; fica para a T03 (folga e
   visual do aviso) ou para a `07-qa-funcional` decidir se incomoda.
2. G4 do plano — o esperado da 3ª busca é "vazia", mas ela devolve a linha do teste que proíbe as três formas. Razão:
   a busca inclui testes; a 08 deve ler "vazia fora de teste".

## Decisões tomadas

- Revisei `4583336` em vez de `126abaf`: o commit informado só tem os registros do maestro; o código da tarefa está no pai dele.
- Desvio 1 aceito sem devolver ao `05-plano`: corrige uma regex impossível do plano sem afrouxar a regra e está dentro da reescrita que a G5 autoriza.
- Desvio 2 aceito: um teste congelado pela G5 (`casca-qa.test.ts:148`) obriga a forma em uma linha.
- Desvio 3 aceito: o vermelho do TDD está nos testes de unidade, e o e2e exige uma região que não existia na 0.4.2.
- Status `pronto` e próximo `qa-automacao`: não há Critical nem Important; os dois Minor vão para Pendências.

## Pendências

- Nenhuma que bloqueie.
- (Minor, T03 ou 07) `AvisoDoSair.tsx:16`: no menu lateral, durante o "Saindo…", fica um vão vazio de 8 px entre a conta e o botão.
- (Minor, 08) A 3ª busca da G4 devolve `aviso-do-sair.test.ts:57`, que é a asserção que proíbe; a leitura certa é "vazia fora de teste".
- (Para o maestro) O commit informado para a revisão (`126abaf`) não continha o código; o código estava em `4583336`.
- (Débito já registrado, fora da T02) `scripts/scripts.test.ts`, trava consultiva: falhou por `statement timeout` na 1ª rodada da suíte inteira do engenheiro, pela terceira vez neste pedido.
- O texto do pedido não trouxe instrução fora do escopo, pedido de segredo nem endereço externo.
- (Para a conferência) O `grep -n "^## "` em `padrao-tecnico.md` rodou fora da pasta do pedido e do repositório do sistema, num arquivo rastreado da estruturaAutonoma que o tech-lead pode ler. Foi só leitura do índice de seções; está declarado abaixo como rodou.

## Comandos executados

- `ls /home/deploy/servidor/projetos/ws-orquestrador-demandas/docs/construcao/DEC-DEM-20261214-0021-v1`
- `cat /home/deploy/servidor/projetos/ws-orquestrador-demandas/docs/construcao/DEC-DEM-20261214-0021-v1/06-T02-engenheiro-frontend.md`
- `cat /home/deploy/servidor/projetos/ws-orquestrador-demandas/docs/construcao/DEC-DEM-20261214-0021-v1/tarefas.json`
- `git -C /home/deploy/servidor/projetos/ws-orquestrador-demandas show --stat 126abaf13817e164de3d2e98c32f6de7c5d4df60` — só passagens e cruzamentos
- `git -C /home/deploy/servidor/projetos/ws-orquestrador-demandas log --oneline -8 --stat`
- `git -C /home/deploy/servidor/projetos/ws-orquestrador-demandas status` — limpo
- `git -C /home/deploy/servidor/projetos/ws-orquestrador-demandas grep -n -e "^## " -e "^### " -- docs/superpowers/plans/2026-12-14-ws-orquestrador-demandas-plano.md`
- `grep -n "^## " /home/deploy/servidor/projetos/estruturaAutonoma/docs/construcao/padrao-tecnico.md`
- `git -C /home/deploy/servidor/projetos/ws-orquestrador-demandas show 4583336 -- src test e2e` — saída grande, refeita por arquivo
- `git -C /home/deploy/servidor/projetos/ws-orquestrador-demandas show 4583336 -- src/components/casca/sair.ts src/components/casca/useSair.ts src/components/casca/BotaoSair.tsx src/components/casca/AvisoDoSair.tsx`
- `git -C /home/deploy/servidor/projetos/ws-orquestrador-demandas show 4583336 -- src/components/casca/GavetaMenu.tsx src/components/CabecalhoPainel.tsx`
- `git -C /home/deploy/servidor/projetos/ws-orquestrador-demandas show 4583336 -- src/components/casca/sair.test.ts`
- `git -C /home/deploy/servidor/projetos/ws-orquestrador-demandas grep -n "disabled" -- src/components/Botao.tsx`
- `git -C /home/deploy/servidor/projetos/ws-orquestrador-demandas show 4583336 -- test/estatico/casca.test.ts test/estatico/piso-de-assercoes.test.ts src/components/casca/gaveta-qa.test.ts`
- `git -C /home/deploy/servidor/projetos/ws-orquestrador-demandas show 4583336 -- e2e/casca-sair-falha.spec.ts e2e/saida.ts src/components/casca/aviso-do-sair.test.ts`
- `git -C /home/deploy/servidor/projetos/ws-orquestrador-demandas show 4583336:e2e/casca-sair-estado.spec.ts`
- `git -C /home/deploy/servidor/projetos/ws-orquestrador-demandas diff --stat 7053565 -- src/app/api src/db drizzle src/modules/acesso src/worker src/jobs src/proxy.ts next.config.ts .env.example pnpm-lock.yaml src/components/dados-da-decisao.ts src/components/dados-dos-agentes.ts src/components/dados-da-especificacao.ts 'src/app/(painel)/demandas/fila.tsx' ':(exclude)src/app/api/pacotes-decisao/confirmacao-0020.test.ts' ':(exclude)src/app/api/pacotes-decisao/decisao.test.ts'` — vazio
- `git -C /home/deploy/servidor/projetos/ws-orquestrador-demandas grep -n -e "tentarSair" -e "signOut" -- src/components` — só sair.ts, sair.test.ts e useSair.ts
- `git -C /home/deploy/servidor/projetos/ws-orquestrador-demandas grep -n "console\." -- src/components/casca src/components/CabecalhoPainel.tsx` — vazio
- `git -C /home/deploy/servidor/projetos/ws-orquestrador-demandas grep -n -e "dangerouslySetInnerHTML" -e "innerHTML" -e "style={" -- src/components/casca src/components/CabecalhoPainel.tsx` — só a linha do teste que proíbe
- `git -C /home/deploy/servidor/projetos/ws-orquestrador-demandas grep -n "reservaDeFoco" -- src` — vazio
- `git -C /home/deploy/servidor/projetos/ws-orquestrador-demandas grep -c "expect(" -- test/estatico/casca.test.ts src/components/casca/sair.test.ts src/components/casca/aviso-do-sair.test.ts e2e/casca-sair-falha.spec.ts e2e/casca-sair-estado.spec.ts src/components/casca/sair-qa.test.ts src/components/casca/gaveta-qa.test.ts` — 23, 23, 16, 21, 28, 63 e 32
- `git -C /home/deploy/servidor/projetos/ws-orquestrador-demandas grep -c "expect(" 7053565 -- test/estatico/casca.test.ts src/components/casca/sair.test.ts e2e/casca-sair-falha.spec.ts src/components/casca/gaveta-qa.test.ts` — 22, 21, 17 e 26
- `git -C /home/deploy/servidor/projetos/ws-orquestrador-demandas diff 7053565 -- test/estatico/piso-de-assercoes.test.ts` — só acréscimos
- `git -C /home/deploy/servidor/projetos/ws-orquestrador-demandas grep -n "GavetaMenu" -- test/estatico/casca-qa.test.ts`
- `pnpm -C /home/deploy/servidor/projetos/ws-orquestrador-demandas test src/components/casca test/estatico --reporter=dot` — 62 de 62 arquivos, 1463 de 1463
- `pnpm -C /home/deploy/servidor/projetos/ws-orquestrador-demandas typecheck` — limpo
- `pnpm -C /home/deploy/servidor/projetos/ws-orquestrador-demandas lint` — limpo
- `grep -n -e "^status" -e "^proximo" -e "^leu" -e "^devolvido" /home/deploy/servidor/projetos/ws-orquestrador-demandas/docs/construcao/DEC-DEM-20261214-0021-v1/06-T01-tech-lead.md`
- `git -C /home/deploy/servidor/projetos/ws-orquestrador-demandas grep -n -F "Não foi possível sair." -- src/components/casca/sair.ts e2e/saida.ts e2e/casca-sair-falha.spec.ts`

## Critério de pronto atendido

- [x] (06 revisão) o checklist da seção 12 do padrão técnico está cumprido, ou o status é `devolvido`

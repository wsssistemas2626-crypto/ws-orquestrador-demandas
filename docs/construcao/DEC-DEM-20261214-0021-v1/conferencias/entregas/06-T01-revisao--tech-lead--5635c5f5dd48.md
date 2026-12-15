---
pedido: DEC-DEM-20261214-0021-v1
etapa: 06-T01-revisao
agente: tech-lead
leu: [contrato-passagem.md, padrao-tecnico.md (seções 6, 7 e 12), tarefas.json, 05-tech-lead.md, 06-T01-engenheiro-frontend.md, docs/superpowers/plans/2026-12-14-ws-orquestrador-demandas-plano.md (G0 a G8 e T01), 03-ux-ui-design.md (linhas do T-03, por busca), git show f4dbc71 (src e e2e)]
status: pronto
proximo: qa-automacao
devolvido_para: null
---
## Entrega

Revisão da T01 (redutor puro do estado do Sair, derivados e textos da casca, T-03), commit `f4dbc71`. Sem problema
Critical ou Important: a tarefa passa.

### O que foi conferido

| Item | Resultado |
|---|---|
| Arquivos mudados desde a base `7053565` em `src`, `test`, `e2e` e `package.json` | só os três da T01: `src/components/casca/sair.ts`, `src/components/casca/sair.test.ts`, `e2e/casca-sair-falha.spec.ts` |
| Código contra o passo 3 do plano | igual, função por função, aos tipos da G7; `tentarSair` sem mudança (GS-01) |
| Testes contra o passo 1 do plano | iguais; o `toEqual` de `TEXTOS_SAIR` e a constante `AVISO` mudaram só como a G5 pede; o `describe('BotaoSair.tsx')` intacto (é da T02) |
| Textos contra a 03 (8.1, linhas 365 a 368) | iguais por extenso: `falhou` novo e `fecharAviso` "Fechar aviso"; `sair`, `saindo` e `deNovo` mantidos. O texto antigo não aparece mais em `src`, `e2e` nem `test` |
| G4, `diff --stat 7053565` das superfícies congeladas | vazio |
| G4, buscas | `tentarSair`/`signOut` ainda em `BotaoSair.tsx` (esperado: a T02 os leva ao `useSair.ts`); `console.`, `innerHTML`/`dangerouslySetInnerHTML`/`style={` e `reservaDeFoco` vazios |
| Linhas com `expect(` (G3.8) | `sair.test.ts` 17 → 47; `casca-sair-falha.spec.ts` 22 → 22. Nenhuma asserção saiu |
| Duplicação | nenhuma função de mesmo papel no repositório (`proximoEstado*`, `rotuloDo*`, `localAtivo*`, `avisoVisivel`) |
| Teste que falha sem o código | sim: o arquivo importa as funções novas; a entrega mostra o `proximoEstadoDoSair is not a function` |
| `pnpm test src/components/casca/sair.test.ts` | 30 de 30 |
| `pnpm test` inteiro | 9390 de 9391; 1 falha fora da T01: `scripts/scripts.test.ts` ("duas subidas ao mesmo tempo semeiam uma vez só"), `statement timeout` no `pg_advisory_xact_lock` do `seed-ficticio.ts`. Rodado sozinho, o arquivo passou (48 de 48). Ver Pendências |
| `pnpm lint` e `pnpm typecheck` | limpos |

### Pareceres

Nenhum problema Critical ou Important. Os pontos Minor estão em Pendências.

## Decisões tomadas

- Aprovada sem devolução: o diff é o do plano, sem nada a mais, e cada comportamento novo do redutor e dos derivados tem
  teste que exige o código.
- O `PISO` sem as entradas de `sair.test.ts` e `casca-sair-falha.spec.ts` nesta tarefa não bloqueia: a G5 e a T02 do
  plano marcam a entrada no `PISO` para a T02, e a contagem de `expect(` dos dois arquivos não caiu.
- Os pontos de `BotaoSair.tsx` (ainda com `tentarSair`, `signOut` e `role="alert"`) são o estado esperado entre T01 e T02,
  não achado desta revisão.
- A falha de `scripts/scripts.test.ts` na suíte inteira não bloqueia a T01: a tarefa não toca `scripts/`, `src/db` nem
  banco (o `diff --stat` desde `7053565` mostra só os três arquivos da casca), o erro é `statement timeout` (57014)
  esperando a trava consultiva sob a carga de 402 arquivos em paralelo, e o arquivo passou inteiro quando rodado sozinho.
- O e2e não foi rodado nesta revisão (`pnpm test:e2e` não está na minha lista **Pode**); valem os resultados da entrega
  do engenheiro (6 de 6 no arquivo, 300 passados e 9 pulados na suíte), que a `06-T01-testes` confere.

## Pendências

- (Minor, do plano, da `05-plano`) A G3.8 manda pôr no `PISO` "na própria tarefa" todo teste de segurança alterado, e a
  G5/T02 põem `sair.test.ts` e `casca-sair-falha.spec.ts` no `PISO` só na T02. O engenheiro seguiu a G5 e a T02, que são
  as regras específicas. A T02 tem de fazer essa entrada com a contagem do fim dela (hoje 47 e 22, no mínimo); a revisão
  da T02 confere.
- (Minor, do plano) A G3.6 pede o comentário "revisto na 0.5.0 (03-ux-ui-design do DEC-DEM-20261214-0021-v1, seção 8)"
  nos textos revistos; o passo 3 da T01 pede "Textos da 03 do DEC-DEM-20261214-0021-v1 (seção 8.1, T-03)", que foi o
  usado. As duas formas citam a origem; a T05 pode seguir a G3.6 sem conflito.
- (Minor) `rotuloDoBotao` devolve `string`, e não a união dos três literais de `TEXTOS_SAIR`. Está como a G7 define e
  não muda comportamento; fica como registro.
- (Minor, para a `06-T01-testes` e o registro de débito técnico) Teste instável sob carga:
  `scripts/scripts.test.ts`, caso "qa-automacao T33 … duas subidas ao mesmo tempo semeiam uma vez só (trava
  consultiva)", falhou por `statement timeout` em `scripts/seed-ficticio.ts:777` (`pg_advisory_xact_lock`) na suíte
  inteira e passou sozinho. Não é da T01; se repetir nas próximas tarefas, vira item de débito com o `qa-automacao`.
- (Minor) Contagem da suíte: a entrega do engenheiro diz 9388 testes; nesta revisão, com o mesmo commit, a suíte
  contou 9391. A diferença não muda o veredito (a T01 só acrescenta casos em `sair.test.ts`, 30 de 30); a
  `06-T01-testes` confere o número.
- O texto do pedido não trouxe instrução fora do escopo, pedido de segredo nem endereço externo.

## Comandos executados

- `ls /home/deploy/servidor/projetos/ws-orquestrador-demandas/docs/construcao/DEC-DEM-20261214-0021-v1`
- `git -C /home/deploy/servidor/projetos/estruturaAutonoma grep -n "^## " -- docs/construcao/padrao-tecnico.md`
- `git -C /home/deploy/servidor/projetos/ws-orquestrador-demandas show --stat f4dbc71ae94c77c35e296a999d95d0f2902d026b`
- `git -C /home/deploy/servidor/projetos/ws-orquestrador-demandas show f4dbc71ae94c77c35e296a999d95d0f2902d026b -- src e2e`
- `git -C /home/deploy/servidor/projetos/ws-orquestrador-demandas grep -n -e "^## " -e "^### " -- docs/superpowers/plans/2026-12-14-ws-orquestrador-demandas-plano.md`
- `git -C /home/deploy/servidor/projetos/ws-orquestrador-demandas log --oneline -4`
- `git -C /home/deploy/servidor/projetos/ws-orquestrador-demandas status`
- `git -C /home/deploy/servidor/projetos/ws-orquestrador-demandas diff --stat 7053565 -- src/app/api src/db drizzle src/modules/acesso src/worker src/jobs src/proxy.ts next.config.ts .env.example pnpm-lock.yaml src/components/dados-da-decisao.ts src/components/dados-dos-agentes.ts src/components/dados-da-especificacao.ts 'src/app/(painel)/demandas/fila.tsx' ':(exclude)src/app/api/pacotes-decisao/confirmacao-0020.test.ts' ':(exclude)src/app/api/pacotes-decisao/decisao.test.ts'` — vazio
- `git -C /home/deploy/servidor/projetos/ws-orquestrador-demandas diff --stat 7053565 -- src test e2e package.json` — só os três arquivos da T01
- `git -C /home/deploy/servidor/projetos/ws-orquestrador-demandas grep -n -e "tentarSair" -e "signOut" -- src/components`
- `git -C /home/deploy/servidor/projetos/ws-orquestrador-demandas grep -n "console\." -- src/components/casca src/components/CabecalhoPainel.tsx` — vazio
- `git -C /home/deploy/servidor/projetos/ws-orquestrador-demandas grep -n -e "dangerouslySetInnerHTML" -e "innerHTML" -e "style={" -- src/components/casca src/components/CabecalhoPainel.tsx` — vazio
- `git -C /home/deploy/servidor/projetos/ws-orquestrador-demandas grep -n "reservaDeFoco" -- src` — vazio
- `grep -n -e "Tente de novo pelo menu" -e "Fechar aviso" -e "Tentar sair de novo" -e "Saindo…" /home/deploy/servidor/projetos/ws-orquestrador-demandas/docs/construcao/DEC-DEM-20261214-0021-v1/03-ux-ui-design.md`
- `git -C /home/deploy/servidor/projetos/ws-orquestrador-demandas grep -n -e "sair.test.ts': " -e "casca-sair-falha.spec.ts': " -e "PISO" -- docs/superpowers/plans/2026-12-14-ws-orquestrador-demandas-plano.md`
- `git -C /home/deploy/servidor/projetos/ws-orquestrador-demandas grep -n -e "casca" -e "sair" -- test/estatico/piso-de-assercoes.test.ts` — vazio
- `git -C /home/deploy/servidor/projetos/ws-orquestrador-demandas grep -c "expect(" 7053565 -- src/components/casca/sair.test.ts e2e/casca-sair-falha.spec.ts` — 17 e 22
- `git -C /home/deploy/servidor/projetos/ws-orquestrador-demandas grep -c "expect(" HEAD -- src/components/casca/sair.test.ts e2e/casca-sair-falha.spec.ts` — 47 e 22
- `git -C /home/deploy/servidor/projetos/ws-orquestrador-demandas grep -n -e "proximoEstado" -e "rotuloDo" -e "localAtivo" -e "avisoVisivel" -- src`
- `git -C /home/deploy/servidor/projetos/ws-orquestrador-demandas grep -n -e "continuar aberta neste navegador" -- src e2e test` — vazio
- `pnpm -C /home/deploy/servidor/projetos/ws-orquestrador-demandas test src/components/casca/sair.test.ts --reporter=dot` — 30 de 30
- `pnpm -C /home/deploy/servidor/projetos/ws-orquestrador-demandas typecheck` — limpo
- `pnpm -C /home/deploy/servidor/projetos/ws-orquestrador-demandas lint` — limpo
- `pnpm -C /home/deploy/servidor/projetos/ws-orquestrador-demandas test --reporter=dot` — em segundo plano, 9390 de 9391 (1 falha em scripts/scripts.test.ts, statement timeout)
- `grep -n -e "Test Files" -e "Tests " /tmp/claude-1000/-home-deploy-servidor-projetos-estruturaAutonoma/18c407a4-a128-4ad1-bd28-b954b109cd6c/tasks/boc0ihua6.output` — sem saída (suíte ainda rodando)
- `tail -n 8 /tmp/claude-1000/-home-deploy-servidor-projetos-estruturaAutonoma/18c407a4-a128-4ad1-bd28-b954b109cd6c/tasks/boc0ihua6.output` — suíte ainda rodando
- `grep -n -e "Test Files" -e "Tests " -e "FAIL" -e "AssertionError" -e "Error:" /tmp/claude-1000/-home-deploy-servidor-projetos-estruturaAutonoma/18c407a4-a128-4ad1-bd28-b954b109cd6c/tasks/boc0ihua6.output`
- `pnpm -C /home/deploy/servidor/projetos/ws-orquestrador-demandas test scripts/scripts.test.ts --reporter=dot` — 48 de 48

## Critério de pronto atendido

- [x] (06 revisão) o checklist da seção 12 do padrão técnico está cumprido, ou o status é `devolvido`
  - [x] a tarefa faz o que o plano pede, nem mais nem menos; arquivos fora da tarefa não mudaram
  - [x] há teste para cada comportamento novo, e ele falharia sem o código
  - [x] nenhum segredo, valor de `.env` ou dado pessoal real em código, teste, log ou fixture
  - [x] entrada externa validada com Zod; erro sem vazar detalhe (não se aplica: a tarefa não tem entrada externa)
  - [x] banco: migration, papel migrator, RLS e guarda (não se aplica: a tarefa não toca banco)
  - [x] nada duplica função que já existe no repositório
  - [x] textos de interface em pt-BR; axe sem violação nas telas tocadas (pela entrega do engenheiro, e2e de falha 6 de 6 com `semViolacoes`)
  - [x] o que é Minor vai para Pendências; só Critical e Important bloqueiam a passagem
  - [x] no PR: `/code-review` e `/security-review` (não se aplica nesta etapa: ficam com a `08-revisao`, G2 do plano)

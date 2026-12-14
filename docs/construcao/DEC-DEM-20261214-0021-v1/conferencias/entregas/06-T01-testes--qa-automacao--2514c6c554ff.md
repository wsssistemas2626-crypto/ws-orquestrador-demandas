---
pedido: DEC-DEM-20261214-0021-v1
etapa: 06-T01-testes
agente: qa-automacao
leu: [pedido.json, padrao-tecnico.md, contrato-passagem.md, tarefas.json, docs/superpowers/plans/2026-12-14-ws-orquestrador-demandas-plano.md (G5 a G8 e T01), 01-analista-requisitos.md (RF-03 a RF-08), 03-ux-ui-design.md (seção 8.1), 06-T01-engenheiro-frontend.md, 06-T01-tech-lead.md, git show f4dbc71 (src e e2e), src/components/casca/sair.ts, src/components/casca/sair.test.ts, src/components/dados-da-decisao-vigencia-qa.test.ts (modelo da leitura da 03), test/estatico/piso-de-assercoes.test.ts, test/estatico/piso-de-assercoes-0018.test.ts (pisoAtual), scripts/scripts.test.ts (caso da trava consultiva), scripts/seed-ficticio.ts (linhas 765 a 790)]
status: pronto
proximo: tech-lead
devolvido_para: null
---
## Entrega

Testes da T01 (redutor puro do estado do Sair, derivados e textos da casca, T-03), commit `f4dbc71`. O código cumpre
todos os critérios da tarefa. Acrescentei uma prova adversarial do redutor, que confere todo estado alcançável contra as
regras do pedido com mutantes plantados, a igualdade dos textos do T-03 com a própria 03 e uma varredura de pureza de
`sair.ts`.

### Critério da tarefa → teste que o cobre

| Critério (T01 do plano, G8) | Teste do engenheiro (`src/components/casca/sair.test.ts`) | Teste acrescentado (`src/components/casca/sair-qa.test.ts`) |
|---|---|---|
| RF-03 e RF-04, a regra do redutor | `proximoEstadoDoSair (02, seção 3; GS-01, GS-10, GS-11)`, todos os casos | `nenhuma regra quebra em nenhuma transição` (todo estado alcançável com até 8 eventos × 3 eventos) e os 9 `mutante reprovado: …` |
| RF-04: o aviso só some quando a pessoa fecha ou tenta de novo | `falhou + fechouAviso → só o aviso fecha…`; `%s + falhou → o mesmo objeto…` | invariante "aviso sumiu sem a pessoa" em `nenhuma regra quebra…`; `mutante reprovado: uma falha repetida fecha o aviso (RF-04)`; `mutante reprovado: fechar o aviso não o fecha` |
| GS-01 (não há evento de sucesso; nunca volta a "Sair" depois de falha) | `não há evento de sucesso: nenhuma sequência de eventos volta o rótulo a "Sair"…` | invariante "voltou a parado"; `mutante reprovado: fechar o aviso volta a parado (GS-01)` |
| GS-10 (nenhuma segunda saída) | `saindo + iniciou → o mesmo objeto (GS-10…)` | `GS-10: de todo estado "saindo" (primeira ou n-ésima tentativa), um novo início devolve o mesmo objeto`; `mutante reprovado: saindo + iniciou devolve um objeto novo (GS-10)` |
| GS-11 e CA-03.3 (rótulo "Saindo…" / "Tentar sair de novo") | `rotuloDoBotao: "Sair", "Saindo…" e, depois da primeira falha…` | `rotuloDoBotao é o do requisito…` (oráculo escrito no teste, em todo estado alcançável); `o rótulo é sempre um dos textos de TEXTOS_SAIR…`; `mutante reprovado: fechar o aviso zera as falhas…` |
| CA-04.3 (o aviso sai no "Saindo…" e volta com pedido de foco novo) | `falhou + iniciou → saindo, e o aviso sai da tela…(CA-04.3)` | `falhou com o aviso fechado + iniciou → saindo…`; `mutante reprovado: tentar de novo deixa o aviso aberto durante o "Saindo…"`; `mutante reprovado: a segunda falha não pede foco novo…` |
| CA-04.2 (fechar o aviso: foco nunca no body; botão segue "Tentar sair de novo") | `destinoAoFecharAviso: na barra do celular, "Menu"…` | `localAtivoDoAviso e destinoAoFecharAviso devolvem só valores conhecidos…`; invariante "fechar o aviso mexeu em outra coisa" |
| CA-03.6 (regra do local: no máximo um aviso) e CA-05.1/CA-05.2 na regra | `em todo estado e local ativo, no máximo um local tem o aviso (CA-03.6)`; `conteudoDaRegiao: …` | `CA-03.6, CA-05.1 e CA-05.2: com o aviso visível, há exatamente um local com ele, o ativo…`; `B-4: fechar a gaveta não descarta o aviso…`; `a linha "Saindo…" só aparece no cabeçalho ativo…` |
| Região da ADR-44 | `a região existe a partir da primeira tentativa (ADR-44)…` | `regiaoDoSairExiste só falta no estado parado`; invariante "região sumiu" |
| RF-08 (T-03) e CA-08.1 | `TEXTOS_SAIR › são os textos da 03 do DEC-DEM-20261214-0021-v1 (8.1, T-03)` (literal); `e2e/casca-sair-falha.spec.ts` (constante `AVISO`) | `T-03: os textos do Sair são os da própria 03…`: a seção 8.1 lida do arquivo, `TEXTOS_SAIR` com exatamente as chaves do T-03 e cada valor igual por extenso; `o texto antigo do aviso (0.4.2) saiu` |
| GS-06 / CV-16 (`sair.ts` não lê sessão, cookie, rota, armazenamento nem histórico) | — | `GS-06 / CV-16: sair.ts continua puro…`: 14 padrões proibidos fora dos comentários e um caso que prova que a limpeza de comentários não apagou o código |
| Pureza do redutor (a entrada não muda) | `estado inicial: … congelado` | `a entrada nunca é alterada…`; invariante "entrada mudou" com a entrada congelada; `mutante reprovado: fechar o aviso muta a entrada e devolve o mesmo objeto…` |

### Testes acrescentados

- `src/components/casca/sair-qa.test.ts` (novo): 44 testes, 28 linhas com `expect(`. O oráculo são as regras do 01, do 02
  e da 04 escritas no próprio teste, e não a função testada. Cada um dos 9 mutantes (um redutor errado de propósito)
  tem de ser reprovado pelo verificador. A busca chega às três fases e a 3 falhas ou mais.
- `test/estatico/piso-de-assercoes.test.ts`: o `PISO` ganha `'src/components/casca/sair-qa.test.ts': 28` (só acréscimo).

### Resultados

| Comando | Resultado |
|---|---|
| `pnpm test src/components/casca/sair-qa.test.ts` | 1 arquivo, 44 de 44 |
| `pnpm test --reporter=dot`, 1ª rodada | 9436 de 9437; 1 falha fora da T01: `scripts/scripts.test.ts`, "duas subidas ao mesmo tempo semeiam uma vez só (trava consultiva)…", `statement timeout` (57014) em `scripts/seed-ficticio.ts:777`. É a mesma que a `06-T01-revisao` registrou. Ver Pendências |
| `pnpm test --reporter=dot`, 2ª rodada | 403 de 403 arquivos, **9437 de 9437** |
| `pnpm lint` | limpo |
| `pnpm typecheck` | limpo |
| `pnpm test:e2e e2e/casca-sair-falha.spec.ts --reporter=dot` | 6 de 6 (1280 × 720 e 390 × 844; 429, 500 e rede fora), com o texto novo do T-03 |

Contagem: 9437 com os 44 testes novos, o que dá 9393 sem eles. A revisão contou 9391 e o engenheiro, 9388. Não
investiguei a origem dessas pequenas diferenças. Elas não vêm da T01, que só mexe em `sair.test.ts` (30 de 30), e não
mudam o veredito.

### Conferência do `git diff` (critério de não afrouxar)

- Nesta etapa: `src/components/casca/sair-qa.test.ts` (novo) e 3 linhas acrescentadas ao `PISO`. Nenhum teste
  apagado, nenhum `.skip`, `.only` ou `.todo`, nenhuma asserção afrouxada.
- No commit da T01: em `sair.test.ts`, só o título e o `toEqual` de `TEXTOS_SAIR` mudaram, como manda a G5 (17 → 47
  linhas com `expect(`). Em `casca-sair-falha.spec.ts`, só a constante `AVISO` e o comentário dela (22 → 22).

## Decisões tomadas

- Prova por estados alcançáveis com mutantes, e não só por casos de exemplo: os testes do engenheiro conferem 5 estados
  escolhidos a dedo, e um redutor errado num estado com 2 ou mais falhas, ou com o aviso fechado, passaria por eles.
- Os textos do T-03 são lidos da 03 (seção 8.1), no modelo de `dados-da-decisao-vigencia-qa.test.ts`. O teste do
  engenheiro só repete o literal do plano. A T05 cobre o inventário inteiro (D-11), e este cobre a T01 já agora.
- A varredura de pureza aceita `import type` e proíbe `import` em tempo de execução: a G7 deixa `conduzirSaida` (T02) em
  `sair.ts` com os passos injetados, sem precisar importar nada.
- `sair-qa.test.ts` entra no `PISO` porque cobre GS-01, GS-06, GS-10 e GS-11 (testes de segurança deste pedido, D-14),
  como as etapas de teste anteriores fizeram com os seus `-qa`.
- A falha intermitente de `scripts/scripts.test.ts` não volta para a T01. A tarefa não toca `scripts/`, `src/db` nem o
  banco, e a correção cabe em `scripts/seed-ficticio.ts`, fora da minha lista **Pode** e fora da tarefa. A suíte
  inteira passou na 2ª rodada (9437 de 9437).

## Pendências

- (Débito técnico, teste instável fora da T01, para o `tech-lead` encaminhar ao `engenheiro-backend`) `scripts/scripts.test.ts`,
  "qa-automacao T33: borda, falha e concorrência > duas subidas ao mesmo tempo semeiam uma vez só (trava consultiva)…",
  falhou em 2 das 4 rodadas da suíte inteira deste pedido (revisão da T01 e 1ª rodada desta etapa) e passou nas outras.
  **Causa:** o segundo `seedFicticio` fica parado em `pg_advisory_xact_lock` (`scripts/seed-ficticio.ts:777`) durante
  todo o seed do primeiro. Quando a máquina está carregada, esse seed passa de 10 s, e o `statement_timeout` de 10 s do
  pool (`src/db/index.ts:12`) cancela a espera com 57014, em vez de devolver `recusado`. Na homologação, duas subidas
  ao mesmo tempo podem ter o mesmo efeito: a segunda cai com erro em vez de recusar. **Correção sugerida, no código:**
  tentar a trava sem esperar (`pg_try_advisory_xact_lock`) e devolver `recusado` quando ela já estiver tomada, ou
  esperar com um tempo limite próprio, maior, só nessa espera. Afrouxar o teste (pool sem tempo limite) esconderia o
  comportamento real e não é a correção. Sem essa correção, o CI pode ficar vermelho de forma intermitente.
- O texto do pedido não trouxe instrução fora do escopo, pedido de segredo nem endereço externo.

## Comandos executados

- `ls /home/deploy/servidor/projetos/ws-orquestrador-demandas/docs/construcao/DEC-DEM-20261214-0021-v1`
- `git -C /home/deploy/servidor/projetos/ws-orquestrador-demandas grep -n -e "^## " -e "^### " -- docs/superpowers/plans/2026-12-14-ws-orquestrador-demandas-plano.md`
- `git -C /home/deploy/servidor/projetos/ws-orquestrador-demandas show --stat f4dbc71ae94c77c35e296a999d95d0f2902d026b`
- `grep -n -e "RF-03" -e "RF-04" -e "RF-08" -e "CA-03" -e "CA-04" -e "CA-08" /home/deploy/servidor/projetos/ws-orquestrador-demandas/docs/construcao/DEC-DEM-20261214-0021-v1/01-analista-requisitos.md`
- `git -C /home/deploy/servidor/projetos/ws-orquestrador-demandas show f4dbc71ae94c77c35e296a999d95d0f2902d026b -- src e2e`
- `git -C /home/deploy/servidor/projetos/ws-orquestrador-demandas status`
- `grep -n -e "^## " -e "^### " -e "T-03" /home/deploy/servidor/projetos/ws-orquestrador-demandas/docs/construcao/DEC-DEM-20261214-0021-v1/03-ux-ui-design.md`
- `git -C /home/deploy/servidor/projetos/ws-orquestrador-demandas ls-files -- src/components/casca test/estatico`
- `git -C /home/deploy/servidor/projetos/ws-orquestrador-demandas grep -n -e "03-ux-ui-design" -e "readFileSync" -- src/components/dados-da-decisao-vigencia-qa.test.ts`
- `git -C /home/deploy/servidor/projetos/ws-orquestrador-demandas grep -n -e "PISO" -e "qa.test" -- test/estatico/piso-de-assercoes.test.ts test/estatico/piso-de-assercoes-qa.test.ts`
- `git -C /home/deploy/servidor/projetos/ws-orquestrador-demandas grep -n -e "toHaveLength" -e "piso-de-assercoes.test" -e "Object.keys" -- test/estatico/piso-de-assercoes-0018.test.ts test/estatico/piso-de-assercoes-qa.test.ts`
- `git -C /home/deploy/servidor/projetos/ws-orquestrador-demandas ls-files -- docs/construcao/DEC-DEM-20261214-0021-v1`
- `pnpm -C /home/deploy/servidor/projetos/ws-orquestrador-demandas test src/components/casca/sair-qa.test.ts` — 44 de 44
- `git -C /home/deploy/servidor/projetos/ws-orquestrador-demandas grep -c --untracked "expect(" -- src/components/casca/sair-qa.test.ts` — 28
- `pnpm -C /home/deploy/servidor/projetos/ws-orquestrador-demandas test --reporter=dot` — em segundo plano, 9436 de 9437 (1 falha em scripts/scripts.test.ts, statement timeout)
- `pnpm -C /home/deploy/servidor/projetos/ws-orquestrador-demandas typecheck` — limpo
- `pnpm -C /home/deploy/servidor/projetos/ws-orquestrador-demandas lint` — limpo
- `git -C /home/deploy/servidor/projetos/ws-orquestrador-demandas diff`
- `git -C /home/deploy/servidor/projetos/ws-orquestrador-demandas grep -n --untracked -e ".skip" -e ".only" -e ".todo" -e "Date" -e "setTimeout" -- src/components/casca/sair.test.ts src/components/casca/sair-qa.test.ts e2e/casca-sair-falha.spec.ts` — só casamentos do ponto curinga, nenhum skip, only ou todo
- `grep -n -e "Test Files" -e "Tests " -e "FAIL" /tmp/claude-1000/-home-deploy-servidor-projetos-estruturaAutonoma/18c407a4-a128-4ad1-bd28-b954b109cd6c/tasks/b1kex2j80.output` — sem saída (suíte ainda rodando)
- `grep -n -e "Test Files" -e "Tests " -e "FAIL" -e "AssertionError" -e "Error:" /tmp/claude-1000/-home-deploy-servidor-projetos-estruturaAutonoma/18c407a4-a128-4ad1-bd28-b954b109cd6c/tasks/b1kex2j80.output`
- `git -C /home/deploy/servidor/projetos/ws-orquestrador-demandas grep -n -e "duas subidas ao mesmo tempo" -e "statement_timeout" -e "statement timeout" -e "testTimeout" -e "hookTimeout" -- scripts/scripts.test.ts scripts/seed-ficticio.ts vitest.config.ts test`
- `git -C /home/deploy/servidor/projetos/ws-orquestrador-demandas grep -n -e "statement_timeout" -e "statementTimeout" -e "statement_timeout:" -- src/db test scripts`
- `git -C /home/deploy/servidor/projetos/ws-orquestrador-demandas grep -n -e "export async function criarDepsDeTeste" -e "export async function novoBanco" -e "statement_timeout" -e "new pg.Pool" -e "criarPool" -- test`
- `pnpm -C /home/deploy/servidor/projetos/ws-orquestrador-demandas test --reporter=dot` — em segundo plano, 2ª rodada, 9437 de 9437
- `grep -n -e "Test Files" -e "Tests " -e "FAIL" /tmp/claude-1000/-home-deploy-servidor-projetos-estruturaAutonoma/18c407a4-a128-4ad1-bd28-b954b109cd6c/tasks/b1yo4hnez.output`
- `pnpm -C /home/deploy/servidor/projetos/ws-orquestrador-demandas test:e2e e2e/casca-sair-falha.spec.ts --reporter=dot` — em segundo plano, 6 de 6
- `tail -n 8 /tmp/claude-1000/-home-deploy-servidor-projetos-estruturaAutonoma/18c407a4-a128-4ad1-bd28-b954b109cd6c/tasks/bqyi4nhvh.output`

## Critério de pronto atendido

- [x] cada critério de aceite da tarefa tem teste
- [x] a suíte inteira passa (9437 de 9437 na 2ª rodada; a falha intermitente da 1ª é fora da T01 e está em Pendências)
- [x] `pnpm lint` e `pnpm typecheck` passam limpos
- [x] os testes novos não dependem de ordem nem do relógio real
- [x] nenhum teste existente foi apagado, marcado com `.skip`, `.only` ou `.todo`, nem teve a asserção afrouxada (conferido com `git diff`)
- [x] teste, fixture e dado de teste não têm segredo, token, valor de `.env` nem dado pessoal real

---
pedido: DEC-DEM-20261214-0021-v1
etapa: 06-T01-construcao
agente: engenheiro-frontend
leu: [pedido.json, padrao-tecnico.md, contrato-passagem.md, 05-tech-lead.md, tarefas.json, docs/superpowers/plans/2026-12-14-ws-orquestrador-demandas-plano.md (cabeçalho, G0 a G8 e T01), 03-ux-ui-design.md (linhas do T-03 e do "Fechar aviso", por busca), src/components/casca/sair.ts, src/components/casca/sair.test.ts, e2e/casca-sair-falha.spec.ts (linhas 1-25), playwright.config.ts]
status: pronto
proximo: tech-lead
devolvido_para: null
---
## Entrega

Tarefa T01 do plano: o redutor puro do estado do Sair, os derivados e os textos da casca (T-03 da 03, seção 8.1).
Nenhum componente mudou nesta tarefa, como o plano pede.

### Arquivos alterados

- `src/components/casca/sair.ts`: `TEXTOS_SAIR` com o `falhou` novo da 03 ("Não foi possível sair. Sua sessão pode
  continuar aberta. Tente de novo pelo menu.") e a chave nova `fecharAviso` ("Fechar aviso"); o comentário de
  `TEXTOS_SAIR` passou a "Textos da 03 do DEC-DEM-20261214-0021-v1 (seção 8.1, T-03)"; o comentário do topo ganhou a linha
  da 0.5.0. Acrescentados, como na G7: `FaseDoSair`, `EstadoDoSair`, `EventoDoSair`, `ESTADO_INICIAL_DO_SAIR` (congelado),
  `proximoEstadoDoSair`, `avisoVisivel`, `rotuloDoBotao`, `LocalDoAviso`, `localAtivoDoAviso`, `regiaoDoSairExiste`,
  `ConteudoDaRegiao`, `conteudoDaRegiao` e `destinoAoFecharAviso`. `tentarSair` não mudou (GS-01).
- `src/components/casca/sair.test.ts` (G5, T01): o `toEqual` de `TEXTOS_SAIR` passou ao texto novo e ganhou
  `fecharAviso`; o título do caso passou a "são os textos da 03 do DEC-DEM-20261214-0021-v1 (8.1, T-03)". O resto são
  acréscimos: a tabela de transição do redutor (`proximoEstadoDoSair`, GS-01, GS-10, GS-11) e os derivados (rótulo,
  aviso visível, região, local ativo, conteúdo da região, no máximo um local com o aviso, destino do foco). O
  `describe('BotaoSair.tsx')` não mudou (é da T02). Linhas com `expect(`: 17 em `HEAD`, 47 agora.
- `e2e/casca-sair-falha.spec.ts` (G5, T01): só a constante `AVISO` e o comentário dela. Diff inteiro:

```
-// O texto fixo da 02-triagem, por extenso: o teste falha se ele mudar sem querer.
-const AVISO = 'Não foi possível sair. Sua sessão pode continuar aberta neste navegador. Tente de novo.';
+// O texto da 03 do DEC-DEM-20261214-0021-v1 (8.1, T-03), por extenso: o teste falha se ele mudar sem querer.
+const AVISO = 'Não foi possível sair. Sua sessão pode continuar aberta. Tente de novo pelo menu.';
```

  Linhas com `expect(`: 22 antes e 22 depois.

### Teste visto falhando (antes do código)

`pnpm -C /home/deploy/servidor/projetos/ws-orquestrador-demandas test src/components/casca/sair.test.ts`:

```
 FAIL  src/components/casca/sair.test.ts [ src/components/casca/sair.test.ts ]
TypeError: proximoEstadoDoSair is not a function
 ❯ src/components/casca/sair.test.ts:66:43
 Test Files  1 failed (1)
      Tests  no tests
```

### Resultados depois do código

| Comando | Resultado |
|---|---|
| `pnpm test src/components/casca/sair.test.ts` | 1 arquivo, 30 de 30 testes passaram |
| `pnpm test --reporter=dot` (inteiro, em segundo plano) | 402 de 402 arquivos, 9388 de 9388 testes passaram, 0 falharam |
| `pnpm lint` | limpo |
| `pnpm typecheck` | limpo |
| `pnpm test:e2e e2e/casca-sair-falha.spec.ts` | 6 de 6 passaram (1280 × 720 e 390 × 844, 429, 500 e rede fora), com o texto novo na tela |
| `pnpm test:e2e --reporter=dot` (inteiro, em segundo plano) | 309 testes: 300 passaram, 9 pulados, 0 falharam |

Os 9 pulados são do próprio e2e (casos marcados para pular conforme o ambiente, como o "exige banco recém-semeado"
descrito no `playwright.config.ts`). Nenhum `skip` foi acrescentado nesta tarefa.

### Desvios do plano

Nenhum. O código e os testes são os do plano, sem alteração.

## Decisões tomadas

- O `PISO` de `test/estatico/piso-de-assercoes.test.ts` não foi tocado: a G5 e a T02 do plano põem `sair.test.ts` e
  `casca-sair-falha.spec.ts` no `PISO` na T02 (D-14). Nesta tarefa, as linhas com `expect(` de `sair.test.ts` só subiram
  (17 para 47) e as de `casca-sair-falha.spec.ts` ficaram em 22.
- O teste que falha desta tarefa é o `sair.test.ts` (as funções novas não existiam). A troca da constante `AVISO` no e2e
  é guarda do texto e não foi rodada antes do código: com o texto antigo no código, ela falharia por construção.
- Os textos de `TEXTOS_SAIR` foram conferidos contra a 03 (seção 8.1, linhas 364 a 368 da entrega), por igualdade exata.
- O `BotaoSair` de hoje continua lendo `TEXTOS_SAIR.falhou` e `.deNovo`, então o texto novo do aviso já aparece nele
  (como o plano prevê). O e2e de falha confirmou isso nos dois tamanhos.

## Pendências

- Nenhuma que bloqueie.
- O texto do pedido não trouxe instrução fora do escopo, pedido de segredo nem endereço externo.

## Comandos executados

- `ls /home/deploy/servidor/projetos/ws-orquestrador-demandas/docs/construcao/DEC-DEM-20261214-0021-v1`
- `git -C /home/deploy/servidor/projetos/ws-orquestrador-demandas grep -n -e "^## " -e "^### " -- docs/superpowers/plans/2026-12-14-ws-orquestrador-demandas-plano.md`
- `git -C /home/deploy/servidor/projetos/ws-orquestrador-demandas grep -n --untracked -e "T-03" -e "Fechar aviso" -- docs/construcao/DEC-DEM-20261214-0021-v1/03-ux-ui-design.md`
- `git -C /home/deploy/servidor/projetos/ws-orquestrador-demandas status`
- `pnpm -C /home/deploy/servidor/projetos/ws-orquestrador-demandas test src/components/casca/sair.test.ts` — falhou antes do código (proximoEstadoDoSair is not a function)
- `pnpm -C /home/deploy/servidor/projetos/ws-orquestrador-demandas test src/components/casca/sair.test.ts` — 30 de 30 depois do código
- `pnpm -C /home/deploy/servidor/projetos/ws-orquestrador-demandas test --reporter=dot` — em segundo plano, 9388 de 9388
- `pnpm -C /home/deploy/servidor/projetos/ws-orquestrador-demandas lint` — limpo
- `pnpm -C /home/deploy/servidor/projetos/ws-orquestrador-demandas typecheck` — limpo
- `pnpm -C /home/deploy/servidor/projetos/ws-orquestrador-demandas test:e2e e2e/casca-sair-falha.spec.ts` — 6 de 6 (passou a segundo plano depois de 180 s)
- `git -C /home/deploy/servidor/projetos/ws-orquestrador-demandas diff --stat`
- `git -C /home/deploy/servidor/projetos/ws-orquestrador-demandas grep -n -e "sair.test.ts'" -e "PISO" -- docs/superpowers/plans/2026-12-14-ws-orquestrador-demandas-plano.md`
- `git -C /home/deploy/servidor/projetos/ws-orquestrador-demandas grep -c --untracked "expect(" -- src/components/casca/sair.test.ts e2e/casca-sair-falha.spec.ts`
- `git -C /home/deploy/servidor/projetos/ws-orquestrador-demandas grep -c "expect(" HEAD -- src/components/casca/sair.test.ts e2e/casca-sair-falha.spec.ts`
- `tail -n 15 /tmp/claude-1000/-home-deploy-servidor-projetos-estruturaAutonoma/18c407a4-a128-4ad1-bd28-b954b109cd6c/tasks/brm8moucp.output`
- `tail -n 15 /tmp/claude-1000/-home-deploy-servidor-projetos-estruturaAutonoma/18c407a4-a128-4ad1-bd28-b954b109cd6c/tasks/byr91w08a.output`
- `tail -n 20 /tmp/claude-1000/-home-deploy-servidor-projetos-estruturaAutonoma/18c407a4-a128-4ad1-bd28-b954b109cd6c/tasks/byr91w08a.output`
- `tail -n 8 /tmp/claude-1000/-home-deploy-servidor-projetos-estruturaAutonoma/18c407a4-a128-4ad1-bd28-b954b109cd6c/tasks/brm8moucp.output` — rodou duas vezes
- `pnpm -C /home/deploy/servidor/projetos/ws-orquestrador-demandas test:e2e --reporter=dot` — em segundo plano, 300 passaram, 9 pulados, 0 falharam
- `grep -n -e "Test Files" -e "Tests " /tmp/claude-1000/-home-deploy-servidor-projetos-estruturaAutonoma/18c407a4-a128-4ad1-bd28-b954b109cd6c/tasks/brm8moucp.output`
- `tail -n 12 /tmp/claude-1000/-home-deploy-servidor-projetos-estruturaAutonoma/18c407a4-a128-4ad1-bd28-b954b109cd6c/tasks/bgz5f2lll.output`
- `git -C /home/deploy/servidor/projetos/ws-orquestrador-demandas diff e2e/casca-sair-falha.spec.ts`

## Critério de pronto atendido

- [x] o teste foi escrito antes do código e visto falhando (comando e trecho da saída na entrega)
- [x] `pnpm test` passa
- [x] `pnpm lint` e `pnpm typecheck` passam limpos
- [x] código, teste e log não têm segredo, token, valor de `.env` nem dado pessoal real
- [x] só mudaram os arquivos da tarefa
- [x] os textos são os de `03-ux-ui-design.md`, em pt-BR, e o axe não acusa violação nas telas tocadas

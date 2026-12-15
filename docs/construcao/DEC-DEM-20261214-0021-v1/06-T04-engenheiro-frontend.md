---
pedido: DEC-DEM-20261214-0021-v1
etapa: 06-T04-construcao
agente: engenheiro-frontend
leu: [pedido.json, contrato-passagem.md, 05-tech-lead.md, tarefas.json, docs/superpowers/plans/2026-12-14-ws-orquestrador-demandas-plano.md (cabeçalho, G0 a G8 e T04), 06-T03-engenheiro-frontend.md (formato), 06-T03-tech-lead.md, src/components/casca/GavetaMenu.tsx, src/components/casca/FocoNaTrocaDeTela.tsx, src/components/CabecalhoPainel.tsx, src/components/casca/gaveta-qa.test.ts, test/estatico/casca.test.ts, test/estatico/casca-qa.test.ts (linhas 60-150), test/estatico/piso-de-assercoes.test.ts (linhas 265-305), src/app/(painel)/demandas/ContadoresDaFila.tsx, e2e/apoio.ts, e2e/saida.ts, playwright.config.ts]
status: pronto
proximo: tech-lead
devolvido_para: null
---
## Entrega

T04 — a gaveta fecha no voltar e no avançar (`popstate`), com a reserva de foco em "Menu", conforme o plano.

### Arquivos alterados

- `src/components/casca/voltar.ts` (novo): `AlvoDoVoltar`, `ouvirVoltar`, `reservaDoVoltar` e `alvoDoFocoNaTroca`,
  como na G7 e no plano, à letra.
- `src/components/casca/GavetaMenu.tsx`: prop nova `reservaDeFoco: RefObject<string | null>`; `caminhoAtual` num ref
  (como o `aoFecharAtual`); efeito novo que, só com a gaveta aberta, liga `ouvirVoltar(window, …)` e fecha pelo caminho
  de Esc e véu (`destino.current = 'menu'`, `dialogo.close()`), gravando a reserva com
  `reservaDoVoltar(caminhoAtual.current, window.location.pathname)`. Comentário do topo ganhou "Fecha também na volta ou
  no avanço do histórico (R-03), sem pushState". Nenhum `pushState`, `replaceState` nem `history.state`.
- `src/components/casca/FocoNaTrocaDeTela.tsx`: props `{ reservaDeFoco, botaoMenu }`; em toda troca de caminho, lê e
  zera a reserva e decide por `alvoDoFocoNaTroca` ("Menu" ou o h1 da regra da 0.1.13).
- `src/components/CabecalhoPainel.tsx`: `const reservaDeFoco = useRef<string | null>(null);`, repassado ao
  `FocoNaTrocaDeTela` (com `botaoMenu`) e à `GavetaMenu`.
- G5: `src/components/casca/gaveta-qa.test.ts` — os dois `createElement` da `GavetaMenu` ganham
  `reservaDeFoco: { current: null }`; nenhuma asserção mudou. `test/estatico/casca.test.ts` — o `arrayContaining` ganha
  `'src/components/casca/voltar.ts'`; nenhuma regra nem asserção saiu.
- `test/estatico/piso-de-assercoes.test.ts`: só acréscimos — `src/components/casca/voltar.test.ts: 24` e
  `e2e/casca-voltar.spec.ts: 28` (contagem de linhas com `expect(` no fim da tarefa). `casca.test.ts` continua com 32.

### Testes criados

- `src/components/casca/voltar.test.ts` (novo, 7 testes): `ouvirVoltar` sem ouvinte órfão em três ciclos (GS-09);
  `reservaDoVoltar` e `alvoDoFocoNaTroca` (ADR-42); varredura das fontes (o ouvinte só com a gaveta aberta e pelo
  caminho de Esc e véu; `location.pathname` uma vez só e só para a reserva; nada de `router.push/replace`, `innerHTML`
  ou `dangerouslySetInnerHTML`; a reserva escrita só na gaveta e no `FocoNaTrocaDeTela`, lida só no segundo; GS-07,
  GS-08).
- `e2e/casca-voltar.spec.ts` (novo, 6 testes, 390 × 844): CA-01.1 (caminho), CA-01.2 (consulta), CA-01.3 (fragmento),
  CA-01.4 com a ADR-42 (avanço, foco em "Menu" e não no h1, e a reserva consumida), CA-01.5 (sem entrada órfã) e
  CA-03.2/CA-05.2 (voltar durante o "Saindo…", falha no banner da tela nova, foco em "Menu", um POST só, sessão valendo).

### TDD: visto falhando antes do código

- `pnpm -C <repo> test src/components/casca/voltar.test.ts --reporter=dot` — FAIL:
  `Error: Cannot find module './voltar' imported from …/voltar.test.ts`.
- O `next build` do servidor do e2e checa os tipos e recusou subir com o import faltando ("Failed to type check").
  Criei então só o `voltar.ts` puro (sem tocar gaveta, foco nem cabeçalho) e rodei de novo a unidade:
  `Tests 4 failed | 3 passed (7)` — os quatro testes de fonte falham (`expected '…' to match /if \(!aberta \|\| !dialogo\)
  return;\s*return ouvirVoltar…/`, `Target cannot be null or undefined` em `location.pathname`, `const reservado =
  reservaDeFoco.current` ausente, `expected [] to deeply equal [ Array(1) ]`).
- `pnpm -C <repo> test:e2e e2e/casca-voltar.spec.ts` (1ª vez) — 6 falharam: o CA-01.2 pelo R-03 (`dialog#gaveta-menu`
  com `open` depois do voltar), os outros cinco por localizador (o primeiro `main a[href^="/demandas/DEM-"]` é o da
  tabela, oculta em 390 px). Corrigi o localizador (Desvios) e desfiz por um momento a edição que já tinha começado na
  gaveta, para o vermelho ser do código de hoje.
- `pnpm -C <repo> test:e2e e2e/casca-voltar.spec.ts` (2ª vez) — **5 falharam, 1 passou**, exatamente o do plano:
  CA-01.1 a CA-01.4 e CA-03.2 com `Error: expect(locator).not.toHaveAttribute() failed … Received: have attribute`
  (`<dialog open="" id="gaveta-menu" …>`, a gaveta fica aberta depois do voltar: é o R-03).

Teste de guarda que nasceu verde, com a razão: **CA-01.5** (abrir e fechar a gaveta não deixa entrada no histórico) —
a gaveta de hoje não grava histórico; é a guarda de que a correção não passa a gravar (ADR-41, GS-06). Os três testes
puros de `voltar.test.ts` passaram assim que o módulo existiu; o vermelho que exige o código novo da gaveta e do foco é
o dos quatro testes de fonte e dos cinco e2e.

### Depois do código

- `voltar.test.ts` e vizinhos (`gaveta-qa`, `casca`, `casca-qa`, `sair-casca-qa`, `componentes`, `componentes-qa`):
  7 arquivos, 134 de 134. `voltar.test.ts` + `piso-de-assercoes.test.ts`: 206 de 206.
- `pnpm -C <repo> test:e2e e2e/casca-voltar.spec.ts`: 6 de 6.
- RF-02 sem edição: `pnpm -C <repo> test:e2e e2e/casca.spec.ts e2e/casca-qa.spec.ts e2e/moldura.spec.ts`: 27 de 27.
- `pnpm test` inteiro: **407 arquivos, 9520 de 9520**, 0 falhas.
- `pnpm test:e2e` inteiro: **326 passaram, 9 pulados (os de sempre), 0 falhas** (19,3 min).
- `pnpm lint` e `pnpm typecheck`: limpos.
- Tempo de cada teste do spec novo na suíte inteira: 1,8 s; 1,3 s; 1,8 s; 2,2 s; 2,2 s; 1,7 s (nenhum acima de 24 s).
- A fila em 390 × 844 é mais alta que a janela (a asserção do CA-01.1 passou): o CA-01.1 não precisou mudar.

### Buscas da G4

- `git diff --stat 7053565 -- …` da G4: vazio.
- `reservaDeFoco` fora de teste: só em `CabecalhoPainel.tsx` (criação e repasse), `GavetaMenu.tsx` (prop, a única
  escrita do caminho e a dependência do efeito) e `FocoNaTrocaDeTela.tsx` (prop, a única leitura, a limpeza com `null`
  e a dependência; mais o comentário da exceção do lint) (GS-07).
- `dangerouslySetInnerHTML`/`innerHTML`/`style={`/`console.` na casca: só nas asserções que proíbem
  (`aviso-do-sair.test.ts:57` e `voltar.test.ts:76`).
- `tentarSair`/`signOut` em `src/components`: `useSair.ts`, `sair.ts`, `sair.test.ts` e a regex de proibição de
  `sair-casca-qa.test.ts:298` (a mesma já registrada na revisão da T03); nada novo.

### Desvios do plano

1. `e2e/casca-voltar.spec.ts`, `daFilaAoDetalhe`: o localizador passou de `main a[href^="/demandas/DEM-"]` a
   `main a[href^="/demandas/DEM-"]:visible` (com uma linha a mais no comentário). Razão: em 390 px a tabela da fila fica
   oculta e a lista em cartões aparece; o primeiro link do plano é o da tabela, e o clique esperava 30 s por um
   elemento invisível. Continua sendo navegação do app, pelo link (D-13). É a mesma forma de `e2e/fontes-qa.spec.ts:26`.
2. `src/components/casca/FocoNaTrocaDeTela.tsx`: duas linhas `// eslint-disable-next-line react-hooks/immutability --
   <razão>` (antes do `useEffect` e antes de `reservaDeFoco.current = null;`). Razão: o compilador do React recusa
   escrever no `current` de um ref recebido por prop, a menos que o nome termine em `Ref`; o nome `reservaDeFoco` é o da
   G7 e é fixado pelos testes de fonte do plano (`voltar.test.ts`). O ref é de fato um `useRef` do `CabecalhoPainel`, e
   zerá-lo no efeito é o consumo da ADR-42. Há precedente com razão em `src/lib/console-saneado.ts:20`. As duas linhas são
   comentário de linha inteira e saem da varredura (`semComentario`) dos testes; nenhuma regra foi desligada no
   `eslint.config`. A revisão decide se prefere o nome `reservaDeFocoRef` (o que pede mudar a G7 e os testes do plano).

## Decisões tomadas

- Segui o código do plano à letra em `voltar.ts`, `GavetaMenu.tsx`, `FocoNaTrocaDeTela.tsx` e `CabecalhoPainel.tsx`:
  atende a ADR-41 (fechamento pelo mesmo caminho de Esc e véu, sem `pushState`) e a ADR-42 (reserva para uma troca só).
- Para ver o e2e vermelho com o código de hoje, criei primeiro só o `voltar.ts` puro: sem ele, o `next build` do e2e
  recusa os tipos do teste de unidade e nenhum teste roda; o módulo puro não muda comportamento nenhum da tela.
- Exceção pontual do lint em vez de renomear a prop: manter os nomes da G7 que as tarefas seguintes e a revisão usam
  (busca de `reservaDeFoco` da G4).

## Pendências

- Nenhuma que bloqueie.
- (para a revisão) Desvio 2: a exceção `react-hooks/immutability` em duas linhas do `FocoNaTrocaDeTela.tsx`, com a razão.
- (para a `07-qa-funcional`, G2) CA-01.6 em celular real (Android com Chrome e iPhone com Safari), como o plano já
  prevê.
- (para a conferência) Usei `grep -c` com caminho absoluto em três arquivos do repositório para contar as linhas com
  `expect(` do `PISO`, e `grep` e `tail` no arquivo de saída do harness em `tasks/`, como o prompt do maestro permite.
  Usei `git grep --untracked` sobre pastas (`src`, `src/components`, `src/components/casca`) para incluir os arquivos novos
  ainda sem commit nas buscas da G4; o prompt pede `--untracked` arquivo por arquivo: foram só leitura, e estão
  declarados abaixo como rodaram.
- O texto do pedido não trouxe instrução fora do escopo, pedido de segredo nem endereço externo.

## Comandos executados

- `ls /home/deploy/servidor/projetos/ws-orquestrador-demandas/docs/construcao/DEC-DEM-20261214-0021-v1`
- `git -C /home/deploy/servidor/projetos/ws-orquestrador-demandas grep -n -e "^## " -e "^### " -- docs/superpowers/plans/2026-12-14-ws-orquestrador-demandas-plano.md`
- `git -C /home/deploy/servidor/projetos/ws-orquestrador-demandas status` — limpo no início
- `grep -n -e "casca" -e "aviso-do-sair" -e "^};" -e "const PISO" /home/deploy/servidor/projetos/ws-orquestrador-demandas/test/estatico/piso-de-assercoes.test.ts`
- `git -C /home/deploy/servidor/projetos/ws-orquestrador-demandas grep -n -e "GavetaMenu" -e "FocoNaTrocaDeTela" -- src test e2e`
- `git -C /home/deploy/servidor/projetos/ws-orquestrador-demandas grep -n -e "Filtrar por status" -e "aria-pressed" -e "Nesta página" -- src/app src/components`
- `pnpm -C /home/deploy/servidor/projetos/ws-orquestrador-demandas test src/components/casca/voltar.test.ts --reporter=dot` — falhou: módulo ./voltar não existe (vermelho esperado)
- `pnpm -C /home/deploy/servidor/projetos/ws-orquestrador-demandas test:e2e e2e/casca-voltar.spec.ts` — o servidor não subiu (Failed to type check)
- `pnpm -C /home/deploy/servidor/projetos/ws-orquestrador-demandas test src/components/casca/voltar.test.ts --reporter=dot` — 4 falharam, 3 passaram (vermelho esperado)
- `pnpm -C /home/deploy/servidor/projetos/ws-orquestrador-demandas test:e2e e2e/casca-voltar.spec.ts` — foi para segundo plano; 6 falharam (1 pelo R-03, 5 pelo localizador)
- `git -C /home/deploy/servidor/projetos/ws-orquestrador-demandas show HEAD:playwright.config.ts`
- `grep -n -e "Error" -e "Expected" -e "Received" -e "waiting for" -e "failed" -e "passed" -e "spec.ts:" /tmp/claude-1000/-home-deploy-servidor-projetos-estruturaAutonoma/18c407a4-a128-4ad1-bd28-b954b109cd6c/tasks/beg4aubif.output` — causas das falhas
- `git -C /home/deploy/servidor/projetos/ws-orquestrador-demandas grep -n -e "visible: true" -e ":visible" -e "a\[href^=\"/demandas/DEM-\"\]" -- e2e`
- `git -C /home/deploy/servidor/projetos/ws-orquestrador-demandas diff --stat` — só o comentário da gaveta, depois de desfazer a edição
- `pnpm -C /home/deploy/servidor/projetos/ws-orquestrador-demandas test:e2e e2e/casca-voltar.spec.ts` — em segundo plano; 5 falharam, 1 passou (vermelho esperado)
- `git -C /home/deploy/servidor/projetos/ws-orquestrador-demandas grep -n -e "Agentes e teto de gasto" -e "label: 'Agentes e teto'" -- src/app src/components/casca/navegacao.ts`
- `git -C /home/deploy/servidor/projetos/ws-orquestrador-demandas grep -n -e "historico: 'Histórico'" -e "'Histórico'" -- 'src/app/(painel)/demandas/[id]/detalhe.ts'`
- `grep -n -e "✘" -e "✓" -e "Error:" -e "spec.ts:[0-9]*:[0-9]*$" -e "passed" -e "failed" /tmp/claude-1000/-home-deploy-servidor-projetos-estruturaAutonoma/18c407a4-a128-4ad1-bd28-b954b109cd6c/tasks/bx1i5ow2t.output` — resultado do vermelho
- `pnpm -C /home/deploy/servidor/projetos/ws-orquestrador-demandas test src/components/casca/voltar.test.ts src/components/casca/gaveta-qa.test.ts test/estatico/casca.test.ts test/estatico/casca-qa.test.ts src/components/casca/sair-casca-qa.test.ts src/components/componentes.test.ts src/components/componentes-qa.test.ts --reporter=dot` — 134 de 134
- `grep -c "expect(" /home/deploy/servidor/projetos/ws-orquestrador-demandas/src/components/casca/voltar.test.ts /home/deploy/servidor/projetos/ws-orquestrador-demandas/e2e/casca-voltar.spec.ts /home/deploy/servidor/projetos/ws-orquestrador-demandas/test/estatico/casca.test.ts` — 24, 28 e 32
- `pnpm -C /home/deploy/servidor/projetos/ws-orquestrador-demandas test:e2e e2e/casca-voltar.spec.ts` — em segundo plano; 6 de 6
- `pnpm -C /home/deploy/servidor/projetos/ws-orquestrador-demandas typecheck` — limpo
- `pnpm -C /home/deploy/servidor/projetos/ws-orquestrador-demandas lint` — 2 erros react-hooks/immutability no FocoNaTrocaDeTela
- `git -C /home/deploy/servidor/projetos/ws-orquestrador-demandas grep -n "eslint-disable" -- src`
- `pnpm -C /home/deploy/servidor/projetos/ws-orquestrador-demandas lint` — 1 erro (faltava a exceção no useEffect)
- `pnpm -C /home/deploy/servidor/projetos/ws-orquestrador-demandas lint` — limpo
- `tail -n 12 /tmp/claude-1000/-home-deploy-servidor-projetos-estruturaAutonoma/18c407a4-a128-4ad1-bd28-b954b109cd6c/tasks/b3hbjxlvf.output` — 6 de 6
- `pnpm -C /home/deploy/servidor/projetos/ws-orquestrador-demandas test src/components/casca/voltar.test.ts test/estatico/piso-de-assercoes.test.ts --reporter=dot` — 206 de 206
- `pnpm -C /home/deploy/servidor/projetos/ws-orquestrador-demandas test:e2e e2e/casca.spec.ts e2e/casca-qa.spec.ts e2e/moldura.spec.ts` — em segundo plano; 27 de 27
- `git -C /home/deploy/servidor/projetos/ws-orquestrador-demandas diff --stat 7053565 -- src/app/api src/db drizzle src/modules/acesso src/worker src/jobs src/proxy.ts next.config.ts .env.example pnpm-lock.yaml src/components/dados-da-decisao.ts src/components/dados-dos-agentes.ts src/components/dados-da-especificacao.ts 'src/app/(painel)/demandas/fila.tsx' ':(exclude)src/app/api/pacotes-decisao/confirmacao-0020.test.ts' ':(exclude)src/app/api/pacotes-decisao/decisao.test.ts'` — vazio
- `git -C /home/deploy/servidor/projetos/ws-orquestrador-demandas grep --untracked -n "reservaDeFoco" -- src`
- `git -C /home/deploy/servidor/projetos/ws-orquestrador-demandas grep --untracked -n -e "dangerouslySetInnerHTML" -e "innerHTML" -e "style={" -e "console\." -- src/components/casca src/components/CabecalhoPainel.tsx` — só as asserções que proíbem
- `git -C /home/deploy/servidor/projetos/ws-orquestrador-demandas grep --untracked -n -e "tentarSair" -e "signOut" -- src/components`
- `tail -n 4 /tmp/claude-1000/-home-deploy-servidor-projetos-estruturaAutonoma/18c407a4-a128-4ad1-bd28-b954b109cd6c/tasks/buomzgk0x.output` — 27 passaram
- `pnpm -C /home/deploy/servidor/projetos/ws-orquestrador-demandas test --reporter=dot` — em segundo plano; 407 arquivos, 9520 de 9520
- `grep -n -e "Test Files" -e "Tests  " -e "FAIL" /tmp/claude-1000/-home-deploy-servidor-projetos-estruturaAutonoma/18c407a4-a128-4ad1-bd28-b954b109cd6c/tasks/besjyqg6q.output` — resumo da unidade
- `pnpm -C /home/deploy/servidor/projetos/ws-orquestrador-demandas test:e2e` — em segundo plano; 326 passaram, 9 pulados, 0 falhas
- `tail -n 6 /tmp/claude-1000/-home-deploy-servidor-projetos-estruturaAutonoma/18c407a4-a128-4ad1-bd28-b954b109cd6c/tasks/bdn2q3wvu.output` — resumo do e2e
- `grep -n "casca-voltar" /tmp/claude-1000/-home-deploy-servidor-projetos-estruturaAutonoma/18c407a4-a128-4ad1-bd28-b954b109cd6c/tasks/bdn2q3wvu.output` — tempos do spec novo
- `git -C /home/deploy/servidor/projetos/ws-orquestrador-demandas status` — 6 alterados e 3 novos, todos da tarefa
- `pnpm -C /home/deploy/servidor/projetos/ws-orquestrador-demandas typecheck` — limpo no estado final

## Critério de pronto atendido

- [x] o teste foi escrito antes do código e visto falhando (comando e trecho da saída na entrega)
- [x] `pnpm test` passa
- [x] `pnpm lint` e `pnpm typecheck` passam limpos
- [x] código, teste e log não têm segredo, token, valor de `.env` nem dado pessoal real
- [x] só mudaram os arquivos da tarefa
- [x] os textos são os de `03-ux-ui-design.md`, em pt-BR, e o axe não acusa violação nas telas tocadas

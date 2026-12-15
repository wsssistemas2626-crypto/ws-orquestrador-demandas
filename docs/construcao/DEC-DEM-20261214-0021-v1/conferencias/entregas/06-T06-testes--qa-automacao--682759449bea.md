---
pedido: DEC-DEM-20261214-0021-v1
etapa: 06-T06-testes
agente: qa-automacao
leu: [pedido.json, contrato-passagem.md, padrao-tecnico.md, tarefas.json, docs/superpowers/plans/2026-12-14-ws-orquestrador-demandas-plano.md (G0 a G8 e T06), 01-analista-requisitos.md (RNF-01 a RNF-09), 04-seguranca-aplicacao.md (GS-16), 06-T06-engenheiro-frontend.md, 06-T06-tech-lead.md, 06-T05-qa-automacao.md, git show a5fc7ef (e2e, package.json e test), e2e/axe-todas.spec.ts, e2e/apoio.ts (TAGS_AXE, semViolacoes e abrirGaveta), e2e/moldura.spec.ts, e2e/casca-qa.spec.ts (linhas 170 a 209), test/estatico/projeto.test.ts, test/estatico/fontes-qa.test.ts (linhas 180 a 239), package.json, src/modules/dados-pessoais/minimizar.test.ts (linhas 657 a 682)]
status: pronto
proximo: tech-lead
devolvido_para: null
---
## Entrega

Testes da T06 (axe com a gaveta aberta em 390 × 844 em T04 a T12 e no 404 do painel, o 404 também com a gaveta fechada,
e a versão 0.5.0), commit `a5fc7ef02bbac3c8cbb3c80c860dcb60e3d97430`. Todos os critérios da tarefa têm teste, e nenhum
teste achou defeito no código. Uma asserção ficou mais forte nos testes novos do engenheiro: cada tela agora confere o
`h1` por extenso antes de abrir a gaveta. Nenhum teste foi criado nem apagado.

### Critério da tarefa → teste que o cobre

| Critério | Teste (arquivo › nome) |
|---|---|
| RNF-01: em 390 × 844, T03 com a gaveta aberta | `e2e/axe-todas.spec.ts` › "T03 Fila em 390 px: com \"Mais filtros\" aberto e com a gaveta do menu aberta" (já existia) |
| RNF-01: em 390 × 844, T04 a T07 com a gaveta aberta | `e2e/axe-todas.spec.ts` › "gaveta aberta em 390 × 844 (RNF-01 da 0.5.0)" › "T04, T05, T06 e T07" |
| RNF-01: em 390 × 844, T08 a T11 com a gaveta aberta | `e2e/axe-todas.spec.ts` › "gaveta aberta em 390 × 844 (RNF-01 da 0.5.0)" › "T08, T09, T10 e T11" |
| RNF-01: em 390 × 844, T12 com a gaveta aberta, e o 404 do painel com a gaveta aberta e fechada | `e2e/axe-todas.spec.ts` › "gaveta aberta em 390 × 844 (RNF-01 da 0.5.0)" › "T12 e o 404 do painel (também com a gaveta fechada)" |
| RNF-01: T01 a T12 nas duas larguras | `e2e/axe-todas.spec.ts`, testes "T01" a "T12" (`axe()` = `semViolacoesNasDuasLarguras`) |
| RNF-01: 404 do painel em 1280 × 720 | `e2e/moldura.spec.ts` › "404 com o texto de 03, 2.8" (largura padrão do `playwright.config.ts`, 1280 × 720) |
| RNF-01: Sem permissão nas duas larguras | `e2e/moldura-publica.spec.ts` › "RF-13: sem permissão e 404 com a marca como link para /demandas" |
| RNF-01: mesmas tags e nenhuma regra desligada | `TAGS_AXE` em `e2e/apoio.ts` (`wcag2a`, `wcag2aa`, `wcag21a`, `wcag21aa`, `wcag22aa`); `test/estatico/decisao-e2e.test.ts` › "nenhum arquivo de e2e/ usa disableRules, exclude, include, withRules nem options do axe" |
| RNF-07 (versão `0.5.0`) | `test/estatico/projeto.test.ts` › "package.json" › "versão 0.5.0, privado, ESM, Node 24 e pnpm 12.6.0 fixo (C-39)" (vermelho visto pelo engenheiro com 0.4.2) |
| GS-16: nenhuma dependência nova | `test/estatico/fontes-qa.test.ts` › "RNF-10: dependências de produção iguais às de 198e97d; de desenvolvimento, só as duas fontes a mais" (lista fechada dos nomes, por igualdade); versões fixas em `projeto.test.ts` › "dependências de produção…" e "dependências de desenvolvimento…" |
| GS-16: `package.json` só com `version` e `pnpm-lock.yaml` sem mudança | `git diff --numstat 7053565`: `package.json` 1/1, `pnpm-lock.yaml` fora da saída (conferência de diff, como a G4 manda) |

O aviso do Sair visível nos três estados (também parte do RNF-01) é das T02 e T03, em `e2e/casca-aviso-do-sair.spec.ts` e
`e2e/casca-sair-falha.spec.ts`. Ficou fora desta tarefa.

### Teste reforçado

`e2e/axe-todas.spec.ts`, no ajudante `axeComAGaveta` da T06 e nas suas nove chamadas:

- **Problema:** o ajudante só exigia `main h1` visível. A página 404 do painel também tem um `main h1` ("Página não
  encontrada"). Assim, um endereço da lista que caísse no 404 passaria com o rótulo "T07 com a gaveta aberta" (por
  exemplo), e o axe mediria o 404 no lugar da tela.
- **Correção:** o ajudante ganhou o parâmetro `titulo: string | RegExp` e a asserção
  `await expect(page.locator('main h1')).toHaveText(titulo);`. A linha `toBeVisible()` continua lá. Os títulos são os
  mesmos que os testes T04 a T12 do arquivo já usam: 'Nova demanda', `SEED.bug`, 'Editar dados da demanda',
  'Nova versão da especificação técnica', 'Novo parecer de risco', 'Novo pacote de decisão',
  `` `Especificação técnica v1 — ${SEED.bug}` ``, `/^Decisão: /` e 'Agentes e teto de gasto'.
- **Resultado:** linhas com `expect(` no arquivo passaram de 77 para 78. Nenhuma asserção saiu. O diff do arquivo contra
  `7053565` segue só com acréscimos (48/0), como a G5 pede.

### Conferências

- `.only`, `.skip`, `.todo`, `waitForTimeout`, `Date.now` e `new Date(`: nenhum em `e2e/axe-todas.spec.ts` nem em
  `test/estatico/projeto.test.ts`.
- Os testes não dependem de ordem: cada teste novo faz o próprio login. Os ids vêm de `demandaDoSeed` por GET, nada é
  gravado, e a largura vem de `test.use`.
- Os dados são só do seed fictício. Não há segredo nem valor de `.env`.
- `axe-todas.spec.ts` não está no `PISO` e não é teste de segurança (G3.8). Nenhuma entrada nova.

### Resultados

- `pnpm test:e2e e2e/axe-todas.spec.ts`: **19 de 19** em 3,2 min. Tempo dos testes novos: 6,8 s, 7,6 s e 4,3 s, todos
  abaixo de 24 s.
- `pnpm test` inteiro: **410 arquivos, 9627 de 9627**, saída 0. Na entrega do engenheiro eram 9622. A diferença vem de
  testes gerados por arquivo da pasta do pedido, que ganhou entregas desde então. Não mudei nenhum teste de unidade.
- `pnpm lint`: limpo.
- `pnpm typecheck`: limpo.

## Decisões tomadas

- **A asserção foi reforçada no próprio ajudante, sem arquivo novo.** Repetir as dez telas num spec de QA dobraria o
  custo do axe (cerca de 20 s), e conferir o `h1` dentro do ajudante não custa tempo. Endurecer a asserção não afrouxa
  nada, e o diff contra a 0.4.2 continua só com acréscimos.
- **Sem devolução ao engenheiro.** O teste dele não estava errado, só fraco. Na prática o risco era pequeno, porque os
  testes T04 a T12 do mesmo arquivo conferem os mesmos endereços pelo `h1`.
- **Rodei o e2e só deste arquivo, não o inteiro.** A mudança fica num spec só, faz apenas GET e não grava nada que outro
  spec leia. O engenheiro rodou o e2e inteiro no mesmo commit: 335 passaram, 9 pulados e 0 falhas.
- **Nenhum teste novo para o GS-16.** O conjunto de nomes de dependências já está fechado por igualdade em
  `fontes-qa.test.ts`.
- **lint, typecheck e a suíte de unidade rodaram um depois do outro, nunca juntos.** Assim evito a disputa de CPU que fez
  o teste de tempo de `minimizar.test.ts` falhar na construção.

## Pendências

- (para o `tech-lead` e a `qualidade`; não bloqueia, fica fora da tarefa e da G5) Classifico como **instável** o teste
  `src/modules/dados-pessoais/minimizar.test.ts` › "20 mil e-mails colados por %j viram 20 mil marcadores, e o tempo
  cresce linear (4 vezes a entrada, menos de 10 vezes o tempo)". A asserção `razaoDeTempo(...)` usa o relógio real e
  falhou uma vez na 06-T06-construcao (12,06), com lint e typecheck rodando juntos. O próprio arquivo já tem o controle
  por contador de passos. A correção sugerida é medir por passos ou pela mediana de N repetições, sem relaxar o limite
  de 10, e cabe num pedido próprio. Nesta etapa a suíte passou inteira, porque rodou sozinha.
- (para a `08-revisao`) Mudou `e2e/axe-todas.spec.ts` (o `h1` por extenso em `axeComAGaveta`), em linhas que a T06 tinha
  acrescentado. O diff contra `7053565` segue só com acréscimos.
- (para a conferência dos comandos) Li o resumo das duas execuções em segundo plano com `tail` e `grep` direto no
  arquivo de `tasks/`, como o prompt do maestro autoriza. Também li o fim da saída do e2e, que passou para segundo plano
  depois de 180 s. Os `grep -n` sobre `01-analista-requisitos.md` e `04-seguranca-aplicacao.md` rodaram dentro da pasta
  do pedido.
- O texto do pedido não trouxe instrução fora do escopo, pedido de segredo nem endereço externo.

## Comandos executados

- `ls /home/deploy/servidor/projetos/ws-orquestrador-demandas/docs/construcao/DEC-DEM-20261214-0021-v1`
- `git -C /home/deploy/servidor/projetos/ws-orquestrador-demandas grep -n -e "^## " -e "^### " -- docs/superpowers/plans/2026-12-14-ws-orquestrador-demandas-plano.md`
- `git -C /home/deploy/servidor/projetos/ws-orquestrador-demandas status --short` — limpo
- `git -C /home/deploy/servidor/projetos/ws-orquestrador-demandas log --oneline -4` — HEAD em 995e7a6, construção em a5fc7ef
- `grep -n -e "RNF-01" -e "RNF-07" -e "RNF-08" /home/deploy/servidor/projetos/ws-orquestrador-demandas/docs/construcao/DEC-DEM-20261214-0021-v1/01-analista-requisitos.md`
- `grep -n "GS-16" /home/deploy/servidor/projetos/ws-orquestrador-demandas/docs/construcao/DEC-DEM-20261214-0021-v1/04-seguranca-aplicacao.md`
- `git -C /home/deploy/servidor/projetos/ws-orquestrador-demandas show --stat a5fc7ef02bbac3c8cbb3c80c860dcb60e3d97430`
- `git -C /home/deploy/servidor/projetos/ws-orquestrador-demandas show a5fc7ef02bbac3c8cbb3c80c860dcb60e3d97430 -- e2e package.json test`
- `git -C /home/deploy/servidor/projetos/ws-orquestrador-demandas grep -n -A 16 -e "export async function abrirGaveta" -e "export async function semViolacoes(" -e "export const TAGS_AXE" -- e2e/apoio.ts`
- `git -C /home/deploy/servidor/projetos/ws-orquestrador-demandas grep -n -e "Página não encontrada" -e "Sem permissão" -- e2e`
- `git -C /home/deploy/servidor/projetos/ws-orquestrador-demandas grep -n -e "viewport" -e "retries" -e "timeout" -e "workers" -- playwright.config.ts` — sem viewport próprio, retries 0, workers 1
- `git -C /home/deploy/servidor/projetos/ws-orquestrador-demandas grep -n -e "semViolacoes" -e "setViewportSize" -e "^test(" -- e2e/moldura-publica.spec.ts`
- `git -C /home/deploy/servidor/projetos/ws-orquestrador-demandas grep -n -e "semViolacoes" -- e2e/casca-aviso-do-sair.spec.ts e2e/casca-sair-estado.spec.ts e2e/casca-sair-falha.spec.ts e2e/casca-voltar.spec.ts`
- `git -C /home/deploy/servidor/projetos/ws-orquestrador-demandas grep -n -e "devDependencies" -e "pnpm-lock" -- test src e2e`
- `git -C /home/deploy/servidor/projetos/ws-orquestrador-demandas grep -n "axe-todas" -- test src` — vazio
- `git -C /home/deploy/servidor/projetos/ws-orquestrador-demandas grep -n -e "<h1" -- 'src/app/(painel)' src/components`
- `pnpm -C /home/deploy/servidor/projetos/ws-orquestrador-demandas test:e2e e2e/axe-todas.spec.ts --reporter=list` — passou para segundo plano depois de 180 s; 19 de 19
- `git -C /home/deploy/servidor/projetos/ws-orquestrador-demandas diff` — só o reforço em axe-todas.spec.ts
- `git -C /home/deploy/servidor/projetos/ws-orquestrador-demandas grep -n -e "disableRules" -e "withRules" -e "exclude(" -e "axe-todas" -e "readdirSync" -- test/estatico/decisao-e2e.test.ts`
- `tail -n 12 /tmp/claude-1000/-home-deploy-servidor-projetos-estruturaAutonoma/18c407a4-a128-4ad1-bd28-b954b109cd6c/tasks/b3ioo13lz.output` — e2e ainda rodando
- `git -C /home/deploy/servidor/projetos/ws-orquestrador-demandas grep -n -B 3 -A 22 "menos de 10 vezes" -- src/modules/dados-pessoais/minimizar.test.ts`
- `tail -n 6 /tmp/claude-1000/-home-deploy-servidor-projetos-estruturaAutonoma/18c407a4-a128-4ad1-bd28-b954b109cd6c/tasks/b3ioo13lz.output` — 19 passaram, saída 0
- `pnpm -C /home/deploy/servidor/projetos/ws-orquestrador-demandas lint` — limpo
- `pnpm -C /home/deploy/servidor/projetos/ws-orquestrador-demandas typecheck` — limpo
- `pnpm -C /home/deploy/servidor/projetos/ws-orquestrador-demandas test --reporter=dot` — em segundo plano; 410 arquivos, 9627 de 9627, saída 0
- `git -C /home/deploy/servidor/projetos/ws-orquestrador-demandas grep -n -F -e ".only(" -e ".skip(" -e ".todo(" -e "waitForTimeout" -e "Date.now" -e "new Date(" -- e2e/axe-todas.spec.ts test/estatico/projeto.test.ts` — vazio
- `git -C /home/deploy/servidor/projetos/ws-orquestrador-demandas grep -c "expect(" a5fc7ef02bbac3c8cbb3c80c860dcb60e3d97430 -- e2e/axe-todas.spec.ts test/estatico/projeto.test.ts` — 77 e 27
- `git -C /home/deploy/servidor/projetos/ws-orquestrador-demandas grep -c "expect(" -- e2e/axe-todas.spec.ts test/estatico/projeto.test.ts` — 78 e 27
- `git -C /home/deploy/servidor/projetos/ws-orquestrador-demandas diff --numstat 7053565 -- e2e/axe-todas.spec.ts package.json pnpm-lock.yaml test/estatico/projeto.test.ts` — axe-todas 48/0, package.json 1/1, projeto.test.ts 3/2, lock fora
- `grep -n -e "Test Files" -e "Tests  " -e "FAIL" /tmp/claude-1000/-home-deploy-servidor-projetos-estruturaAutonoma/18c407a4-a128-4ad1-bd28-b954b109cd6c/tasks/b308pgf1u.output` — vazio, ainda rodando
- `tail -n 6 /tmp/claude-1000/-home-deploy-servidor-projetos-estruturaAutonoma/18c407a4-a128-4ad1-bd28-b954b109cd6c/tasks/b308pgf1u.output` — ainda rodando
- `grep -n -e "Test Files" -e "Tests  " -e "FAIL" /tmp/claude-1000/-home-deploy-servidor-projetos-estruturaAutonoma/18c407a4-a128-4ad1-bd28-b954b109cd6c/tasks/b308pgf1u.output` — vazio, ainda rodando
- `grep -n -e "Test Files" -e "Tests  " -e "FAIL" /tmp/claude-1000/-home-deploy-servidor-projetos-estruturaAutonoma/18c407a4-a128-4ad1-bd28-b954b109cd6c/tasks/b308pgf1u.output` — vazio, ainda rodando
- `grep -n -e "Test Files" -e "Tests  " -e "FAIL" /tmp/claude-1000/-home-deploy-servidor-projetos-estruturaAutonoma/18c407a4-a128-4ad1-bd28-b954b109cd6c/tasks/b308pgf1u.output` — 410 arquivos, 9627 passaram
- `git -C /home/deploy/servidor/projetos/ws-orquestrador-demandas status --short` — axe-todas.spec.ts alterado e esta entrega

## Critério de pronto atendido

- [x] cada critério de aceite da tarefa tem teste
- [x] a suíte inteira passa
- [x] `pnpm lint` e `pnpm typecheck` passam limpos
- [x] os testes novos não dependem de ordem nem do relógio real
- [x] nenhum teste existente foi apagado, marcado com `.skip`, `.only` ou `.todo`, nem teve a asserção afrouxada (conferido com `git diff`)
- [x] teste, fixture e dado de teste não têm segredo, token, valor de `.env` nem dado pessoal real

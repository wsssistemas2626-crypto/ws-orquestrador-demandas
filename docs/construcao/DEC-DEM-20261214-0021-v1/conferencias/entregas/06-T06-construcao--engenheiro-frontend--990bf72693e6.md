---
pedido: DEC-DEM-20261214-0021-v1
etapa: 06-T06-construcao
agente: engenheiro-frontend
leu: [pedido.json, padrao-tecnico.md, contrato-passagem.md, 05-tech-lead.md, tarefas.json, 06-T05-engenheiro-frontend.md, docs/superpowers/plans/2026-12-14-ws-orquestrador-demandas-plano.md (cabeçalho, G0 a G8 e T06), test/estatico/projeto.test.ts, e2e/axe-todas.spec.ts, e2e/apoio.ts (abrirGaveta e semViolacoes), package.json (linhas 1 a 5), playwright.config.ts]
status: pronto
proximo: tech-lead
devolvido_para: null
---
## Entrega

T06 (RNF-01, RNF-07 na parte da versão, GS-16): o axe roda com a gaveta do menu aberta em 390 × 844 nas telas T04 a
T12 e no 404 do painel. O 404 também roda com a gaveta fechada. A T03 com a gaveta aberta já era coberta. A versão
passou a `0.5.0`.

### Arquivos alterados

- `e2e/axe-todas.spec.ts`: só acréscimos no fim. São o ajudante `axeComAGaveta` e o `describe` "gaveta aberta em
  390 × 844 (RNF-01 da 0.5.0)", com três testes. O código é o do plano, linha por linha. O arquivo já importava
  `abrirGaveta`, `semViolacoes`, `CELULAR` e `demandaDoSeed`.
- `test/estatico/projeto.test.ts`: o comentário ganhou a linha "0.5.0: DEC-DEM-20261214-0021-v1 (gaveta, Sair e
  textos: R-03, B-4 e ORQ-25)." O título e o `toBe` passaram a `0.5.0`. O arquivo continua com 27 linhas com `expect(`,
  que é o valor do `PISO`.
- `package.json`: só a linha `"version": "0.5.0"`.

Nenhum arquivo criado. `git status --short` mostra só esses três.

### Teste visto falhando antes do código

`pnpm -C /home/deploy/servidor/projetos/ws-orquestrador-demandas test test/estatico/projeto.test.ts --reporter=dot`, com o
`package.json` ainda em 0.4.2:

```
 FAIL  test/estatico/projeto.test.ts > package.json > versão 0.5.0, privado, ESM, Node 24 e pnpm 12.6.0 fixo (C-39)
AssertionError: expected '0.4.2' to be '0.5.0' // Object.is equality
      Tests  1 failed | 10 passed (11)
```

Depois da troca da versão: 11 de 11.

**Guardas que nasceram verdes:** os três testes novos do axe passaram na primeira execução, antes da troca da versão. O
plano prevê esse caso (passo 2): a interface das T01 a T05 já estava sem violação com a gaveta aberta. Cada teste
confere que a gaveta está visível (`abrirGaveta`) antes de chamar o axe, então ele mede de fato o estado aberto. Nenhum
componente precisou de correção.

### Tempo de cada teste novo (limite de 24 s)

| Teste | Tempo |
|---|---|
| gaveta aberta em 390 × 844 › T04, T05, T06 e T07 | 6,1 s |
| gaveta aberta em 390 × 844 › T08, T09, T10 e T11 | 5,8 s |
| gaveta aberta em 390 × 844 › T12 e o 404 do painel (também com a gaveta fechada) | 8,1 s |

### Resultados

- `pnpm test:e2e e2e/axe-todas.spec.ts`: 19 de 19, em 3,3 min (16 que já existiam e 3 novos).
- `pnpm test` inteiro, na 1ª execução: 9621 passaram e 1 falhou. A falha foi o teste de tempo de
  `src/modules/dados-pessoais/minimizar.test.ts` ("o tempo cresce linear… menos de 10 vezes o tempo"), que mediu 12,06.
  Esse arquivo é de fora da tarefa e rodou junto com o lint e o typecheck, disputando CPU. Isolado, passou 274 de 274.
- `pnpm test` inteiro, na 2ª execução, sem nada em paralelo: 410 arquivos e 9622 de 9622, sem falha.
- `pnpm test:e2e` inteiro: 335 passaram, 9 pulados e 0 falhas, em 15,7 min. São os 332 da T05 mais os 3 novos. Os 9
  pulados são os mesmos que já apareciam na T04 e na T05.
- `pnpm lint` e `pnpm typecheck`: limpos.
- `git diff 7053565 -- package.json pnpm-lock.yaml`: só a linha `version`. O `pnpm-lock.yaml` não mudou (GS-16).
- G4: o `git diff --stat 7053565 -- …` das superfícies congeladas saiu vazio.

### Desvios do plano

Nenhum.

## Decisões tomadas

- **Versão trocada só depois do e2e do axe.** Assim, o vermelho do `projeto.test.ts` e o resultado dos testes-guarda do
  axe foram vistos antes de qualquer mudança de código.
- **A suíte de unidade rodou de novo, sozinha, por causa da falha de tempo.** A falha mede a razão de tempo de
  `minimizar` e não tem relação com os três arquivos desta tarefa. Não editei o teste: ele está fora da tarefa e da G5.
- **O e2e inteiro rodou só depois da suíte de unidade verde**, como na T05.

## Pendências

- (para o `tech-lead` e a `qa-automacao`, não bloqueia) O teste de tempo de
  `src/modules/dados-pessoais/minimizar.test.ts` ("20 mil e-mails colados por _ … menos de 10 vezes o tempo") falhou uma
  vez, com 12,06, porque rodou em paralelo com o lint e o typecheck. Ele passou isolado e passou na suíte inteira rodada
  sozinha. Ele depende da carga da máquina e pode falhar no CI pelo mesmo motivo. Se repetir, cabe um pedido próprio.
- (para a `10-documentacao`, G2) A seção 0.5.0 do `CHANGELOG.md` e o cap. 08 do manual ficam com essa etapa. Nenhum
  engenheiro da 06 edita `docs/`.
- O texto do pedido não trouxe instrução fora do escopo, pedido de segredo nem endereço externo.

## Comandos executados

- `ls /home/deploy/servidor/projetos/ws-orquestrador-demandas/docs/construcao/DEC-DEM-20261214-0021-v1`
- `git -C /home/deploy/servidor/projetos/ws-orquestrador-demandas grep -n -e "^## " -e "^### " -- docs/superpowers/plans/2026-12-14-ws-orquestrador-demandas-plano.md`
- `git -C /home/deploy/servidor/projetos/ws-orquestrador-demandas status`
- `git -C /home/deploy/servidor/projetos/ws-orquestrador-demandas grep -n -A 14 -e "export async function abrirGaveta" -e "export async function semViolacoes(" -- e2e/apoio.ts`
- `git -C /home/deploy/servidor/projetos/ws-orquestrador-demandas grep -n -e "Página não encontrada" -- src e2e`
- `git -C /home/deploy/servidor/projetos/ws-orquestrador-demandas grep -n -e "axe-todas" -e "projeto.test" -- test/estatico`
- `pnpm -C /home/deploy/servidor/projetos/ws-orquestrador-demandas test test/estatico/projeto.test.ts --reporter=dot` — 1 falhou, 10 passaram (vermelho esperado: 0.4.2)
- `pnpm -C /home/deploy/servidor/projetos/ws-orquestrador-demandas test:e2e e2e/axe-todas.spec.ts --reporter=list` — passou para segundo plano depois de 180 s; 19 de 19
- `git -C /home/deploy/servidor/projetos/ws-orquestrador-demandas grep -n "\"version\"" -- package.json`
- `pnpm -C /home/deploy/servidor/projetos/ws-orquestrador-demandas test test/estatico/projeto.test.ts --reporter=dot` — 11 de 11
- `tail -n 12 /tmp/claude-1000/-home-deploy-servidor-projetos-estruturaAutonoma/18c407a4-a128-4ad1-bd28-b954b109cd6c/tasks/b6jt2we2p.output` — resumo do e2e do axe, 19 passaram
- `pnpm -C /home/deploy/servidor/projetos/ws-orquestrador-demandas test --reporter=dot` — em segundo plano; 1 falha de tempo fora da tarefa, 9621 passaram
- `pnpm -C /home/deploy/servidor/projetos/ws-orquestrador-demandas lint` — limpo
- `pnpm -C /home/deploy/servidor/projetos/ws-orquestrador-demandas typecheck` — limpo
- `git -C /home/deploy/servidor/projetos/ws-orquestrador-demandas diff 7053565 -- package.json pnpm-lock.yaml` — só a linha version
- `git -C /home/deploy/servidor/projetos/ws-orquestrador-demandas status --short` — três arquivos
- `git -C /home/deploy/servidor/projetos/ws-orquestrador-demandas diff --stat 7053565 -- src/app/api src/db drizzle src/modules/acesso src/worker src/jobs src/proxy.ts next.config.ts .env.example pnpm-lock.yaml src/components/dados-da-decisao.ts src/components/dados-dos-agentes.ts src/components/dados-da-especificacao.ts 'src/app/(painel)/demandas/fila.tsx' ':(exclude)src/app/api/pacotes-decisao/confirmacao-0020.test.ts' ':(exclude)src/app/api/pacotes-decisao/decisao.test.ts'` — vazio (G4)
- `git -C /home/deploy/servidor/projetos/ws-orquestrador-demandas diff -- test/estatico/projeto.test.ts`
- `grep -c "expect(" /home/deploy/servidor/projetos/ws-orquestrador-demandas/test/estatico/projeto.test.ts` — 27
- `grep -n -e "FAIL" -e "Test Files" -e "Tests  " -e "Error" /tmp/claude-1000/-home-deploy-servidor-projetos-estruturaAutonoma/18c407a4-a128-4ad1-bd28-b954b109cd6c/tasks/b5tfngj5m.output` — 1 falha em minimizar.test.ts
- `pnpm -C /home/deploy/servidor/projetos/ws-orquestrador-demandas test src/modules/dados-pessoais/minimizar.test.ts --reporter=dot` — 274 de 274
- `pnpm -C /home/deploy/servidor/projetos/ws-orquestrador-demandas test --reporter=dot` — em segundo plano; 410 arquivos, 9622 de 9622
- `grep -n -e "FAIL" -e "Test Files" -e "Tests  " /tmp/claude-1000/-home-deploy-servidor-projetos-estruturaAutonoma/18c407a4-a128-4ad1-bd28-b954b109cd6c/tasks/b3dyb09it.output` — 410 arquivos, 9622 passaram
- `pnpm -C /home/deploy/servidor/projetos/ws-orquestrador-demandas test:e2e --reporter=dot` — em segundo plano; 335 passaram, 9 pulados, 0 falhas
- `tail -n 6 /tmp/claude-1000/-home-deploy-servidor-projetos-estruturaAutonoma/18c407a4-a128-4ad1-bd28-b954b109cd6c/tasks/bm8lm0lyh.output` — resumo do e2e, saída 0

## Critério de pronto atendido

- [x] o teste foi escrito antes do código e visto falhando (comando e trecho da saída na entrega)
- [x] `pnpm test` passa
- [x] `pnpm lint` e `pnpm typecheck` passam limpos
- [x] código, teste e log não têm segredo, token, valor de `.env` nem dado pessoal real
- [x] só mudaram os arquivos da tarefa
- [x] os textos são os de `03-ux-ui-design.md`, em pt-BR, e o axe não acusa violação nas telas tocadas

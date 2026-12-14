---
pedido: DEC-DEM-20261214-0021-v1
etapa: 06-T02-construcao
agente: engenheiro-frontend
leu: [pedido.json, contrato-passagem.md, 05-tech-lead.md, tarefas.json, docs/superpowers/plans/2026-12-14-ws-orquestrador-demandas-plano.md (cabeçalho, G0 a G8, T02 e início da T03), 06-T01-engenheiro-frontend.md, 06-T01-tech-lead.md, 06-T01-qa-automacao.md, 03-ux-ui-design.md (linhas do "Saindo…" e do role="status", por busca), src/components/casca/sair.ts, src/components/casca/sair.test.ts, src/components/casca/BotaoSair.tsx, src/components/casca/GavetaMenu.tsx, src/components/CabecalhoPainel.tsx, src/components/casca/gaveta-qa.test.ts, src/components/Botao.tsx, src/components/Alerta.tsx, test/estatico/casca.test.ts, test/estatico/casca-qa.test.ts (linhas 120-151), test/estatico/piso-de-assercoes.test.ts (linhas 255-286), e2e/casca-sair-falha.spec.ts, e2e/apoio.ts, playwright.config.ts, package.json, .prettierrc]
status: pronto
proximo: tech-lead
devolvido_para: null
---
## Entrega

Tarefa T02 do plano: o estado do Sair passa à casca. `useSair` é o único lugar que encerra a sessão e vai a `/entrar`;
`BotaoSair` virou só apresentação; `AvisoDoSair` é a região `role="status"` por local (cabeçalho e gaveta), criada na
primeira tentativa, com o texto só no local ativo; `CabecalhoPainel` é o dono do estado e o repassa ao menu lateral e à
gaveta. Fechar a gaveta durante o "Saindo…" não descarta mais o resultado (B-4). GS-01, GS-02 e GS-03 ficaram inteiros
nesta tarefa, com `casca.test.ts` verde e sem regra afrouxada.

### Arquivos alterados

- `src/components/casca/sair.ts`: acréscimo de `ControleDoSair`, `PassosDaSaida` e `conduzirSaida`, como no passo 3;
  o comentário do topo troca "a função que o BotaoSair passa" por "a função que o useSair passa".
- `src/components/casca/useSair.ts` (novo): o hook do passo 3, sem mudança.
- `src/components/casca/BotaoSair.tsx`: troca inteira pelo componente só de apresentação do passo 3.
- `src/components/casca/AvisoDoSair.tsx` (novo): o componente do passo 3. A prop `aoFechar` já existe, mas o botão
  "Fechar aviso" é da T03.
- `src/components/casca/GavetaMenu.tsx`: props `controleDoSair` e `localAtivoDoAviso`, `botaoSair` (ref), o bloco da
  conta com `AvisoDoSair` e `BotaoSair` do passo 3, e a linha da 0.5.0 no comentário do topo.
- `src/components/CabecalhoPainel.tsx`: `useSair`, `localAtivoDoAviso`, `botaoSairLateral`; o `header` da D-07 (bloco
  lateral até a conta, `AvisoDoSair` num nó só, bloco `hidden md:block` com o `BotaoSair`); a gaveta recebe as props
  novas; o comentário do topo ganha a linha da 0.5.0.

### Testes criados e alterados

- `src/components/casca/sair.test.ts` (G5): acréscimo do `describe('conduzirSaida (GS-01, GS-10)')`; o antigo
  `describe('BotaoSair.tsx')` foi trocado por `useSair.ts: o único lugar que encerra e navega (GS-01, GS-02)` e por
  `BotaoSair.tsx: só apresentação (ADR-43)`; a importação ganhou `conduzirSaida` e `type PassosDaSaida`. Linhas com
  `expect(`: 47 em `HEAD` (17 em `7053565`) e 63 agora.
- `src/components/casca/aviso-do-sair.test.ts` (novo): o do passo 1 (c). 16 linhas com `expect(`.
- `test/estatico/casca.test.ts` (G5, GS-03 e GS-06). Conferência do diff, item por item:
  - (a) `REGRAS` mantém as oito regras sem mudança e ganha a nona, `histórico e mensagens`, com o comentário do GS-06;
  - (b) a asserção do Sair lê `useSair.ts`, e `comSignOut` é `['src/components/casca/useSair.ts']`;
  - (c) `useSair.ts`, `BotaoSair.tsx` e `AvisoDoSair.tsx` não têm `<a`, `<Link` nem `href`; `CabecalhoPainel.tsx` e
    `GavetaMenu.tsx` passam pela regra do CV-19 (`\bhref\s*=\s*[{'"`]`);
  - (d) o `arrayContaining` ganha `AvisoDoSair.tsx` e `useSair.ts`;
  - (e) a varredura (o glob) não mudou.

  Os casos plantados de hoje ficam e ganham os quatro da nona regra, mais um caso "deixa passar" (`popstate` e
  `location.pathname`). O comentário do topo ganha a linha da 0.5.0. Linhas com `expect(`: 26 → 32.
- `e2e/saida.ts` (novo): o apoio da G7, sem mudança.
- `e2e/casca-sair-estado.spec.ts` (novo): o do passo 1 (f), com 4 testes e 23 linhas com `expect(`.
- `e2e/casca-sair-falha.spec.ts` (G5): `getByRole('alert')` virou `getByRole('status')` nas linhas 31, 59 e 72; a linha
  63 virou `area.getByText(AVISO)` com `toHaveCount(0)`; `conferirFalha` ganhou
  `await expect(page.getByText(AVISO)).toHaveCount(1);`; o comentário do topo troca `role="alert"` por `role="status"`.
  Nada mais mudou. Linhas com `expect(`: 22 → 23.
- `src/components/casca/gaveta-qa.test.ts` (G5): `CONTROLE_PARADO` e, nas duas chamadas de `GavetaMenu`,
  `controleDoSair: CONTROLE_PARADO` e `localAtivoDoAviso: 'gaveta'`. Nenhuma asserção mudou (21 → 21).
- `test/estatico/piso-de-assercoes.test.ts` (D-14): só acréscimo, com o comentário do plano:
  `test/estatico/casca.test.ts: 32`, `src/components/casca/sair.test.ts: 63`,
  `src/components/casca/aviso-do-sair.test.ts: 16`, `e2e/casca-sair-falha.spec.ts: 23`,
  `e2e/casca-sair-estado.spec.ts: 23`.

### Teste visto falhando (antes do código)

`pnpm -C /home/deploy/servidor/projetos/ws-orquestrador-demandas test src/components/casca test/estatico/casca.test.ts --reporter=dot`:

```
 FAIL  src/components/casca/aviso-do-sair.test.ts [ src/components/casca/aviso-do-sair.test.ts ]
Error: Cannot find module './AvisoDoSair' imported from .../src/components/casca/aviso-do-sair.test.ts
 FAIL  src/components/casca/sair.test.ts [ src/components/casca/sair.test.ts ]
Error: ENOENT: no such file or directory, open '.../src/components/casca/useSair.ts'
 FAIL  test/estatico/casca.test.ts > CV-16 ... > a varredura enxerga a casca (falha se o glob quebrar)
-   "src/components/casca/AvisoDoSair.tsx",
-   "src/components/casca/useSair.ts",
 FAIL  test/estatico/casca.test.ts > CV-16 ... > "Sair" é a função de hoje: ... só no useSair, e sem link na casca (GS-03)
Error: ENOENT: no such file or directory, open '.../src/components/casca/useSair.ts'
 Test Files  3 failed | 5 passed (8)
      Tests  2 failed | 94 passed (96)
```

`pnpm typecheck` na mesma hora: `conduzirSaida`, `PassosDaSaida` e `ControleDoSair` não exportados por `./sair`,
`./AvisoDoSair` inexistente e as props novas de `BotaoSair` e `GavetaMenu` desconhecidas.

O e2e novo (`e2e/casca-sair-estado.spec.ts`) não chegou a falhar pelo B-4. O servidor do e2e roda `next build`, que
checa os tipos, e os testes de unidade novos (escritos antes) não compilam sem o código. A saída foi
`[WebServer] Failed to type check.` e `Process from config.webServer was not able to start`. Ver Desvios.

### Resultados depois do código

| Comando | Resultado |
|---|---|
| `pnpm test src/components/casca test/estatico --reporter=dot` | 62 de 62 arquivos, 1456 de 1456 testes |
| `pnpm typecheck` | limpo |
| `pnpm lint` | limpo |
| `pnpm test:e2e e2e/casca-sair-estado.spec.ts e2e/casca-sair-falha.spec.ts e2e/casca.spec.ts e2e/casca-qa.spec.ts` | 32 de 32 (os 4 novos, os 6 de falha nos dois tamanhos e os 22 de casca e casca-qa sem edição) |
| `pnpm test --reporter=dot`, 1ª rodada (segundo plano) | 9462 de 9463; 1 falha fora da T02: `scripts/scripts.test.ts`, "duas subidas ao mesmo tempo semeiam uma vez só (trava consultiva)", `statement timeout` (57014) no `pg_advisory_xact_lock`. É a intermitente já registrada na 06-T01-revisao e na 06-T01-testes |
| `pnpm test scripts/scripts.test.ts --reporter=dot` | 48 de 48 |
| `pnpm test:e2e --reporter=dot` inteiro (segundo plano) | 304 passaram, 9 pulados, 0 falharam (eram 300 + 9 na T01; os 4 a mais são os novos) |
| `pnpm test --reporter=dot`, 2ª rodada (segundo plano) | 404 de 404 arquivos, **9463 de 9463** |

O axe roda dentro de `casca-sair-falha.spec.ts` (`semViolacoes` com o aviso na tela, em 1280 × 720 e na gaveta em
390 × 844, nas três falhas) e de `casca.spec.ts` (gaveta aberta). Nenhuma violação.

### Buscas da G4

| Busca | Resultado |
|---|---|
| `diff --stat 7053565` das superfícies congeladas | vazio |
| `tentarSair` e `signOut` em `src/components` (rastreados e, à parte, os arquivos novos) | só em `sair.ts`, `sair.test.ts` e `useSair.ts` (GS-02) |
| `console.` na casca e no `CabecalhoPainel.tsx` (com os arquivos novos) | vazio (GS-05) |
| `dangerouslySetInnerHTML`, `innerHTML` e `style={` na casca (com os arquivos novos) | só a linha do teste que proíbe as três, em `aviso-do-sair.test.ts` (GS-08). No código, nenhuma |
| `reservaDeFoco` em `src` | vazio (é da T04) |

### Desvios do plano

1. **`sair.test.ts`, regex do "Tentar sair de novo" habilitado.** O plano trazia `(?![^>]*disabled)`. A classe base
   do `Botao` tem `disabled:cursor-not-allowed disabled:opacity-70`, então essa busca casaria em todo botão, e o
   teste nunca passaria. Usei `(?![^>]*disabled="")`, que testa o atributo. A asserção continua exigindo o botão sem
   `disabled`, só não confunde atributo com classe.
2. **`CabecalhoPainel.tsx`, `<GavetaMenu …>` numa linha só.** O plano escreve a chamada em várias linhas, começando por
   `<GavetaMenu` seguido de quebra. O `test/estatico/casca-qa.test.ts`, que a G5 diz que não muda, procura
   `'<GavetaMenu '` (com espaço) depois do `</header>`. Com a quebra, essa busca daria -1 e o teste falharia. As
   props são as do plano.
3. **E2E sem o vermelho do B-4.** Pelo motivo dado acima (o `next build` checa os tipos), o e2e novo não rodou contra o
   código antigo. O teste que falhou antes do código foi o de unidade. Que o e2e prova o comportamento novo se vê no
   próprio teste: ele confere a região `role="status"` no banner depois de a gaveta fechar. Na 0.4.2 essa região não
   existia, e o aviso morria com a gaveta.
4. **Comentário de `sair.ts`.** A linha 4 dizia "quem encerra é a função que o BotaoSair passa", o que deixou de ser
   verdade. Passou a "que o useSair passa". Só comentário, sem as palavras da G3.6 fora dos arquivos permitidos.

## Decisões tomadas

- O código de `useSair.ts`, `BotaoSair.tsx`, `AvisoDoSair.tsx` e `conduzirSaida` é o do passo 3, letra por letra: as
  regex dos testes de fonte (GS-01, GS-02, GS-03) dependem dessa forma.
- A divergência entre a 03 ("região sempre montada") e a ADR-44 (a região nasce na primeira tentativa) seguiu a ADR-44,
  como o plano manda pela P1. Antes de qualquer tentativa, o HTML não tem `role="status"`, e o banner continua com 56 px.
- No `PISO`, cada arquivo entrou com a contagem do fim da tarefa, sem margem. `sair.test.ts` e
  `casca-sair-falha.spec.ts` entram aqui, como a revisão da T01 pediu (47 e 22 no mínimo; ficaram 63 e 23).
- A falha de `scripts/scripts.test.ts` não volta para a T02. A tarefa não toca `scripts/`, `src/db` nem banco (o diff
  congelado está vazio), o arquivo passou sozinho e a suíte inteira passou na 2ª rodada. É o mesmo débito já
  registrado pela `06-T01-testes`.

## Pendências

- Nenhuma que bloqueie.
- (Para a `06-T02-revisao`) Conferir os quatro desvios acima, principalmente o 1, que é uma regex de teste novo
  diferente do plano.
- (Débito já registrado, fora da T02) `scripts/scripts.test.ts`, caso da trava consultiva: falhou de novo por
  `statement timeout` na 1ª rodada da suíte inteira. É a terceira vez neste pedido.
- O texto do pedido não trouxe instrução fora do escopo, pedido de segredo nem endereço externo.

## Comandos executados

- `ls /home/deploy/servidor/projetos/ws-orquestrador-demandas/docs/construcao/DEC-DEM-20261214-0021-v1`
- `git -C /home/deploy/servidor/projetos/ws-orquestrador-demandas grep -n -e "^## " -e "^### " -- docs/superpowers/plans/2026-12-14-ws-orquestrador-demandas-plano.md`
- `git -C /home/deploy/servidor/projetos/ws-orquestrador-demandas status` — rodou duas vezes
- `git -C /home/deploy/servidor/projetos/ws-orquestrador-demandas log --oneline -8`
- `git -C /home/deploy/servidor/projetos/ws-orquestrador-demandas grep -n -e "GS-06" -e "PROIBIDOS" -e "padrao" -e "/\\\\b" -- src/components/casca/sair-qa.test.ts`
- `git -C /home/deploy/servidor/projetos/ws-orquestrador-demandas grep -n -e "const PISO" -e "^};" -e "sair-qa" -e "T0" -- test/estatico/piso-de-assercoes.test.ts`
- `git -C /home/deploy/servidor/projetos/ws-orquestrador-demandas grep -n -e "BotaoSair" -e "signOut" -e "alert" -e "useSair" -e "AvisoDoSair" -- test src/components e2e` — saída grande, refeita sem alert
- `git -C /home/deploy/servidor/projetos/ws-orquestrador-demandas grep -n -e "BotaoSair" -e "signOut" -e "useSair" -e "AvisoDoSair" -- test src/components e2e`
- `git -C /home/deploy/servidor/projetos/ws-orquestrador-demandas show HEAD:package.json`
- `git -C /home/deploy/servidor/projetos/ws-orquestrador-demandas show HEAD:.prettierrc`
- `pnpm -C /home/deploy/servidor/projetos/ws-orquestrador-demandas test src/components/casca test/estatico/casca.test.ts --reporter=dot` — falhou antes do código, 3 arquivos e 2 testes
- `pnpm -C /home/deploy/servidor/projetos/ws-orquestrador-demandas test:e2e e2e/casca-sair-estado.spec.ts --reporter=line` — falhou antes do código, o servidor do e2e não passou na checagem de tipos
- `pnpm -C /home/deploy/servidor/projetos/ws-orquestrador-demandas typecheck` — falhou antes do código, com os erros dos testes novos
- `pnpm -C /home/deploy/servidor/projetos/ws-orquestrador-demandas test src/components/casca test/estatico --reporter=dot` — 1456 de 1456 depois do código
- `pnpm -C /home/deploy/servidor/projetos/ws-orquestrador-demandas typecheck` — limpo depois do código
- `pnpm -C /home/deploy/servidor/projetos/ws-orquestrador-demandas lint` — limpo
- `pnpm -C /home/deploy/servidor/projetos/ws-orquestrador-demandas test:e2e e2e/casca-sair-estado.spec.ts e2e/casca-sair-falha.spec.ts e2e/casca.spec.ts e2e/casca-qa.spec.ts --reporter=line` — 32 de 32, foi para segundo plano depois de 180 s
- `tail -n 40 /tmp/claude-1000/-home-deploy-servidor-projetos-estruturaAutonoma/18c407a4-a128-4ad1-bd28-b954b109cd6c/tasks/berlnoral.output`
- `git -C /home/deploy/servidor/projetos/ws-orquestrador-demandas grep -c --untracked "expect(" -- test/estatico/casca.test.ts src/components/casca/sair.test.ts src/components/casca/aviso-do-sair.test.ts e2e/casca-sair-falha.spec.ts e2e/casca-sair-estado.spec.ts` — 32, 63, 16, 23 e 23
- `tail -n 5 /tmp/claude-1000/-home-deploy-servidor-projetos-estruturaAutonoma/18c407a4-a128-4ad1-bd28-b954b109cd6c/tasks/berlnoral.output`
- `pnpm -C /home/deploy/servidor/projetos/ws-orquestrador-demandas test --reporter=dot` — em segundo plano, 1ª rodada, 9462 de 9463 (1 falha em scripts/scripts.test.ts, statement timeout)
- `git -C /home/deploy/servidor/projetos/ws-orquestrador-demandas grep -n -e "tentarSair" -e "signOut" -- src/components`
- `git -C /home/deploy/servidor/projetos/ws-orquestrador-demandas grep -n --untracked "console\." -- src/components/casca src/components/CabecalhoPainel.tsx` — vazio
- `git -C /home/deploy/servidor/projetos/ws-orquestrador-demandas grep -n --untracked -e "dangerouslySetInnerHTML" -e "innerHTML" -e "style={" -- src/components/casca src/components/CabecalhoPainel.tsx` — só a linha do teste que proíbe
- `git -C /home/deploy/servidor/projetos/ws-orquestrador-demandas grep -n --untracked "reservaDeFoco" -- src` — vazio
- `git -C /home/deploy/servidor/projetos/ws-orquestrador-demandas grep -n --untracked -e "tentarSair" -e "signOut" -- src/components/casca/useSair.ts src/components/casca/AvisoDoSair.tsx src/components/casca/BotaoSair.tsx src/components/casca/GavetaMenu.tsx src/components/CabecalhoPainel.tsx` — só useSair.ts
- `git -C /home/deploy/servidor/projetos/ws-orquestrador-demandas diff --stat 7053565 -- src/app/api src/db drizzle src/modules/acesso src/worker src/jobs src/proxy.ts next.config.ts .env.example pnpm-lock.yaml src/components/dados-da-decisao.ts src/components/dados-dos-agentes.ts src/components/dados-da-especificacao.ts 'src/app/(painel)/demandas/fila.tsx' ':(exclude)src/app/api/pacotes-decisao/confirmacao-0020.test.ts' ':(exclude)src/app/api/pacotes-decisao/decisao.test.ts'` — vazio
- `git -C /home/deploy/servidor/projetos/ws-orquestrador-demandas diff test/estatico/casca.test.ts`
- `git -C /home/deploy/servidor/projetos/ws-orquestrador-demandas diff e2e/casca-sair-falha.spec.ts`
- `git -C /home/deploy/servidor/projetos/ws-orquestrador-demandas grep -c "expect(" 7053565 -- test/estatico/casca.test.ts src/components/casca/sair.test.ts e2e/casca-sair-falha.spec.ts` — 26, 17 e 22
- `git -C /home/deploy/servidor/projetos/ws-orquestrador-demandas grep -c "expect(" HEAD -- src/components/casca/sair.test.ts src/components/casca/gaveta-qa.test.ts` — 47 e 21
- `git -C /home/deploy/servidor/projetos/ws-orquestrador-demandas grep -c "expect(" -- src/components/casca/gaveta-qa.test.ts` — 21
- `grep -n -e "Test Files" -e "Tests " -e "FAIL" /tmp/claude-1000/-home-deploy-servidor-projetos-estruturaAutonoma/18c407a4-a128-4ad1-bd28-b954b109cd6c/tasks/bpxco8skc.output` — rodou três vezes, sem saída (suíte ainda rodando)
- `tail -n 6 /tmp/claude-1000/-home-deploy-servidor-projetos-estruturaAutonoma/18c407a4-a128-4ad1-bd28-b954b109cd6c/tasks/bpxco8skc.output`
- `grep -n -e "Saindo…" -e "role=\"status\"" /home/deploy/servidor/projetos/ws-orquestrador-demandas/docs/construcao/DEC-DEM-20261214-0021-v1/03-ux-ui-design.md`
- `grep -n -e "Test Files" -e "Tests " -e "FAIL" -e "AssertionError" -e "Error:" /tmp/claude-1000/-home-deploy-servidor-projetos-estruturaAutonoma/18c407a4-a128-4ad1-bd28-b954b109cd6c/tasks/bpxco8skc.output`
- `pnpm -C /home/deploy/servidor/projetos/ws-orquestrador-demandas test scripts/scripts.test.ts --reporter=dot` — 48 de 48
- `pnpm -C /home/deploy/servidor/projetos/ws-orquestrador-demandas test:e2e --reporter=dot` — em segundo plano, 304 passaram, 9 pulados, 0 falharam
- `tail -n 8 /tmp/claude-1000/-home-deploy-servidor-projetos-estruturaAutonoma/18c407a4-a128-4ad1-bd28-b954b109cd6c/tasks/bbwohxgrc.output`
- `pnpm -C /home/deploy/servidor/projetos/ws-orquestrador-demandas test --reporter=dot` — em segundo plano, 2ª rodada, 9463 de 9463
- `grep -n -e "Test Files" -e "Tests " -e "FAIL" /tmp/claude-1000/-home-deploy-servidor-projetos-estruturaAutonoma/18c407a4-a128-4ad1-bd28-b954b109cd6c/tasks/brgdapnfj.output`

## Critério de pronto atendido

- [x] o teste foi escrito antes do código e visto falhando (comando e trecho da saída na entrega)
- [x] `pnpm test` passa
- [x] `pnpm lint` e `pnpm typecheck` passam limpos
- [x] código, teste e log não têm segredo, token, valor de `.env` nem dado pessoal real
- [x] só mudaram os arquivos da tarefa
- [x] os textos são os de `03-ux-ui-design.md`, em pt-BR, e o axe não acusa violação nas telas tocadas

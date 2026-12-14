---
pedido: DEC-DEM-20261214-0021-v1
etapa: 06-T03-testes
agente: qa-automacao
leu: [pedido.json, contrato-passagem.md, tarefas.json, docs/superpowers/plans/2026-12-14-ws-orquestrador-demandas-plano.md (G0 a G8 e T03), 01-analista-requisitos.md (RF-04, RF-05, RF-06 e RNF-01 a RNF-04), 03-ux-ui-design.md (linhas do "Fechar aviso", da folga de 12rem e da superficie-clara, por busca; 3.1), 06-T02-qa-automacao.md, 06-T03-engenheiro-frontend.md, 06-T03-tech-lead.md, git show d5facaf (src e test), src/components/casca/AvisoDoSair.tsx, src/components/casca/aviso-do-sair.test.ts, src/components/CabecalhoPainel.tsx, src/components/casca/GavetaMenu.tsx (linhas 120 a 161), src/app/globals.css (linhas 50 a 175), e2e/casca-aviso-do-sair.spec.ts, e2e/saida.ts, e2e/apoio.ts (abrirGaveta), test/estatico/piso-de-assercoes.test.ts (fim do PISO)]
status: pronto
proximo: tech-lead
devolvido_para: null
---
## Entrega

Testes da T03 ("Fechar aviso", foco, folga de `12rem` e contraste do aviso do Sair), commit `d5facaf`. O código cumpre
todos os critérios da tarefa e nenhum teste novo achou defeito. Acrescentei um arquivo de unidade e um e2e. Eles cobrem o
que o e2e da T03 conferia só pela variável CSS (o anel de foco e a folga) e os casos de RF-04 que ele não percorria (a
troca de tela pela gaveta no celular, a segunda falha dentro da gaveta e o aviso que volta depois de fechado).

### Critério da tarefa e o teste que o cobre

| Critério (T03 do plano e G8) | Teste do engenheiro | Teste acrescentado |
|---|---|---|
| CA-04.1: o aviso atravessa a troca de tela (390 ou 1280) | `e2e/casca-aviso-do-sair.spec.ts` › `CA-04.1, CA-04.2 e GS-11: o aviso atravessa a troca de tela; …` (1280, pelo menu lateral) | `e2e/casca-aviso-do-sair-qa.spec.ts` › `CA-04.1 pela gaveta: o aviso atravessa a troca de tela e volta ao banner da tela nova, …` (390: o aviso passa à gaveta, o item "Nova demanda" fecha a gaveta, o aviso volta ao banner da tela nova, um só, com "Fechar aviso") |
| CA-04.2: fechar por clique, Enter e Espaço; o foco nunca vai ao `body`; o botão continua "Tentar sair de novo" | `casca-aviso-do-sair.spec.ts` › `CA-04.2 e GS-11: "Fechar aviso" pelo Enter: …` (banner 390 → "Menu"), `CA-05.2 pelo véu e por "Fechar menu"; …` (Espaço na gaveta → "Tentar sair de novo"), `CA-04.1, CA-04.2 e GS-11: …` (clique em 1280 → "Tentar sair de novo"); `sair.test.ts` › `destinoAoFecharAviso: …` | `casca-aviso-do-sair-qa.spec.ts` › `RF-04 e GS-11: fechado o aviso, …` (Espaço no menu lateral, foco em "Tentar sair de novo"), `CA-04.1 pela gaveta: …` (clique no banner 390, foco em "Menu") |
| CA-04.3: na segunda tentativa, o aviso sai no "Saindo…" e volta com a nova falha | `casca-aviso-do-sair.spec.ts` › `CA-04.3: na segunda tentativa, …` (1280) | `casca-aviso-do-sair-qa.spec.ts` › `CA-04.3 e GS-05 na gaveta: …` (390, gaveta aberta: botão "Saindo…" desabilitado, sem aviso nem "Fechar aviso" durante a espera, aviso de volta na gaveta em até 1 s, foco em "Tentar sair de novo", um POST) e `RF-04 e GS-11: fechado o aviso, uma nova falha o traz de volta, …` (o aviso fechado pela pessoa volta na nova falha) |
| CA-04.4: nome acessível, alvo de 44 × 44 px e o foco visível do fundo em que estiver | `aviso-do-sair.test.ts` › `com o aviso: um botão irmão da região, …` (só o cabeçalho); `casca-aviso-do-sair.spec.ts` › `CA-05.2, CA-04.4 e 03, 3.1: …` (44 px e `--cor-foco` no banner 390) | `src/components/casca/aviso-do-sair-qa.test.ts` › `com o aviso, exatamente um botão, "Fechar aviso", …` (os dois locais, em todo estado alcançável com até 6 eventos); `casca-aviso-do-sair-qa.spec.ts` › `CA-04.4: o anel de "Fechar aviso" pelo teclado é o do claro no banner e na gaveta; 44 px na gaveta; em 320 px, …` e `CA-04.4 no menu lateral: …`: o contorno de 2 px na cor de `acao-escura` com `:focus-visible` (o efeito, não só a variável) nos três lugares, 44 px na gaveta e no menu lateral, e em 320 px o botão à direita do texto, alinhado ao topo e dentro da tela (03, 3.1) |
| CA-05.2 por Esc, véu e "Fechar menu" | `casca-aviso-do-sair.spec.ts` › `CA-05.2, CA-04.4 e 03, 3.1: …` (Esc) e `CA-05.2 pelo véu e por "Fechar menu"; …`; `casca-sair-estado-qa.spec.ts` (T02) | (sem acréscimo; o voltar é da T04) |
| CA-06.3: de 390 para 1280, um aviso só, visível | `casca-aviso-do-sair.spec.ts` › `RNF-01: a linha "Saindo…" na barra passa no axe; CA-06.3: …` | (sem acréscimo) |
| GS-05 (e2e do marcador) | `casca-aviso-do-sair.spec.ts` › `GS-05: o 500 com um marcador no corpo não aparece na tela; …` (banner) | `casca-aviso-do-sair-qa.spec.ts` › `CA-04.3 e GS-05 na gaveta: …` (o marcador fictício na primeira e na segunda falha, com a gaveta aberta) |
| GS-11 (o aviso ou "Tentar sair de novo" continuam à vista) | `casca-aviso-do-sair.spec.ts` › `CA-04.2 e GS-11: …`, `CA-04.1, CA-04.2 e GS-11: …` | `casca-aviso-do-sair-qa.spec.ts` › `RF-04 e GS-11: …` |
| RNF-01 (axe: aviso no banner 390, no menu lateral 1280, na gaveta aberta; linha "Saindo…") | `casca-aviso-do-sair.spec.ts` (3 `semViolacoes`); `casca-sair-falha.spec.ts` (T02, gaveta aberta) | `casca-aviso-do-sair-qa.spec.ts` › `CA-04.3 e GS-05 na gaveta: …` (axe com a gaveta aberta depois da segunda falha) |
| RNF-02 (1 s) | `LIMITE_DE_1_S` em todos | `LIMITE_DE_1_S` em todos |
| RNF-03 (44 px, contraste, sem token novo) | `contraste-tokens.test.ts` (`['acao-escura', 'erro-fundo']`, `['erro', 'erro-fundo']`); `aviso-do-sair.test.ts` › `.superficie-clara volta o anel a acao-escura, …` | `aviso-do-sair-qa.test.ts` › `.superficie-clara só troca a cor do anel, para um token que já existe`; 44 px na gaveta e no menu lateral (e2e acima) |
| 03, 3.1: folga de `12rem` com o aviso na barra do celular; volta a `4rem` ao fechar | `aviso-do-sair.test.ts` › `abaixo de 768 px, …`; `casca-aviso-do-sair.spec.ts` (valor de `--altura-cabecalho`) | `casca-aviso-do-sair-qa.spec.ts` › `CA-04.1 pela gaveta: …` (o efeito: `scroll-padding-top` do `html` 64 px antes, 192 px com o aviso, 192 px na tela nova, 64 px fechado) e `CA-04.4 no menu lateral: …` (em 1280, com o aviso, continua `1rem`/16 px); `aviso-do-sair-qa.test.ts` › `12rem aparece uma vez só, dentro da regra do celular com o aviso no cabeçalho` |

### Testes acrescentados

- `e2e/casca-aviso-do-sair-qa.spec.ts` (novo): 5 testes, 46 linhas com `expect(`; 3 em 390 × 844 e 2 em 1280 × 720.
  Importa `test` e `expect` de `./apoio`, sem `waitForTimeout` nem relógio, com a resposta da saída presa por
  `prenderSaida` até o teste soltar. Os locators do aviso ficam dentro do `banner` ou do `dialog` "Menu", o limite de 1 s
  vem de `LIMITE_DE_1_S`, os dados são só a conta fictícia `cto` e o marcador `MARCADOR-DO-SERVIDOR (fictício)`. A
  ordem do Tab que os testes usam ("Menu", a marca, "Fechar aviso" na barra; "Fechar aviso" antes do botão de saída no
  menu lateral e na gaveta) é a descrita na 03.
- `src/components/casca/aviso-do-sair-qa.test.ts` (novo): 4 testes, 16 linhas com `expect(`. Sem DOM (D-05): o HTML do
  servidor em todo estado alcançável com até 6 eventos × local × local ativo, e a leitura do `globals.css`. O oráculo
  são as regras da 03 (C4, 3.1 e 6.4) e as D-08 e D-09 escritas no teste.
- `test/estatico/piso-de-assercoes.test.ts`: o `PISO` ganha `'src/components/casca/aviso-do-sair-qa.test.ts': 16` e
  `'e2e/casca-aviso-do-sair-qa.spec.ts': 46` (só acréscimo; cobrem GS-05 e GS-11, G3.8 e D-14).

Os testes acrescentados passaram de primeira, porque o código já estava certo. Eles falhariam sem ele: sem
`superficie-clara`, o `--cor-foco` herdado do `header` `superficie-escura` é o branco, e o contorno sairia branco
(`anelDoClaro` confere a cor e que não é o branco). Sem a regra de `12rem`, o `scroll-padding-top` ficaria em 64 px. Sem
a volta do aviso em `falhou`, a nova falha não traria o aviso nem "Fechar aviso".

### Resultados

| Comando | Resultado |
|---|---|
| `pnpm test src/components/casca/aviso-do-sair-qa.test.ts` | 1 arquivo, 4 de 4 |
| `pnpm test` do `PISO`, `aviso-do-sair`, `aviso-do-sair-qa` e `contraste-tokens` | 266 de 266 (antes das 4 asserções de 320 px); no estado final, 277 de 277 (os 3 arquivos do `PISO` e o `aviso-do-sair-qa`) |
| `pnpm test:e2e e2e/casca-aviso-do-sair-qa.spec.ts` | 5 de 5 |
| `pnpm test:e2e e2e/casca-aviso-do-sair-qa.spec.ts e2e/casca-aviso-do-sair.spec.ts --repeat-each=3` | 36 de 36 (estabilidade: os 12 testes do aviso, três vezes cada) |
| `pnpm test:e2e e2e/casca-aviso-do-sair-qa.spec.ts --repeat-each=3` (estado final) | 15 de 15 |
| `pnpm lint` | limpo (rodou duas vezes, a segunda no estado final) |
| `pnpm typecheck` | limpo (rodou duas vezes, a segunda no estado final) |
| `pnpm test --reporter=dot` (suíte inteira) | 406 de 406 arquivos, **9510 de 9510** |
| `pnpm test:e2e --reporter=list` (inteiro, estado final) | **320 passaram**, 9 pulados, 0 falharam, 15,7 min (315 da T03 + os 5 novos) |

Tempo de cada teste do e2e novo na suíte inteira: 1,5 s; 1,9 s; 2,4 s; 1,1 s; 4,9 s. Nenhum passa de 24 s. Os do
engenheiro, na mesma rodada: 6,7 s; 1,7 s; 2,3 s; 1,4 s; 4,0 s; 3,1 s; 0,98 s.

### Conferência do `git diff` (critério de não afrouxar)

- Nesta etapa: dois arquivos novos e 5 linhas acrescentadas ao `PISO`. Nenhum teste apagado, nenhum `.skip`, `.only` ou
  `.todo` (busca vazia nos dois arquivos novos, que também não usam `Date`, `setTimeout`, `waitForTimeout` nem
  `Math.random`), nenhuma asserção mudada.
- No commit da T03 (`git show d5facaf`): `aviso-do-sair.test.ts` só com acréscimos (os dois `describe` do plano);
  `contraste-tokens.test.ts` só com os dois pares de `NAO_TEXTUAL` da G5; `piso-de-assercoes.test.ts` com a linha de
  `aviso-do-sair.test.ts` de 16 para 22 (só sobe) e a entrada nova do e2e. Nenhuma contagem do `PISO` caiu.

## Decisões tomadas

- Conferi o anel de foco pelo efeito (o `outline` calculado com `:focus-visible`, depois de foco por teclado), e não só
  pelo `--cor-foco`: é o que a pessoa vê, e pega também uma regra que trocasse o `outline` sem mexer na variável.
- Conferi a folga pelo `scroll-padding-top` do `html` (Minor 2 da revisão da T03): o elo variável → efeito fica testado
  no Chromium. No aparelho real, a conferência continua com a `07-qa-funcional` (G2).
- Testei o CA-04.1 no celular pela gaveta: no 390 a única troca de tela pelo menu passa pela gaveta, que leva o aviso
  para dentro dela e o devolve ao banner depois de fechar pela navegação. O e2e da T03 só cobria o menu lateral.
- Testei o aviso que volta depois de fechado pela pessoa: é a regra central do RF-04, e o e2e da T03 só cobria a
  segunda tentativa com o aviso ainda aberto.
- Não mexi no clique do véu por coordenada (Minor 1 da revisão): o teste é do engenheiro e falha de forma ruidosa se a
  gaveta mudar de largura. Nos testes novos não usei coordenada.
- Os dois arquivos novos entram no `PISO` porque cobrem GS-05 e GS-11 (G3.8 e D-14), como fizeram a `06-T01-testes` e a
  `06-T02-testes`.

## Pendências

- Nenhuma que bloqueie.
- (Para a `07-qa-funcional`, herdado das revisões da T02 e da T03) O vão de 8 px do "Saindo…" no menu lateral e a folga
  de `12rem` no Safari do iOS seguem com ela; os testes desta etapa não mudam isso.
- Contagem da suíte: o engenheiro teve 9499; com os 4 testes novos e as 2 entradas novas do `PISO` (um `it.each` por
  entrada) seriam 9505, e a suíte deu 9510. Os 5 a mais não vêm desta etapa (as etapas anteriores deste pedido também
  tiveram diferenças pequenas). Não muda o veredito.
- A suíte de unidade inteira começou com a versão do e2e novo que tinha 42 linhas com `expect(` e o `PISO` em 42.
  Durante a rodada, acrescentei ao e2e 4 asserções (o botão em 320 px) e subi o `PISO` para 46. Só os testes do `PISO` leem esses dois
  arquivos: reexecutei os três (`piso-de-assercoes`, `-0018` e `-qa`) e o arquivo de unidade novo no estado final (277 de
  277). O e2e inteiro rodou já no estado final.
- (Para a conferência dos comandos) Rodei `grep -n` sem `-r` sobre `src/app/globals.css` e sobre arquivos da pasta do
  pedido, com caminho absoluto dentro do repositório. Também rodei `tail` e `grep` no arquivo de saída do harness em
  `tasks/`, como o prompt do maestro permite. Estão declarados abaixo como rodaram.
- O texto do pedido não trouxe instrução fora do escopo, pedido de segredo nem endereço externo.

## Comandos executados

- `ls /home/deploy/servidor/projetos/ws-orquestrador-demandas/docs/construcao/DEC-DEM-20261214-0021-v1`
- `git -C /home/deploy/servidor/projetos/ws-orquestrador-demandas grep -n -e "^## " -e "^### " -- docs/superpowers/plans/2026-12-14-ws-orquestrador-demandas-plano.md`
- `grep -n -e "CA-04" -e "CA-05.2" -e "CA-06.3" -e "RNF-01" -e "RNF-02" -e "RNF-03" -e "RF-04" /home/deploy/servidor/projetos/ws-orquestrador-demandas/docs/construcao/DEC-DEM-20261214-0021-v1/01-analista-requisitos.md`
- `git -C /home/deploy/servidor/projetos/ws-orquestrador-demandas show --stat d5facaf401436a637c5a283d885e2c585058c379`
- `git -C /home/deploy/servidor/projetos/ws-orquestrador-demandas status` — rodou duas vezes
- `git -C /home/deploy/servidor/projetos/ws-orquestrador-demandas log --oneline -6`
- `git -C /home/deploy/servidor/projetos/ws-orquestrador-demandas show d5facaf401436a637c5a283d885e2c585058c379 -- src test`
- `grep -n -e "altura-cabecalho" -e "cor-foco" -e "scroll-padding" -e "superficie" -e "focus-visible" -e "@media" /home/deploy/servidor/projetos/ws-orquestrador-demandas/src/app/globals.css`
- `git -C /home/deploy/servidor/projetos/ws-orquestrador-demandas grep -n -e "test(" -e "Fechar aviso" -e "scroll-padding" -e "altura-cabecalho" -e "outline" -- e2e/casca-sair-falha.spec.ts e2e/casca-sair-estado.spec.ts e2e/casca-sair-estado-qa.spec.ts e2e/casca.spec.ts e2e/casca-qa.spec.ts`
- `git -C /home/deploy/servidor/projetos/ws-orquestrador-demandas grep -n -e "fechouAviso" -e "destinoAoFecharAviso" -- src/components/casca/sair.test.ts src/components/casca/sair-qa.test.ts src/components/casca/sair-casca-qa.test.ts src/components/casca/GavetaMenu.tsx src/components/CabecalhoPainel.tsx`
- `git -C /home/deploy/servidor/projetos/ws-orquestrador-demandas grep -n -e "AvisoDoSair" -e "fecharAviso" -e "superficie" -e "focus" -- src/components/casca/GavetaMenu.tsx`
- `git -C /home/deploy/servidor/projetos/ws-orquestrador-demandas grep -n -A 6 -e "export async function abrirGaveta" -e "export const abrirGaveta" -- e2e/apoio.ts`
- `git -C /home/deploy/servidor/projetos/ws-orquestrador-demandas grep -n -e "color-acao-escura:" -e "color-branco:" -e "color-erro-fundo:" -- src/app/globals.css`
- `git -C /home/deploy/servidor/projetos/ws-orquestrador-demandas grep -n -e "aoEscolher" -e "Nova demanda" -e "href" -- src/components/casca/ItensDoMenu.tsx`
- `pnpm -C /home/deploy/servidor/projetos/ws-orquestrador-demandas test:e2e e2e/casca-aviso-do-sair-qa.spec.ts --reporter=line` — 5 de 5
- `pnpm -C /home/deploy/servidor/projetos/ws-orquestrador-demandas test:e2e e2e/casca-aviso-do-sair-qa.spec.ts e2e/casca-aviso-do-sair.spec.ts --repeat-each=3 --reporter=dot` — 36 de 36
- `pnpm -C /home/deploy/servidor/projetos/ws-orquestrador-demandas test src/components/casca/aviso-do-sair-qa.test.ts --reporter=dot` — 4 de 4
- `git -C /home/deploy/servidor/projetos/ws-orquestrador-demandas grep -c --untracked "expect(" -- src/components/casca/aviso-do-sair-qa.test.ts e2e/casca-aviso-do-sair-qa.spec.ts` — 16 e 42
- `pnpm -C /home/deploy/servidor/projetos/ws-orquestrador-demandas test test/estatico/piso-de-assercoes.test.ts src/components/casca/aviso-do-sair-qa.test.ts src/components/casca/aviso-do-sair.test.ts test/estatico/contraste-tokens.test.ts --reporter=dot` — 266 de 266
- `pnpm -C /home/deploy/servidor/projetos/ws-orquestrador-demandas lint` — limpo; rodou duas vezes
- `pnpm -C /home/deploy/servidor/projetos/ws-orquestrador-demandas typecheck` — limpo; rodou duas vezes
- `pnpm -C /home/deploy/servidor/projetos/ws-orquestrador-demandas test --reporter=dot` — em segundo plano, 406 arquivos, 9510 de 9510
- `git -C /home/deploy/servidor/projetos/ws-orquestrador-demandas diff` — só o acréscimo ao PISO
- `git -C /home/deploy/servidor/projetos/ws-orquestrador-demandas grep -n --untracked -e "\.skip" -e "\.only" -e "\.todo" -e "Date" -e "setTimeout" -e "waitForTimeout" -e "Math.random" -- src/components/casca/aviso-do-sair-qa.test.ts e2e/casca-aviso-do-sair-qa.spec.ts` — vazio
- `tail -n 8 /tmp/claude-1000/-home-deploy-servidor-projetos-estruturaAutonoma/18c407a4-a128-4ad1-bd28-b954b109cd6c/tasks/bq4g0q63q.output` — suíte ainda rodando
- `grep -n -e "Test Files" -e "Tests  " -e "FAIL" /tmp/claude-1000/-home-deploy-servidor-projetos-estruturaAutonoma/18c407a4-a128-4ad1-bd28-b954b109cd6c/tasks/bq4g0q63q.output` — rodou 41 vezes; as 40 primeiras sem saída (suíte rodando), a última com 406 arquivos e 9510 testes
- `grep -n -e "Fechar aviso" -e "12rem" -e "superficie-clara" /home/deploy/servidor/projetos/ws-orquestrador-demandas/docs/construcao/DEC-DEM-20261214-0021-v1/03-ux-ui-design.md`
- `git -C /home/deploy/servidor/projetos/ws-orquestrador-demandas grep -c --untracked "expect(" -- e2e/casca-aviso-do-sair-qa.spec.ts` — 46
- `tail -n 5 /tmp/claude-1000/-home-deploy-servidor-projetos-estruturaAutonoma/18c407a4-a128-4ad1-bd28-b954b109cd6c/tasks/bq4g0q63q.output` — suíte ainda rodando
- `tail -n 3 /tmp/claude-1000/-home-deploy-servidor-projetos-estruturaAutonoma/18c407a4-a128-4ad1-bd28-b954b109cd6c/tasks/bq4g0q63q.output` — suíte ainda rodando
- `tail -n 2 /tmp/claude-1000/-home-deploy-servidor-projetos-estruturaAutonoma/18c407a4-a128-4ad1-bd28-b954b109cd6c/tasks/bq4g0q63q.output` — rodou 9 vezes, suíte ainda rodando
- `tail -n 4 /tmp/claude-1000/-home-deploy-servidor-projetos-estruturaAutonoma/18c407a4-a128-4ad1-bd28-b954b109cd6c/tasks/bq4g0q63q.output` — suíte ainda rodando
- `tail -c 300 /tmp/claude-1000/-home-deploy-servidor-projetos-estruturaAutonoma/18c407a4-a128-4ad1-bd28-b954b109cd6c/tasks/bq4g0q63q.output` — suíte ainda rodando
- `pnpm -C /home/deploy/servidor/projetos/ws-orquestrador-demandas test test/estatico/piso-de-assercoes.test.ts test/estatico/piso-de-assercoes-0018.test.ts test/estatico/piso-de-assercoes-qa.test.ts src/components/casca/aviso-do-sair-qa.test.ts --reporter=dot` — 277 de 277 (estado final)
- `pnpm -C /home/deploy/servidor/projetos/ws-orquestrador-demandas test:e2e e2e/casca-aviso-do-sair-qa.spec.ts --repeat-each=3 --reporter=dot` — 15 de 15
- `pnpm -C /home/deploy/servidor/projetos/ws-orquestrador-demandas test:e2e --reporter=list` — em segundo plano, 320 passaram, 9 pulados, 0 falharam
- `grep -n -e "passed" -e "failed" -e "flaky" -e "skipped" /tmp/claude-1000/-home-deploy-servidor-projetos-estruturaAutonoma/18c407a4-a128-4ad1-bd28-b954b109cd6c/tasks/bhh3u0551.output` — rodou duas vezes, sem saída (e2e rodando)
- `tail -n 3 /tmp/claude-1000/-home-deploy-servidor-projetos-estruturaAutonoma/18c407a4-a128-4ad1-bd28-b954b109cd6c/tasks/bhh3u0551.output` — rodou duas vezes, e2e rodando
- `grep -c "chromium" /tmp/claude-1000/-home-deploy-servidor-projetos-estruturaAutonoma/18c407a4-a128-4ad1-bd28-b954b109cd6c/tasks/bhh3u0551.output` — rodou 22 vezes, andamento do e2e
- `grep -n -e "✘" -e "failed" /tmp/claude-1000/-home-deploy-servidor-projetos-estruturaAutonoma/18c407a4-a128-4ad1-bd28-b954b109cd6c/tasks/bhh3u0551.output` — vazio
- `tail -n 2 /tmp/claude-1000/-home-deploy-servidor-projetos-estruturaAutonoma/18c407a4-a128-4ad1-bd28-b954b109cd6c/tasks/bhh3u0551.output` — e2e rodando
- `tail -n 6 /tmp/claude-1000/-home-deploy-servidor-projetos-estruturaAutonoma/18c407a4-a128-4ad1-bd28-b954b109cd6c/tasks/bhh3u0551.output` — resumo do e2e
- `grep -n "casca-aviso-do-sair" /tmp/claude-1000/-home-deploy-servidor-projetos-estruturaAutonoma/18c407a4-a128-4ad1-bd28-b954b109cd6c/tasks/bhh3u0551.output` — tempos dos dois specs do aviso

## Critério de pronto atendido

- [x] cada critério de aceite da tarefa tem teste
- [x] a suíte inteira passa
- [x] `pnpm lint` e `pnpm typecheck` passam limpos
- [x] os testes novos não dependem de ordem nem do relógio real
- [x] nenhum teste existente foi apagado, marcado com `.skip`, `.only` ou `.todo`, nem teve a asserção afrouxada (conferido com `git diff`)
- [x] teste, fixture e dado de teste não têm segredo, token, valor de `.env` nem dado pessoal real

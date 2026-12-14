---
pedido: DEC-DEM-20261214-0021-v1
etapa: 06-T02-testes
agente: qa-automacao
leu: [pedido.json, contrato-passagem.md, tarefas.json, docs/superpowers/plans/2026-12-14-ws-orquestrador-demandas-plano.md (G0 a G8, T02 e, por busca, o que a T03 e a T04 cobrem), 01-analista-requisitos.md (RF-03 a RF-06), 04-seguranca-aplicacao.md (GS-01, GS-02, GS-03, GS-05, GS-06, GS-08, GS-10, por busca), 06-T01-qa-automacao.md, 06-T02-engenheiro-frontend.md, 06-T02-tech-lead.md, git show 4583336 (testes alterados), src/components/casca/sair.ts, src/components/casca/useSair.ts, src/components/casca/AvisoDoSair.tsx, src/components/casca/BotaoSair.tsx, src/components/casca/GavetaMenu.tsx, src/components/CabecalhoPainel.tsx, src/components/casca/sair.test.ts, test/estatico/casca.test.ts, e2e/casca-sair-estado.spec.ts, e2e/casca-sair-falha.spec.ts, e2e/saida.ts, e2e/apoio.ts (linhas 100 a 169), e2e/casca.spec.ts (linhas 100 a 219), src/components/componentes.test.ts (mock e CabecalhoPainel), test/estatico/piso-de-assercoes.test.ts (fim do PISO)]
status: pronto
proximo: tech-lead
devolvido_para: null
---
## Entrega

Testes da T02 (estado do Sair na casca: `useSair`, `BotaoSair` só de apresentação, `AvisoDoSair` e guarda CV-16), risco
`alto`. O código está no commit `4583336`; o `126abaf` só traz os registros. O código cumpre todos os critérios da
tarefa, e nenhum teste novo achou defeito. Acrescentei um teste de unidade (`conduzirSaida` com o redutor de verdade, o
aviso em todo estado alcançável, GS-02 e GS-06 sem brecha) e um e2e com as outras formas de fechar a gaveta durante o
"Saindo…".

### Critério da tarefa e o teste que o cobre

| Critério (T02 do plano e G8) | Teste do engenheiro | Teste acrescentado |
|---|---|---|
| CA-03.1: gaveta fechada no "Saindo…", 500 solto, aviso no banner com `role="status"` em até 1 s, fila, sessão 200 | `e2e/casca-sair-estado.spec.ts` › `CA-03.1, CA-03.5 e CA-03.6: …` (fechamento por Esc) | `e2e/casca-sair-estado-qa.spec.ts` › `fechar por "Fechar menu": …` e `fechar por o véu: …`; `item de outra tela no "Saindo…": …` (a falha chega ao banner da tela nova); `src/components/casca/sair-casca-qa.test.ts` › `B-4: a gaveta fecha durante o "Saindo…" e a falha aparece no cabeçalho, no HTML do aviso` |
| CA-03.3: reaberta no "Saindo…", botão desabilitado; depois, "Tentar sair de novo" | `casca-sair-estado.spec.ts` › `CA-03.3 e GS-10: …`; `sair.test.ts` › `BotaoSair.tsx: só apresentação` | `sair-casca-qa.test.ts` › `rajada de cliques durante o "Saindo…": …` (rótulo "Saindo…" até a resposta, "Tentar sair de novo" depois) |
| CA-03.4: sucesso com a gaveta fechada leva a `/entrar`; cookie antigo 401; fechar não cancela | `casca-sair-estado.spec.ts` › `CA-03.4: …` | `casca-sair-estado-qa.spec.ts` › `item de outra tela no "Saindo…" e resposta de sucesso: …` (fechar por troca de tela também não cancela) |
| CA-03.5: o foco não vai ao `body` | `casca-sair-estado.spec.ts` › `CA-03.1, CA-03.5 e CA-03.6` (foco em "Menu"); `sair.test.ts` › `o foco depois da falha: …` | `casca-sair-estado-qa.spec.ts`: foco em "Menu" nos dois fechamentos; foco no `h1` da tela nova e `document.activeElement` diferente do `body` depois da falha |
| CA-03.6 e CA-06.2: no máximo um aviso | `sair.test.ts` › `em todo estado e local ativo, no máximo um local tem o aviso`; `page.getByText(AVISO).toHaveCount(1)` nos dois e2e | `sair-casca-qa.test.ts` › `o aviso aparece exatamente uma vez quando visível, e só no local ativo; senão, em nenhum` (todo estado alcançável × local × local ativo, pelo HTML); `toHaveCount(1)` nos 3 casos de falha do e2e novo |
| CA-05.1: falha com a gaveta aberta (429, 500, rede fora) | `e2e/casca-sair-falha.spec.ts` › `Sair com falha na gaveta (390 × 844)` (3 testes); `casca-sair-estado.spec.ts` › `CA-03.3 e GS-10` | `sair-casca-qa.test.ts` › `o conteúdo da região é só um de três: …` (com a gaveta ativa, o aviso está nela) |
| CA-06.1 e CA-06.2: no computador, como na 0.4.2, agora com `role="status"` | `casca-sair-falha.spec.ts` › `Sair com falha na casca (1280 × 720)` (3 testes) | (sem acréscimo: o arquivo cobre os três casos, a segunda falha e a saída final) |
| GS-01: `/entrar` só com `'saiu'` | `sair.test.ts` › `conduzirSaida (GS-01, GS-10)` e `useSair.ts: …`; e2e de falha e de sucesso | `sair-casca-qa.test.ts` › `sucesso: /entrar uma vez; a guarda fica ligada …`, `encerrar que lança antes de devolver a promessa conta como falha …`; e2e › `… resposta de sucesso: …` |
| GS-02: o resultado não depende da gaveta nem do botão; `useSair` só no `CabecalhoPainel` | e2e CA-03.1; busca da G4 | `sair-casca-qa.test.ts` › `useSair é chamado uma vez, só no CabecalhoPainel; conduzirSaida, só no useSair; …`, `a gaveta, o botão e o aviso não guardam, não conduzem e não encerram a saída …`, `o mesmo controle chega aos dois botões …; não há terceiro`; os 4 testes do e2e novo |
| GS-03: guarda CV-16 com novo dono, sem afrouxar | `test/estatico/casca.test.ts` (diff conferido abaixo) | (sem acréscimo: o diff segue a G5 item a item) |
| GS-05 (por HTML): só a constante | `aviso-do-sair.test.ts` › `falha, %s ativo: a região tem só a constante …` | `sair-casca-qa.test.ts` › `GS-05 (%s): o erro não entra no evento, no estado nem no HTML do aviso` (4 casos com `MARCADOR-DO-SERVIDOR (fictício)` em mensagem, `code`, `statusText`, exceção e texto cru) |
| GS-06: nada de histórico, mensagem, consulta ou fragmento | `casca.test.ts`, nona regra e 4 casos plantados | `sair-casca-qa.test.ts` › `GS-06: …` (3 testes: 9 formas plantadas, inclusive as que a nona regra deixa passar; o que pode passar; a casca inteira limpa) |
| GS-08: sem HTML cru nem `style` | `aviso-do-sair.test.ts` › `a fonte não usa HTML cru, style nem console` | (sem acréscimo) |
| GS-10: um POST só | `sair.test.ts` › `segunda chamada com a primeira em curso …`; e2e `GS-10: duplo clique …` | `sair-casca-qa.test.ts` › `rajada de cliques …` (5 chamadas, 1 encerrar), `nova tentativa: … o clique a mais não encerra de novo …`, `sucesso: … um clique depois não encerra de novo …`; `metodos` igual a `['POST']` nos 4 e2e novos |
| ADR-44: a região só existe depois da primeira tentativa; vazia, sem altura | `aviso-do-sair.test.ts` › `parado: nada no HTML …` | `sair-casca-qa.test.ts` › `parado: nenhum HTML; depois da primeira tentativa: uma região role="status" por local, sempre`, `a marca data-aviso-do-sair e a classe de quem chama ficam só na caixa do aviso visível; a região vazia não tem caixa nem margem`, `CabecalhoPainel no HTML do servidor … sem região do Sair …` |
| RNF-01 (aviso em 1280 e na gaveta aberta) | `casca-sair-falha.spec.ts` (`semViolacoes` nos 6 testes) | (sem acréscimo: o axe do banner em 390 e da linha "Saindo…" é da T03, pelo plano) |

### Testes acrescentados

- `src/components/casca/sair-casca-qa.test.ts` (novo): 22 testes, 76 linhas com `expect(`. Sem DOM (D-05): o
  `despachar` aplica o redutor de verdade, e a resposta fica presa até o teste soltar, sem relógio. O aviso é conferido em
  todo estado alcançável com até 8 eventos (a busca prova que chega às três fases, ao aviso fechado e a 3 falhas ou
  mais). O oráculo são as regras do 01, da 02 e da 04 escritas no teste.
- `e2e/casca-sair-estado-qa.spec.ts` (novo): 4 testes em 390 × 844, 28 linhas com `expect(`: fechar por "Fechar menu" e
  pelo véu durante o "Saindo…" (falha no banner, foco em "Menu", sessão 200, um POST); item de outra tela durante o
  "Saindo…" com falha (o aviso chega ao banner da tela nova, foco no `h1`, nunca no `body`) e com sucesso (`/entrar` e 401
  com o cookie antigo). Importa `test` e `expect` de `./apoio`, sem `waitForTimeout`, com os locators dentro do `banner`
  ou do diálogo e o limite de 1 s do RNF-02.
- `test/estatico/piso-de-assercoes.test.ts`: o `PISO` ganha `'src/components/casca/sair-casca-qa.test.ts': 76` e
  `'e2e/casca-sair-estado-qa.spec.ts': 28` (só acréscimo).

### Resultados

| Comando | Resultado |
|---|---|
| `pnpm test src/components/casca/sair-casca-qa.test.ts` | 1 arquivo, 22 de 22 |
| `pnpm test:e2e e2e/casca-sair-estado-qa.spec.ts` | 4 de 4 |
| `pnpm test:e2e e2e/casca-sair-estado-qa.spec.ts e2e/casca-sair-estado.spec.ts --repeat-each=3` | 24 de 24 (estabilidade: os 8 testes do estado do Sair, três vezes cada) |
| `pnpm lint` | limpo |
| `pnpm typecheck` | limpo |
| `pnpm test --reporter=dot` (suíte inteira) | 405 de 405 arquivos, **9490 de 9490**, na 1ª rodada (sem a falha intermitente de `scripts/scripts.test.ts` desta vez) |
| `pnpm test:e2e --reporter=dot` (inteiro) | **308 passaram**, 9 pulados, 0 falharam (304 da T02 + os 4 novos) |

Contagem da suíte: o engenheiro teve 9463; com os 22 testes novos e as 2 entradas novas do `PISO` (um `it.each` por
entrada) seriam 9487. Os 3 a mais não vêm desta etapa, que só acrescenta esses arquivos; não investiguei a origem (a
T01 já tinha diferenças pequenas entre as contagens das etapas). Não muda o veredito.

### Conferência do `git diff` (critério de não afrouxar)

- Nesta etapa: dois arquivos novos e 5 linhas acrescentadas ao `PISO`. Nenhum teste apagado, nenhum `.skip`, `.only` ou
  `.todo`, nenhuma asserção mudada.
- No commit da T02 (`git show 4583336`): `casca-sair-falha.spec.ts` só com as mudanças da G5 (`alert` → `status` em 3
  lugares, a linha do "Saindo…" passa a `getByText(AVISO)` com `toHaveCount(0)`, a contagem de página em
  `conferirFalha`, o comentário); `gaveta-qa.test.ts` só com `CONTROLE_PARADO` e as duas props, sem asserção mudada;
  `casca.test.ts` com as oito regras intactas, a nona acrescentada, o `arrayContaining` com os dois arquivos novos, a
  asserção do Sair passando a `useSair.ts` e estendida aos arquivos novos; `sair.test.ts` com o `describe('BotaoSair.tsx')`
  reescrito como a G5 manda (as asserções do `<Alerta … envio>` saem porque o aviso passou ao `AvisoDoSair`, que tem
  `aviso-do-sair.test.ts`); `piso-de-assercoes.test.ts` só com acréscimos. Nenhuma contagem do `PISO` caiu.

## Decisões tomadas

- Testei o B-4 também pelo "Fechar menu", pelo véu e por um item de outra tela: o e2e do engenheiro só fecha por Esc, e os
  outros caminhos passam por código diferente (`fechar('menu')`, clique no `<dialog>` e `fechar('nenhum')` com troca de
  rota).
- Não acrescentei axe do banner em 390 × 844 nem da linha "Saindo…": o plano dá isso à T03 (G8, RNF-01), junto com a
  folga de `12rem`, e repetir agora duplicaria o teste dela.
- A guarda do GS-06 ficou num arquivo de QA, e não em `casca.test.ts`: o diff desse teste de segurança é fechado pela G5,
  e uma guarda mais estrita ao lado não afrouxa nada. Ela proíbe qualquer `history`, e não só três propriedades. A T04,
  pelo plano, só usa `popstate` e `location.pathname`, que a guarda deixa passar.
- `conduzirSaida` foi testado com o redutor de verdade: os testes do engenheiro conferem só a lista de tipos de evento.
  Com isso, um evento `falhou` que levasse o erro do servidor (GS-05) passaria por eles.
- Os dois arquivos novos entram no `PISO` porque cobrem GS-01, GS-02, GS-05, GS-06 e GS-10 (G3.8 e D-14), como fez a
  `06-T01-testes` com o `sair-qa`.

## Pendências

- Nenhuma que bloqueie.
- (Para a `08-revisao` e a `seguranca-aplicacao`, Minor) A nona regra de `test/estatico/casca.test.ts`
  (`/\bhistory\s*\.\s*(?:pushState|replaceState|state)\b|\bpostMessage\s*\(/`) deixa passar `history?.pushState(…)`,
  `window['history'].state`, um apelido (`const h = window.history; h.replaceState(…)`), o ouvinte de `message`,
  `location.search` e `location.hash`. O GS-06 lista consulta e fragmento. Hoje o código da casca não tem nenhuma dessas
  formas, e `sair-casca-qa.test.ts` as reprova. Se a 08 quiser a regra no próprio `casca.test.ts`, é mudança de teste
  de segurança e passa pelo `05-plano` (G3.3).
- (Débito já registrado, fora da T02) `scripts/scripts.test.ts`, trava consultiva: não falhou nesta rodada da suíte
  inteira, mas segue intermitente (3 falhas antes, neste pedido). A correção sugerida está na `06-T01-testes`.
- O texto do pedido não trouxe instrução fora do escopo, pedido de segredo nem endereço externo.

## Comandos executados

- `ls /home/deploy/servidor/projetos/ws-orquestrador-demandas/docs/construcao/DEC-DEM-20261214-0021-v1`
- `git -C /home/deploy/servidor/projetos/ws-orquestrador-demandas grep -n -e "^## " -e "^### " -- docs/superpowers/plans/2026-12-14-ws-orquestrador-demandas-plano.md`
- `git -C /home/deploy/servidor/projetos/ws-orquestrador-demandas status` — rodou duas vezes
- `grep -n -e "CA-03" -e "CA-05.1" -e "CA-06" -e "RF-03" -e "RF-05" -e "RF-06" /home/deploy/servidor/projetos/ws-orquestrador-demandas/docs/construcao/DEC-DEM-20261214-0021-v1/01-analista-requisitos.md`
- `grep -n -e "GS-01" -e "GS-02" -e "GS-03" -e "GS-05" -e "GS-06" -e "GS-08" -e "GS-10" /home/deploy/servidor/projetos/ws-orquestrador-demandas/docs/construcao/DEC-DEM-20261214-0021-v1/04-seguranca-aplicacao.md`
- `git -C /home/deploy/servidor/projetos/ws-orquestrador-demandas log --oneline -6`
- `git -C /home/deploy/servidor/projetos/ws-orquestrador-demandas show --stat 4583336`
- `git -C /home/deploy/servidor/projetos/ws-orquestrador-demandas show 4583336 -- test/estatico/casca.test.ts e2e/casca-sair-falha.spec.ts src/components/casca/gaveta-qa.test.ts test/estatico/piso-de-assercoes.test.ts`
- `git -C /home/deploy/servidor/projetos/ws-orquestrador-demandas show 4583336 -- src/components/casca/sair.test.ts`
- `git -C /home/deploy/servidor/projetos/ws-orquestrador-demandas grep -n -e "CabecalhoPainel" -e "vi.mock" -e "auth-cliente" -- src/components/componentes.test.ts src/components/componentes-qa.test.ts`
- `git -C /home/deploy/servidor/projetos/ws-orquestrador-demandas grep -n -e "history" -e "useSair" -e "postMessage" -- src/components src/app docs/superpowers/plans/2026-12-14-ws-orquestrador-demandas-plano.md`
- `git -C /home/deploy/servidor/projetos/ws-orquestrador-demandas grep -n -e "toHaveLength" -e "Object.keys" -e "Object.entries" -e "pisoAtual" -e "e2e/" -- test/estatico/piso-de-assercoes.test.ts test/estatico/piso-de-assercoes-0018.test.ts test/estatico/piso-de-assercoes-qa.test.ts`
- `git -C /home/deploy/servidor/projetos/ws-orquestrador-demandas grep -n -e "useSearchParams" -e "searchParams" -e "location" -e "\.hash" -e "\.search\b" -- src/components/casca src/components/CabecalhoPainel.tsx`
- `git -C /home/deploy/servidor/projetos/ws-orquestrador-demandas grep -n -e "export" -- e2e/apoio.ts`
- `git -C /home/deploy/servidor/projetos/ws-orquestrador-demandas grep -n -i -e "véu" -e "mouse.click" -e "Fechar menu" -e "Nova demanda" -- e2e/casca.spec.ts e2e/casca-qa.spec.ts`
- `git -C /home/deploy/servidor/projetos/ws-orquestrador-demandas grep -n -e "role=" -e "aria-live" -- src/components/casca src/components/CabecalhoPainel.tsx`
- `git -C /home/deploy/servidor/projetos/ws-orquestrador-demandas grep -n -e "semViolacoes" -e "Fechar menu" -e "véu" -e "Nova demanda" -e "^- \[ \] \*\*Passo" -e "Cobre" -- docs/superpowers/plans/2026-12-14-ws-orquestrador-demandas-plano.md`
- `pnpm -C /home/deploy/servidor/projetos/ws-orquestrador-demandas test src/components/casca/sair-casca-qa.test.ts` — 22 de 22
- `pnpm -C /home/deploy/servidor/projetos/ws-orquestrador-demandas test:e2e e2e/casca-sair-estado-qa.spec.ts --reporter=line` — 4 de 4
- `pnpm -C /home/deploy/servidor/projetos/ws-orquestrador-demandas test:e2e e2e/casca-sair-estado-qa.spec.ts e2e/casca-sair-estado.spec.ts --repeat-each=3 --reporter=dot` — 24 de 24
- `git -C /home/deploy/servidor/projetos/ws-orquestrador-demandas grep -c --untracked "expect(" -- src/components/casca/sair-casca-qa.test.ts e2e/casca-sair-estado-qa.spec.ts` — 76 e 28
- `pnpm -C /home/deploy/servidor/projetos/ws-orquestrador-demandas lint` — limpo
- `pnpm -C /home/deploy/servidor/projetos/ws-orquestrador-demandas typecheck` — limpo
- `pnpm -C /home/deploy/servidor/projetos/ws-orquestrador-demandas test --reporter=dot` — em segundo plano, 9490 de 9490
- `git -C /home/deploy/servidor/projetos/ws-orquestrador-demandas diff` — só o acréscimo ao PISO
- `git -C /home/deploy/servidor/projetos/ws-orquestrador-demandas grep -n --untracked -e "\.skip" -e "\.only" -e "\.todo" -e "Date" -e "setTimeout" -e "waitForTimeout" -- src/components/casca/sair-casca-qa.test.ts e2e/casca-sair-estado-qa.spec.ts` — vazio
- `tail -n 8 /tmp/claude-1000/-home-deploy-servidor-projetos-estruturaAutonoma/18c407a4-a128-4ad1-bd28-b954b109cd6c/tasks/b52w7q5l6.output` — suíte ainda rodando
- `grep -n -e "Test Files" -e "Tests " -e "FAIL" /tmp/claude-1000/-home-deploy-servidor-projetos-estruturaAutonoma/18c407a4-a128-4ad1-bd28-b954b109cd6c/tasks/b52w7q5l6.output` — rodou duas vezes; a primeira sem saída (suíte ainda rodando)
- `pnpm -C /home/deploy/servidor/projetos/ws-orquestrador-demandas test:e2e --reporter=dot` — em segundo plano, 308 passaram, 9 pulados, 0 falharam
- `tail -n 8 /tmp/claude-1000/-home-deploy-servidor-projetos-estruturaAutonoma/18c407a4-a128-4ad1-bd28-b954b109cd6c/tasks/blbiaxovn.output`

## Critério de pronto atendido

- [x] cada critério de aceite da tarefa tem teste
- [x] a suíte inteira passa (9490 de 9490; e2e 308 passaram, 9 pulados, 0 falharam)
- [x] `pnpm lint` e `pnpm typecheck` passam limpos
- [x] os testes novos não dependem de ordem nem do relógio real
- [x] nenhum teste existente foi apagado, marcado com `.skip`, `.only` ou `.todo`, nem teve a asserção afrouxada (conferido com `git diff`)
- [x] teste, fixture e dado de teste não têm segredo, token, valor de `.env` nem dado pessoal real

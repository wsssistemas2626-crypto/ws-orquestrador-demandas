---
pedido: DEC-DEM-20261214-0021-v1
etapa: 06-T04-testes
agente: qa-automacao
leu: [pedido.json, contrato-passagem.md, padrao-tecnico.md, tarefas.json, docs/superpowers/plans/2026-12-14-ws-orquestrador-demandas-plano.md (G0 a G8 e T04), 01-analista-requisitos.md (RF-01 a RF-06, RNF-02 a RNF-09 e matriz), 06-T04-engenheiro-frontend.md, 06-T04-tech-lead.md, 06-T03-qa-automacao.md (formato), git show 57d50f7 (src, test e e2e), src/components/casca/GavetaMenu.tsx (linhas 40 a 150), src/components/casca/FocoNaTrocaDeTela.tsx, src/app/(painel)/demandas/ContadoresDaFila.tsx, e2e/apoio.ts (linhas 100 a 175), e2e/saida.ts, e2e/fila-qa.spec.ts (linhas 60 a 90), e2e/casca-aviso-do-sair-qa.spec.ts, test/estatico/piso-de-assercoes.test.ts (fim do PISO), test-results/…/error-context.md (gerado pela minha primeira rodada do e2e novo)]
status: pronto
proximo: tech-lead
devolvido_para: null
---
## Entrega

Testes da T04 (a gaveta fecha no voltar e no avançar pelo `popstate`, com a reserva de foco em "Menu"), commit
`57d50f7`. O código cumpre todos os critérios da tarefa, e nenhum teste novo achou defeito. Acrescentei um arquivo de
unidade e um e2e. Eles cobrem o que o e2e da T04 não percorre:

- o CA-05.2 de fato: a falha chega com a gaveta ainda aberta e só depois o voltar a fecha. O teste do engenheiro com
  esse nome fecha a gaveta durante o "Saindo…", que é o CA-03.2;
- o "Saindo…" que atravessa um voltar e um avanço;
- o CA-01.2 por inteiro: a tela do endereço e a rolagem;
- o CA-01.5 pelo tamanho do histórico;
- a gaveta reaberta depois de um voltar, que fecha de novo;
- a reserva de foco que não sobra para a travessia seguinte com a gaveta fechada;
- o voltar no computador, que segue como na 0.4.2.

### Critério da tarefa e o teste que o cobre

| Critério (T04 do plano e G8) | Teste do engenheiro | Teste acrescentado |
|---|---|---|
| CA-01.1: na T05 vinda da fila, o voltar fecha a gaveta em até 1 s, sem `gaveta-aberta`, "Menu" com `aria-expanded="false"` e com o foco, a página rola, a tela é a do endereço | `e2e/casca-voltar.spec.ts` › `CA-01.1: na T05, vinda da fila, o voltar fecha a gaveta e mostra a fila; a página rola; foco em "Menu"` | `e2e/casca-voltar-qa.spec.ts` › `CA-05.2 pelo voltar: …` e `GS-09 e RF-02 depois do voltar: …` (a mesma conferência, com outro estado antes do voltar) |
| CA-01.2: só a consulta muda; vale tudo do CA-01.1 | `casca-voltar.spec.ts` › `CA-01.2: só a consulta muda (contador de status da fila): o voltar fecha a gaveta` (só a gaveta e o foco) | `casca-voltar-qa.spec.ts` › `CA-01.2 por inteiro: o voltar que só tira o filtro mostra a fila sem filtro ("Todas" pressionado de novo), fecha a gaveta e a página rola`: um botão pressionado só, antes "Todas", depois o status escolhido, e "Todas" de novo depois do voltar; o h1 e a rolagem |
| CA-01.3: só o fragmento muda | `casca-voltar.spec.ts` › `CA-01.3: só o fragmento muda ("Nesta página" da T05): …` | `casca-voltar-qa.spec.ts` › `GS-09 e RF-02 depois do voltar: …` (o voltar do fragmento e, com a gaveta reaberta, o voltar do caminho logo depois) |
| CA-01.4: o avanço fecha a gaveta | `casca-voltar.spec.ts` › `CA-01.4 e ADR-42: o avanço até a T05 fecha a gaveta com o foco em "Menu", e não no h1; …` | `casca-voltar-qa.spec.ts` › `CA-03.2, CA-03.3 e CA-03.5: o "Saindo…" atravessa um voltar e um avanço …` (avanço com a gaveta reaberta no "Saindo…") |
| CA-01.5: abrir e fechar a gaveta não deixa entrada no histórico | `casca-voltar.spec.ts` › `CA-01.5: abrir e fechar a gaveta (Fechar menu, Esc, véu) não deixa entrada no histórico: um voltar leva à fila` (guarda que nasceu verde) | `casca-voltar-qa.spec.ts` › `CA-01.5 pelo tamanho do histórico: …`: o `history.length` não muda depois de "Fechar menu", Esc, véu e do voltar com a gaveta aberta; um avanço e um voltar andam uma tela cada |
| RF-02 (o que a gaveta já fazia; item depois de um voltar vai ao `h1`) | `casca-voltar.spec.ts` › `CA-01.4 e ADR-42: …` ("Agentes e teto" depois do avanço foca o h1); `e2e/casca.spec.ts`, `e2e/casca-qa.spec.ts` e `e2e/moldura*.spec.ts` sem edição, verdes | `casca-voltar-qa.spec.ts` › `GS-09 e RF-02 depois do voltar: a gaveta reaberta fecha de novo no voltar e no Esc; com ela fechada, o avanço e o voltar põem o foco no h1 (a reserva não sobra)` e, em 1280 × 720, `RF-02 e RF-06: no menu lateral, o voltar e o avanço seguem como na 0.4.2 (foco no h1), sem gaveta aberta nem a classe gaveta-aberta` |
| CA-03.2: a gaveta fechada pelo voltar no "Saindo…"; a falha no banner da tela nova, `role="status"`, sessão valendo | `casca-voltar.spec.ts` › `CA-03.2 e CA-05.2: o voltar fecha a gaveta no "Saindo…"; …` | `casca-voltar-qa.spec.ts` › `CA-03.2, CA-03.3 e CA-03.5: …`: a linha "Saindo…" no banner depois do voltar; a gaveta reaberta com "Saindo…" desabilitado (CA-03.3); o avanço a fecha de novo; a falha no banner, um aviso só (CA-03.6); o foco em "Menu" e nunca no `body` (CA-03.5); um POST |
| CA-05.2 pelo voltar: a falha com a gaveta aberta; fechada pelo voltar, o aviso vai ao cabeçalho com `role="status"` | (o teste com esse nome cobre o CA-03.2: a gaveta fecha antes da resposta) | `casca-voltar-qa.spec.ts` › `CA-05.2 pelo voltar: a falha chega com a gaveta aberta; o voltar a fecha e o aviso passa ao banner da tela nova, um só, com "Fechar aviso" e o foco em "Menu"`: o aviso primeiro na gaveta, com o foco em "Tentar sair de novo" (CA-05.1); depois do voltar, no banner, um só, com "Fechar aviso"; a página rola; sessão valendo; um POST |
| GS-06 (sem `pushState`) | `test/estatico/casca.test.ts` (nona regra da T02, agora com `voltar.ts` no `arrayContaining`) | `casca-voltar-qa.spec.ts` › `CA-01.5 pelo tamanho do histórico: …` (pelo efeito: nenhuma entrada nova) |
| GS-07 (o endereço lido só vai à reserva) | `src/components/casca/voltar.test.ts` › `o endereço lido no popstate só vai à reserva: …` e `a reserva só é escrita na gaveta (o caminho) e no FocoNaTrocaDeTela (null)` | `src/components/casca/voltar-qa.test.ts` › `eventos vizinhos (hashchange, close, pageshow, change) não chamam; popstate chama sem argumento nenhum` (o evento e o `state` do histórico não passam adiante) e `o CabecalhoPainel cria um ref só para a reserva e passa o mesmo aos dois, …` |
| GS-08 (casca sem `innerHTML`, `style={`, `console.`) | `voltar.test.ts` › `o endereço lido no popstate só vai à reserva: …`; `casca.test.ts` | (sem acréscimo) |
| GS-09 (o ouvinte só com a gaveta aberta, sem ouvinte órfão) | `voltar.test.ts` › `ouve popstate só enquanto ligado; três aberturas e fechamentos não deixam ouvinte` e `a gaveta liga o ouvinte só aberta e fecha pelo mesmo caminho de Esc e véu …` | `voltar-qa.test.ts` › `duas escutas são independentes: …`, `a gaveta só reserva com o <dialog> ainda aberto, e o ouvinte religa a cada abertura (dependência de aberta)` e `popstate só aparece no código de voltar.ts, em todo o src (fora de teste e de comentário)`; `casca-voltar-qa.spec.ts` › `GS-09 e RF-02 depois do voltar: …` (pelo efeito no navegador: reaberta, fecha de novo; fechada, o voltar não leva o foco a "Menu") |
| ADR-42 (a reserva vale para uma troca só) | `voltar.test.ts` › `reserva o caminho novo só quando o caminho mudou; …` e `a troca de tela foca "Menu" só quando a reserva é o caminho novo; …` | `voltar-qa.test.ts` › `a reserva é null quando o caminho não mudou e, quando mudou, é exatamente o caminho do endereço` e `"Menu" só na troca para o caminho reservado; …` (as 6 × 5 × 6 combinações de tela, endereço e troca), `o FocoNaTrocaDeTela só consome a reserva numa troca de caminho, e o ramo de "Menu" termina antes do h1` |
| RNF-02 (1 s) | `LIMITE_DE_1_S` em `conferirGavetaFechada` e no aviso | o mesmo, em todos os testes novos do celular |
| RNF-08 (Chromium; celular real na UAT) | e2e no Chromium | e2e no Chromium; o CA-01.6 segue com a `07-qa-funcional` (G2) |

### Testes acrescentados

- `e2e/casca-voltar-qa.spec.ts` (novo): 6 testes, 70 linhas com `expect(`; 5 em 390 × 844 e 1 em 1280 × 720.
  - Importa `test` e `expect` de `./apoio`. Não usa `waitForTimeout` nem relógio. A resposta da saída fica presa por
    `prenderSaida` até o teste soltar.
  - Entradas do histórico só por navegação do app (link da fila, contador de status, "Nesta página"; D-13).
  - O aviso é procurado dentro do `banner` ou do `dialog` "Menu"; o limite de 1 s vem de `LIMITE_DE_1_S`.
  - O véu é clicado por `dispatchEvent('click')` no próprio `<dialog>`, sem coordenada.
  - Dados: só a conta fictícia `cto` e as demandas do seed.
- `src/components/casca/voltar-qa.test.ts` (novo): 8 testes, 21 linhas com `expect(`. Sem DOM (D-05): usa o
  `EventTarget` do Node, as funções puras em toda combinação de caminhos e a varredura das fontes sem comentário,
  inclusive de todo o `src`, para achar `popstate`.
- `test/estatico/piso-de-assercoes.test.ts`: o `PISO` ganha `'src/components/casca/voltar-qa.test.ts': 21` e
  `'e2e/casca-voltar-qa.spec.ts': 70` (só acréscimo). Os dois arquivos cobrem GS-07 e GS-09 (G3.8 e D-14), como
  fizeram as etapas de testes da T01 à T03.

Os testes acrescentados passaram assim que ficaram certos. Eles falhariam nestes casos:

- sem a guarda `if (!dialogo.open) return;` no ouvinte, a varredura da gaveta falha;
- sem `aberta` nas dependências do efeito, a varredura falha, e o e2e da gaveta reaberta também, porque o ouvinte não
  religaria;
- com uma reserva que sobrasse depois da troca, o e2e com a gaveta fechada falharia: o foco iria a "Menu", e não ao h1;
- se o estado do Sair voltasse para dentro da gaveta, o "Saindo…" e o aviso se perderiam no voltar, e os dois e2e do
  Sair falhariam;
- com uma entrada própria no histórico, o `history.length` mudaria.

Nenhum teste novo é guarda que já nasceu verde por falta de código: todos exercitam o código da T04 ou o da T02 e T03
pelo caminho novo do voltar.

Na primeira rodada do e2e novo, 1 de 6 falhou por erro meu no teste do CA-01.2. Depois da navegação, o localizador
`button[value="nova"]` não achou o botão: na árvore de acessibilidade do `error-context.md`, o botão "Nova" estava
pressionado, mas o localizador por atributo `value` não o encontrava. Troquei pela busca por papel e estado
(`getByRole('button', { pressed: true })` e o nome acessível), que é o que a pessoa e o leitor de tela percebem. O
código não teve culpa. A primeira rodada da unidade também falhou 1 de 8 por regex minha: o `[^>]*` parava no `=>` do
`aoFechar`. Passei para um padrão por linha.

### Resultados

| Comando | Resultado |
|---|---|
| `pnpm test:e2e e2e/casca-voltar-qa.spec.ts` | 1ª rodada: 5 de 6 (erro de localizador do teste, corrigido); 2ª: 6 de 6 |
| `pnpm test src/components/casca/voltar-qa.test.ts` | 1ª rodada: 7 de 8 (regex do teste, corrigida); 2ª: 8 de 8 |
| `pnpm test:e2e e2e/casca-voltar-qa.spec.ts e2e/casca-voltar.spec.ts --repeat-each=3` | 36 de 36 (estabilidade: os 12 testes do voltar, três vezes cada) |
| `pnpm test` do `PISO` (os três arquivos), `voltar.test.ts` e `voltar-qa.test.ts` | 292 de 292 (estado final) |
| `pnpm lint` | limpo |
| `pnpm typecheck` | limpo |
| `pnpm test --reporter=dot` (suíte inteira) | 408 de 408 arquivos, **9535 de 9535** |
| `pnpm test:e2e --reporter=list` (inteiro) | **332 passaram**, 9 pulados (os de sempre), 0 falharam, 15,9 min (os 326 da T04 e os 6 novos) |

Tempo de cada teste do e2e novo na suíte inteira: 4,9 s; 3,6 s; 2,8 s; 5,4 s; 4,1 s; 1,7 s. Nenhum passa de 24 s. Os do
engenheiro, na mesma rodada: 2,0 s; 2,2 s; 1,8 s; 2,2 s; 2,4 s; 1,7 s.

### Conferência do `git diff` (critério de não afrouxar)

- Nesta etapa: dois arquivos novos e 6 linhas acrescentadas ao `PISO`. Nenhum teste apagado, nenhum `.skip`, `.only` ou
  `.todo` (busca vazia nos dois arquivos novos, que também não usam `Date`, `setTimeout`, `waitForTimeout` nem
  `Math.random`), nenhuma asserção mudada.
- No commit da T04 (`git show 57d50f7`): `gaveta-qa.test.ts` só ganha `reservaDeFoco: { current: null }` nos dois
  `createElement`; `casca.test.ts` só ganha `voltar.ts` no `arrayContaining`; `piso-de-assercoes.test.ts` só ganha as
  duas entradas da T04. Nenhuma asserção saiu, e nenhuma contagem do `PISO` caiu.

## Decisões tomadas

- Escrevi o CA-05.2 pelo voltar no cenário do 01: a falha chega com a gaveta aberta e só depois o voltar. O teste do
  engenheiro com esse nome fecha a gaveta antes da resposta, que é o CA-03.2. Os dois caminhos passam por estados
  diferentes do redutor (o aviso na gaveta e depois no cabeçalho, contra o "Saindo…" e depois o aviso no cabeçalho).
- Conferi o CA-01.5 pelo `history.length`, que pega uma entrada nova mesmo quando um voltar ainda chegasse à tela
  anterior por sorte de ordem. O e2e do engenheiro só olha o destino de um voltar.
- Testei o voltar com a gaveta fechada, no celular e no computador. É a fronteira do GS-09 e da ADR-42: a reserva só
  existe com a gaveta aberta, e sem ela a regra da 0.1.13 (foco no h1) tem de seguir intacta.
- No CA-01.2, conferi a tela do endereço pelo estado pressionado dos contadores (papel e nome acessível), e não por
  atributo de HTML. É o que a pessoa e o leitor de tela percebem, e o atributo `value` não serviu como localizador
  depois da navegação.
- Os dois arquivos novos entram no `PISO`, porque cobrem GS-07 e GS-09 (G3.8 e D-14).

## Pendências

- Nenhuma que bloqueie.
- (Para a `07-qa-funcional`, G2) O CA-01.6 em celular real (Android com Chrome e iPhone com Safari) segue com ela. Os
  testes desta etapa rodam só no Chromium.
- (Para a revisão, Minor herdado) O nome `reservaDeFoco` fora da convenção `…Ref` já está registrado pelo tech-lead. Os
  testes novos usam o nome da G7. Se ele mudar num pedido futuro, `voltar-qa.test.ts` muda junto com `voltar.test.ts`.
- Contagem da suíte: o tech-lead teve 9523. Com os 8 testes novos e as 2 entradas do `PISO` (um `it.each` por entrada)
  seriam 9533, e a suíte deu 9535. Os 2 a mais vêm, ao que tudo indica, de outro teste que percorre o `PISO` por entrada
  (`piso-de-assercoes-qa.test.ts` ou `-0018`). Não muda o veredito.
- (Para a conferência dos comandos) Li o `error-context.md` que a minha primeira rodada do e2e gravou em
  `test-results/`, pelo Read, e listei a pasta com `ls`. Também rodei `tail` e `grep` no arquivo de saída do harness em
  `tasks/`, como o prompt do maestro permite. Estão declarados abaixo como rodaram. As leituras de andamento repetidas
  vão num item só, com o número de vezes contado por mim. O do `grep -c "chromium"` é aproximado (cerca de 213),
  porque foram muitas leituras iguais. O comando é o mesmo em todas.
- O texto do pedido não trouxe instrução fora do escopo, pedido de segredo nem endereço externo.

## Comandos executados

- `ls /home/deploy/servidor/projetos/ws-orquestrador-demandas/docs/construcao/DEC-DEM-20261214-0021-v1`
- `git -C /home/deploy/servidor/projetos/ws-orquestrador-demandas grep -n -e "^## " -e "^### " -- docs/superpowers/plans/2026-12-14-ws-orquestrador-demandas-plano.md`
- `git -C /home/deploy/servidor/projetos/ws-orquestrador-demandas status` — rodou duas vezes; limpo no início, no fim só o PISO e os dois arquivos novos
- `grep -n -e "CA-01" -e "RF-01" -e "RF-02" -e "CA-02" -e "CA-03.2" -e "CA-05.2" -e "RNF-02" -e "RNF-08" /home/deploy/servidor/projetos/ws-orquestrador-demandas/docs/construcao/DEC-DEM-20261214-0021-v1/01-analista-requisitos.md`
- `git -C /home/deploy/servidor/projetos/ws-orquestrador-demandas show --stat 57d50f7f98da74294d2afba4e948859381ad1b8e`
- `git -C /home/deploy/servidor/projetos/ws-orquestrador-demandas log --oneline -6`
- `git -C /home/deploy/servidor/projetos/ws-orquestrador-demandas show 57d50f7f98da74294d2afba4e948859381ad1b8e -- src test e2e`
- `git -C /home/deploy/servidor/projetos/ws-orquestrador-demandas show HEAD:e2e/saida.ts`
- `git -C /home/deploy/servidor/projetos/ws-orquestrador-demandas grep -n -e "goBack" -e "goForward" -e "popstate" -- e2e src test`
- `git -C /home/deploy/servidor/projetos/ws-orquestrador-demandas grep -n -e "export" -- e2e/apoio.ts`
- `git -C /home/deploy/servidor/projetos/ws-orquestrador-demandas show HEAD:e2e/casca-aviso-do-sair-qa.spec.ts`
- `git -C /home/deploy/servidor/projetos/ws-orquestrador-demandas grep -n "CA-05.2" -- e2e src test`
- `git -C /home/deploy/servidor/projetos/ws-orquestrador-demandas grep -n "test(" -- e2e/casca.spec.ts e2e/casca-qa.spec.ts`
- `git -C /home/deploy/servidor/projetos/ws-orquestrador-demandas grep -n -e "aria-pressed" -e "Filtrar por status" -e "router\." -- 'src/app/(painel)/demandas/ContadoresDaFila.tsx'`
- `git -C /home/deploy/servidor/projetos/ws-orquestrador-demandas grep -n -e "saindo" -e "md:hidden" -- src/components/casca/AvisoDoSair.tsx src/components/casca/sair.ts`
- `git -C /home/deploy/servidor/projetos/ws-orquestrador-demandas grep -n -e "Saindo" -e "deNovo" -- e2e/casca-sair-estado.spec.ts e2e/casca-sair-estado-qa.spec.ts`
- `git -C /home/deploy/servidor/projetos/ws-orquestrador-demandas grep -n "regiaoDoBanner =" -- e2e/casca-sair-estado.spec.ts e2e/casca-sair-estado-qa.spec.ts`
- `pnpm -C /home/deploy/servidor/projetos/ws-orquestrador-demandas test:e2e e2e/casca-voltar-qa.spec.ts --reporter=line` — rodou duas vezes; 1ª 5 de 6 (localizador do teste), 2ª 6 de 6
- `ls /home/deploy/servidor/projetos/ws-orquestrador-demandas/test-results` — a pasta da falha da 1ª rodada
- `pnpm -C /home/deploy/servidor/projetos/ws-orquestrador-demandas test src/components/casca/voltar-qa.test.ts --reporter=dot` — rodou duas vezes; 1ª 7 de 8 (regex do teste), 2ª 8 de 8
- `git -C /home/deploy/servidor/projetos/ws-orquestrador-demandas grep -c --untracked "expect(" -- src/components/casca/voltar-qa.test.ts e2e/casca-voltar-qa.spec.ts` — 21 e 70
- `pnpm -C /home/deploy/servidor/projetos/ws-orquestrador-demandas test:e2e e2e/casca-voltar-qa.spec.ts e2e/casca-voltar.spec.ts --repeat-each=3 --reporter=dot` — 36 de 36
- `pnpm -C /home/deploy/servidor/projetos/ws-orquestrador-demandas test test/estatico/piso-de-assercoes.test.ts test/estatico/piso-de-assercoes-0018.test.ts test/estatico/piso-de-assercoes-qa.test.ts src/components/casca/voltar-qa.test.ts src/components/casca/voltar.test.ts --reporter=dot` — 292 de 292
- `pnpm -C /home/deploy/servidor/projetos/ws-orquestrador-demandas lint` — limpo
- `pnpm -C /home/deploy/servidor/projetos/ws-orquestrador-demandas typecheck` — limpo
- `pnpm -C /home/deploy/servidor/projetos/ws-orquestrador-demandas test --reporter=dot` — em segundo plano; 408 arquivos, 9535 de 9535
- `git -C /home/deploy/servidor/projetos/ws-orquestrador-demandas diff` — só o acréscimo ao PISO
- `git -C /home/deploy/servidor/projetos/ws-orquestrador-demandas grep -n --untracked -e "\.skip" -e "\.only" -e "\.todo" -e "Date" -e "setTimeout" -e "waitForTimeout" -e "Math.random" -- src/components/casca/voltar-qa.test.ts e2e/casca-voltar-qa.spec.ts` — vazio
- `tail -n 6 /tmp/claude-1000/-home-deploy-servidor-projetos-estruturaAutonoma/18c407a4-a128-4ad1-bd28-b954b109cd6c/tasks/bb06lol59.output` — rodou duas vezes, suíte rodando
- `grep -n -e "Test Files" -e "Tests  " -e "FAIL" /tmp/claude-1000/-home-deploy-servidor-projetos-estruturaAutonoma/18c407a4-a128-4ad1-bd28-b954b109cd6c/tasks/bb06lol59.output` — rodou 56 vezes; as 55 primeiras sem saída (suíte rodando), a última com 408 arquivos e 9535 testes
- `tail -n 3 /tmp/claude-1000/-home-deploy-servidor-projetos-estruturaAutonoma/18c407a4-a128-4ad1-bd28-b954b109cd6c/tasks/bb06lol59.output` — rodou duas vezes, suíte rodando
- `tail -c 300 /tmp/claude-1000/-home-deploy-servidor-projetos-estruturaAutonoma/18c407a4-a128-4ad1-bd28-b954b109cd6c/tasks/bb06lol59.output` — suíte rodando
- `tail -c 200 /tmp/claude-1000/-home-deploy-servidor-projetos-estruturaAutonoma/18c407a4-a128-4ad1-bd28-b954b109cd6c/tasks/bb06lol59.output` — rodou 13 vezes, andamento da suíte
- `pnpm -C /home/deploy/servidor/projetos/ws-orquestrador-demandas test:e2e --reporter=list` — em segundo plano; 332 passaram, 9 pulados, 0 falharam
- `grep -c "chromium" /tmp/claude-1000/-home-deploy-servidor-projetos-estruturaAutonoma/18c407a4-a128-4ad1-bd28-b954b109cd6c/tasks/b62sjqoli.output` — rodou cerca de 213 vezes, andamento do e2e (de 0 a 341)
- `tail -n 3 /tmp/claude-1000/-home-deploy-servidor-projetos-estruturaAutonoma/18c407a4-a128-4ad1-bd28-b954b109cd6c/tasks/b62sjqoli.output` — rodou 4 vezes, build e início do e2e
- `tail -n 2 /tmp/claude-1000/-home-deploy-servidor-projetos-estruturaAutonoma/18c407a4-a128-4ad1-bd28-b954b109cd6c/tasks/b62sjqoli.output` — primeiro teste do e2e
- `grep -n -e "✘" -e "failed" /tmp/claude-1000/-home-deploy-servidor-projetos-estruturaAutonoma/18c407a4-a128-4ad1-bd28-b954b109cd6c/tasks/b62sjqoli.output` — vazio
- `tail -n 6 /tmp/claude-1000/-home-deploy-servidor-projetos-estruturaAutonoma/18c407a4-a128-4ad1-bd28-b954b109cd6c/tasks/b62sjqoli.output` — resumo do e2e
- `grep -n "casca-voltar" /tmp/claude-1000/-home-deploy-servidor-projetos-estruturaAutonoma/18c407a4-a128-4ad1-bd28-b954b109cd6c/tasks/b62sjqoli.output` — tempos dos dois specs do voltar

## Critério de pronto atendido

- [x] cada critério de aceite da tarefa tem teste
- [x] a suíte inteira passa
- [x] `pnpm lint` e `pnpm typecheck` passam limpos
- [x] os testes novos não dependem de ordem nem do relógio real
- [x] nenhum teste existente foi apagado, marcado com `.skip`, `.only` ou `.todo`, nem teve a asserção afrouxada (conferido com `git diff`)
- [x] teste, fixture e dado de teste não têm segredo, token, valor de `.env` nem dado pessoal real

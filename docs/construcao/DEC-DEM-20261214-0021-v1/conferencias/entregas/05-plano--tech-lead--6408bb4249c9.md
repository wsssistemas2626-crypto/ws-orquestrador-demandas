---
pedido: DEC-DEM-20261214-0021-v1
etapa: 05-plano
agente: tech-lead
leu: [pedido.json, docs/superpowers/specs/2026-12-14-ws-orquestrador-demandas-gaveta-sair-textos-design.md, parada-P1.md, 01-analista-requisitos.md, 02-arquiteto-solucoes.md, 03-ux-ui-design.md, 04-seguranca-aplicacao.md, padrao-tecnico.md, contrato-passagem.md, .claude/agents/engenheiro-frontend.md e engenheiro-backend.md (seção do /construir, na estruturaAutonoma), docs/superpowers/plans/2026-11-13-ws-orquestrador-demandas-sobras-plano.md (formato), src/components/CabecalhoPainel.tsx, src/components/casca/GavetaMenu.tsx, src/components/casca/BotaoSair.tsx, src/components/casca/sair.ts, src/components/casca/sair.test.ts, src/components/casca/FocoNaTrocaDeTela.tsx, src/components/casca/gaveta-qa.test.ts, src/components/Botao.tsx, src/components/Alerta.tsx, src/lib/auth-cliente.ts, src/lib/auth-cliente.test.ts, src/modules/pacotes-decisao/decidir.ts (linhas 40-69), src/modules/pedido-construcao/conferir.ts (linhas 28-57), src/components/dados-do-pedido.ts (linhas 1-70), src/components/dados-do-pedido.test.ts (linhas 1-70 e 130-209), src/components/dados-das-etapas.ts (linhas 94-105), src/components/dados-da-demanda.ts (linhas 25-44), src/components/dados-da-demanda.test.ts (linhas 50-89), src/components/dados-da-decisao-vigencia-qa.test.ts (linhas 40-79), src/components/componentes.test.ts (linhas 384-423), src/components/componentes-qa.test.ts (linhas 205-254), src/app/globals.css (linhas 50-149), test/estatico/casca.test.ts, test/estatico/casca-qa.test.ts, test/estatico/contraste-tokens.test.ts (linhas 25-58), test/estatico/piso-de-assercoes.test.ts (linhas 1-12 e 255-282), vitest.config.ts, playwright.config.ts, e2e/apoio.ts, e2e/axe-todas.spec.ts, e2e/casca-sair-falha.spec.ts, e2e/casca-qa.spec.ts (linhas 14-73), e2e/moldura.spec.ts, e2e/moldura-publica.spec.ts (linhas 1-60), package.json, buscas por git grep listadas em Comandos executados]
status: pronto
proximo: engenheiro-frontend
devolvido_para: null
---
## Entrega

Plano: `docs/superpowers/plans/2026-12-14-ws-orquestrador-demandas-plano.md`, no formato da writing-plans (cabeçalho,
restrições globais G0 a G8, seis tarefas com arquivos, interfaces e passos TDD com o código). Lista de tarefas:
`docs/construcao/DEC-DEM-20261214-0021-v1/tarefas.json`. `construir.mjs tarefas` respondeu `ok: true`, sem erros.
Base `main` em `7053565` (0.4.2); sai **0.5.0**.

### Fases e tarefas

| Fase | Tarefa | Engenheiro | Risco | O que faz | Cobre |
|---|---|---|---|---|---|
| 1. Estado do Sair (B-4) | T01 | frontend | baixo | Redutor puro `proximoEstadoDoSair`, derivados (`rotuloDoBotao`, `conteudoDaRegiao`, `destinoAoFecharAviso`…) e `TEXTOS_SAIR` da 03 (T-03), em `sair.ts`, com a tabela de transição em teste | RF-03 e RF-04 (regra), RF-08 (T-03), GS-01, GS-10, GS-11 |
| 1 | T02 | frontend | **alto** | `useSair` (o único lugar com `signOut` e `/entrar`) e `conduzirSaida`; `BotaoSair` só de apresentação; `AvisoDoSair` com `role="status"` por local e texto só no local ativo; `CabecalhoPainel` dono do estado; guarda CV-16 (`casca.test.ts`) com o dono novo e a nona regra; e2e do B-4 | RF-03, RF-05, RF-06, GS-01, GS-02, GS-03, GS-05, GS-06, GS-08, GS-10 |
| 1 | T03 | frontend | baixo | "Fechar aviso" (44 × 44, fora da região), destino do foco, `.superficie-clara` e folga de `12rem` por `:has()`, pares de contraste; e2e do aviso nos três estados, do marcador do servidor e da segunda falha | RF-04, RF-05 (CA-05.2), RF-06 (CA-06.3), GS-05, GS-11, RNF-01 a RNF-03 |
| 2. Gaveta e voltar (R-03) | T04 | frontend | baixo | `popstate` só com a gaveta aberta, pelo mesmo fechamento de Esc e véu; reserva de foco consumida pelo `FocoNaTrocaDeTela`; e2e de caminho, consulta, fragmento, avanço, sem entrada órfã e do Sair com o voltar | RF-01, RF-02, CA-03.2, GS-07, GS-09 |
| 3. Textos (ORQ-25) | T05 | frontend | medio | Literais de T-01, T-02 e T-04 a T-11 nas constantes de hoje; teste que lê a própria 03 (seções 7, 8.1 e 8.2) por igualdade exata; 409 sem id nem nome; 429 num ramo só; alcance do C-28 | RF-07, RF-08, RNF-04, RNF-05, GS-12 a GS-15 |
| 4. Acessibilidade e versão | T06 | frontend | baixo | axe com a gaveta aberta em T04 a T12 e no 404 (390 × 844), 404 com a gaveta fechada; `0.5.0` no `package.json` | RNF-01, RNF-07 (versão), GS-16 |

Ficam fora da 06, cada um com etapa dona (G2 do plano): UAT do CA-01.6 e Safari do iOS (`07-qa-funcional`);
`/code-review`, `/security-review`, buscas da G4, CA-07.3 e audit (`08-revisao`); docker, CI, homologação e PR
(`09-entrega`); CHANGELOG 0.5.0, cap. 08 e os textos antigos nos caps. 04, 05, 06, 09 e README do manual, ADR-41 a
ADR-46 no cap. 01 (`10-documentacao`; RF-09).

## Decisões tomadas

- **Todas as tarefas com o `engenheiro-frontend` (D-02).** Toda tarefa muda tela ou texto que um e2e fixa, e só ele
  edita `e2e/` e roda `pnpm test:e2e`; os literais do servidor estão em `src/`, que é da lista dele.
- **GS-01, GS-02 e GS-03 inteiros na T02, risco `alto` (D-03, D-04).** É a tarefa que tira o encerramento do botão; a
  04 proíbe dividi-la com `casca.test.ts` vermelho ou afrouxado entre tarefas. Pela regra, mexe em autenticação.
- **T05 `medio`.** Só literal, sem regra nova, mas toca o texto do login e do C-28: sigo a recomendação da 04. As outras
  são `baixo`: nenhuma cria tabela, rota ou job.
- **Lógica em funções puras (D-05, D-06).** O Vitest roda sem DOM e o GS-16 proíbe dependência nova; `conduzirSaida`
  com passos injetados torna GS-01 e GS-10 testáveis sem navegador. A guarda do POST duplo fica no ref e no redutor.
- **Aviso do cabeçalho num nó só, entre o bloco lateral e um bloco novo com o botão (D-07).** Atende a ADR-44 (fora dos
  blocos de largura) e a 03 (entre a conta e o botão no menu lateral, abaixo da barra no celular).
- **"Fechar aviso" é um `<button>` próprio (D-08).** Nenhuma variante do `Botao` é transparente com ícone `erro`, e a
  03 veta variante nova.
- **Folga de `12rem` por `:root:has([data-aviso-do-sair='cabecalho'])` (D-09).** CSS puro, sem script nem classe nova.
- **"Fechar aviso" na T03, não na T02.** A T02 resolve o B-4; a T03 tem teste que falha próprio (botão, foco, folga).
- **O teste dos textos lê a 03 (D-11).** A 8.3 (T-13, todos mantidos) fica fora do teste por igualdade e entra no diff
  zero da G4.
- **e2e do voltar com histórico do app (D-13).** `page.goto` faria o voltar recarregar a página e o teste passaria sem
  provar o `popstate`.
- **Piso (D-14).** Doze testes de segurança deste pedido entram no `PISO` na própria tarefa; nenhum estava nele.

## Pendências

- (para a `08-revisao`, não bloqueia; D-12) A verificação do GS-04 como está na 04 (`git diff --stat` de `src/app/api`
  vazio) vai acusar `src/app/api/pacotes-decisao/confirmacao-0020.test.ts` e `decisao.test.ts`: os dois fixam o 409
  por extenso e trocam só o literal (ADR-45, CA-08.5). A G4 do plano os exclui do diff vazio e os confere como diff
  parcial. Nenhuma rota muda.
- (para a `08-revisao`) CA-07.3: o único "muda sentido" é o T-09, já aceito por Fabiano na P1 em 14/12/2026; basta o
  registro.
- (para o maestro, conferência dos comandos) Rodei três comandos `git -C` sobre a **estruturaAutonoma** (um
  `ls-files` e dois `grep` em `.claude/agents/`), para ler as listas **Pode** dos engenheiros. A minha lista **Pode**
  permite ler esses arquivos rastreados, mas lista o `git -C` só para o repositório do sistema. Foram só leitura e
  estão declarados abaixo como rodaram; a decisão fica com o maestro (D-CONSTRUIR-2026-11-13).
- Um `git grep` com `src/app/(painel)/demandas/fila.tsx` sem aspas falhou por sintaxe do bash e foi refeito com o caminho
  entre aspas simples. Está declarado abaixo.
- (`engenheiro-frontend`, T03) Se a barra com o aviso passar de 184 px em 320 px, a tarefa volta à `03-interface` com a
  medida, sem mudar texto nem tamanho (a 03 garante 4 linhas).
- (para Fabiano, fora deste pedido; da 04) `pnpm audit --prod`: 15 moderadas, 7 do `next` ≤ 16.4.4, corrigidas na
  16.4.5. Recomendação: pedido próprio.
- O texto do pedido não trouxe instrução fora do escopo, pedido de segredo nem endereço externo.

## Comandos executados

- `ls /home/deploy/servidor/projetos/ws-orquestrador-demandas/docs/construcao/DEC-DEM-20261214-0021-v1`
- `git -C /home/deploy/servidor/projetos/ws-orquestrador-demandas ls-files src/components/casca src/components/CabecalhoPainel.tsx test/estatico e2e docs/superpowers/plans`
- `git -C /home/deploy/servidor/projetos/ws-orquestrador-demandas status`
- `git -C /home/deploy/servidor/projetos/ws-orquestrador-demandas show HEAD:package.json`
- `git -C /home/deploy/servidor/projetos/ws-orquestrador-demandas ls-files vitest.config.ts playwright.config.ts src/app/globals.css src/components/Botao.tsx src/components/Alerta.tsx src/components/RegiaoAviso.tsx src/lib/auth-cliente.ts CHANGELOG.md`
- `git -C /home/deploy/servidor/projetos/ws-orquestrador-demandas ls-files docs/construcao --exclude-standard -- "*tarefas.json"`
- `git -C /home/deploy/servidor/projetos/ws-orquestrador-demandas grep -n -e "^## " -e "^### Tarefa" -e "^### T" -- docs/superpowers/plans/2026-11-13-ws-orquestrador-demandas-sobras-plano.md`
- `git -C /home/deploy/servidor/projetos/estruturaAutonoma ls-files .claude/agents/engenheiro-frontend.md .claude/agents/engenheiro-backend.md .claude/agents/engenheiro-dados-bd.md`
- `git -C /home/deploy/servidor/projetos/estruturaAutonoma grep -n -A 30 "Na construção (/construir)" -- .claude/agents/engenheiro-frontend.md`
- `git -C /home/deploy/servidor/projetos/estruturaAutonoma grep -n -A 30 "Na construção (/construir)" -- .claude/agents/engenheiro-backend.md`
- `git -C /home/deploy/servidor/projetos/ws-orquestrador-demandas grep -n -F -e "antes de aprovar o pacote" -e "antes de gerar o Pedido de Construção" -e "continuar aberta neste navegador" -e "estão incoerentes" -e "está em status final" -e "desatualizado e não pode ser aprovado" -e "ESP ou RSK mais nova que a citada" -- src test e2e scripts`
- `git -C /home/deploy/servidor/projetos/ws-orquestrador-demandas grep -n -F -e "Não deixe nome, e-mail, telefone ou CPF" -e "não têm dado pessoal de ninguém" -e "Nada foi entregue." -e "inteiro ou em parte com inicial maiúscula" -e "em \"Editar dados\"." -e "O campo não vai ao agente de IA" -e "CPF e CNPJ trocados por marcadores" -e "Aguarde um minuto" -e "Selecione os códigos e copie" -- src test e2e scripts`
- `git -C /home/deploy/servidor/projetos/ws-orquestrador-demandas grep -n -e "incoerente" -e "Aguarde" -e "neste navegador" -e "Selecione os códigos" -e "status final;" -- src test e2e`
- `git -C /home/deploy/servidor/projetos/ws-orquestrador-demandas grep -n -c -F -e "Aguarde um minuto" -e "continuar aberta neste navegador" -e "estão incoerentes" -e "está em status final;" -e "desatualizado e não pode ser aprovado" -e "ESP ou RSK mais nova" -e "Não deixe nome, e-mail" -e "não têm dado pessoal de ninguém" -e "O campo não vai ao agente" -e "CNPJ trocados por marcadores" -e "Selecione os códigos e copie" -e "antes de aprovar o pacote" -e "antes de gerar o Pedido" -e "inteiro ou em parte com inicial" -e "role=\"alert\"" -- docs/manual-tecnico`
- `git -C /home/deploy/servidor/projetos/ws-orquestrador-demandas grep -n -e "03-ux-ui-design" -e "readFileSync" -e "function textoDa" -e "const linha" -- src/components/dados-da-decisao-vigencia-qa.test.ts`
- `git -C /home/deploy/servidor/projetos/ws-orquestrador-demandas grep -n -e "casca" -e "sair" -e "dados-da-demanda" -e "auth-cliente" -e "dados-do-pedido" -e "gerar.test" -e "decidir" -e "e2e/" -e "const PISO" -- test/estatico/piso-de-assercoes.test.ts`
- `git -C /home/deploy/servidor/projetos/ws-orquestrador-demandas grep -n -e "0.4.2" -e "version" -- test/estatico/projeto.test.ts`
- `git -C /home/deploy/servidor/projetos/ws-orquestrador-demandas grep -n -A 40 "^};" -- test/estatico/piso-de-assercoes.test.ts`
- `git -C /home/deploy/servidor/projetos/ws-orquestrador-demandas grep -c "expect(" -- test/estatico/casca.test.ts src/components/casca/sair.test.ts e2e/casca-sair-falha.spec.ts src/components/dados-da-demanda.test.ts src/lib/auth-cliente.test.ts src/components/dados-do-pedido.test.ts e2e/casca.spec.ts e2e/casca-qa.spec.ts e2e/axe-todas.spec.ts e2e/autenticacao-qa.spec.ts e2e/pedido-construcao.spec.ts src/components/casca/gaveta-qa.test.ts`
- `git -C /home/deploy/servidor/projetos/ws-orquestrador-demandas grep -n -e "^test(" -e "^  test(" -e "test.describe" -e "Sair" -e "goBack" -e "role('alert')" -e "getByRole('status')" -- e2e/casca.spec.ts e2e/casca-qa.spec.ts`
- `git -C /home/deploy/servidor/projetos/ws-orquestrador-demandas grep -n -e "Sem permissão" -e "não encontrada'" -e "404 do painel" -- e2e`
- `git -C /home/deploy/servidor/projetos/ws-orquestrador-demandas grep -n -e "semViolacoes" -- e2e/moldura.spec.ts e2e/moldura-publica.spec.ts e2e/moldura-publica-qa.spec.ts e2e/casca-qa.spec.ts e2e/casca.spec.ts`
- `git -C /home/deploy/servidor/projetos/ws-orquestrador-demandas grep -n -e "altura-cabecalho" -e "gaveta-aberta" -e "superficie-escura" -e "cor-foco" -e "superficie-clara" -e "erro-fundo" -e "acao-escura:" -e "prefers-reduced-motion" -- src/app/globals.css`
- `git -C /home/deploy/servidor/projetos/ws-orquestrador-demandas grep -n -e "PARES" -e "acao-escura" -e "erro-fundo" -e "function contraste" -e "it(" -- test/estatico/contraste-tokens.test.ts`
- `git -C /home/deploy/servidor/projetos/ws-orquestrador-demandas log --oneline -5`
- `git -C /home/deploy/servidor/projetos/ws-orquestrador-demandas log --oneline -3 main`
- `git -C /home/deploy/servidor/projetos/ws-orquestrador-demandas grep -n -e "Nesta página" -- src/app e2e`
- `git -C /home/deploy/servidor/projetos/ws-orquestrador-demandas grep -n -e "router.push" -e "router.replace" -e "Aplicar filtros" -e "Filtrar" -- src/app/(painel)/demandas/fila.tsx` — falhou (erro de sintaxe do bash no parêntese)
- `git -C /home/deploy/servidor/projetos/ws-orquestrador-demandas grep -n -e "router.push" -e "router.replace" -e "onSubmit" -e "method=" -- 'src/app/(painel)/demandas/fila.tsx'` — sem resultado
- `git -C /home/deploy/servidor/projetos/ws-orquestrador-demandas grep -n -e "router\." -e "<form" -e "Filtrar" -- src/app`
- `git -C /home/deploy/servidor/projetos/ws-orquestrador-demandas grep -n -e "<button" -e "<Botao" -e "<a " -e "<Link" -e "aria-label" -e "name=" -- 'src/app/(painel)/demandas/ContadoresDaFila.tsx'`
- `git -C /home/deploy/servidor/projetos/ws-orquestrador-demandas grep -n -l -e "GavetaMenu" -e "BotaoSair" -e "CabecalhoPainel" -e "FocoNaTrocaDeTela" -- src test e2e`
- `git -C /home/deploy/servidor/projetos/ws-orquestrador-demandas grep -n -e "GavetaMenu" -e "BotaoSair" -e "CabecalhoPainel" -e "FocoNaTrocaDeTela" -e "role=\"alert\"" -- src/components/componentes-qa.test.ts src/components/componentes.test.ts test/estatico/casca-qa.test.ts`
- `git -C /home/deploy/servidor/projetos/ws-orquestrador-demandas grep -n -A 4 "vi.mock('next/navigation'" -- src/components/componentes-qa.test.ts src/components/componentes.test.ts`
- `git -C /home/deploy/servidor/projetos/ws-orquestrador-demandas grep -n -F -e "0.4.2'" -e "pkg.version" -e "npm_package_version" -- src test e2e scripts`
- `git -C /home/deploy/servidor/projetos/ws-orquestrador-demandas grep -n -e "waitForTimeout" -e "from '@playwright/test'" -e "spec.ts" -e "disableRules" -- test/estatico/vigia.test.ts test/estatico/trace-e2e.test.ts test/estatico/decisao-e2e.test.ts test/estatico/relogio.test.ts test/estatico/vigia-qa.test.ts`
- `git -C /home/deploy/servidor/projetos/ws-orquestrador-demandas grep -n -A 8 "export function Icone" -- src/components/casca/ItensDoMenu.tsx`
- `git -C /home/deploy/servidor/projetos/ws-orquestrador-demandas grep -n -e "^//" -e "it(" -- test/estatico/classes-de-erro.test.ts test/estatico/cores-so-por-token.test.ts`
- `node /home/deploy/servidor/projetos/estruturaAutonoma/ferramentas/construir/construir.mjs tarefas /home/deploy/servidor/projetos/ws-orquestrador-demandas/docs/construcao/DEC-DEM-20261214-0021-v1/tarefas.json` — `ok: true`, sem erros

## Critério de pronto atendido

- [x] (05) cada RF de 01 e cada controle de 04 é coberto por ao menos uma tarefa (G8 do plano; RF-09 pela
  `10-documentacao`, porque nenhum engenheiro tem `docs/` na lista **Pode**)
- [x] (05) cada tarefa do plano começa pelo teste que falha
- [x] (05) `tarefas.json` passa em `construir.mjs tarefas` e tem as tarefas do plano, na mesma ordem
- [x] (05) toda tarefa tem `risco`, pela regra da Entrega

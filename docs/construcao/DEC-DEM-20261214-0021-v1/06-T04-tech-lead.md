---
pedido: DEC-DEM-20261214-0021-v1
etapa: 06-T04-revisao
agente: tech-lead
leu: [contrato-passagem.md, padrao-tecnico.md (seção 12), docs/superpowers/plans/2026-12-14-ws-orquestrador-demandas-plano.md (G0 a G8 e T04), 06-T04-engenheiro-frontend.md, 06-T03-tech-lead.md (cabeçalho), git show 57d50f7 (src, test, e2e)]
status: pronto
proximo: qa-automacao
devolvido_para: null
---
## Entrega

Parecer da revisão da T04 (a gaveta fecha no voltar e no avançar pelo `popstate`, com a reserva de foco em "Menu"),
commit `57d50f7f98da74294d2afba4e948859381ad1b8e`. **Aprovada para os testes.** Nenhum problema Critical ou Important;
dois desvios do plano aceitos com razão; um Minor registrado em Pendências.

### O que foi conferido

- **Escopo:** o commit mexe só nos arquivos da lista da T04: cria `src/components/casca/voltar.ts`,
  `src/components/casca/voltar.test.ts` e `e2e/casca-voltar.spec.ts`; modifica `GavetaMenu.tsx`,
  `FocoNaTrocaDeTela.tsx`, `CabecalhoPainel.tsx`, `gaveta-qa.test.ts`, `test/estatico/casca.test.ts` e
  `test/estatico/piso-de-assercoes.test.ts`. O resto do commit é da pasta do pedido (maestro).
- **Código igual ao do plano:** `voltar.ts` é o do passo 3 à letra; o efeito novo da `GavetaMenu`
  (`GavetaMenu.tsx:126-138`) e o `caminhoAtual` (`GavetaMenu.tsx:53-57`) são os do plano; o efeito do
  `FocoNaTrocaDeTela` (`FocoNaTrocaDeTela.tsx:24-40`) é o do plano mais as duas linhas de exceção do lint (Desvio 2);
  `CabecalhoPainel.tsx:39,46,89` cria o ref e o repassa como o plano diz. Nenhum `pushState`, `replaceState`,
  `history.state` nem `router.push/replace` (G3.5, GS-06, GS-07).
- **Comportamento:** o ouvinte de `popstate` só existe com a gaveta aberta e sai na limpeza do efeito (GS-09); fecha
  pelo mesmo `dialogo.close()` de Esc e véu, com `destino = 'menu'`; o `window.location.pathname` lido só vai para
  `reservaDoVoltar`, que o compara e o guarda; o `FocoNaTrocaDeTela` lê e zera a reserva em toda troca de caminho, e
  só foca "Menu" quando a reserva é o caminho novo (ADR-42). Consulta e fragmento não reservam, e o foco volta a "Menu"
  pelo `close` (CA-01.2 e CA-01.3).
- **Testes antes do código:** a entrega mostra o vermelho da unidade (módulo ausente; depois 4 de 7 falhando nos
  testes de fonte) e do e2e (5 falharam pelo R-03, `dialog#gaveta-menu` com `open` depois do voltar; o CA-01.5 nasceu
  verde e está nomeado como guarda, com a razão, como o passo 2 do plano previa). Cada comportamento novo tem teste
  que falharia sem o código: a gaveta fechando no voltar (CA-01.1 a CA-01.4, CA-03.2), o foco em "Menu" e não no h1 no
  avanço (CA-01.4), a reserva consumida (o item "Agentes e teto" volta a focar o h1) e as varreduras de fonte da GS-07
  e GS-08.
- **G5:** `gaveta-qa.test.ts` só ganha `reservaDeFoco: { current: null }` nos dois `createElement`, sem asserção nova
  nem retirada; `test/estatico/casca.test.ts` só ganha `'src/components/casca/voltar.ts'` no `arrayContaining` (o
  acréscimo da T04 que a G4 aceita); `piso-de-assercoes.test.ts` só ganha duas entradas.
- **PISO (CV-20, D-14):** `git grep -c "expect("` deu `voltar.test.ts: 24`, `e2e/casca-voltar.spec.ts: 28` e
  `casca.test.ts: 32`, iguais aos valores gravados no `PISO`.
- **G4:** o `git diff --stat 7053565 -- …` das superfícies congeladas saiu vazio. As quatro buscas deram o esperado:
  `tentarSair`/`signOut` só em `useSair.ts`, `sair.ts`, `sair.test.ts` e na regex de proibição de
  `sair-casca-qa.test.ts:298` (já registrada na revisão da T03); `console.` vazio; `dangerouslySetInnerHTML`/
  `innerHTML`/`style={` só nas asserções que os proíbem (`aviso-do-sair.test.ts:57`, `voltar.test.ts:76`);
  `reservaDeFoco` fora de teste só em `CabecalhoPainel.tsx` (criação e repasse), `GavetaMenu.tsx` (prop, a escrita
  do caminho e a dependência) e `FocoNaTrocaDeTela.tsx` (prop, a leitura, a limpeza com `null` e a dependência).
- **Segredo e dado pessoal:** nenhum; o e2e usa `entrarComo(page, 'cto')` e as demandas do seed; não há log novo.
- **Duplicação:** `ouvirVoltar`, `reservaDoVoltar` e `alvoDoFocoNaTroca` são novos e não repetem função do
  repositório; o e2e reaproveita `abrirGaveta`, `entrarComo`, `prenderSaida`, `com500`, `AVISO_DO_SAIR` e
  `LIMITE_DE_1_S` de `e2e/apoio.ts` e `e2e/saida.ts`.
- **Zod:** a tarefa não recebe entrada externa de servidor; o único dado de fora é o caminho do endereço no
  `popstate`, que só é comparado (GS-07) e tem a varredura da fonte que o prende.
- **Banco:** não se aplica (nenhuma migration, tabela nem consulta).
- **Textos e axe:** a tarefa não cria texto de interface; os nomes usados no e2e ("Menu", "Fechar menu", "Saindo…",
  "Agentes e teto") são os da casca de hoje. O axe inteiro roda no `pnpm test:e2e`, que a entrega registra verde
  (326 passaram, 9 pulados, 0 falhas); o axe com a gaveta aberta em T03 a T12 é da T06.
- **Rodado nesta revisão:** `pnpm lint` e `pnpm typecheck` limpos; `pnpm test` inteiro com 407 arquivos e 9523 de
  9523 testes; os arquivos tocados (224 de 224) e os vizinhos da casca que não mudam (109 de 109), verdes.

### Desvio 1 — seletor `:visible` em `e2e/casca-voltar.spec.ts:21`: **aceito**

O plano escreveu `main a[href^="/demandas/DEM-"]`; em 390 px o primeiro desses links é o da tabela, que fica oculta,
e o clique esperava 30 s. `:visible` escolhe o link da lista em cartões, que é o que a pessoa vê no celular. Razão
para aceitar: o teste continua navegando pelo link do app (D-13), nenhuma asserção mudou ou saiu, o arquivo é novo
desta tarefa (não é teste existente, então a G3.3 não se aplica) e a forma já existe no repositório
(`e2e/fontes-qa.spec.ts:26`, `e2e/fontes.spec.ts:12`). É correção de um erro do plano, não afrouxamento.

### Desvio 2 — duas linhas `eslint-disable-next-line react-hooks/immutability` em `FocoNaTrocaDeTela.tsx:24` e `:30`: **aceito**

A regra do React recusa escrever em `.current` de um valor recebido por prop cujo nome não termina em `Ref`. O valor é
de fato um `useRef` do `CabecalhoPainel` (`CabecalhoPainel.tsx:39`) e a escrita acontece dentro do efeito, que é o
lugar certo para consumir a reserva (ADR-42); não é mutação de valor de render. Razões para aceitar a exceção em vez
de renomear para `reservaDeFocoRef`:
1. O nome `reservaDeFoco` é o da G7 e está fixado pelos testes de fonte do plano (`voltar.test.ts:70`, `:78-80`,
   `:84`, `:89`), que estão no `PISO` (D-14) e são teste de segurança da GS-07; renomear pediria mudar a G7 e esses
   testes, o que pela G3.3 devolveria a tarefa ao `05-plano`, sem ganho de correção.
2. A exceção é por linha (`-next-line`), nomeia a regra e traz a razão, como o precedente de
   `src/lib/console-saneado.ts:20`; nenhuma regra foi desligada no `eslint.config`.
3. O projeto não liga o compilador do React (`next.config.ts` sem `reactCompiler`), então a exceção não muda o código
   gerado: é só o aviso do lint.
4. As duas linhas são comentário de linha inteira e saem da varredura `semComentario`; as asserções de fonte
   continuam valendo sobre o código.

O que sobra (o nome fora da convenção `…Ref` que a regra espera) é Minor e vai para Pendências.

## Decisões tomadas

- Aprovar a T04 e passar aos testes: o código é o do plano, os testes vieram antes e falharam pelo motivo certo, a G4
  saiu como esperado e lint, typecheck e testes estão verdes.
- Aceitar o Desvio 1: corrige um localizador do plano que pegava um elemento oculto em 390 px, sem mexer em asserção.
- Aceitar o Desvio 2: a exceção é pontual e justificada; renomear custaria mudar a G7 e testes de segurança do PISO,
  com volta ao `05-plano`, para resolver só um aviso de lint sem efeito no comportamento.

## Pendências

- Minor (dívida, não bloqueia): o nome `reservaDeFoco` não segue a convenção `…Ref` que a regra
  `react-hooks/immutability` usa para reconhecer refs, e por isso precisa das duas exceções em `FocoNaTrocaDeTela.tsx`.
  Se um pedido futuro mexer na casca, renomear para `reservaDeFocoRef` (prop e testes de fonte juntos) e tirar as duas
  linhas de exceção. Registrar na lista de débito técnico depois do merge (maestro).
- Para a `07-qa-funcional` (G2): CA-01.6 em celular real (Android com Chrome e iPhone com Safari), como o plano prevê.
- Para a `08-revisao`: as buscas da G4 de novo sobre o diff do ramo; a regex de `sair-casca-qa.test.ts:298` continua
  aparecendo na busca de `tentarSair`/`signOut`, como já registrado na revisão da T03.
- O texto do pedido não trouxe instrução fora do escopo, pedido de segredo nem endereço externo.

## Comandos executados

- `ls /home/deploy/servidor/projetos/ws-orquestrador-demandas/docs/construcao/DEC-DEM-20261214-0021-v1` — arquivos do pedido
- `git -C /home/deploy/servidor/projetos/ws-orquestrador-demandas show --stat 57d50f7f98da74294d2afba4e948859381ad1b8e` — 13 arquivos, 9 de código e teste da T04
- `grep -n "^## " /home/deploy/servidor/projetos/estruturaAutonoma/docs/construcao/padrao-tecnico.md` — seções do padrão técnico
- `git -C /home/deploy/servidor/projetos/ws-orquestrador-demandas show 57d50f7f98da74294d2afba4e948859381ad1b8e -- src test e2e` — diff do código
- `git -C /home/deploy/servidor/projetos/ws-orquestrador-demandas grep -n -e "^## " -e "^### " -- docs/superpowers/plans/2026-12-14-ws-orquestrador-demandas-plano.md` — seções do plano
- `git -C /home/deploy/servidor/projetos/ws-orquestrador-demandas diff --stat 7053565 -- src/app/api src/db drizzle src/modules/acesso src/worker src/jobs src/proxy.ts next.config.ts .env.example pnpm-lock.yaml src/components/dados-da-decisao.ts src/components/dados-dos-agentes.ts src/components/dados-da-especificacao.ts 'src/app/(painel)/demandas/fila.tsx' ':(exclude)src/app/api/pacotes-decisao/confirmacao-0020.test.ts' ':(exclude)src/app/api/pacotes-decisao/decisao.test.ts'` — vazio
- `git -C /home/deploy/servidor/projetos/ws-orquestrador-demandas grep -n -e "tentarSair" -e "signOut" -- src/components` — só useSair.ts, sair.ts, sair.test.ts e a regex de sair-casca-qa.test.ts:298
- `git -C /home/deploy/servidor/projetos/ws-orquestrador-demandas grep -n "console\." -- src/components/casca src/components/CabecalhoPainel.tsx` — vazio
- `git -C /home/deploy/servidor/projetos/ws-orquestrador-demandas grep -n -e "dangerouslySetInnerHTML" -e "innerHTML" -e "style={" -- src/components/casca src/components/CabecalhoPainel.tsx` — só as duas asserções que proíbem
- `git -C /home/deploy/servidor/projetos/ws-orquestrador-demandas grep -n "reservaDeFoco" -- src` — fora de teste, só nos três arquivos esperados
- `git -C /home/deploy/servidor/projetos/ws-orquestrador-demandas grep -c "expect(" -- src/components/casca/voltar.test.ts e2e/casca-voltar.spec.ts test/estatico/casca.test.ts` — 24, 28 e 32, iguais ao PISO
- `git -C /home/deploy/servidor/projetos/ws-orquestrador-demandas grep -n "eslint-disable" -- src e2e test` — as duas do FocoNaTrocaDeTela e o precedente de console-saneado.ts:20
- `git -C /home/deploy/servidor/projetos/ws-orquestrador-demandas grep -n -e "reactCompiler" -e "react-compiler" -e "immutability" -- next.config.ts eslint.config.mjs package.json` — vazio, compilador do React desligado
- `git -C /home/deploy/servidor/projetos/ws-orquestrador-demandas grep -n ":visible" -- e2e` — precedentes em fontes-qa.spec.ts:26 e fontes.spec.ts:12
- `pnpm -C /home/deploy/servidor/projetos/ws-orquestrador-demandas test --reporter=dot` — em segundo plano; 407 arquivos, 9523 de 9523
- `pnpm -C /home/deploy/servidor/projetos/ws-orquestrador-demandas lint` — limpo
- `pnpm -C /home/deploy/servidor/projetos/ws-orquestrador-demandas typecheck` — limpo
- `git -C /home/deploy/servidor/projetos/ws-orquestrador-demandas status` — limpo, ramo do pedido
- `grep -n -e "^status" -e "^proximo" /home/deploy/servidor/projetos/ws-orquestrador-demandas/docs/construcao/DEC-DEM-20261214-0021-v1/06-T03-tech-lead.md` — formato do cabeçalho da revisão anterior
- `tail -n 8 /tmp/claude-1000/-home-deploy-servidor-projetos-estruturaAutonoma/18c407a4-a128-4ad1-bd28-b954b109cd6c/tasks/b63xqt89m.output` — suíte ainda rodando
- `tail -n 6 /tmp/claude-1000/-home-deploy-servidor-projetos-estruturaAutonoma/18c407a4-a128-4ad1-bd28-b954b109cd6c/tasks/b63xqt89m.output` — suíte ainda rodando
- `pnpm -C /home/deploy/servidor/projetos/ws-orquestrador-demandas test src/components/casca/voltar.test.ts src/components/casca/gaveta-qa.test.ts test/estatico/casca.test.ts test/estatico/piso-de-assercoes.test.ts --reporter=dot` — 224 de 224
- `grep -n -e "Test Files" -e "Tests  " -e "FAIL" /tmp/claude-1000/-home-deploy-servidor-projetos-estruturaAutonoma/18c407a4-a128-4ad1-bd28-b954b109cd6c/tasks/b63xqt89m.output` — sem resumo ainda
- `pnpm -C /home/deploy/servidor/projetos/ws-orquestrador-demandas test test/estatico/casca-qa.test.ts src/components/casca/sair-casca-qa.test.ts src/components/componentes.test.ts src/components/componentes-qa.test.ts --reporter=dot` — 109 de 109
- `grep -n -e "Test Files" -e "Tests  " -e "FAIL" /tmp/claude-1000/-home-deploy-servidor-projetos-estruturaAutonoma/18c407a4-a128-4ad1-bd28-b954b109cd6c/tasks/b63xqt89m.output` — sem resumo ainda
- `grep -n -e "Test Files" -e "Tests  " -e "FAIL" /tmp/claude-1000/-home-deploy-servidor-projetos-estruturaAutonoma/18c407a4-a128-4ad1-bd28-b954b109cd6c/tasks/b63xqt89m.output` — 407 arquivos, 9523 de 9523

## Critério de pronto atendido

- [x] (06 revisão) o checklist da seção 12 do padrão técnico está cumprido, ou o status é `devolvido`

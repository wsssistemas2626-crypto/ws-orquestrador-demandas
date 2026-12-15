---
pedido: DEC-DEM-20261214-0021-v1
etapa: 06-T03-construcao
agente: engenheiro-frontend
leu: [pedido.json, padrao-tecnico.md, contrato-passagem.md, 05-tech-lead.md, docs/superpowers/plans/2026-12-14-ws-orquestrador-demandas-plano.md (cabeçalho, G0 a G8 e T03), 06-T02-tech-lead.md (achados Minor e Pendências), 03-ux-ui-design.md (linhas do "Fechar aviso", da folga de 12rem e do superficie-clara, por busca), src/components/casca/AvisoDoSair.tsx, src/components/casca/aviso-do-sair.test.ts, src/components/casca/sair-casca-qa.test.ts (linhas 30-59 e 196-305), src/components/CabecalhoPainel.tsx, src/components/casca/GavetaMenu.tsx, src/components/casca/ItensDoMenu.tsx (Icone), src/app/globals.css (linhas 40-169), test/estatico/contraste-tokens.test.ts (linhas 25-58), test/estatico/piso-de-assercoes.test.ts (linhas 265-296), e2e/saida.ts, e2e/apoio.ts (exportações), playwright.config.ts, .prettierrc]
status: pronto
proximo: tech-lead
devolvido_para: null
---
## Entrega

T03 — "Fechar aviso", foco, folga de `12rem` e contraste do aviso do Sair, conforme o plano.

### Arquivos alterados

- `src/components/casca/AvisoDoSair.tsx`: `CAIXA` ganha `superficie-clara` e troca `px-4` por `py-3 pr-1 pl-4`; a
  função passa a usar `aoFechar`; depois da região `role="status"`, só com `conteudo === 'aviso'`, um
  `<button type="button" aria-label={TEXTOS_SAIR.fecharAviso}>` com o `Icone` "X" (`aria-hidden`), `min-h-11 min-w-11`,
  fundo transparente e ícone `text-erro` (D-08). Comentário do topo com a razão de o botão ficar fora da região.
- `src/app/globals.css`: dentro de `@layer base`, logo depois de `.superficie-escura`, a classe `.superficie-clara`
  (`--cor-foco: var(--color-acao-escura)`) e `@media (width < 768px) { :root:has([data-aviso-do-sair='cabecalho']) {
  --altura-cabecalho: 12rem; } }` (D-09). Nenhum token, cor, hexadecimal ou animação novos.
- `src/components/casca/aviso-do-sair.test.ts`: acréscimos dos dois `describe` do plano ("Fechar aviso" e
  `globals.css`). Nada do que existia mudou.
- `test/estatico/contraste-tokens.test.ts` (G5): `NAO_TEXTUAL` ganha `['acao-escura', 'erro-fundo']` e
  `['erro', 'erro-fundo']`.
- `test/estatico/piso-de-assercoes.test.ts`: `aviso-do-sair.test.ts` sobe de 16 para 22 (linha criada na T02; em
  relação a `7053565` o diff continua só de acréscimos) e entra `e2e/casca-aviso-do-sair.spec.ts: 34`.

### Testes criados

- `e2e/casca-aviso-do-sair.spec.ts` (novo, 7 testes): celular 390 × 844 (aviso no banner com "Fechar aviso" de 44 px,
  anel do claro, folga `12rem`, barra ≤ 184 px em 390 e 320 px sem rolagem lateral, axe; Enter leva o foco a "Menu" e a
  folga volta a `4rem`; véu e "Fechar menu" mantêm o aviso, Espaço dentro da gaveta leva o foco a "Tentar sair de
  novo"; GS-05 com o marcador fictício; axe da linha "Saindo…" e CA-06.3) e computador 1280 × 720 (aviso atravessa a
  troca de tela, clique leva o foco a "Tentar sair de novo", axe; CA-04.3 com um só POST).
- `src/components/casca/aviso-do-sair.test.ts`: 4 testes novos (2 do botão, 2 do CSS).

### TDD: visto falhando antes do código

- `pnpm -C <repo> test src/components/casca/aviso-do-sair.test.ts --reporter=dot` — `Tests 3 failed | 9 passed (12)`:
  `expected '<div data-aviso-do-sair="cabecalho" c…' to match /…/div><button type="button" aria-label="Fechar aviso"…/`
  e as duas regex do `globals.css` sem par.
- `pnpm -C <repo> test:e2e e2e/casca-aviso-do-sair.spec.ts` — `4 failed, 3 passed`:
  `locator.boundingBox: Test timeout of 30000ms exceeded … waiting for getByRole('banner').getByRole('button', { name:
  'Fechar aviso', exact: true })` (o mesmo nos testes 2, 3 e 6).

Testes de guarda que nasceram verdes, com a razão:
- unidade "sem o aviso (saindo, inativo ou fechado), nada de 'Fechar aviso'": a ausência já era verdade antes do botão;
- contraste `['acao-escura', 'erro-fundo']` e `['erro', 'erro-fundo']`: os tokens de hoje já passam de 3:1 (o plano
  prevê);
- e2e "GS-05 marcador", "linha 'Saindo…' + CA-06.3" e "CA-04.3": cobrem comportamento entregue na T02 e não dependem do
  botão novo; ficam como regressão do aviso no cabeçalho.

### Depois do código

- Arquivo isolado de unidade + vizinhos (`aviso-do-sair`, `sair-casca-qa`, `contraste-tokens`, `casca-qa`,
  `tokens-em-uso`, `painel-qa`): 197 de 197.
- `pnpm -C <repo> test:e2e e2e/casca-aviso-do-sair.spec.ts`: 7 de 7.
- `pnpm test` inteiro: **405 arquivos, 9499 de 9499**, 0 falhas.
- `pnpm test:e2e` inteiro: **315 passaram, 9 pulados (os de sempre), 0 falhas** (13,6 min).
- `pnpm lint` e `pnpm typecheck`: limpos.
- Tempo de cada teste do spec novo na suíte inteira: 4,1 s; 1,9 s; 2,1 s; 1,2 s; 3,4 s; 2,9 s; 1,2 s (nenhum acima de
  24 s).
- A barra com o aviso coube em 184 px em 320 e 390 px (asserção verde): não houve devolução à `03-interface`.

### Desvios do plano

- Em `e2e/casca-aviso-do-sair.spec.ts`, a constante `variavel` foi quebrada em duas linhas (só formatação, sem mudar o
  código). Nenhum outro desvio.

## Decisões tomadas

- Segui o código do plano à letra no `AvisoDoSair.tsx` e no `globals.css`: atende a 03 (C4, 3.1 e 6.4) e as D-08 e D-09.
- `.superficie-clara` ficou depois de `.superficie-escura` na mesma camada: a caixa clara mora dentro do `header` escuro
  e define a própria variável, então vence pela herança mais próxima, sem depender de especificidade.
- Não mexi no vão de 8 px do "Saindo…" no menu lateral (Minor da revisão da T02): o plano da T03 não o lista, e
  mudar a classe da linha "Saindo…" quebraria a asserção exata de `sair-casca-qa.test.ts` (teste de segurança, G3.3).
  Fica para a `07-qa-funcional` decidir, como a revisão sugeriu.

## Pendências

- Nenhuma que bloqueie.
- (Minor, herdado da revisão da T02, para a `07-qa-funcional`) No menu lateral, durante o "Saindo…", a caixa
  `px-4 pb-2` da região do cabeçalho deixa um vão vazio de 8 px entre a conta e o botão (o `span` é `md:hidden`).
  Não alterado nesta tarefa pela razão em Decisões.
- (Para a conferência) Usei `grep -c` com caminho absoluto em dois arquivos do repositório para contar as linhas com
  `expect(` do `PISO`; e `tail` e `grep` no arquivo de saída do harness em `tasks/`, como o prompt do maestro permite.
  Estão declarados abaixo como rodaram.
- O texto do pedido não trouxe instrução fora do escopo, pedido de segredo nem endereço externo.

## Comandos executados

- `ls /home/deploy/servidor/projetos/ws-orquestrador-demandas/docs/construcao/DEC-DEM-20261214-0021-v1`
- `git -C /home/deploy/servidor/projetos/ws-orquestrador-demandas grep -n -e "^## " -e "^### " -- docs/superpowers/plans/2026-12-14-ws-orquestrador-demandas-plano.md`
- `git -C /home/deploy/servidor/projetos/ws-orquestrador-demandas status`
- `grep -n -i -e "T03" -e "Pendên" /home/deploy/servidor/projetos/ws-orquestrador-demandas/docs/construcao/DEC-DEM-20261214-0021-v1/06-T02-tech-lead.md /home/deploy/servidor/projetos/ws-orquestrador-demandas/docs/construcao/DEC-DEM-20261214-0021-v1/06-T02-qa-automacao.md /home/deploy/servidor/projetos/ws-orquestrador-demandas/docs/construcao/DEC-DEM-20261214-0021-v1/06-T02-engenheiro-frontend.md`
- `grep -n -e "altura-cabecalho" -e "superficie-escura" -e "cor-foco" -e "@layer" -e "@media" -e "gaveta-aberta" /home/deploy/servidor/projetos/ws-orquestrador-demandas/src/app/globals.css`
- `grep -n -e "NAO_TEXTUAL" -e "PARES" -e "acao-escura" -e "erro-fundo" /home/deploy/servidor/projetos/ws-orquestrador-demandas/test/estatico/contraste-tokens.test.ts`
- `grep -n -e "casca" -e "aviso-do-sair" -e "^};" -e "const PISO" /home/deploy/servidor/projetos/ws-orquestrador-demandas/test/estatico/piso-de-assercoes.test.ts`
- `grep -n -e "AvisoDoSair" -e "button" -e "toBe(" -e "superficie" -e "px-4" /home/deploy/servidor/projetos/ws-orquestrador-demandas/src/components/casca/sair-casca-qa.test.ts`
- `git -C /home/deploy/servidor/projetos/ws-orquestrador-demandas grep -n -A 8 "export function Icone" -- src/components/casca/ItensDoMenu.tsx`
- `grep -n -e "Fechar aviso" -e "superficie-clara" -e "12rem" -e "184" /home/deploy/servidor/projetos/ws-orquestrador-demandas/docs/construcao/DEC-DEM-20261214-0021-v1/03-ux-ui-design.md`
- `grep -n -e "^export" /home/deploy/servidor/projetos/ws-orquestrador-demandas/e2e/apoio.ts`
- `git -C /home/deploy/servidor/projetos/ws-orquestrador-demandas show HEAD:.prettierrc`
- `pnpm -C /home/deploy/servidor/projetos/ws-orquestrador-demandas test src/components/casca/aviso-do-sair.test.ts --reporter=dot` — 3 falharam, 9 passaram (vermelho esperado)
- `git -C /home/deploy/servidor/projetos/ws-orquestrador-demandas show HEAD:playwright.config.ts`
- `pnpm -C /home/deploy/servidor/projetos/ws-orquestrador-demandas test:e2e e2e/casca-aviso-do-sair.spec.ts` — 4 falharam, 3 passaram (vermelho esperado)
- `git -C /home/deploy/servidor/projetos/ws-orquestrador-demandas grep -n -l "superficie-escura" -- test src e2e`
- `git -C /home/deploy/servidor/projetos/ws-orquestrador-demandas grep -n -e "superficie" -- src/components/tokens-em-uso.test.ts test/estatico/painel-qa.test.ts`
- `pnpm -C /home/deploy/servidor/projetos/ws-orquestrador-demandas test src/components/casca/aviso-do-sair.test.ts src/components/casca/sair-casca-qa.test.ts test/estatico/contraste-tokens.test.ts test/estatico/casca-qa.test.ts src/components/tokens-em-uso.test.ts test/estatico/painel-qa.test.ts --reporter=dot` — 197 de 197
- `pnpm -C /home/deploy/servidor/projetos/ws-orquestrador-demandas test:e2e e2e/casca-aviso-do-sair.spec.ts` — 7 de 7
- `grep -c "expect(" /home/deploy/servidor/projetos/ws-orquestrador-demandas/src/components/casca/aviso-do-sair.test.ts /home/deploy/servidor/projetos/ws-orquestrador-demandas/e2e/casca-aviso-do-sair.spec.ts` — 22 e 34
- `pnpm -C /home/deploy/servidor/projetos/ws-orquestrador-demandas test --reporter=dot` — em segundo plano; 405 arquivos, 9499 de 9499
- `pnpm -C /home/deploy/servidor/projetos/ws-orquestrador-demandas lint` — limpo
- `pnpm -C /home/deploy/servidor/projetos/ws-orquestrador-demandas typecheck` — limpo
- `tail -n 30 /tmp/claude-1000/-home-deploy-servidor-projetos-estruturaAutonoma/18c407a4-a128-4ad1-bd28-b954b109cd6c/tasks/b6urc24n6.output` — suíte ainda rodando
- `git -C /home/deploy/servidor/projetos/ws-orquestrador-demandas diff --stat` — 5 arquivos rastreados alterados
- `git -C /home/deploy/servidor/projetos/ws-orquestrador-demandas grep -n -e "dangerouslySetInnerHTML" -e "innerHTML" -e "style={" -e "console\." -- src/components/casca src/components/CabecalhoPainel.tsx` — só a asserção que proíbe, no teste
- `grep -n -e "Test Files" -e "Tests  " -e "FAIL" /tmp/claude-1000/-home-deploy-servidor-projetos-estruturaAutonoma/18c407a4-a128-4ad1-bd28-b954b109cd6c/tasks/b6urc24n6.output` — sem resultado (rodou 3 vezes com a suíte em andamento)
- `tail -n 5 /tmp/claude-1000/-home-deploy-servidor-projetos-estruturaAutonoma/18c407a4-a128-4ad1-bd28-b954b109cd6c/tasks/b6urc24n6.output` — suíte ainda rodando
- `grep -n -e "Test Files" -e "Tests  " -e "FAIL" /tmp/claude-1000/-home-deploy-servidor-projetos-estruturaAutonoma/18c407a4-a128-4ad1-bd28-b954b109cd6c/tasks/b6urc24n6.output` — 405 arquivos, 9499 testes passaram (4ª vez, depois do término)
- `pnpm -C /home/deploy/servidor/projetos/ws-orquestrador-demandas test:e2e` — em segundo plano; 315 passaram, 9 pulados, 0 falhas
- `tail -n 6 /tmp/claude-1000/-home-deploy-servidor-projetos-estruturaAutonoma/18c407a4-a128-4ad1-bd28-b954b109cd6c/tasks/bvqrro2pm.output` — resumo do e2e
- `grep -n "casca-aviso-do-sair" /tmp/claude-1000/-home-deploy-servidor-projetos-estruturaAutonoma/18c407a4-a128-4ad1-bd28-b954b109cd6c/tasks/bvqrro2pm.output` — tempos do spec novo

## Critério de pronto atendido

- [x] o teste foi escrito antes do código e visto falhando (comando e trecho da saída na entrega)
- [x] `pnpm test` passa
- [x] `pnpm lint` e `pnpm typecheck` passam limpos
- [x] código, teste e log não têm segredo, token, valor de `.env` nem dado pessoal real
- [x] só mudaram os arquivos da tarefa
- [x] os textos são os de `03-ux-ui-design.md`, em pt-BR, e o axe não acusa violação nas telas tocadas

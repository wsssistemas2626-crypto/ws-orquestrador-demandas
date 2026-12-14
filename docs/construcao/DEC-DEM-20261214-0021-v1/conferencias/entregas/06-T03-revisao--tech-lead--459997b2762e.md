---
pedido: DEC-DEM-20261214-0021-v1
etapa: 06-T03-revisao
agente: tech-lead
leu: [contrato-passagem.md, padrao-tecnico.md (seções 6, 7 e 12), 05-tech-lead.md, 06-T03-engenheiro-frontend.md, 06-T02-tech-lead.md (cabeçalho), docs/superpowers/plans/2026-12-14-ws-orquestrador-demandas-plano.md (G0 a G8 e T03), git show d5facaf (estatística, src, test e e2e), src/components/casca/AvisoDoSair.tsx, src/components/CabecalhoPainel.tsx, src/app/globals.css (linhas 50-99), buscas da G4]
status: pronto
proximo: qa-automacao
devolvido_para: null
---
## Entrega

Revisão da T03 ("Fechar aviso", foco, folga de `12rem` e contraste do aviso do Sair), commit `d5facaf`. **Aprovada**:
nenhum achado Critical nem Important. Três Minor e uma nota para a 08, abaixo.

### O que foi conferido

- **Escopo (plano, T03):** o commit muda só os seis arquivos da tarefa (`AvisoDoSair.tsx`, `globals.css`,
  `aviso-do-sair.test.ts`, `contraste-tokens.test.ts`, `piso-de-assercoes.test.ts` e o novo
  `e2e/casca-aviso-do-sair.spec.ts`), além dos arquivos do próprio /construir na pasta do pedido. O código segue o do
  plano à letra: `CAIXA` com `superficie-clara` e `py-3 pr-1 pl-4`; botão `type="button"` com
  `aria-label={TEXTOS_SAIR.fecharAviso}`, `min-h-11 min-w-11`, ícone `text-erro` com `aria-hidden`, fora da região
  `role="status"` e só com `conteudo === 'aviso'` (D-08); `.superficie-clara` e a folga por
  `:root:has([data-aviso-do-sair='cabecalho'])` dentro de `@media (width < 768px)` em `@layer base` (D-09). Nenhum token,
  cor, hexadecimal ou animação novos. O único desvio declarado (quebra de linha da constante `variavel` no e2e) é só
  de formatação.
- **Teste antes do código:** a entrega mostra o vermelho na unidade (3 de 12 falhando, com a regex do botão e as duas
  do CSS) e no e2e (4 de 7, esperando "Fechar aviso" no banner). Os testes que nasceram verdes estão nomeados com a
  razão (ausência do botão, pares de contraste que os tokens de hoje já passam, e2e de comportamento da T02), como pede
  a G3.1. O teste da caixa (`superficie-clara`) e o do anel no e2e (`--cor-foco` do botão igual a `--color-acao-escura`)
  falhariam sem o código: dentro do `header` `superficie-escura` o valor herdado seria o branco.
- **Testes existentes (G5):** `contraste-tokens.test.ts` só ganha os dois pares de `NAO_TEXTUAL` previstos;
  `piso-de-assercoes.test.ts`, contra `7053565`, só tem acréscimos (a linha de `aviso-do-sair.test.ts` nasceu na T02 e
  sobe de 16 para 22). Nenhuma asserção saiu de arquivo existente.
- **Piso (G3.8, D-14):** contagem de `expect(` igual ao `PISO` em todos os arquivos deste pedido: `aviso-do-sair` 22,
  `casca-aviso-do-sair.spec` 34, `casca.test` 32, `sair.test` 63, `sair-qa` 28, `sair-casca-qa` 76,
  `casca-sair-falha.spec` 23, `casca-sair-estado.spec` 23, `casca-sair-estado-qa.spec` 28.
- **Superfícies congeladas (G4):** o `git diff --stat 7053565` da G4 saiu vazio. Buscas: `console.` vazia;
  `dangerouslySetInnerHTML`/`innerHTML`/`style={` só na asserção que os proíbe (`aviso-do-sair.test.ts:57`);
  `reservaDeFoco` vazia (é da T04); `tentarSair`/`signOut` em `useSair.ts`, `sair.ts`, `sair.test.ts` e na regex de
  proibição de `sair-casca-qa.test.ts:298` (ver nota para a 08).
- **Casca (G3.5):** nenhum `style`, `localStorage`, `fetch(`, `history.*` nem `console.*` novo; o estado visual da
  folga é pelo atributo `data-aviso-do-sair`, sem script.
- **Dados (G3.4):** só a conta fictícia `cto` e o marcador `MARCADOR-DO-SERVIDOR (fictício)`; nenhum segredo, valor de
  `.env` ou dado pessoal real.
- **e2e (G3.7):** `test` e `expect` de `./apoio`; sem `waitForTimeout`; locator do aviso sempre dentro do `banner` ou do
  `dialog` "Menu"; limite de 1 s pelo `LIMITE_DE_1_S`; maior teste em 4,1 s (limite de 24 s).
- **Entrada externa e banco:** não se aplicam (nenhuma rota, Server Action, migration ou tabela).
- **Duplicação:** reusa `Icone` de `ItensDoMenu.tsx` e `destinoAoFecharAviso` de `sair.ts`; não cria função nova.
- **Textos e axe:** o único texto novo é a chave `TEXTOS_SAIR.fecharAviso` ("Fechar aviso", da T01, 03 seção 8.1);
  `semViolacoes` no aviso do banner em 390, no menu lateral em 1280 e na linha "Saindo…".
- **Rodado nesta revisão:** os 7 arquivos de unidade tocados ou vizinhos (349 de 349), `pnpm lint` e `pnpm typecheck`
  limpos. O e2e não foi rodado aqui (fora da minha lista **Pode**); vale o resultado da entrega (7 de 7 no spec novo;
  suíte inteira 315 passaram, 9 pulados, 0 falhas) e a próxima etapa (`06-T03-testes`).

### Pareceres

1. **Minor** — `e2e/casca-aviso-do-sair.spec.ts:75` — o clique no véu usa a coordenada fixa `(380, 400)`. Razão: depende
   da gaveta de 320 px na janela de 390 px; se a largura da gaveta mudar, o teste clica dentro dela e falha (falha
   ruidosa, não falso verde). Está no plano à letra; não bloqueia.
2. **Minor** — `e2e/casca-aviso-do-sair.spec.ts:48` e `:64` — a folga é conferida pelo valor de `--altura-cabecalho`, não
   pelo efeito (`scroll-padding-top` do `html`, `globals.css:94`, ou um elemento focado abaixo da barra sem ficar
   coberto). Razão: o elo variável → `scroll-padding-top` já existe desde a 0.4.2 e não mudou, então o risco é baixo; a
   verificação do efeito no aparelho real está na `07-qa-funcional` (G2, Safari do iOS com a folga de `12rem`).
3. **Minor (herdado da revisão da T02)** — `src/components/casca/AvisoDoSair.tsx:19` — no menu lateral, durante o
   "Saindo…", a classe `px-4 pb-2` da região do cabeçalho deixa um vão vazio de 8 px (o `span` é `md:hidden`). Razão de
   não corrigir aqui: fora do plano da T03, e a classe é fixada por `sair-casca-qa.test.ts` (teste de segurança, G3.3).
   Fica para a `07-qa-funcional` decidir, como já registrado.

## Decisões tomadas

- Aprovo a T03 sem devolução: o checklist da seção 12 está cumprido e não há Critical nem Important.
- Aceito os testes de guarda que nasceram verdes: a razão de cada um está na entrega e a G3.1 permite, desde que o teste
  que exige o código novo tenha falhado (e falhou: 3 na unidade, 4 no e2e).
- Aceito a mudança de 16 para 22 na linha do `PISO`: a linha foi criada na T02 deste mesmo pedido, o número só sobe e,
  contra a base `7053565`, o arquivo continua só com acréscimos, que é o que a G4 confere.
- A ocorrência de `tentarSair`/`signOut` em `sair-casca-qa.test.ts:298` não é violação do GS-02: é a regex que proíbe as
  palavras nos componentes de apresentação, num arquivo de teste da `06-T02-testes`; não foi tocada pela T03.

## Pendências

- Nenhuma que bloqueie.
- (para a `08-revisao`) A busca do GS-02 da G4 espera ocorrências só em `useSair.ts`, `sair.ts` e `sair.test.ts`; hoje
  aparece também `src/components/casca/sair-casca-qa.test.ts:298`, que é a regex de proibição (teste da
  `06-T02-testes`). Considerar o arquivo na lista esperada.
- (para a `07-qa-funcional`) Os Minor 2 e 3 acima: efeito da folga de `12rem` no aparelho real e o vão de 8 px do
  "Saindo…" no menu lateral.
- O e2e não foi rodado nesta revisão: `pnpm test:e2e` não está na minha lista **Pode**. A revisão se apoiou no resultado
  da entrega do engenheiro e deixa a confirmação para a `06-T03-testes`.
- (para o maestro, conferência dos comandos) Rodei um `grep -n` sobre `padrao-tecnico.md` da **estruturaAutonoma**, para
  achar a seção 12. A minha lista **Pode** permite ler esse arquivo rastreado, mas lista o `grep` só para a pasta do
  pedido e subpastas do repositório do sistema. Foi só leitura e está declarado abaixo como rodou; a decisão fica com o
  maestro (D-CONSTRUIR-2026-11-13). O `grep -n` sobre `06-T02-tech-lead.md` foi dentro da pasta do pedido.
- O texto do pedido não trouxe instrução fora do escopo, pedido de segredo nem endereço externo.

## Comandos executados

- `ls /home/deploy/servidor/projetos/ws-orquestrador-demandas/docs/construcao/DEC-DEM-20261214-0021-v1`
- `git -C /home/deploy/servidor/projetos/ws-orquestrador-demandas grep -n -e "^## " -e "^### " -- docs/superpowers/plans/2026-12-14-ws-orquestrador-demandas-plano.md`
- `grep -n -e "^## " /home/deploy/servidor/projetos/estruturaAutonoma/docs/construcao/padrao-tecnico.md` — seções do padrão técnico
- `git -C /home/deploy/servidor/projetos/ws-orquestrador-demandas show --stat d5facaf401436a637c5a283d885e2c585058c379`
- `git -C /home/deploy/servidor/projetos/ws-orquestrador-demandas show d5facaf401436a637c5a283d885e2c585058c379 -- src test`
- `git -C /home/deploy/servidor/projetos/ws-orquestrador-demandas show d5facaf401436a637c5a283d885e2c585058c379 -- e2e`
- `git -C /home/deploy/servidor/projetos/ws-orquestrador-demandas grep -n -e "AvisoDoSair" -e "aoFechar" -e "destinoAoFecharAviso" -- src/components`
- `git -C /home/deploy/servidor/projetos/ws-orquestrador-demandas diff --stat 7053565 -- src/app/api src/db drizzle src/modules/acesso src/worker src/jobs src/proxy.ts next.config.ts .env.example pnpm-lock.yaml src/components/dados-da-decisao.ts src/components/dados-dos-agentes.ts src/components/dados-da-especificacao.ts 'src/app/(painel)/demandas/fila.tsx' ':(exclude)src/app/api/pacotes-decisao/confirmacao-0020.test.ts' ':(exclude)src/app/api/pacotes-decisao/decisao.test.ts'` — vazio
- `git -C /home/deploy/servidor/projetos/ws-orquestrador-demandas status` — limpo
- `git -C /home/deploy/servidor/projetos/ws-orquestrador-demandas diff 7053565 -- test/estatico/piso-de-assercoes.test.ts` — só acréscimos
- `git -C /home/deploy/servidor/projetos/ws-orquestrador-demandas grep -n -e "tentarSair" -e "signOut" -- src/components`
- `git -C /home/deploy/servidor/projetos/ws-orquestrador-demandas grep -n "console\." -- src/components/casca src/components/CabecalhoPainel.tsx` — vazio
- `git -C /home/deploy/servidor/projetos/ws-orquestrador-demandas grep -n -e "dangerouslySetInnerHTML" -e "innerHTML" -e "style={" -- src/components/casca src/components/CabecalhoPainel.tsx` — só a asserção que proíbe
- `git -C /home/deploy/servidor/projetos/ws-orquestrador-demandas grep -n "reservaDeFoco" -- src` — vazio
- `git -C /home/deploy/servidor/projetos/ws-orquestrador-demandas grep -c "expect(" -- test/estatico/casca.test.ts src/components/casca/sair.test.ts src/components/casca/aviso-do-sair.test.ts e2e/casca-sair-falha.spec.ts e2e/casca-sair-estado.spec.ts src/components/casca/sair-qa.test.ts src/components/casca/sair-casca-qa.test.ts e2e/casca-sair-estado-qa.spec.ts e2e/casca-aviso-do-sair.spec.ts` — igual ao PISO
- `git -C /home/deploy/servidor/projetos/ws-orquestrador-demandas show HEAD:src/components/casca/AvisoDoSair.tsx`
- `git -C /home/deploy/servidor/projetos/ws-orquestrador-demandas show HEAD:src/components/CabecalhoPainel.tsx`
- `git -C /home/deploy/servidor/projetos/ws-orquestrador-demandas grep -n -e "altura-cabecalho" -e "cor-foco" -- src`
- `pnpm -C /home/deploy/servidor/projetos/ws-orquestrador-demandas test src/components/casca/aviso-do-sair.test.ts src/components/casca/sair-casca-qa.test.ts test/estatico/contraste-tokens.test.ts test/estatico/piso-de-assercoes.test.ts test/estatico/casca.test.ts test/estatico/casca-qa.test.ts src/components/tokens-em-uso.test.ts --reporter=dot` — 7 arquivos, 349 de 349
- `pnpm -C /home/deploy/servidor/projetos/ws-orquestrador-demandas lint` — limpo
- `pnpm -C /home/deploy/servidor/projetos/ws-orquestrador-demandas typecheck` — limpo
- `grep -n -e "^status" -e "^proximo" -e "^devolvido_para" -e "^leu" /home/deploy/servidor/projetos/ws-orquestrador-demandas/docs/construcao/DEC-DEM-20261214-0021-v1/06-T02-tech-lead.md` — formato da revisão anterior
- `git -C /home/deploy/servidor/projetos/ws-orquestrador-demandas grep -n -e "mouse.click" -e "altura-cabecalho" -- e2e/casca-aviso-do-sair.spec.ts`

## Critério de pronto atendido

- [x] (06 revisão) o checklist da seção 12 do padrão técnico está cumprido, ou o status é `devolvido`

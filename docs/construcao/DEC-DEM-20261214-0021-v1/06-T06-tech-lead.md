---
pedido: DEC-DEM-20261214-0021-v1
etapa: 06-T06-revisao
agente: tech-lead
leu: [contrato-passagem.md, padrao-tecnico.md (seção 12), 05-tech-lead.md, 06-T06-engenheiro-frontend.md, docs/superpowers/plans/2026-12-14-ws-orquestrador-demandas-plano.md (G0 a G5 e T06), git show a5fc7ef, e2e/axe-todas.spec.ts (linhas 1 a 170 e o acréscimo), e2e/apoio.ts (abrirGaveta e semViolacoes), test/estatico/piso-de-assercoes.test.ts (entradas do pedido)]
status: pronto
proximo: qa-automacao
devolvido_para: null
---
## Entrega

Revisão da T06 (axe com a gaveta aberta em 390 × 844 em T04 a T12 e no 404 do painel, 404 também com a gaveta
fechada, versão 0.5.0), commit `a5fc7ef`. **Aprovada, sem Critical nem Important.**

### O que foi conferido

| Item | Resultado |
|---|---|
| Arquivos do commit | Só os três da tarefa (`e2e/axe-todas.spec.ts`, `package.json`, `test/estatico/projeto.test.ts`) e os arquivos do /construir na pasta do pedido |
| Código contra o plano | `e2e/axe-todas.spec.ts`: só acréscimos no fim (`axeComAGaveta` e o `describe` com três testes), igual ao código da T06 do plano linha por linha. `projeto.test.ts`: comentário da 0.5.0, título e `toBe` (G5). `package.json`: só a linha `version` |
| Teste que falha | `projeto.test.ts` visto vermelho com 0.4.2 (`expected '0.4.2' to be '0.5.0'`) e verde depois. Os três testes do axe são guardas que nasceram verdes, declarados com a razão, como o passo 2 do plano prevê; `abrirGaveta` confere a gaveta visível antes do axe, então o estado medido é o aberto |
| Imports | `Page`, `expect`, `test`, `entrarComo`, `abrirGaveta` e `semViolacoes` já vinham de `./apoio` e `@playwright/test`; `CELULAR` e `demandaDoSeed` já existiam no arquivo (G3, item 7) |
| Dados | Só contas e demandas do seed fictício; os testes novos fazem só GET e abrem telas, nada é gravado (C-36 do topo do arquivo continua valendo) |
| Duplicação | `axeComAGaveta` não repete o `axe()` do arquivo: o `axe()` mede nas duas larguras, e a gaveta só existe abaixo de 768 px |
| Tempos (G3, item 7) | 6,1 s, 5,8 s e 8,1 s, todos abaixo de 24 s; nenhum `waitForTimeout`, `retries` ou tempo-limite novo |
| G4, superfícies congeladas | `git diff --stat 7053565 -- …` vazio; `package.json` com só a linha `version`; `pnpm-lock.yaml` sem mudança (GS-16) |
| G4, buscas | `tentarSair`/`signOut` fora de teste só em `sair.ts` e `useSair.ts` (GS-02); `console.` vazio na casca (GS-05); `dangerouslySetInnerHTML`/`innerHTML`/`style={` só dentro dos regex de proibição em `aviso-do-sair.test.ts` e `voltar.test.ts` (GS-08); `reservaDeFoco` fora de teste só em `CabecalhoPainel.tsx`, `GavetaMenu.tsx` e `FocoNaTrocaDeTela.tsx` (GS-07) |
| PISO | Contagem de `expect(` igual ao `PISO` nos 13 arquivos conferidos: `projeto.test.ts` 27, `casca.test.ts` 32, `sair.test.ts` 63, `aviso-do-sair.test.ts` 22, `casca-sair-falha.spec.ts` 23, `casca-sair-estado.spec.ts` 23, `casca-aviso-do-sair.spec.ts` 34, `voltar.test.ts` 24, `casca-voltar.spec.ts` 28, `textos-0021.test.ts` 18, `dados-da-demanda.test.ts` 70, `dados-do-pedido.test.ts` 41, `auth-cliente.test.ts` 25 |
| Testes nesta revisão | `projeto.test.ts` e `piso-de-assercoes.test.ts`: 217 de 217; `pnpm lint` e `pnpm typecheck` limpos. O e2e não está na minha lista **Pode**; vale o resultado da entrega (19 de 19 no `axe-todas`, 335 passaram e 9 pulados no e2e inteiro), que a `06-T06-testes` confere |

### Pareceres

Nenhum problema Critical ou Important. Um Minor, abaixo, em Pendências.

## Decisões tomadas

- **Aprovada sem devolução.** O diff é o código do plano, só nos arquivos da tarefa, e as superfícies congeladas, as
  buscas da G4 e o `PISO` estão como a G4 exige.
- **Os três testes do axe aceitos como guarda verde.** O plano prevê esse caso no passo 2; o teste que exige código novo
  nesta tarefa é o da versão, e ele foi visto falhando.
- **Não rodei a suíte de unidade inteira.** O engenheiro a rodou sozinha com 9622 de 9622, e esta tarefa só toca
  `projeto.test.ts` na unidade; rodei esse arquivo e o do piso, que são os que o diff afeta, mais lint e typecheck.

## Pendências

- (Minor, para a `qa-automacao` e o maestro; não bloqueia) `src/modules/dados-pessoais/minimizar.test.ts`, teste "o
  tempo cresce linear… menos de 10 vezes o tempo": falhou uma vez na 06-T06-construcao (12,06) rodando junto com lint e
  typecheck, e passou isolado e na suíte rodada sozinha. Razão: a asserção mede razão de tempo e depende da carga da
  máquina, então pode falhar no CI pelo mesmo motivo. Está fora desta tarefa e da G5; recomendo registrar na lista de
  débito técnico e tratar em pedido próprio, não aqui.
- (para o maestro, conferência dos comandos) Rodei um `grep -n` sobre `padrao-tecnico.md`, que está na
  **estruturaAutonoma**, para achar a seção 12. A minha lista **Pode** permite ler esse arquivo, mas o `grep -rn` só dentro
  da pasta do pedido ou de subpasta do repositório do sistema. Foi só leitura, está declarado abaixo como rodou, e a
  decisão fica com o maestro (D-CONSTRUIR-2026-11-13).
- (para a `10-documentacao`, G2) Seção 0.5.0 do `CHANGELOG.md` e cap. 08 do manual seguem com essa etapa.
- O texto do pedido não trouxe instrução fora do escopo, pedido de segredo nem endereço externo.

## Comandos executados

- `ls /home/deploy/servidor/projetos/ws-orquestrador-demandas/docs/construcao/DEC-DEM-20261214-0021-v1`
- `git -C /home/deploy/servidor/projetos/ws-orquestrador-demandas show a5fc7ef02bbac3c8cbb3c80c860dcb60e3d97430 --stat` — 3 arquivos de código e os do /construir
- `git -C /home/deploy/servidor/projetos/ws-orquestrador-demandas grep -n -e "^## " -e "^### " -- docs/superpowers/plans/2026-12-14-ws-orquestrador-demandas-plano.md`
- `grep -n "^## " /home/deploy/servidor/projetos/estruturaAutonoma/docs/construcao/padrao-tecnico.md` — fora da forma da lista Pode, ver Pendências
- `git -C /home/deploy/servidor/projetos/ws-orquestrador-demandas show a5fc7ef02bbac3c8cbb3c80c860dcb60e3d97430 -- e2e/axe-todas.spec.ts package.json test/estatico/projeto.test.ts`
- `git -C /home/deploy/servidor/projetos/ws-orquestrador-demandas grep -n -e "^import" -e "^async function" -e "^function" -e "^const" -e "abrirGaveta" -e "test.describe" -- e2e/axe-todas.spec.ts`
- `git -C /home/deploy/servidor/projetos/ws-orquestrador-demandas grep -n -A 14 -e "export async function abrirGaveta" -e "export async function semViolacoes(" -- e2e/apoio.ts`
- `git -C /home/deploy/servidor/projetos/ws-orquestrador-demandas status --short` — limpo
- `git -C /home/deploy/servidor/projetos/ws-orquestrador-demandas log --oneline -3` — HEAD em a5fc7ef
- `git -C /home/deploy/servidor/projetos/ws-orquestrador-demandas diff --stat 7053565 -- src/app/api src/db drizzle src/modules/acesso src/worker src/jobs src/proxy.ts next.config.ts .env.example pnpm-lock.yaml src/components/dados-da-decisao.ts src/components/dados-dos-agentes.ts src/components/dados-da-especificacao.ts 'src/app/(painel)/demandas/fila.tsx' ':(exclude)src/app/api/pacotes-decisao/confirmacao-0020.test.ts' ':(exclude)src/app/api/pacotes-decisao/decisao.test.ts'` — vazio (G4)
- `git -C /home/deploy/servidor/projetos/ws-orquestrador-demandas diff 7053565 -- package.json` — só a linha version
- `git -C /home/deploy/servidor/projetos/ws-orquestrador-demandas grep -n -e "tentarSair" -e "signOut" -- src/components` — fora de teste só em sair.ts e useSair.ts
- `git -C /home/deploy/servidor/projetos/ws-orquestrador-demandas grep -n "console\." -- src/components/casca src/components/CabecalhoPainel.tsx` — vazio
- `git -C /home/deploy/servidor/projetos/ws-orquestrador-demandas grep -n -e "dangerouslySetInnerHTML" -e "innerHTML" -e "style={" -- src/components/casca src/components/CabecalhoPainel.tsx` — só nos regex de proibição de dois testes
- `git -C /home/deploy/servidor/projetos/ws-orquestrador-demandas grep -n "reservaDeFoco" -- src` — fora de teste só nos três componentes da G4
- `git -C /home/deploy/servidor/projetos/ws-orquestrador-demandas grep -n -e "casca" -e "sair" -e "voltar" -e "textos-0021" -e "dados-da-demanda.test" -e "dados-do-pedido.test" -e "auth-cliente.test" -e "projeto.test" -e "axe-todas" -- test/estatico/piso-de-assercoes.test.ts`
- `git -C /home/deploy/servidor/projetos/ws-orquestrador-demandas grep -c "expect(" -- test/estatico/projeto.test.ts test/estatico/casca.test.ts src/components/casca/sair.test.ts src/components/casca/aviso-do-sair.test.ts e2e/casca-sair-falha.spec.ts e2e/casca-sair-estado.spec.ts e2e/casca-aviso-do-sair.spec.ts src/components/casca/voltar.test.ts e2e/casca-voltar.spec.ts src/components/textos-0021.test.ts src/components/dados-da-demanda.test.ts src/components/dados-do-pedido.test.ts src/lib/auth-cliente.test.ts` — iguais ao PISO
- `pnpm -C /home/deploy/servidor/projetos/ws-orquestrador-demandas test test/estatico/projeto.test.ts test/estatico/piso-de-assercoes.test.ts --reporter=dot` — 217 de 217
- `pnpm -C /home/deploy/servidor/projetos/ws-orquestrador-demandas lint` — limpo
- `pnpm -C /home/deploy/servidor/projetos/ws-orquestrador-demandas typecheck` — limpo

## Critério de pronto atendido

- [x] (06 revisão) o checklist da seção 12 do padrão técnico está cumprido, ou o status é `devolvido`
  - [x] a tarefa faz o que o plano pede, nem mais nem menos; arquivos fora da tarefa não mudaram
  - [x] há teste para cada comportamento novo (versão: vermelho visto; axe com a gaveta: guardas declaradas)
  - [x] nenhum segredo, valor de `.env` ou dado pessoal real (só seed fictício)
  - [x] entrada externa com Zod: não se aplica (sem entrada nova)
  - [x] banco: não se aplica (sem migration, tabela ou `tenant_id`)
  - [x] nada duplica função existente
  - [x] textos em pt-BR; axe sem violação nas telas tocadas (19 de 19 na entrega)
  - [x] o Minor foi para Pendências; nenhum Critical ou Important
  - [x] `/code-review` e `/security-review` do PR: etapa `08-revisao` (G2 do plano)

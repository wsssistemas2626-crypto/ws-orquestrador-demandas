# Plano de implementação — ws-orquestrador-demandas 0.5.0: gaveta que fecha com o voltar, aviso do Sair no cabeçalho e passada de textos

> **Para agentes:** SUB-SKILL OBRIGATÓRIA: use superpowers:subagent-driven-development (recomendado) ou
> superpowers:executing-plans para executar este plano tarefa por tarefa. No /construir, cada tarefa é uma passagem
> `06-Tnn-construcao` do engenheiro indicado, seguida de `06-Tnn-revisao` (tech-lead) e `06-Tnn-testes`
> (qa-automacao). O commit é do maestro. Os passos usam caixa (`- [ ]`): o status report diário lê esses checkboxes.

**Objetivo:** fechar três débitos do painel, só no cliente e no texto. (1) R-03 (ORQ-29): abaixo de 768 px, a gaveta do
menu fecha em toda volta ou avanço do histórico (caminho, consulta ou fragmento), a página volta a rolar e o foco volta a
"Menu". (2) B-4: o estado do Sair sai do botão e passa à casca; fechar a gaveta durante o "Saindo…" não descarta mais o
aviso de falha, que aparece no cabeçalho com `role="status"` e só some quando a pessoa o fecha ou tenta de novo. (3)
ORQ-25: os textos aprovados pela `ux-ui-design` (T-01 a T-11) entram por literal, com teste de igualdade exata contra a
entrega 03. Nenhuma rota, migration, dado, fila, job, dependência ou variável de ambiente nova.

**Arquitetura:** a de hoje, com as ADR-41 a ADR-46 do pedido (`02-arquiteto-solucoes.md`, seção 5). O `CabecalhoPainel`
passa a ser o único dono de três estados da casca: a gaveta aberta (já era), o estado do Sair (redutor puro em
`sair.ts`, ligado ao mundo por `useSair`) e a reserva de foco do voltar (`useRef`). A gaveta ouve `popstate` só enquanto
aberta e fecha pelo mesmo caminho de Esc e véu (ADR-41), sem `pushState`. O aviso é uma região `role="status"` por local
(cabeçalho e gaveta), criada na primeira tentativa de sair, com o texto só no local ativo (ADR-44). Textos só por
literal nas constantes que já existem (ADR-45).

**Stack:** a do `package.json` de hoje (Node 24, pnpm 12.6.0, TypeScript strict, Next 16.4.1, React 19.2.8, Tailwind 4,
Vitest 5.0.2 em `environment: 'node'`, Playwright 1.63.0 + `@axe-core/playwright` 4.13.0). **Nenhum pacote novo**
(GS-16).

**Fontes:** pedido `DEC-DEM-20261214-0021-v1`; spec aprovada na Parada 1
(`docs/superpowers/specs/2026-12-14-ws-orquestrador-demandas-gaveta-sair-textos-design.md`; T-09 aceito por Fabiano na
P1, em 14/12/2026; vale a ADR-44 na divergência 02 × 03 sobre quando a região `status` nasce); entregas
`01-analista-requisitos.md` (RF-01 a RF-09, RNF-01 a RNF-09), `02-arquiteto-solucoes.md` (ADR-41 a ADR-46),
`03-ux-ui-design.md` (telas C1 a C4, textos da seção 8) e `04-seguranca-aplicacao.md` (GS-01 a GS-17), na pasta
`docs/construcao/DEC-DEM-20261214-0021-v1/`; `padrao-tecnico.md` da estruturaAutonoma. **Base: `main` em `7053565`
(0.4.2); ramo `construcao/DEC-DEM-20261214-0021-v1`.** Sai como **0.5.0**.

---

## Restrições globais (valem para toda tarefa)

### G0. Regra de comando do /construir (vale em toda passagem; repita-a no prompt de cada tarefa)

- Para ler e buscar, use as ferramentas Read, Grep e Glob. Pelo Bash, só os comandos da sua lista **Pode** (G1), **um
  por vez**: sem pipe (`|`), sem `;`, sem `&&`, sem redirecionamento e sem variável (`$`), nem entre aspas duplas.
- Git e pnpm sempre com o caminho na frente: `git -C /home/deploy/servidor/projetos/ws-orquestrador-demandas …` e
  `pnpm -C /home/deploy/servidor/projetos/ws-orquestrador-demandas …`; nunca `cd`. Caminho com parêntese (`(painel)`)
  vai entre aspas simples; com colchete (`[id]`), como está.
- `-C` só com o repositório do pedido. Caminho só dentro do repositório; `.env` nunca.
- Resumo de teste pelo reporter embutido (`--reporter=dot`), sem arquivo. `pnpm test` e `pnpm test:e2e` inteiros rodam
  em segundo plano (o harness avisa quando terminam) e a saída se lê com Read, `tail` ou `grep` direto no arquivo de
  `tasks/`. Arquivo isolado (`pnpm -C <repo> test <arquivo>` ou `pnpm -C <repo> test:e2e <arquivo>`) roda em primeiro
  plano.
- Declare na entrega, em `## Comandos executados`, **todo** comando Bash, exato, um por item, inclusive o que falhou e
  o que foi negado. Comando omitido ou declarado sem ter rodado recusa a entrega (CA-P6-13).

### G1. Quem edita o quê

| Engenheiro | Edita | Roda |
|---|---|---|
| `engenheiro-frontend` | `src/`, `test/`, `e2e/`, `public/`, `package.json`, `*.config.*` | `pnpm install`, `pnpm test`, `pnpm test:e2e`, `pnpm lint`, `pnpm typecheck`, `pnpm build` |
| `engenheiro-backend` | `src/`, `test/`, `scripts/`, `package.json`, `*.config.*` | os mesmos, **sem** `pnpm test:e2e` e sem `e2e/` |
| `engenheiro-dados-bd` | `src/db/`, `src/modules/`, `drizzle/`, `test/`, `scripts/` | sem `e2e/` |

**Todas as seis tarefas são do `engenheiro-frontend`** (D-02): cada uma muda interface ou texto que um e2e fixa (os
literais da T05 estão em `e2e/autenticacao-qa.spec.ts` e `e2e/pedido-construcao.spec.ts`), e só ele edita `e2e/` e roda
`pnpm test:e2e`. Os literais de `src/modules/pacotes-decisao/` e `src/modules/pedido-construcao/` estão dentro de `src/`,
que é da lista dele. Ninguém da 06 escreve em `docs/` nem no `CHANGELOG.md` (G2).

### G2. Fora das tarefas da 06 (cada item tem etapa dona)

| Item | Etapa dona |
|---|---|
| UAT do CA-01.6 em celular real (Android com Chrome: o voltar do aparelho fecha só o diálogo, pelo `cancel`; iPhone com Safari: o gesto fecha e navega; os dois atendem); no Safari do iOS, a barra com o aviso, a folga de `12rem` e o anúncio do `role="status"`; GS-11 no celular real (depois de uma falha, o aviso ou "Tentar sair de novo" continuam à vista); foco, teclado e leitor de tela que o axe não pega (03, seções 2.2 e 6) | `07-qa-funcional` |
| `/code-review` e `/security-review`; as buscas de GS-02, GS-04 (com a ressalva da D-12), GS-05, GS-07 e GS-08 sobre o diff do ramo; o diff de `test/estatico/casca.test.ts` (GS-03) e de `src/components/dados-da-demanda.test.ts` (GS-14) linha a linha; `pnpm audit --prod --audit-level high` sem alta nem crítica (15 moderadas conhecidas, 7 do `next` ≤ 16.4.4: não bloqueiam); CA-07.3: o único "muda sentido" é o T-09, já aceito por Fabiano na P1 em 14/12 (registrar na 08); achado alto em GS-01, GS-02 ou GS-03 volta ao engenheiro e passa por reteste da `seguranca-aplicacao` | `08-revisao` (maestro) e `08-reteste` |
| `docker build`, CI, homologação (`construir.mjs homologar`, e2e contra ela), ensaio de rollback (sem migration: a volta é só de imagem), PR com CI verde | `09-entrega` (`devops-sre`) |
| `CHANGELOG.md` seção 0.5.0; manual cap. 08 ("Casca e gaveta": fechamento pela mudança de endereço com o foco em "Menu", estado do Sair na casca, aviso com `role="status"` e "Fechar aviso", linha "Saindo…" na barra, folga de `12rem`; sai o `role="alert"` do Sair; "Pendências de interface conhecidas": R-03, B-4, a segunda falha não anunciada e T-01 a T-09 e T-11 a T-13 viram "fechou na 0.5.0", T-09 "muda sentido, aceito por Fabiano em 14/12/2026", T-10 continua com o motivo); cada texto antigo substituído também nos caps. 04, 05, 06, 09 e no `README.md` do manual (a busca de cada texto antigo em `docs/manual-tecnico/` tem de voltar vazia, CA-09.2; em `7053565`, a busca dos trechos antigos junto com `role="alert"` deu linhas em 04 (3), 05 (9), 06 (1), 08 (6), 09 (6)
e README (1); a `10-documentacao` refaz a busca trecho a trecho); T-12: os esqueletos que nunca aparecem saem do desenho citado no manual; cap. 01: ADR-41 a ADR-46 na tabela; as capturas não mudam e o cap. 08 diz que elas mostram os textos anteriores | `10-documentacao` (`documentacao-tecnica`) |
| Fechar R-03 (ORQ-29), B-4 e ORQ-25 na lista de débito técnico; pedido próprio para o `next` 16.4.5 | maestro, depois do merge; Fabiano |

### G3. Código

1. **TDD:** o teste é escrito antes e visto falhando; a entrega mostra o comando e o trecho da falha. Ao fim de cada
   tarefa, `pnpm test`, `pnpm lint`, `pnpm typecheck` e `pnpm test:e2e` verdes (o e2e inteiro uma vez, em segundo
   plano, depois dos arquivos da tarefa isolados). O teste de guarda que já nasce verde vai nomeado na entrega, com a
   razão; o teste que falha da tarefa é o que exige o código novo.
2. **Sem DOM no teste de unidade** (D-05): o Vitest roda em `environment: 'node'` e não há biblioteca de hook (GS-16
   proíbe dependência nova). A lógica vai para funções puras (`sair.ts`, `voltar.ts`), o componente é conferido pelo
   HTML do servidor (`renderToStaticMarkup`) e por varredura da fonte sem comentários, e o comportamento no navegador
   pelo e2e.
3. **Teste que já existe só muda pela lista da G5.** Nunca se apaga asserção, nunca se desliga regra do axe, nunca se
   sobe `retries` ou tempo-limite, nunca `bypassCSP`. Mudança fora da G5 vai explicada na entrega, trecho a trecho, e a
   revisão decide; em teste de segurança (`casca.test.ts`, `sair.test.ts`, `casca-sair-falha.spec.ts`, os da G7), ela
   **devolve** a tarefa ao `05-plano`.
4. **Dados só fictícios** (JUR-2026-002, 7.4; GS-17): contas `entrarComo(page, 'cto' | 'administradora')`, demandas do
   seed, marcador `MARCADOR-DO-SERVIDOR (fictício)`. Nenhum log novo, nenhum `console.*` na casca (GS-05).
5. **Casca (CV-16, GS-06, GS-08):** nenhum `localStorage`, `sessionStorage`, `document.cookie`, `fetch(`,
   `history.pushState`, `history.replaceState`, `history.state`, `postMessage`, `dangerouslySetInnerHTML`, `innerHTML`,
   `style={` nem `element.style` em `src/components/casca/**` e `src/components/CabecalhoPainel.tsx`. Estado visual por
   classe ou atributo `data-`, nunca por `style`.
6. **Comentários:** os textos revistos perdem o "para revisão da ux-ui-design" e ganham "revisto na 0.5.0
   (03-ux-ui-design do DEC-DEM-20261214-0021-v1, seção 8)". Nenhum comentário fora de `useSair.ts`, `sair.ts` e dos
   testes cita as palavras `signOut` ou `tentarSair` (a busca de GS-02 é por elas).
7. **e2e (lições 0015 a 0.4.2):** importar `test` e `expect` de `./apoio` (vigia de origem e CSP); sem espera por tempo
   (`waitForTimeout`), sem relógio real; a resposta do sign-out presa por `page.route` até o teste soltar; o limite de
   1 s do RNF-02 pela asserção (`{ timeout: 1_000 }`); entradas do histórico só por navegação do app (D-13); locator do
   aviso dentro de `getByRole('banner')` ou de `getByRole('dialog', { name: 'Menu' })`, nunca
   `page.getByRole('status')` de página inteira; `retries: 0` e 30 s por teste — teste que passar de 24 s na entrega é
   **dividido**.
8. **Piso (CV-20):** todo teste de segurança novo ou alterado entra no `PISO` de
   `test/estatico/piso-de-assercoes.test.ts` **na própria tarefa**, com o número de linhas `expect(` do arquivo no fim
   dela (D-14). Asserção a menos em teste de segurança é **Critical**.

### G4. Superfícies congeladas (RNF-04, GS-04, GS-16) — conferidas pelo tech-lead em toda revisão e na 08

Este comando tem de sair **vazio** em toda revisão de tarefa:

```
git -C /home/deploy/servidor/projetos/ws-orquestrador-demandas diff --stat 7053565 -- src/app/api src/db drizzle src/modules/acesso src/worker src/jobs src/proxy.ts next.config.ts .env.example pnpm-lock.yaml src/components/dados-da-decisao.ts src/components/dados-dos-agentes.ts src/components/dados-da-especificacao.ts 'src/app/(painel)/demandas/fila.tsx' ':(exclude)src/app/api/pacotes-decisao/confirmacao-0020.test.ts' ':(exclude)src/app/api/pacotes-decisao/decisao.test.ts'
```

(Os quatro últimos arquivos de `src/` são os textos do T-13, todos mantidos: D-11.)

Diffs parciais, conferidos lendo o `git diff 7053565 -- <arquivo>`:
- `src/modules/pacotes-decisao/decidir.ts`: só os valores de `MENSAGENS_DECISAO.desatualizado`, `.demandaFinal` e
  `.aguardaConfirmacao` e os comentários deles (T05);
- `src/modules/pedido-construcao/conferir.ts`: só os valores de `MENSAGENS_PEDIDO.desatualizado`, `.demandaFinal`,
  `.aguardaConfirmacao` e `.semConfirmacao` e os comentários deles (T05);
- `src/lib/auth-cliente.ts`: só `MENSAGENS_ENTRAR.muitasTentativas` e `MENSAGENS_2FA.naoCopiou` (T05);
- `src/components/dados-do-pedido.ts`, `dados-das-etapas.ts` e `dados-da-demanda.ts`: só literais da seção 8 da 03 e
  comentários (T05);
- `src/app/api/pacotes-decisao/confirmacao-0020.test.ts` e `src/app/api/pacotes-decisao/decisao.test.ts`: só o literal
  do 409 (T05; D-12);
- `package.json`: só a linha `version` (T06);
- `test/estatico/piso-de-assercoes.test.ts`: só acréscimos (toda tarefa);
- `test/estatico/casca.test.ts`: o diff da T02 (GS-03 e GS-06, item a item) e o acréscimo da T04; nenhuma linha de
  `REGRAS` sai.

Buscas que a revisão roda (e a 08 de novo):

```
git -C /home/deploy/servidor/projetos/ws-orquestrador-demandas grep -n -e "tentarSair" -e "signOut" -- src/components
git -C /home/deploy/servidor/projetos/ws-orquestrador-demandas grep -n "console\." -- src/components/casca src/components/CabecalhoPainel.tsx
git -C /home/deploy/servidor/projetos/ws-orquestrador-demandas grep -n -e "dangerouslySetInnerHTML" -e "innerHTML" -e "style={" -- src/components/casca src/components/CabecalhoPainel.tsx
git -C /home/deploy/servidor/projetos/ws-orquestrador-demandas grep -n "reservaDeFoco" -- src
```

Esperado: a 1ª só em `useSair.ts`, `sair.ts` e `sair.test.ts` (GS-02); a 2ª e a 3ª vazias (GS-05, GS-08); a 4ª, fora de
teste, só em `CabecalhoPainel.tsx`, `GavetaMenu.tsx` e `FocoNaTrocaDeTela.tsx`, com atribuição, comparação e limpeza
(GS-07). Na revisão de cada tarefa, também a contagem de `expect(` de cada arquivo do `PISO`.

### G5. Testes existentes que vão mudar (e só nisto)

| Arquivo | Muda | Tarefa |
|---|---|---|
| `src/components/casca/sair.test.ts` | o `toEqual` de `TEXTOS_SAIR` (linhas 40 a 45) passa ao texto novo de `falhou` e ganha `fecharAviso`; o resto são acréscimos | T01 |
| `e2e/casca-sair-falha.spec.ts` | a constante `AVISO` (linha 16) passa ao texto novo; o comentário dela diz "o texto da 03 do DEC-DEM-20261214-0021-v1" | T01 |
| `src/components/casca/sair.test.ts` | o `describe('BotaoSair.tsx')` (linhas 49 a 72) é reescrito pela T02, passo 1: o caso "antes de qualquer tentativa" fica (com as props novas); "não navega em `finally`" e "a decisão vem de tentarSair" passam a ler `useSair.ts`; o `<Alerta … envio>` sai (o aviso é do `AvisoDoSair`). O número de linhas com `expect(` do arquivo não cai | T02 |
| `test/estatico/casca.test.ts` (**teste de segurança**, CV-16) | exatamente o GS-03: (a) `REGRAS` fica com as oito regras de hoje, sem tirar nem afrouxar padrão, e ganha a nona (GS-06); (b) a asserção do Sair passa a ler `useSair.ts` e exige `comSignOut` igual a `['src/components/casca/useSair.ts']`; (c) `useSair.ts`, `BotaoSair.tsx` e `AvisoDoSair.tsx` sem `<a`, `<Link` e `href`, e `CabecalhoPainel.tsx` e `GavetaMenu.tsx` com a regra do CV-19 de hoje (linha 97); (d) o `arrayContaining` ganha `useSair.ts` e `AvisoDoSair.tsx`; (e) a varredura (linha 31) não muda. Os casos plantados de hoje ficam e ganham os da nona regra | T02 |
| `test/estatico/casca.test.ts` | o `arrayContaining` ganha `src/components/casca/voltar.ts` | T04 |
| `e2e/casca-sair-falha.spec.ts` (**teste de segurança**, GS-01) | `getByRole('alert')` → `getByRole('status')` nas linhas 31, 59 e 72; a linha 63 (durante o "Saindo…") passa a `area.getByText(AVISO)` com `toHaveCount(0)`, porque a região já existe e só não tem o aviso; `conferirFalha` ganha `await expect(page.getByText(AVISO)).toHaveCount(1);` (CA-03.6, CA-06.2); o comentário do topo troca `role="alert"` por `role="status"`. Nada mais muda | T02 |
| `src/components/casca/gaveta-qa.test.ts` | o ajudante `gavetaAberta` (linha 22) e o `createElement` da linha 96 ganham `controleDoSair: CONTROLE_PARADO` e `localAtivoDoAviso: 'gaveta'` (T02) e `reservaDeFoco: { current: null }` (T04); nenhuma asserção muda | T02, T04 |
| `test/estatico/contraste-tokens.test.ts` | `NAO_TEXTUAL` ganha `['acao-escura', 'erro-fundo']` e `['erro', 'erro-fundo']` | T03 |
| textos alterados da 03 (CA-08.5): `src/modules/pacotes-decisao/decidir-bordas.test.ts:205`; `src/modules/pacotes-decisao/decidir.test.ts:409`; `src/app/api/pacotes-decisao/decisao.test.ts:205`; `src/app/api/pacotes-decisao/confirmacao-0020.test.ts:38` e `:40`; `src/app/(painel)/pacotes-decisao/[decId]/acoes.test.ts:151`; `src/modules/pedido-construcao/gerar.test.ts:409` e `:521`; `src/app/(painel)/demandas/[id]/detalhe-vigente.test.ts:274` e `:282`; `src/app/(painel)/demandas/[id]/detalhe.test.ts:927` e `:936`; `src/components/dados-das-etapas-incoerente-0020.test.ts:133` e `:135`; `src/components/dados-do-pedido.test.ts:40`, `:42`, `:140`, `:174` e `:175`; `src/app/(painel)/pacotes-decisao/[decId]/pagina.test.ts:618` e `:621` (no regex da `:621`, só o texto, com o ponto final escapado como hoje); `src/components/dados-da-demanda.test.ts:59` e `:62`; `src/app/(painel)/demandas/nova/formularios.test.ts:67` e `:133`; `src/lib/auth-cliente.test.ts:22` e `:32`; `e2e/autenticacao-qa.spec.ts:42`; `e2e/pedido-construcao.spec.ts:42`, `:44`, `:47`, `:48` e `:150` | o texto esperado passa ao da 03, seção 8, por extenso; a regra testada não muda; nenhuma asserção vira busca parcial; em `dados-da-demanda.test.ts`, só os dois `toBe` (GS-14: os testes "M-1 do 0009" e "B-4 do 0011", linhas 72 a 84, ficam sem edição) | T05 |
| `test/estatico/projeto.test.ts` | versão 0.4.2 → 0.5.0 (título, `toBe` e o comentário da linha 32 ganha a linha da 0.5.0) | T06 |
| `e2e/axe-todas.spec.ts` | só acréscimos (os testes da gaveta aberta) | T06 |
| `test/estatico/piso-de-assercoes.test.ts` | `PISO` ganha entradas (só sobe) | T02, T03, T04, T05 |
| `src/components/componentes.test.ts`, `src/components/componentes-qa.test.ts`, `test/estatico/casca-qa.test.ts`, `e2e/casca.spec.ts`, `e2e/casca-qa.spec.ts`, `e2e/moldura*.spec.ts` | **não mudam** (o `useRouter` já é dublê nos dois primeiros; "Sair" continua um componente só, usado uma vez no menu lateral e uma na gaveta; o banner continua com 56 px antes de qualquer tentativa de sair, porque a região não existe na fase `parado`) | — |

### G6. Decisões desta etapa

| Id | Decisão | Razão |
|---|---|---|
| D-01 | Base `7053565` (0.4.2); sai 0.5.0 | Spec 1 |
| D-02 | As seis tarefas são do `engenheiro-frontend` | Toda tarefa muda texto ou tela que um e2e fixa; só ele edita `e2e/` e roda `pnpm test:e2e` (G1). Dividir os literais do servidor com o backend deixaria o e2e vermelho entre tarefas |
| D-03 | Ordem: redutor e textos da casca (T01) → estado na casca com a guarda CV-16 (T02) → fechar o aviso, folga e contraste (T03) → voltar (T04) → textos (T05) → axe e versão (T06). GS-01, GS-02 e GS-03 juntos na T02, sem `casca.test.ts` vermelho ou afrouxado entre tarefas. O T-03 (`TEXTOS_SAIR`) entra na T01, porque o redutor e o aviso usam as chaves | 04, seção 4, itens 1 e 2; 02, seção 8 |
| D-04 | Risco: T02 `alto` (mexe em autenticação: o único caminho que encerra a sessão e a guarda CV-16); T05 `medio` (textos de `auth-cliente.ts`, `decidir.ts` e `conferir.ts`, sem comportamento novo; recomendação da 04); T01, T03, T04 e T06 `baixo` (nenhuma tabela, rota ou job). No modo `por_risco`, o maestro para antes da Fase 1 | Regra da Entrega do tech-lead e 04, seção 4, item 3 |
| D-05 | Testes de unidade sem DOM: a lógica do Sair e do voltar vira função pura em `sair.ts` e em `voltar.ts` (novo); componente por HTML do servidor e por varredura da fonte; navegador pelo e2e | `vitest.config.ts` com `environment: 'node'`; GS-16 proíbe `jsdom` ou biblioteca de hook; é o padrão de `sair.test.ts` e `gaveta-qa.test.ts` |
| D-06 | `conduzirSaida(passos)` em `sair.ts`, com os passos injetados (`emAndamento`, `despachar`, `encerrar`, `irParaEntrar`); o `useSair` só monta os passos. A guarda contra o POST duplo fica no `emAndamento` (ref) **e** no redutor (`saindo` + `iniciou` sem mudança), além do `disabled` | GS-01 e GS-10 com teste de unidade sem DOM; o ref fecha a janela entre o clique e a renderização que desabilita o botão (o duplo clique) |
| D-07 | Posição do aviso do cabeçalho: um nó só, filho direto do `header`, entre o bloco lateral (que passa a terminar na conta) e um bloco novo `hidden md:block` com o `BotaoSair` do menu lateral. No celular ele fica logo abaixo da barra; no menu lateral, entre a conta e o botão | Atende a ADR-44 (fora dos dois blocos de largura, um elemento, CA-06.3) e a 03 (3.1 e 3.3: o mesmo lugar da 0.4.2 no menu lateral) |
| D-08 | "Fechar aviso" é um `<button type="button">` próprio, com as classes de alvo do `Botao` (`min-h-11 min-w-11`), fundo transparente e ícone `text-erro`, e não o `Botao` | Nenhuma variante de hoje é "transparente, ícone erro, sem borda", e a 03 veta variante nova |
| D-09 | Folga de `12rem` por CSS puro: `:root:has([data-aviso-do-sair='cabecalho'])` dentro de `@media (width < 768px)`, com o atributo só na caixa do aviso visível no cabeçalho | A 03 (3.1) aceita classe no `html` ou `:has()`; o `:has()` não pede script nem `classList` novo |
| D-10 | A linha "Saindo…" é um `span` `md:hidden` dentro da região única do cabeçalho | A 03 (3.1 e 3.3): só a barra do celular mostra; no menu lateral o botão já diz "Saindo…" |
| D-11 | O teste dos textos lê a própria 03 (seções 7, 8.1 e 8.2), no modelo de `dados-da-decisao-vigencia-qa.test.ts`. A 8.3 (T-13, todos mantidos) fica fora do teste por igualdade: nada muda, e a G4 confere diff zero nos arquivos dela | CA-08.1 e CA-07.1; a 8.3 tem textos montados com valor (`<v>`) já cobertos pelos testes de hoje |
| D-12 | `src/app/api/pacotes-decisao/confirmacao-0020.test.ts` e `decisao.test.ts` fixam o 409 por extenso e trocam só o literal; a G4 os exclui do diff vazio e os confere como diff parcial | ADR-45 e CA-08.5; a verificação do GS-04 como está na 04 (`git diff --stat` de `src/app/api` vazio) acusaria os dois testes, sem mudança de rota |
| D-13 | Nos e2e do voltar, as entradas do histórico vêm de navegação do app (link da fila, contador de status, "Nesta página"), nunca de `page.goto` | `page.goto` cria entrada de documento novo: o voltar recarregaria a página, a gaveta fecharia pela recarga e o teste passaria sem provar o `popstate` |
| D-14 | Entram no `PISO`: `test/estatico/casca.test.ts`, `src/components/casca/sair.test.ts`, `src/components/casca/aviso-do-sair.test.ts`, `src/components/casca/voltar.test.ts`, `src/components/textos-0021.test.ts`, `src/components/dados-da-demanda.test.ts` (GS-14), `src/components/dados-do-pedido.test.ts` (C-28), `src/lib/auth-cliente.test.ts` (GS-13), `e2e/casca-sair-falha.spec.ts`, `e2e/casca-sair-estado.spec.ts`, `e2e/casca-aviso-do-sair.spec.ts` e `e2e/casca-voltar.spec.ts` | São os testes de segurança deste pedido (GS-01 a GS-03, GS-05 a GS-07, GS-09 a GS-15); em `7053565`, nenhum deles está no `PISO` |
| D-15 | T-10 fica fora (03, CA-07.2); T-12 é só documentação (`10-documentacao`); T-13 todos mantidos | 03, seção 7 |
| D-16 | Dívidas D-01 a D-03 da 02 registradas; o plano não cria dívida nova | 02, seção 7 |

### G7. Nomes que várias tarefas usam

```ts
// src/components/casca/sair.ts (T01; T02 acrescenta ControleDoSair, PassosDaSaida e conduzirSaida)
export const TEXTOS_SAIR: { sair; saindo; falhou; deNovo; fecharAviso }; // textos da 03, 8.1 (T-03)
export function tentarSair(encerrar: () => Promise<unknown>): Promise<ResultadoDoSair>; // sem mudança (GS-01)
export type FaseDoSair = 'parado' | 'saindo' | 'falhou';
export type EstadoDoSair = Readonly<{ fase: FaseDoSair; falhas: number; avisoAberto: boolean; pedidoDeFoco: number }>;
export type EventoDoSair = Readonly<{ tipo: 'iniciou' }> | Readonly<{ tipo: 'falhou' }> | Readonly<{ tipo: 'fechouAviso' }>;
export const ESTADO_INICIAL_DO_SAIR: EstadoDoSair; // congelado
export function proximoEstadoDoSair(estado: EstadoDoSair, evento: EventoDoSair): EstadoDoSair;
export function avisoVisivel(estado: EstadoDoSair): boolean;
export function rotuloDoBotao(estado: EstadoDoSair): string;
export type LocalDoAviso = 'cabecalho' | 'gaveta';
export function localAtivoDoAviso(gavetaAberta: boolean): LocalDoAviso;
export function regiaoDoSairExiste(estado: EstadoDoSair): boolean;
export type ConteudoDaRegiao = 'saindo' | 'aviso' | null;
export function conteudoDaRegiao(estado: EstadoDoSair, local: LocalDoAviso, localAtivo: LocalDoAviso): ConteudoDaRegiao;
export function destinoAoFecharAviso(local: LocalDoAviso, botaoSairVisivel: boolean): 'botaoSair' | 'menu';
export type ControleDoSair = { estado: EstadoDoSair; sair: () => void; fecharAviso: () => void }; // T02
export type PassosDaSaida = { emAndamento: { current: boolean }; despachar: (e: EventoDoSair) => void; encerrar: () => Promise<unknown>; irParaEntrar: () => void }; // T02
export function conduzirSaida(passos: PassosDaSaida): Promise<void>; // T02

// src/components/casca/useSair.ts (T02) — o único lugar com authClient().signOut() e router.replace('/entrar')
export function useSair(): ControleDoSair;

// src/components/casca/BotaoSair.tsx (T02) — só apresentação
type PropsBotaoSair = { estado: EstadoDoSair; aoSair: () => void; refDoBotao: RefObject<HTMLButtonElement | null>; className?: string };

// src/components/casca/AvisoDoSair.tsx (T02 cria, já com a prop aoFechar ligada pelos donos; o botão "Fechar aviso" que a usa é da T03)
type PropsAvisoDoSair = { estado: EstadoDoSair; local: LocalDoAviso; localAtivo: LocalDoAviso; aoFechar: () => void; className?: string };

// src/components/casca/GavetaMenu.tsx (T02 e T04) — props novas
//   controleDoSair: ControleDoSair; localAtivoDoAviso: LocalDoAviso; reservaDeFoco: RefObject<string | null> (T04)

// src/components/casca/voltar.ts (T04) — puro
export type AlvoDoVoltar = { addEventListener(tipo: 'popstate', ouvinte: () => void): void; removeEventListener(tipo: 'popstate', ouvinte: () => void): void };
export function ouvirVoltar(alvo: AlvoDoVoltar, aoVoltar: () => void): () => void;
export function reservaDoVoltar(caminhoDaTela: string | null, caminhoDoEndereco: string): string | null;
export function alvoDoFocoNaTroca(reservado: string | null, caminho: string | null): 'menu' | 'h1';

// src/components/casca/FocoNaTrocaDeTela.tsx (T04) — props novas
//   reservaDeFoco: RefObject<string | null>; botaoMenu: RefObject<HTMLButtonElement | null>

// e2e/saida.ts (T02) — apoio dos e2e do Sair
export const ROTA_DE_SAIDA = '**/api/auth/sign-out';
export const AVISO_DO_SAIR: string; // o texto da 03, 8.1, por extenso
export const LIMITE_DE_1_S = { timeout: 1_000 } as const; // RNF-02
export type Resposta = (rota: Route) => Promise<void>;
export function com500(corpo?: string): Resposta;
export const deVerdade: Resposta; // rota.continue()
export function prenderSaida(page: Page): Promise<{ metodos: string[]; soltar: (r: Resposta) => void }>;
export function cookiesDeSessao(page: Page): Promise<Cookie[]>;
```

Atributo de estado: `data-aviso-do-sair="cabecalho" | "gaveta"` na caixa do aviso **visível** (T02 grava, T03 usa no CSS).

### G8. Cobertura (RF de 01 e GS de 04)

| Item | Tarefas |
|---|---|
| RF-01 (gaveta fecha em toda mudança de endereço) | T04 (CA-01.1 a CA-01.5); CA-01.6 na `07-qa-funcional` (G2) |
| RF-02 (o que a gaveta já fazia) | T04 (e2e de hoje em `casca.spec.ts` e `casca-qa.spec.ts` verdes sem edição, mais o item depois de um voltar → `h1`); T02 (Tab circular com "Sair" último, `gaveta-qa.test.ts`) |
| RF-03 (estado do Sair na casca) | T01 (redutor), T02 (CA-03.1, CA-03.3, CA-03.4, CA-03.5, CA-03.6), T04 (CA-03.2) |
| RF-04 (o aviso só some quando a pessoa fecha ou tenta de novo) | T01 (redutor), T03 (CA-04.1 a CA-04.4) |
| RF-05 (falha com a gaveta aberta) | T02 (CA-05.1, por `casca-sair-falha.spec.ts`), T03 (CA-05.2 por Esc, véu e "Fechar menu"), T04 (CA-05.2 pelo voltar) |
| RF-06 (computador como na 0.4.2) | T02 (CA-06.1, CA-06.2, por `casca-sair-falha.spec.ts`), T03 (CA-06.3) |
| RF-07 (inventário T-01 a T-13) | entregue pela 03; T05 fixa o inventário em teste (CA-07.1); CA-07.3 na `08-revisao` (G2) |
| RF-08 (textos no código sem mudar regra) | T01 (T-03), T05 (o resto, CA-08.1 a CA-08.5) |
| RF-09 (manual) | `10-documentacao` (G2): nenhum engenheiro da 06 tem `docs/` na lista **Pode** (G1) |
| RNF-01 (axe) | T02 e T03 (o aviso nos três estados e a linha "Saindo…"), T06 (a gaveta aberta em T03 a T12 e no 404, e o 404 com a gaveta fechada em 390); T01, T02 e T12 nas duas larguras e Sem permissão já cobertos por `axe-todas.spec.ts` e `moldura-publica.spec.ts` |
| RNF-02 (1 s) | T02, T03, T04 (`LIMITE_DE_1_S`) |
| RNF-03 (44 px, contraste, tokens, movimento) | T03 |
| RNF-04 e RNF-05 (contenção, API) | G4 em toda revisão; T05 (testes de integração de hoje verdes, só literal) |
| RNF-06 (testes verdes) | toda tarefa (G3.1) |
| RNF-07 (0.5.0, CHANGELOG, PR) | T06 (versão); `10-documentacao` (CHANGELOG) e `09-entrega` (PR) (G2) |
| RNF-08 (Chromium; celular na UAT) | T02 a T06 (e2e no Chromium); `07-qa-funcional` (G2) |
| RNF-09 (só seed fictício) | G3.4 |
| GS-01 | T01 (tabela do redutor), T02 (`conduzirSaida`, e2e de falha e de sucesso) |
| GS-02 | T02 (e2e CA-03.1; busca da G4) |
| GS-03 | T02 |
| GS-04 | G4 (com a D-12) |
| GS-05 | T02 (o aviso só com a constante, por HTML), T03 (e2e do marcador) |
| GS-06 | T02 (nona regra de `casca.test.ts`) |
| GS-07 | T04 (varredura da fonte; busca da G4) |
| GS-08 | T02 e T04 (varredura da fonte; busca da G4) |
| GS-09 | T04 |
| GS-10 | T01 (redutor), T02 (`conduzirSaida`, duplo clique e botão desabilitado no e2e) |
| GS-11 | T01 (`rotuloDoBotao`), T03 (e2e CA-04.1 e CA-04.2) |
| GS-12 a GS-15 | T05 |
| GS-16 | G4 (`pnpm-lock.yaml` e `package.json`); T06 |
| GS-17 | G3.4; `docs-sem-token.test.ts`, `sem-recurso-externo.test.ts` e `vigia.test.ts` verdes em toda tarefa |

---

## Fase 1 — Estado do Sair (B-4)

### T01. Redutor puro do estado do Sair, derivados e textos da casca (T-03)

**Engenheiro:** `engenheiro-frontend` · **Risco:** baixo · **Cobre:** RF-03 e RF-04 (regra), RF-08 (T-03), GS-01 (tabela),
GS-10 (redutor), GS-11 (rótulo), CA-03.6 (regra do local) · **Regra de comando:** G0.

**Arquivos:**
- Modificar: `src/components/casca/sair.ts`; `src/components/casca/sair.test.ts` (G5); `e2e/casca-sair-falha.spec.ts`
  (só a constante `AVISO`, G5)

**Interfaces produzidas:** `TEXTOS_SAIR` novo, `FaseDoSair`, `EstadoDoSair`, `EventoDoSair`, `ESTADO_INICIAL_DO_SAIR`,
`proximoEstadoDoSair`, `avisoVisivel`, `rotuloDoBotao`, `LocalDoAviso`, `localAtivoDoAviso`, `regiaoDoSairExiste`,
`ConteudoDaRegiao`, `conteudoDaRegiao`, `destinoAoFecharAviso` (G7). Nenhum componente muda nesta tarefa.

- [ ] **Passo 1: escrever os testes que falham**

Em `src/components/casca/sair.test.ts`, o `toEqual` de `TEXTOS_SAIR` passa a:

```ts
describe('TEXTOS_SAIR', () => {
  it('são os textos da 03 do DEC-DEM-20261214-0021-v1 (8.1, T-03)', () => {
    expect(TEXTOS_SAIR).toEqual({
      sair: 'Sair',
      saindo: 'Saindo…',
      falhou: 'Não foi possível sair. Sua sessão pode continuar aberta. Tente de novo pelo menu.',
      deNovo: 'Tentar sair de novo',
      fecharAviso: 'Fechar aviso',
    });
  });
});
```

E, no mesmo arquivo, os acréscimos (importe `ESTADO_INICIAL_DO_SAIR`, `proximoEstadoDoSair`, `avisoVisivel`,
`rotuloDoBotao`, `localAtivoDoAviso`, `regiaoDoSairExiste`, `conteudoDaRegiao`, `destinoAoFecharAviso` e os tipos
`EstadoDoSair`, `EventoDoSair`, `LocalDoAviso` de `./sair`):

```ts
// 0.5.0 (B-4 do DEC-DEM-20261214-0021-v1; 02, seção 3; ADR-43 e ADR-44): o estado do Sair é um redutor puro da casca.
const aplicar = (...tipos: EventoDoSair['tipo'][]): EstadoDoSair =>
  tipos.reduce<EstadoDoSair>((e, tipo) => proximoEstadoDoSair(e, { tipo }), ESTADO_INICIAL_DO_SAIR);

const ESTADOS: ReadonlyArray<readonly [string, EstadoDoSair]> = [
  ['parado', aplicar()],
  ['saindo', aplicar('iniciou')],
  ['falhou com aviso', aplicar('iniciou', 'falhou')],
  ['falhou com o aviso fechado', aplicar('iniciou', 'falhou', 'fechouAviso')],
  ['saindo de novo', aplicar('iniciou', 'falhou', 'iniciou')],
];

describe('proximoEstadoDoSair (02, seção 3; GS-01, GS-10, GS-11)', () => {
  it('estado inicial: parado, sem falha, sem aviso, sem pedido de foco, congelado', () => {
    expect(ESTADO_INICIAL_DO_SAIR).toEqual({ fase: 'parado', falhas: 0, avisoAberto: false, pedidoDeFoco: 0 });
    expect(Object.isFrozen(ESTADO_INICIAL_DO_SAIR)).toBe(true);
  });

  it('parado + iniciou → saindo, sem aviso', () => {
    expect(aplicar('iniciou')).toEqual({ fase: 'saindo', falhas: 0, avisoAberto: false, pedidoDeFoco: 0 });
  });

  it('saindo + iniciou → o mesmo objeto (GS-10: nenhuma segunda saída)', () => {
    const saindo = aplicar('iniciou');
    expect(proximoEstadoDoSair(saindo, { tipo: 'iniciou' })).toBe(saindo);
  });

  it('saindo + falhou → falhou, uma falha a mais, aviso aberto e um pedido de foco novo', () => {
    expect(aplicar('iniciou', 'falhou')).toEqual({ fase: 'falhou', falhas: 1, avisoAberto: true, pedidoDeFoco: 1 });
  });

  it('falhou + fechouAviso → só o aviso fecha; as falhas e o pedido de foco ficam (GS-11)', () => {
    expect(aplicar('iniciou', 'falhou', 'fechouAviso')).toEqual({ fase: 'falhou', falhas: 1, avisoAberto: false, pedidoDeFoco: 1 });
  });

  it('falhou + iniciou → saindo, e o aviso sai da tela; a segunda falha o traz de volta, com pedido novo (CA-04.3)', () => {
    expect(aplicar('iniciou', 'falhou', 'iniciou')).toEqual({ fase: 'saindo', falhas: 1, avisoAberto: false, pedidoDeFoco: 1 });
    expect(aplicar('iniciou', 'falhou', 'iniciou', 'falhou')).toEqual({ fase: 'falhou', falhas: 2, avisoAberto: true, pedidoDeFoco: 2 });
    expect(aplicar('iniciou', 'falhou', 'fechouAviso', 'iniciou', 'falhou')).toMatchObject({ falhas: 2, avisoAberto: true });
  });

  it.each([
    ['parado', aplicar()],
    ['saindo', aplicar('iniciou')],
    ['falhou com o aviso fechado', aplicar('iniciou', 'falhou', 'fechouAviso')],
  ])('%s + fechouAviso → o mesmo objeto', (_nome, antes) => {
    expect(proximoEstadoDoSair(antes, { tipo: 'fechouAviso' })).toBe(antes);
  });

  it.each([
    ['parado', aplicar()],
    ['falhou', aplicar('iniciou', 'falhou')],
  ])('%s + falhou → o mesmo objeto (falha só vem de uma saída em curso)', (_nome, antes) => {
    expect(proximoEstadoDoSair(antes, { tipo: 'falhou' })).toBe(antes);
  });

  it('não há evento de sucesso: nenhuma sequência de eventos volta o rótulo a "Sair" depois de uma falha (GS-01, GS-11)', () => {
    const tipos: EventoDoSair['tipo'][] = ['iniciou', 'falhou', 'fechouAviso'];
    let estados: EstadoDoSair[] = [aplicar('iniciou', 'falhou')];
    for (let passo = 0; passo < 4; passo++) estados = estados.flatMap((e) => tipos.map((tipo) => proximoEstadoDoSair(e, { tipo })));
    for (const e of estados) expect(rotuloDoBotao(e), JSON.stringify(e)).not.toBe(TEXTOS_SAIR.sair);
  });
});

describe('derivados do estado do Sair', () => {
  it('rotuloDoBotao: "Sair", "Saindo…" e, depois da primeira falha, "Tentar sair de novo" até a saída dar certo', () => {
    expect(ESTADOS.map(([nome, e]) => [nome, rotuloDoBotao(e)])).toEqual([
      ['parado', 'Sair'],
      ['saindo', 'Saindo…'],
      ['falhou com aviso', 'Tentar sair de novo'],
      ['falhou com o aviso fechado', 'Tentar sair de novo'],
      ['saindo de novo', 'Saindo…'],
    ]);
  });

  it('avisoVisivel só com a fase falhou e o aviso aberto', () => {
    expect(ESTADOS.map(([, e]) => avisoVisivel(e))).toEqual([false, false, true, false, false]);
  });

  it('a região existe a partir da primeira tentativa (ADR-44): parado não tem região', () => {
    expect(ESTADOS.map(([, e]) => regiaoDoSairExiste(e))).toEqual([false, true, true, true, true]);
  });

  it('o local ativo é a gaveta aberta; fechada, o cabeçalho', () => {
    expect(localAtivoDoAviso(true)).toBe('gaveta');
    expect(localAtivoDoAviso(false)).toBe('cabecalho');
  });

  it('conteudoDaRegiao: "Saindo…" só no cabeçalho ativo; o aviso só no local ativo; nada no inativo', () => {
    const [, saindo] = ESTADOS[1]!;
    const [, comAviso] = ESTADOS[2]!;
    const [, fechado] = ESTADOS[3]!;
    expect(conteudoDaRegiao(saindo, 'cabecalho', 'cabecalho')).toBe('saindo');
    expect(conteudoDaRegiao(saindo, 'gaveta', 'gaveta')).toBeNull();
    expect(conteudoDaRegiao(saindo, 'cabecalho', 'gaveta')).toBeNull();
    expect(conteudoDaRegiao(comAviso, 'cabecalho', 'cabecalho')).toBe('aviso');
    expect(conteudoDaRegiao(comAviso, 'gaveta', 'gaveta')).toBe('aviso');
    expect(conteudoDaRegiao(comAviso, 'cabecalho', 'gaveta')).toBeNull();
    expect(conteudoDaRegiao(comAviso, 'gaveta', 'cabecalho')).toBeNull();
    expect(conteudoDaRegiao(fechado, 'cabecalho', 'cabecalho')).toBeNull();
  });

  it('em todo estado e local ativo, no máximo um local tem o aviso (CA-03.6)', () => {
    const locais: LocalDoAviso[] = ['cabecalho', 'gaveta'];
    for (const [nome, e] of ESTADOS)
      for (const ativo of locais) expect(locais.filter((l) => conteudoDaRegiao(e, l, ativo) === 'aviso').length, `${nome}, ${ativo}`).toBeLessThanOrEqual(1);
  });

  it('destinoAoFecharAviso: na barra do celular, "Menu"; no menu lateral e na gaveta, o botão de saída (03, 2.2)', () => {
    expect(destinoAoFecharAviso('cabecalho', false)).toBe('menu');
    expect(destinoAoFecharAviso('cabecalho', true)).toBe('botaoSair');
    expect(destinoAoFecharAviso('gaveta', true)).toBe('botaoSair');
    expect(destinoAoFecharAviso('gaveta', false)).toBe('botaoSair');
  });
});
```

Em `e2e/casca-sair-falha.spec.ts`, a linha 15 e 16 passam a:

```ts
// O texto da 03 do DEC-DEM-20261214-0021-v1 (8.1, T-03), por extenso: o teste falha se ele mudar sem querer.
const AVISO = 'Não foi possível sair. Sua sessão pode continuar aberta. Tente de novo pelo menu.';
```

- [ ] **Passo 2: ver falhar**

Rodar: `pnpm -C /home/deploy/servidor/projetos/ws-orquestrador-demandas test src/components/casca/sair.test.ts`
Esperado: FAIL (as funções novas não existem; `TEXTOS_SAIR` sem `fecharAviso` e com o `falhou` antigo).

- [ ] **Passo 3: o código**

Em `src/components/casca/sair.ts`: o comentário do topo ganha a linha da 0.5.0; o comentário de `TEXTOS_SAIR` passa a
"Textos da 03 do DEC-DEM-20261214-0021-v1 (seção 8.1, T-03)"; `tentarSair` **não muda** (GS-01). Acrescentar:

```ts
// 0.5.0 (B-4 do DEC-DEM-20261214-0021-v1; 02, seção 3; ADR-43 e ADR-44): o estado do Sair é da casca, num redutor puro,
// e não do botão; fechar a gaveta não descarta o resultado. O sucesso não é evento: a tela vai a /entrar e a casca sai
// da tela. Nenhuma função daqui lê sessão, cookie, rota, armazenamento ou histórico (CV-16, GS-06).
export const TEXTOS_SAIR = {
  sair: 'Sair',
  saindo: 'Saindo…',
  falhou: 'Não foi possível sair. Sua sessão pode continuar aberta. Tente de novo pelo menu.',
  deNovo: 'Tentar sair de novo',
  fecharAviso: 'Fechar aviso',
} as const;

export type FaseDoSair = 'parado' | 'saindo' | 'falhou';
export type EstadoDoSair = Readonly<{ fase: FaseDoSair; falhas: number; avisoAberto: boolean; pedidoDeFoco: number }>;
export type EventoDoSair = Readonly<{ tipo: 'iniciou' }> | Readonly<{ tipo: 'falhou' }> | Readonly<{ tipo: 'fechouAviso' }>;

export const ESTADO_INICIAL_DO_SAIR: EstadoDoSair = Object.freeze({ fase: 'parado', falhas: 0, avisoAberto: false, pedidoDeFoco: 0 });

export function proximoEstadoDoSair(estado: EstadoDoSair, evento: EventoDoSair): EstadoDoSair {
  switch (evento.tipo) {
    case 'iniciou':
      // Já saindo: nada muda (GS-10). Senão, o aviso sai da tela durante o "Saindo…" (CA-04.3).
      return estado.fase === 'saindo' ? estado : { ...estado, fase: 'saindo', avisoAberto: false };
    case 'falhou':
      return estado.fase === 'saindo'
        ? { fase: 'falhou', falhas: estado.falhas + 1, avisoAberto: true, pedidoDeFoco: estado.pedidoDeFoco + 1 }
        : estado;
    case 'fechouAviso':
      // As falhas ficam: o botão continua "Tentar sair de novo" (GS-11).
      return estado.fase === 'falhou' && estado.avisoAberto ? { ...estado, avisoAberto: false } : estado;
    default: {
      const desconhecido: never = evento;
      return desconhecido;
    }
  }
}

export const avisoVisivel = (estado: EstadoDoSair): boolean => estado.fase === 'falhou' && estado.avisoAberto;

export function rotuloDoBotao(estado: EstadoDoSair): string {
  if (estado.fase === 'saindo') return TEXTOS_SAIR.saindo;
  return estado.falhas > 0 ? TEXTOS_SAIR.deNovo : TEXTOS_SAIR.sair;
}

// ADR-44: uma região role="status" por local, com o texto só no local ativo.
export type LocalDoAviso = 'cabecalho' | 'gaveta';
export const localAtivoDoAviso = (gavetaAberta: boolean): LocalDoAviso => (gavetaAberta ? 'gaveta' : 'cabecalho');
export const regiaoDoSairExiste = (estado: EstadoDoSair): boolean => estado.fase !== 'parado';

export type ConteudoDaRegiao = 'saindo' | 'aviso' | null;
export function conteudoDaRegiao(estado: EstadoDoSair, local: LocalDoAviso, localAtivo: LocalDoAviso): ConteudoDaRegiao {
  if (local !== localAtivo) return null;
  if (avisoVisivel(estado)) return 'aviso';
  // A linha "Saindo…" é só da barra do celular (03, 3.1); na gaveta, o próprio botão já diz "Saindo…".
  return estado.fase === 'saindo' && local === 'cabecalho' ? 'saindo' : null;
}

// 03, 2.2: depois de "Fechar aviso", o foco vai ao botão de saída visível do mesmo local; na barra do celular, que não
// tem esse botão, a "Menu". Nunca ao body (CA-04.2).
export function destinoAoFecharAviso(local: LocalDoAviso, botaoSairVisivel: boolean): 'botaoSair' | 'menu' {
  return local === 'gaveta' || botaoSairVisivel ? 'botaoSair' : 'menu';
}
```

O `BotaoSair` de hoje lê `TEXTOS_SAIR.falhou` e `.deNovo` e continua compilando; o texto novo do aviso já aparece nele.

- [ ] **Passo 4: ver passar** — `pnpm -C <repo> test src/components/casca/sair.test.ts`, depois `pnpm -C <repo> test`
  (segundo plano), `lint`, `typecheck` e `pnpm -C <repo> test:e2e e2e/casca-sair-falha.spec.ts` (o e2e inteiro em
  segundo plano). Na entrega: o diff de `casca-sair-falha.spec.ts` só na constante e no comentário dela.

### T02. Estado do Sair na casca: `useSair`, `BotaoSair` só de apresentação, `AvisoDoSair` e guarda CV-16 (GS-01 a GS-03)

**Engenheiro:** `engenheiro-frontend` · **Risco:** alto (o único caminho que encerra a sessão; guarda CV-16) · **Cobre:**
RF-03 (CA-03.1, CA-03.3, CA-03.4, CA-03.5, CA-03.6), RF-05 (CA-05.1), RF-06 (CA-06.1, CA-06.2), GS-01, GS-02, GS-03,
GS-05 (por HTML), GS-06, GS-08, GS-10, RNF-01 (aviso em 1280 e na gaveta aberta) · **Regra de comando:** G0.

GS-01, GS-02 e GS-03 ficam **nesta tarefa, inteiros** (04, seção 4, item 1): a tarefa não termina com `casca.test.ts`
vermelho nem com regra afrouxada, e não se divide.

**Arquivos:**
- Criar: `src/components/casca/useSair.ts`, `src/components/casca/AvisoDoSair.tsx`,
  `src/components/casca/aviso-do-sair.test.ts`, `e2e/saida.ts`, `e2e/casca-sair-estado.spec.ts`
- Modificar: `src/components/casca/sair.ts` (acréscimo de `ControleDoSair`, `PassosDaSaida`, `conduzirSaida`),
  `src/components/casca/BotaoSair.tsx`, `src/components/casca/GavetaMenu.tsx`, `src/components/CabecalhoPainel.tsx`;
  testes da G5: `src/components/casca/sair.test.ts`, `test/estatico/casca.test.ts`, `e2e/casca-sair-falha.spec.ts`,
  `src/components/casca/gaveta-qa.test.ts`; `test/estatico/piso-de-assercoes.test.ts`

**Interfaces produzidas:** `ControleDoSair`, `PassosDaSaida`, `conduzirSaida`, `useSair`, `BotaoSair` e `AvisoDoSair`
com as props da G7 (o `aoFechar` do aviso é da T03), as props novas da `GavetaMenu` e o apoio `e2e/saida.ts` (G7).

- [ ] **Passo 1: escrever os testes que falham**

(a) `src/components/casca/sair.test.ts` — acréscimo de `conduzirSaida` (GS-01, GS-10):

```ts
// T02 do DEC-DEM-20261214-0021-v1 (D-06): a condução da saída, com os passos injetados, sem DOM.
function passos(encerrar: () => Promise<unknown>) {
  const eventos: EventoDoSair['tipo'][] = [];
  const idas: string[] = [];
  const p: PassosDaSaida = {
    emAndamento: { current: false },
    despachar: (e) => eventos.push(e.tipo),
    encerrar,
    irParaEntrar: () => idas.push('/entrar'),
  };
  return { p, eventos, idas };
}

describe('conduzirSaida (GS-01, GS-10)', () => {
  it('sucesso: iniciou e /entrar, sem falhou; a guarda fica ligada (a casca sai da tela)', async () => {
    const { p, eventos, idas } = passos(async () => ({ data: { success: true }, error: null }));
    await conduzirSaida(p);
    expect(eventos).toEqual(['iniciou']);
    expect(idas).toEqual(['/entrar']);
    expect(p.emAndamento.current).toBe(true);
  });

  it.each<[string, () => Promise<unknown>]>([
    ['429', async () => ({ data: null, error: { status: 429 } })],
    ['500', async () => ({ data: null, error: { status: 500 } })],
    ['rede fora', () => Promise.reject(new TypeError('Failed to fetch'))],
    ['resposta fora do formato', async () => null],
  ])('falha (%s): iniciou e falhou, nunca /entrar (GS-01)', async (_nome, encerrar) => {
    const { p, eventos, idas } = passos(encerrar);
    await conduzirSaida(p);
    expect(eventos).toEqual(['iniciou', 'falhou']);
    expect(idas).toEqual([]);
    expect(p.emAndamento.current).toBe(false);
  });

  it('segunda chamada com a primeira em curso: um só encerrar e um só iniciou (GS-10)', async () => {
    let soltar: (v: unknown) => void = () => undefined;
    const encerrar = vi.fn(() => new Promise<unknown>((r) => (soltar = r)));
    const { p, eventos } = passos(encerrar);
    const primeira = conduzirSaida(p);
    const segunda = conduzirSaida(p);
    expect(encerrar).toHaveBeenCalledTimes(1);
    soltar({ data: null, error: { status: 500 } });
    await Promise.all([primeira, segunda]);
    expect(eventos).toEqual(['iniciou', 'falhou']);
  });

  it('depois de uma falha, a nova tentativa encerra de novo', async () => {
    const encerrar = vi.fn(async () => ({ data: null, error: { status: 500 } }));
    const { p, eventos } = passos(encerrar);
    await conduzirSaida(p);
    await conduzirSaida(p);
    expect(encerrar).toHaveBeenCalledTimes(2);
    expect(eventos).toEqual(['iniciou', 'falhou', 'iniciou', 'falhou']);
  });
});
```

(b) `src/components/casca/sair.test.ts` — o `describe('BotaoSair.tsx')` (linhas 49 a 72) é trocado por estes dois
(G5; o `semComentario` fica):

```ts
const semComentario = (fonte: string) => fonte.replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, '');
const fonteDe = (arquivo: string) => semComentario(readFileSync(fileURLToPath(new URL(arquivo, import.meta.url)), 'utf8'));

describe('useSair.ts: o único lugar que encerra e navega (GS-01, GS-02)', () => {
  const fonte = fonteDe('./useSair.ts');

  it('não navega em `finally`: /entrar uma vez, só no passo irParaEntrar, que conduzirSaida chama só com "saiu"', () => {
    expect(fonte).not.toMatch(/\bfinally\b/);
    expect(fonte.match(/router\.replace\(/g)).toHaveLength(1);
    expect(fonte).toMatch(/irParaEntrar: \(\) => \{\s*router\.replace\('\/entrar'\);\s*router\.refresh\(\);\s*\}/);
  });

  it('a decisão é de conduzirSaida (tentarSair); o estado é o redutor puro; o encerramento é o do Better Auth', () => {
    expect(fonte).toMatch(/conduzirSaida\(\{/);
    expect(fonte).toMatch(/useReducer\(proximoEstadoDoSair, ESTADO_INICIAL_DO_SAIR\)/);
    expect(fonte).toMatch(/encerrar: async \(\) => \{\s*return await authClient\(\)\.signOut\(\);\s*\}/);
    expect(fonte).not.toMatch(/\bconsole\./);
  });
});

describe('BotaoSair.tsx: só apresentação (ADR-43)', () => {
  const fonte = fonteDe('./BotaoSair.tsx');
  const html = (estado: EstadoDoSair) =>
    renderToStaticMarkup(createElement(BotaoSair, { estado, aoSair: () => undefined, refDoBotao: { current: null }, className: 'w-full' }));

  it('antes de qualquer tentativa: só o botão "Sair", sem aviso', () => {
    const s = html(ESTADO_INICIAL_DO_SAIR);
    expect(s).toMatch(/^<button type="button"[^>]*>Sair<\/button>$/);
    expect(s).not.toContain('role=');
    expect(s).not.toContain(TEXTOS_SAIR.falhou);
  });

  it('saindo: "Saindo…" desabilitado; depois de uma falha, "Tentar sair de novo" habilitado, também com o aviso fechado', () => {
    expect(html(aplicar('iniciou'))).toMatch(/^<button type="button" disabled=""[^>]*>Saindo…<\/button>$/);
    expect(html(aplicar('iniciou', 'falhou'))).toMatch(/^<button type="button"(?![^>]*disabled)[^>]*>Tentar sair de novo<\/button>$/);
    expect(html(aplicar('iniciou', 'falhou', 'fechouAviso'))).toMatch(/>Tentar sair de novo<\/button>$/);
  });

  it('não encerra, não navega, não decide, não guarda estado e não mostra aviso', () => {
    expect(fonte).not.toMatch(/\bsignOut\b|\btentarSair\b|\bconduzirSaida\b|\buseRouter\b|\buseState\b|\buseReducer\b|<Alerta\b|<AvisoDoSair\b/);
  });

  it('o foco depois da falha: só um pedido novo, e só se o botão está visível (03, 2.2; CA-03.5)', () => {
    expect(fonte).toMatch(/if \(estado\.pedidoDeFoco === pedidoVisto\.current\) return;/);
    expect(fonte).toMatch(/getClientRects\(\)\.length > 0/);
  });
});
```

Atualize a importação do topo (`vi` continua; entram `conduzirSaida`, `type PassosDaSaida` e os nomes da T01). O
`vi.mock('next/navigation', …)` fica.

(c) `src/components/casca/aviso-do-sair.test.ts` (novo):

```ts
// T02 do DEC-DEM-20261214-0021-v1 (ADR-44; CA-03.6, CA-05.1; GS-05, GS-08): o aviso do Sair, pelo HTML do servidor. A
// região role="status" só existe depois da primeira tentativa; o texto fica só no local ativo; o aviso é só a constante.
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { AvisoDoSair } from './AvisoDoSair';
import { ESTADO_INICIAL_DO_SAIR, proximoEstadoDoSair, TEXTOS_SAIR, type EstadoDoSair, type EventoDoSair, type LocalDoAviso } from './sair';

const aplicar = (...tipos: EventoDoSair['tipo'][]): EstadoDoSair =>
  tipos.reduce<EstadoDoSair>((e, tipo) => proximoEstadoDoSair(e, { tipo }), ESTADO_INICIAL_DO_SAIR);
const html = (estado: EstadoDoSair, local: LocalDoAviso, localAtivo: LocalDoAviso) =>
  renderToStaticMarkup(createElement(AvisoDoSair, { estado, local, localAtivo, aoFechar: () => undefined }));
const regiao = (s: string) => /<div role="status"[^>]*>([\s\S]*?)<\/div>/.exec(s)?.[1];

describe('AvisoDoSair (ADR-44)', () => {
  it('parado: nada no HTML, nem região (as páginas sem tentativa não ganham role="status")', () => {
    expect(html(ESTADO_INICIAL_DO_SAIR, 'cabecalho', 'cabecalho')).toBe('');
    expect(html(ESTADO_INICIAL_DO_SAIR, 'gaveta', 'gaveta')).toBe('');
  });

  it('saindo, no cabeçalho ativo: a região com a linha "Saindo…" só abaixo de 768 px, sem caixa de erro', () => {
    const s = html(aplicar('iniciou'), 'cabecalho', 'cabecalho');
    expect(regiao(s)).toMatch(/^<span class="[^"]*\bmd:hidden\b[^"]*">Saindo…<\/span>$/);
    expect(s).not.toContain('data-aviso-do-sair');
    expect(s).not.toContain('bg-erro-fundo');
  });

  it('saindo, na gaveta: a região existe e fica vazia (o botão já diz "Saindo…")', () => {
    expect(regiao(html(aplicar('iniciou'), 'gaveta', 'gaveta'))).toBe('');
  });

  it.each<[LocalDoAviso]>([['cabecalho'], ['gaveta']])('falha, %s ativo: a região tem só a constante, na caixa de erro marcada pelo local (GS-05)', (local) => {
    const s = html(aplicar('iniciou', 'falhou'), local, local);
    expect(regiao(s)).toBe(TEXTOS_SAIR.falhou);
    expect(s).toContain(`data-aviso-do-sair="${local}"`);
    expect(s).toMatch(/class="[^"]*\bborder-erro\b[^"]*\bbg-erro-fundo\b[^"]*\btext-erro\b/);
    expect(s.match(/role="status"/g)).toHaveLength(1);
  });

  it('falha, local inativo: a região existe vazia, sem caixa (um só aviso no DOM, CA-03.6)', () => {
    const s = html(aplicar('iniciou', 'falhou'), 'cabecalho', 'gaveta');
    expect(regiao(s)).toBe('');
    expect(s).not.toContain(TEXTOS_SAIR.falhou);
    expect(s).not.toContain('data-aviso-do-sair');
  });

  it('aviso fechado: a região existe vazia, sem caixa', () => {
    const s = html(aplicar('iniciou', 'falhou', 'fechouAviso'), 'cabecalho', 'cabecalho');
    expect(regiao(s)).toBe('');
    expect(s).not.toContain('data-aviso-do-sair');
  });

  it('a fonte não usa HTML cru, style nem console (GS-05, GS-08)', () => {
    const fonte = readFileSync(fileURLToPath(new URL('./AvisoDoSair.tsx', import.meta.url)), 'utf8');
    expect(fonte).not.toMatch(/dangerouslySetInnerHTML|innerHTML|style=\{|\.style\b|console\./);
  });
});
```

(d) `test/estatico/casca.test.ts` (G5, GS-03 e GS-06), exatamente assim:
- em `REGRAS`, depois da regra `'Server Action'`, a nona:

```ts
  // 0.5.0 (GS-06 do DEC-DEM-20261214-0021-v1): o estado do Sair e a reserva de foco ficam só na memória do React.
  { nome: 'histórico e mensagens', padrao: /\bhistory\s*\.\s*(?:pushState|replaceState|state)\b|\bpostMessage\s*\(/ },
```

- no `arrayContaining` (linhas 38 a 46), acrescentar `'src/components/casca/AvisoDoSair.tsx'` e
  `'src/components/casca/useSair.ts'`;
- em "cada regra reprova a forma plantada", acrescentar:

```ts
    expect(achadosDaCasca(x, "history.pushState({}, '', '/x');")).toEqual([`${x}: histórico e mensagens`]);
    expect(achadosDaCasca(x, 'window.history.replaceState(null, "");')).toEqual([`${x}: histórico e mensagens`]);
    expect(achadosDaCasca(x, 'const s = window.history.state;')).toEqual([`${x}: histórico e mensagens`]);
    expect(achadosDaCasca(x, "window.parent.postMessage('x', '*');")).toEqual([`${x}: histórico e mensagens`]);
```

- em "deixa passar o que é da casca", acrescentar:

```ts
    expect(achadosDaCasca(x, "window.addEventListener('popstate', aoVoltar);\nconst c = window.location.pathname;")).toEqual([]);
```

- o teste do Sair (linhas 76 a 83) passa a:

```ts
  it('"Sair" é a função de hoje: authClient().signOut() e depois /entrar, só no useSair, e sem link na casca (GS-03)', () => {
    const sair = semComentario(ler('src/components/casca/useSair.ts'));
    expect(sair).toMatch(/await authClient\(\)\.signOut\(\);/);
    expect(sair).toMatch(/router\.replace\('\/entrar'\);/);
    for (const a of ['src/components/casca/useSair.ts', 'src/components/casca/BotaoSair.tsx', 'src/components/casca/AvisoDoSair.tsx'])
      expect(semComentario(ler(a)), a).not.toMatch(/<a\b|<Link\b|\bhref\b/);
    for (const a of ['src/components/CabecalhoPainel.tsx', 'src/components/casca/GavetaMenu.tsx'])
      expect(semComentario(ler(a)), a).not.toMatch(/<a\b|<Link\b|\bhref\s*=\s*[{'"`]/);
    const comSignOut = arquivos.filter((a) => /\bsignOut\b/.test(semComentario(ler(a))));
    expect(comSignOut).toEqual(['src/components/casca/useSair.ts']);
  });
```

O comentário do topo do arquivo ganha: "0.5.0: o Sair passa ao useSair (GS-03), e a nona regra barra histórico e
mensagens (GS-06)". Nenhuma outra linha muda.

(e) `e2e/saida.ts` (novo, G7):

```ts
// Apoio dos e2e do Sair da 0.5.0 (DEC-DEM-20261214-0021-v1): a rota de saída presa até o teste soltar, com a contagem
// dos pedidos. Enquanto presa, nada chega ao servidor; `deVerdade` deixa o pedido seguir ao servidor de verdade.
import type { Cookie, Page, Route } from '@playwright/test';

export const ROTA_DE_SAIDA = '**/api/auth/sign-out';
// O texto da 03 (8.1, T-03), por extenso: o teste falha se ele mudar sem querer.
export const AVISO_DO_SAIR = 'Não foi possível sair. Sua sessão pode continuar aberta. Tente de novo pelo menu.';
// RNF-02: o aviso e o fechamento da gaveta em até 1 s.
export const LIMITE_DE_1_S = { timeout: 1_000 } as const;

export type Resposta = (rota: Route) => Promise<void>;
export const com500 =
  (corpo = 'Erro ficticio do servidor.'): Resposta =>
  (rota) =>
    rota.fulfill({ status: 500, contentType: 'application/json', body: JSON.stringify({ message: corpo }) });
export const deVerdade: Resposta = (rota) => rota.continue();

export async function prenderSaida(page: Page): Promise<{ metodos: string[]; soltar: (r: Resposta) => void }> {
  const metodos: string[] = [];
  let soltar: (r: Resposta) => void = () => undefined;
  const escolhida = new Promise<Resposta>((resolver) => (soltar = resolver));
  await page.route(ROTA_DE_SAIDA, async (rota) => {
    metodos.push(rota.request().method());
    await (await escolhida)(rota);
  });
  return { metodos, soltar };
}

export const cookiesDeSessao = async (page: Page): Promise<Cookie[]> =>
  (await page.context().cookies()).filter((c) => /session_token$/.test(c.name));
```

(f) `e2e/casca-sair-estado.spec.ts` (novo, B-4):

```ts
// DEC-DEM-20261214-0021-v1, T02 (B-4; RF-03; ADR-43 e ADR-44; GS-01, GS-02, GS-10): o estado do Sair é da casca.
// Fechar a gaveta durante o "Saindo…" não descarta o resultado: a falha aparece no banner, com role="status", o foco
// fica onde estava ("Menu") e a sessão segue valendo; o sucesso, com a gaveta fechada, vai a /entrar. Um clique a mais
// durante o "Saindo…" não gera segundo POST. A resposta do POST fica presa até o teste soltar (sem espera por tempo).
// Só leitura: entra pela API e abre telas; não cria demanda (C-36), e encerra só a sessão do próprio teste.
import type { Page } from '@playwright/test';
import { abrirGaveta, entrarComo, expect, test } from './apoio';
import { AVISO_DO_SAIR, com500, cookiesDeSessao, deVerdade, LIMITE_DE_1_S, prenderSaida } from './saida';

const CELULAR = { width: 390, height: 844 } as const;
const COMPUTADOR = { width: 1280, height: 720 } as const;
const gaveta = (page: Page) => page.getByRole('dialog', { name: 'Menu' });
const botaoMenu = (page: Page) => page.getByRole('button', { name: 'Menu', exact: true });
const regiaoDoBanner = (page: Page) => page.getByRole('banner').getByRole('status');

async function sairPelaGavetaEFecharComEsc(page: Page) {
  await entrarComo(page, 'cto');
  await page.goto('/demandas');
  await abrirGaveta(page);
  const presa = await prenderSaida(page);
  await gaveta(page).getByRole('button', { name: 'Sair', exact: true }).click();
  await expect(gaveta(page).getByRole('button', { name: 'Saindo…' })).toBeDisabled();
  await page.keyboard.press('Escape');
  await expect(gaveta(page)).toBeHidden(LIMITE_DE_1_S);
  await expect(botaoMenu(page)).toBeFocused();
  // A linha "Saindo…" da barra (03, 3.1), na região que nasceu no clique.
  await expect(regiaoDoBanner(page)).toHaveText('Saindo…');
  return presa;
}

test.describe('celular (390 × 844)', () => {
  test.use({ viewport: CELULAR });

  test('CA-03.1, CA-03.5 e CA-03.6: a falha depois de fechar a gaveta aparece no banner com role="status"; foco em "Menu"; sessão viva', async ({ page }) => {
    const { metodos, soltar } = await sairPelaGavetaEFecharComEsc(page);
    soltar(com500());
    await expect(regiaoDoBanner(page)).toHaveText(AVISO_DO_SAIR, LIMITE_DE_1_S);
    await expect(page.getByText(AVISO_DO_SAIR)).toHaveCount(1);
    await expect(botaoMenu(page)).toBeFocused();
    await expect(page).toHaveURL(/\/demandas$/);
    expect(await cookiesDeSessao(page)).toHaveLength(1);
    expect((await page.request.get('/api/demandas')).status(), 'a sessão segue valendo').toBe(200);
    expect(metodos).toEqual(['POST']);
  });

  test('CA-03.4: com a gaveta fechada, o sucesso leva a /entrar e o cookie antigo recebe 401', async ({ page }) => {
    const { soltar } = await sairPelaGavetaEFecharComEsc(page);
    const antes = await page.context().cookies();
    expect(await cookiesDeSessao(page), 'cookie de sessão antes de soltar').toHaveLength(1);
    soltar(deVerdade);
    await expect(page).toHaveURL(/\/entrar$/);
    await page.context().addCookies(antes);
    expect((await page.request.get('/api/demandas')).status(), 'cookie antigo depois de sair').toBe(401);
  });

  test('CA-03.3 e GS-10: reaberta no "Saindo…", a gaveta mostra o botão desabilitado; clicar não gera POST; a falha chega à gaveta com o foco no botão (CA-05.1)', async ({ page }) => {
    const { metodos, soltar } = await sairPelaGavetaEFecharComEsc(page);
    await abrirGaveta(page);
    const botao = gaveta(page).getByRole('button', { name: 'Saindo…' });
    await expect(botao).toBeDisabled();
    await botao.click({ force: true });
    soltar(com500());
    const deNovo = gaveta(page).getByRole('button', { name: 'Tentar sair de novo', exact: true });
    await expect(deNovo).toBeFocused(LIMITE_DE_1_S);
    await expect(gaveta(page).getByRole('status')).toHaveText(AVISO_DO_SAIR);
    await expect(page.getByText(AVISO_DO_SAIR)).toHaveCount(1);
    expect(metodos).toEqual(['POST']);
  });
});

test.describe('computador (1280 × 720)', () => {
  test.use({ viewport: COMPUTADOR });

  test('GS-10: duplo clique em "Sair" faz um POST só; a falha vem no banner com o foco em "Tentar sair de novo"', async ({ page }) => {
    await entrarComo(page, 'cto');
    await page.goto('/demandas');
    const { metodos, soltar } = await prenderSaida(page);
    await page.getByRole('banner').getByRole('button', { name: 'Sair', exact: true }).dblclick();
    await expect(page.getByRole('banner').getByRole('button', { name: 'Saindo…' })).toBeDisabled();
    soltar(com500());
    await expect(regiaoDoBanner(page)).toHaveText(AVISO_DO_SAIR, LIMITE_DE_1_S);
    await expect(page.getByRole('banner').getByRole('button', { name: 'Tentar sair de novo', exact: true })).toBeFocused();
    expect(metodos).toEqual(['POST']);
  });
});
```

Nota do CA-03.4: o cookie conferido é o que estava no contexto antes de soltar a resposta; a forma é a do
`casca-sair-falha.spec.ts` (`addCookies(antes)` e o 401).

(g) `e2e/casca-sair-falha.spec.ts` e `src/components/casca/gaveta-qa.test.ts`: as mudanças da G5. Em `gaveta-qa.test.ts`:

```ts
import { ESTADO_INICIAL_DO_SAIR, type ControleDoSair } from './sair';
const CONTROLE_PARADO: ControleDoSair = { estado: ESTADO_INICIAL_DO_SAIR, sair: () => undefined, fecharAviso: () => undefined };
// e nas duas chamadas de GavetaMenu: { …, controleDoSair: CONTROLE_PARADO, localAtivoDoAviso: 'gaveta' }
```

- [ ] **Passo 2: ver falhar**

Rodar: `pnpm -C <repo> test src/components/casca test/estatico/casca.test.ts`
Esperado: FAIL (`useSair.ts` e `AvisoDoSair.tsx` não existem; `conduzirSaida` não existe; `comSignOut` ainda é
`BotaoSair.tsx`).
Rodar: `pnpm -C <repo> test:e2e e2e/casca-sair-estado.spec.ts`
Esperado: FAIL no CA-03.1 (o resultado some com a gaveta; nada de `role="status"` no banner) — é o B-4.

- [ ] **Passo 3: o código**

`src/components/casca/sair.ts` — acréscimo:

```ts
// T02 do DEC-DEM-20261214-0021-v1 (D-06): o que o CabecalhoPainel repassa às duas áreas.
export type ControleDoSair = { estado: EstadoDoSair; sair: () => void; fecharAviso: () => void };

// A condução da saída, com os passos injetados para ter teste sem DOM: um encerramento por vez (GS-10); /entrar só
// com 'saiu' (GS-01); na falha, a guarda solta e o redutor recebe `falhou`. Com 'saiu', a guarda fica ligada: a casca
// está saindo da tela.
export type PassosDaSaida = {
  emAndamento: { current: boolean };
  despachar: (evento: EventoDoSair) => void;
  encerrar: () => Promise<unknown>;
  irParaEntrar: () => void;
};

export async function conduzirSaida(passos: PassosDaSaida): Promise<void> {
  if (passos.emAndamento.current) return;
  passos.emAndamento.current = true;
  passos.despachar({ tipo: 'iniciou' });
  const resultado = await tentarSair(passos.encerrar);
  if (resultado === 'saiu') {
    passos.irParaEntrar();
    return;
  }
  passos.emAndamento.current = false;
  passos.despachar({ tipo: 'falhou' });
}
```

`src/components/casca/useSair.ts` (novo):

```ts
// O Sair da casca (CV-16; ADR-43 do DEC-DEM-20261214-0021-v1): o único lugar que encerra a sessão, pelo cliente do
// Better Auth (POST com Origin), e que vai a /entrar. Chamado só pelo CabecalhoPainel, que repassa o estado às duas
// áreas; o resultado não depende da gaveta nem do botão (B-4, GS-02).
import { useRouter } from 'next/navigation';
import { useCallback, useReducer, useRef } from 'react';
import { authClient } from '../../lib/auth-cliente';
import { conduzirSaida, ESTADO_INICIAL_DO_SAIR, proximoEstadoDoSair, type ControleDoSair } from './sair';

export function useSair(): ControleDoSair {
  const router = useRouter();
  const [estado, despachar] = useReducer(proximoEstadoDoSair, ESTADO_INICIAL_DO_SAIR);
  const emAndamento = useRef(false);

  const sair = useCallback(() => {
    void conduzirSaida({
      emAndamento,
      despachar,
      encerrar: async () => {
        return await authClient().signOut();
      },
      irParaEntrar: () => {
        router.replace('/entrar');
        router.refresh();
      },
    });
  }, [router]);

  const fecharAviso = useCallback(() => despachar({ tipo: 'fechouAviso' }), []);

  return { estado, sair, fecharAviso };
}
```

`src/components/casca/BotaoSair.tsx` (troca inteira; o comentário de topo diz o que é na 0.5.0, sem as palavras da
G3.6):

```tsx
'use client';

// "Sair" da casca (03, 3.2 e 3.3; CV-16). 0.5.0 (ADR-43 do DEC-DEM-20261214-0021-v1): só apresentação. O estado é da
// casca (useSair, no CabecalhoPainel), o mesmo no menu lateral e na gaveta. "Saindo…" desabilitado durante a saída;
// "Tentar sair de novo" depois da primeira falha, até a saída dar certo. Nada de link: não existe saída por GET. Depois
// de uma falha, o botão pega o foco uma vez por falha, só se estiver visível e já montado quando ela chegou: o do menu
// lateral escondido abaixo de 768 px não pega, e a gaveta reaberta não rouba o foco de "Fechar menu".
import { useEffect, useRef, type RefObject } from 'react';
import { Botao } from '../Botao';
import { rotuloDoBotao, TEXTOS_SAIR, type EstadoDoSair } from './sair';

type Props = { estado: EstadoDoSair; aoSair: () => void; refDoBotao: RefObject<HTMLButtonElement | null>; className?: string };

export function BotaoSair({ estado, aoSair, refDoBotao, className }: Props) {
  const pedidoVisto = useRef(estado.pedidoDeFoco);

  useEffect(() => {
    if (estado.pedidoDeFoco === pedidoVisto.current) return;
    pedidoVisto.current = estado.pedidoDeFoco;
    const botao = refDoBotao.current;
    if (botao && botao.getClientRects().length > 0) botao.focus();
  }, [estado.pedidoDeFoco, refDoBotao]);

  return (
    <Botao
      ref={refDoBotao}
      variante="sobre-escuro"
      onClick={aoSair}
      carregando={estado.fase === 'saindo'}
      textoCarregando={TEXTOS_SAIR.saindo}
      className={className}
    >
      {rotuloDoBotao(estado)}
    </Botao>
  );
}
```

`src/components/casca/AvisoDoSair.tsx` (novo; o `aoFechar` já entra na prop, mas o botão "Fechar aviso" é da T03):

```tsx
'use client';

// Aviso do Sair (03, 3.4, C4; ADR-44 do DEC-DEM-20261214-0021-v1). Uma região role="status" por local (cabeçalho e
// gaveta), que só existe depois da primeira tentativa de sair: as páginas sem tentativa não ganham região. O texto fica
// só na região do local ativo (a gaveta, se aberta; senão o cabeçalho), para haver um só aviso no DOM (CA-03.6). Mostra
// só a constante, nunca nada do servidor (GS-05). Sem conteúdo, não tem altura nem caixa. Visual do Alerta de erro.
import { conteudoDaRegiao, regiaoDoSairExiste, TEXTOS_SAIR, type EstadoDoSair, type LocalDoAviso } from './sair';

type Props = { estado: EstadoDoSair; local: LocalDoAviso; localAtivo: LocalDoAviso; aoFechar: () => void; className?: string };

const CAIXA = 'flex flex-wrap items-start gap-2 rounded-campo border-l-4 border-erro bg-erro-fundo px-4 py-3 text-erro';

export function AvisoDoSair({ estado, local, localAtivo, className }: Props) {
  if (!regiaoDoSairExiste(estado)) return null;
  const conteudo = conteudoDaRegiao(estado, local, localAtivo);
  const classe = conteudo === 'aviso' ? [CAIXA, className].filter(Boolean).join(' ') : conteudo === 'saindo' ? 'px-4 pb-2' : undefined;
  return (
    <div data-aviso-do-sair={conteudo === 'aviso' ? local : undefined} className={classe}>
      <div role="status" className="min-w-0 flex-1">
        {conteudo === 'aviso' ? TEXTOS_SAIR.falhou : null}
        {conteudo === 'saindo' ? <span className="text-sm font-semibold text-texto-claro md:hidden">{TEXTOS_SAIR.saindo}</span> : null}
      </div>
    </div>
  );
}
```

`src/components/casca/GavetaMenu.tsx`: props novas `controleDoSair: ControleDoSair` e `localAtivoDoAviso: LocalDoAviso`;
`const botaoSair = useRef<HTMLButtonElement>(null);`; o bloco da conta passa a:

```tsx
          <div className="mt-auto flex flex-col gap-3 border-t border-marinho-luz pt-4">
            <p className="text-sm text-texto-claro">{conta}</p>
            <AvisoDoSair
              estado={controleDoSair.estado}
              local="gaveta"
              localAtivo={localAtivoDoAviso}
              aoFechar={() => {
                botaoSair.current?.focus();
                controleDoSair.fecharAviso();
              }}
            />
            <BotaoSair estado={controleDoSair.estado} aoSair={controleDoSair.sair} refDoBotao={botaoSair} className="w-full" />
          </div>
```

O comentário do topo ganha: "0.5.0: o estado do Sair é da casca (CabecalhoPainel); a gaveta só o mostra (ADR-43, ADR-44)".
Nada mais muda na gaveta nesta tarefa.

`src/components/CabecalhoPainel.tsx` (D-07): `const controleDoSair = useSair();`,
`const localAtivo = localAtivoDoAviso(gavetaAberta);`, `const botaoSairLateral = useRef<HTMLButtonElement>(null);` e o
`header` passa a:

```tsx
      <header className="superficie-escura sticky top-0 z-20 bg-marinho text-texto-claro md:flex md:h-screen md:w-54 md:shrink-0 md:flex-col md:overflow-y-auto xl:w-62">
        <div className="flex h-14 items-center gap-3 px-4 md:hidden">{/* "Menu" e a marca compacta, como hoje */}</div>
        <div className="hidden flex-1 flex-col gap-6 px-4 pt-6 md:flex">
          <MarcaWs variante="escura" comLink />
          <nav aria-label="Principal">
            <ItensDoMenu caminho={caminho} />
          </nav>
          <p className="mt-auto border-t border-marinho-luz pt-4 text-sm text-texto-claro">{conta}</p>
        </div>
        {/* ADR-44 e D-07: um nó só, fora dos dois blocos de largura: abaixo da barra no celular; entre a conta e o botão
            no menu lateral. */}
        <AvisoDoSair
          estado={controleDoSair.estado}
          local="cabecalho"
          localAtivo={localAtivo}
          aoFechar={() => {
            const lateral = botaoSairLateral.current;
            const destino = destinoAoFecharAviso('cabecalho', lateral !== null && lateral.getClientRects().length > 0);
            (destino === 'botaoSair' ? lateral : botaoMenu.current)?.focus();
            controleDoSair.fecharAviso();
          }}
          className="mx-4 mb-2 md:mt-3 md:mb-0"
        />
        <div className="hidden px-4 pt-3 pb-6 md:block">
          <BotaoSair estado={controleDoSair.estado} aoSair={controleDoSair.sair} refDoBotao={botaoSairLateral} className="w-full" />
        </div>
      </header>
      <GavetaMenu
        aberta={gavetaAberta}
        caminho={caminho}
        conta={conta}
        botaoMenu={botaoMenu}
        aoFechar={() => setGavetaAberta(false)}
        controleDoSair={controleDoSair}
        localAtivoDoAviso={localAtivo}
      />
```

O comentário do topo ganha a linha da 0.5.0 (dono do estado do Sair; aviso entre a conta e o botão).

Por fim, as mudanças da G5 em `e2e/casca-sair-falha.spec.ts` e o `PISO` (D-14) com o comentário "T02 do
DEC-DEM-20261214-0021-v1 (GS-01 a GS-03, GS-05, GS-06, GS-10): contado no fim da tarefa." e as contagens finais de
`test/estatico/casca.test.ts`, `src/components/casca/sair.test.ts`, `src/components/casca/aviso-do-sair.test.ts`,
`e2e/casca-sair-falha.spec.ts` e `e2e/casca-sair-estado.spec.ts`.

- [ ] **Passo 4: ver passar** — `pnpm -C <repo> test src/components/casca test/estatico`, `pnpm -C <repo> test:e2e
  e2e/casca-sair-estado.spec.ts e2e/casca-sair-falha.spec.ts e2e/casca.spec.ts e2e/casca-qa.spec.ts`, depois `pnpm test`
  e `pnpm test:e2e` inteiros (segundo plano), `lint` e `typecheck`. Na entrega: o diff de `casca.test.ts` item a item
  contra o GS-03 (a) a (e); as quatro buscas da G4 e o resultado de cada uma; a contagem de `expect(` de
  `casca.test.ts` (era 26 em `7053565`), `sair.test.ts` (17) e `casca-sair-falha.spec.ts` (22), nenhuma abaixo.

### T03. "Fechar aviso", foco, folga de `12rem` e contraste do aviso do Sair

**Engenheiro:** `engenheiro-frontend` · **Risco:** baixo · **Cobre:** RF-04 (CA-04.1 a CA-04.4), RF-05 (CA-05.2 por Esc,
véu e "Fechar menu"), RF-06 (CA-06.3), GS-05 (e2e do marcador), GS-11 (e2e), RNF-01 (o aviso com a gaveta fechada em
390 e em 1280; a linha "Saindo…"), RNF-02, RNF-03 · **Regra de comando:** G0.

**Arquivos:**
- Criar: `e2e/casca-aviso-do-sair.spec.ts`
- Modificar: `src/components/casca/AvisoDoSair.tsx`, `src/app/globals.css`,
  `src/components/casca/aviso-do-sair.test.ts` (acréscimos), `test/estatico/contraste-tokens.test.ts` (G5),
  `test/estatico/piso-de-assercoes.test.ts`

**Interfaces consumidas:** `AvisoDoSair` com `aoFechar` (T02), `destinoAoFecharAviso` (T01), `e2e/saida.ts` (T02).

- [ ] **Passo 1: escrever os testes que falham**

(a) `src/components/casca/aviso-do-sair.test.ts` — acréscimos:

```ts
describe('"Fechar aviso" (T03; 03, C4; CA-04.4)', () => {
  it('com o aviso: um botão irmão da região, fora dela, com o nome "Fechar aviso" e o ícone fora da leitura', () => {
    const s = html(aplicar('iniciou', 'falhou'), 'cabecalho', 'cabecalho');
    expect(s).toMatch(/<div role="status"[^>]*>[^<]*<\/div><button type="button" aria-label="Fechar aviso"[^>]*><svg[^>]*aria-hidden="true"/);
    expect(s).toMatch(/<button[^>]*class="[^"]*\bmin-h-11\b[^"]*\bmin-w-11\b/);
    expect(s).toMatch(/data-aviso-do-sair="cabecalho" class="[^"]*\bsuperficie-clara\b/);
  });

  it('sem o aviso (saindo, inativo ou fechado), nada de "Fechar aviso"', () => {
    for (const [e, local, ativo] of [
      [aplicar('iniciou'), 'cabecalho', 'cabecalho'],
      [aplicar('iniciou', 'falhou'), 'cabecalho', 'gaveta'],
      [aplicar('iniciou', 'falhou', 'fechouAviso'), 'gaveta', 'gaveta'],
    ] as const)
      expect(html(e, local, ativo)).not.toContain(TEXTOS_SAIR.fecharAviso);
  });
});

describe('globals.css: anel de foco na caixa clara e folga do topo com o aviso (03, 3.1 e 6.4; D-09)', () => {
  const css = readFileSync(fileURLToPath(new URL('../../app/globals.css', import.meta.url)), 'utf8');

  it('.superficie-clara volta o anel a acao-escura, sem cor nova', () => {
    expect(css).toMatch(/\.superficie-clara\s*\{\s*--cor-foco:\s*var\(--color-acao-escura\);\s*\}/);
  });

  it('abaixo de 768 px, com o aviso no cabeçalho, a folga do topo passa a 12rem', () => {
    expect(css).toMatch(/@media \(width < 768px\)\s*\{\s*:root:has\(\[data-aviso-do-sair='cabecalho'\]\)\s*\{\s*--altura-cabecalho:\s*12rem;\s*\}\s*\}/);
  });
});
```

(b) `test/estatico/contraste-tokens.test.ts` — G5: `NAO_TEXTUAL` ganha `['acao-escura', 'erro-fundo']` (o anel na caixa)
e `['erro', 'erro-fundo']` (o ícone).

(c) `e2e/casca-aviso-do-sair.spec.ts` (novo):

```ts
// DEC-DEM-20261214-0021-v1, T03 (RF-04, RF-05, RF-06; 03, C1 a C4; GS-05, GS-11; RNF-01 a RNF-03): o aviso do Sair só
// some quando a pessoa o fecha ou tenta de novo; "Fechar aviso" leva o foco a "Menu" na barra do celular e a "Tentar
// sair de novo" no menu lateral e na gaveta; a barra com o aviso cabe na folga de 12rem; o anel de foco na caixa é o do
// claro; o aviso nunca mostra o que o servidor mandou. Só leitura (C-36): a saída de verdade nunca roda aqui.
import type { Locator, Page } from '@playwright/test';
import { abrirGaveta, entrarComo, expect, semViolacoes, test } from './apoio';
import { AVISO_DO_SAIR, com500, LIMITE_DE_1_S, prenderSaida, ROTA_DE_SAIDA } from './saida';

const CELULAR = { width: 390, height: 844 } as const;
const ESTREITO = { width: 320, height: 640 } as const;
const COMPUTADOR = { width: 1280, height: 720 } as const;
const gaveta = (page: Page) => page.getByRole('dialog', { name: 'Menu' });
const banner = (page: Page) => page.getByRole('banner');
const botaoMenu = (page: Page) => page.getByRole('button', { name: 'Menu', exact: true });
const fecharAviso = (area: Locator) => area.getByRole('button', { name: 'Fechar aviso', exact: true });
const deNovo = (area: Locator) => area.getByRole('button', { name: 'Tentar sair de novo', exact: true });
const variavel = (page: Page, nome: string) => page.evaluate((n) => getComputedStyle(document.documentElement).getPropertyValue(n).trim(), nome);

// Falha com 500 (sem prender) a partir do botão "Sair" da área.
async function falhar(page: Page, area: Locator, corpo?: string): Promise<void> {
  await page.route(ROTA_DE_SAIDA, com500(corpo));
  await area.getByRole('button', { name: 'Sair', exact: true }).click();
  await expect(area.getByRole('status')).toHaveText(AVISO_DO_SAIR, LIMITE_DE_1_S);
}

// A falha com a gaveta fechada, em 390: o aviso fica no banner.
async function falharComAGavetaFechada(page: Page, corpo?: string): Promise<void> {
  await entrarComo(page, 'cto');
  await page.goto('/demandas');
  await abrirGaveta(page);
  await falhar(page, gaveta(page), corpo);
  await page.keyboard.press('Escape');
  await expect(gaveta(page)).toBeHidden(LIMITE_DE_1_S);
  await expect(banner(page).getByRole('status')).toHaveText(AVISO_DO_SAIR, LIMITE_DE_1_S);
}

test.describe('celular (390 × 844)', () => {
  test.use({ viewport: CELULAR });

  test('CA-05.2, CA-04.4 e 03, 3.1: o aviso passa ao banner; "Fechar aviso" com 44 px e anel do claro; folga de 12rem e barra que cabe em 390 e 320 px; axe', async ({ page }) => {
    await falharComAGavetaFechada(page);
    const fechar = fecharAviso(banner(page));
    const caixa = await fechar.boundingBox();
    expect(caixa?.width ?? 0).toBeGreaterThanOrEqual(44);
    expect(caixa?.height ?? 0).toBeGreaterThanOrEqual(44);
    expect(await fechar.evaluate((e) => getComputedStyle(e).getPropertyValue('--cor-foco').trim())).toBe(await variavel(page, '--color-acao-escura'));
    expect(await variavel(page, '--altura-cabecalho')).toBe('12rem');
    for (const janela of [CELULAR, ESTREITO]) {
      await page.setViewportSize(janela);
      await expect.poll(async () => (await banner(page).boundingBox())?.height ?? Infinity, `${janela.width} px`).toBeLessThanOrEqual(184);
      expect(await page.evaluate(() => document.documentElement.scrollWidth), `${janela.width} px sem rolagem lateral`).toBeLessThanOrEqual(janela.width);
    }
    await page.setViewportSize(CELULAR);
    await semViolacoes(page, 'aviso do Sair no banner, gaveta fechada (390 × 844)');
  });

  test('CA-04.2 e GS-11: "Fechar aviso" pelo Enter: o aviso some, o foco vai a "Menu", a folga volta a 4rem e o botão da gaveta continua "Tentar sair de novo"', async ({ page }) => {
    await falharComAGavetaFechada(page);
    await fecharAviso(banner(page)).focus();
    await page.keyboard.press('Enter');
    await expect(page.getByText(AVISO_DO_SAIR)).toHaveCount(0);
    await expect(botaoMenu(page)).toBeFocused();
    expect(await variavel(page, '--altura-cabecalho')).toBe('4rem');
    await abrirGaveta(page);
    await expect(deNovo(gaveta(page))).toBeVisible();
    await expect(gaveta(page).getByRole('button', { name: 'Sair', exact: true })).toHaveCount(0);
  });

  test('CA-05.2 pelo véu e por "Fechar menu"; dentro da gaveta, "Fechar aviso" pelo Espaço leva o foco a "Tentar sair de novo" da gaveta', async ({ page }) => {
    await entrarComo(page, 'cto');
    await page.goto('/demandas');
    await abrirGaveta(page);
    await falhar(page, gaveta(page));
    await page.mouse.click(380, 400); // o véu, à direita da gaveta de 320 px
    await expect(gaveta(page)).toBeHidden(LIMITE_DE_1_S);
    await expect(banner(page).getByRole('status')).toHaveText(AVISO_DO_SAIR, LIMITE_DE_1_S);
    await abrirGaveta(page);
    await expect(gaveta(page).getByRole('status')).toHaveText(AVISO_DO_SAIR);
    await expect(page.getByText(AVISO_DO_SAIR)).toHaveCount(1);
    await gaveta(page).getByRole('button', { name: 'Fechar menu' }).click();
    await expect(banner(page).getByRole('status')).toHaveText(AVISO_DO_SAIR, LIMITE_DE_1_S);
    await abrirGaveta(page);
    await fecharAviso(gaveta(page)).focus();
    await page.keyboard.press('Space');
    await expect(page.getByText(AVISO_DO_SAIR)).toHaveCount(0);
    await expect(deNovo(gaveta(page))).toBeFocused();
  });

  test('GS-05: o 500 com um marcador no corpo não aparece na tela; só a constante', async ({ page }) => {
    await falharComAGavetaFechada(page, 'MARCADOR-DO-SERVIDOR (fictício)');
    expect(await page.locator('body').innerText()).not.toContain('MARCADOR-DO-SERVIDOR');
    await expect(banner(page).getByRole('status')).toHaveText(AVISO_DO_SAIR);
  });

  test('RNF-01: a linha "Saindo…" na barra passa no axe; CA-06.3: o aviso em 390 continua um só, visível, em 1280', async ({ page }) => {
    await entrarComo(page, 'cto');
    await page.goto('/demandas');
    await abrirGaveta(page);
    const { soltar } = await prenderSaida(page);
    await gaveta(page).getByRole('button', { name: 'Sair', exact: true }).click();
    await page.keyboard.press('Escape');
    await expect(banner(page).getByRole('status')).toHaveText('Saindo…');
    await semViolacoes(page, 'linha "Saindo…" na barra (390 × 844)');
    soltar(com500());
    await expect(banner(page).getByRole('status')).toHaveText(AVISO_DO_SAIR, LIMITE_DE_1_S);
    await page.setViewportSize(COMPUTADOR);
    await expect(page.getByText(AVISO_DO_SAIR)).toHaveCount(1);
    await expect(page.getByText(AVISO_DO_SAIR)).toBeVisible();
  });
});

test.describe('computador (1280 × 720)', () => {
  test.use({ viewport: COMPUTADOR });

  test('CA-04.1, CA-04.2 e GS-11: o aviso atravessa a troca de tela; "Fechar aviso" pelo clique leva o foco a "Tentar sair de novo"; axe', async ({ page }) => {
    await entrarComo(page, 'cto');
    await page.goto('/demandas');
    await falhar(page, banner(page));
    await semViolacoes(page, 'aviso do Sair no menu lateral (1280 × 720)');
    await banner(page).getByRole('navigation', { name: 'Principal' }).getByRole('link', { name: 'Nova demanda' }).click();
    await expect(page.getByRole('heading', { level: 1, name: 'Nova demanda' })).toBeVisible();
    await expect(banner(page).getByRole('status')).toHaveText(AVISO_DO_SAIR);
    await fecharAviso(banner(page)).click();
    await expect(page.getByText(AVISO_DO_SAIR)).toHaveCount(0);
    await expect(deNovo(banner(page))).toBeFocused();
  });

  test('CA-04.3: na segunda tentativa, o aviso sai da tela durante o "Saindo…" e volta com a nova falha', async ({ page }) => {
    await entrarComo(page, 'cto');
    await page.goto('/demandas');
    await falhar(page, banner(page));
    await page.unroute(ROTA_DE_SAIDA);
    const { metodos, soltar } = await prenderSaida(page);
    await deNovo(banner(page)).click();
    await expect(page.getByText(AVISO_DO_SAIR)).toHaveCount(0);
    soltar(com500());
    await expect(banner(page).getByRole('status')).toHaveText(AVISO_DO_SAIR, LIMITE_DE_1_S);
    await expect(deNovo(banner(page))).toBeFocused();
    expect(metodos).toEqual(['POST']);
  });
});
```

- [ ] **Passo 2: ver falhar**

Rodar: `pnpm -C <repo> test src/components/casca/aviso-do-sair.test.ts` e
`pnpm -C <repo> test:e2e e2e/casca-aviso-do-sair.spec.ts`
Esperado: FAIL (sem "Fechar aviso"; sem `.superficie-clara`; folga continua `4rem`). O teste de contraste nasce verde
(os pares já passam nos tokens de hoje: guarda, declarada na entrega).

- [ ] **Passo 3: o código**

`src/components/casca/AvisoDoSair.tsx` (D-08): `CAIXA` ganha `superficie-clara` e troca `px-4` por `py-3 pr-1 pl-4`; a
função passa a receber `aoFechar`; depois da região, só com `conteudo === 'aviso'`:

```tsx
      {conteudo === 'aviso' ? (
        <button
          type="button"
          aria-label={TEXTOS_SAIR.fecharAviso}
          onClick={aoFechar}
          className="inline-flex min-h-11 min-w-11 shrink-0 items-center justify-center rounded-campo text-erro"
        >
          <Icone>
            <path d="M6 6l12 12M18 6 6 18" />
          </Icone>
        </button>
      ) : null}
```

(com `import { Icone } from './ItensDoMenu';`). O comentário do topo ganha: "'Fechar aviso' fica fora da região, para o
anúncio ser só a frase; o foco depois dele é do dono do local (destinoAoFecharAviso)".

`src/app/globals.css`, dentro de `@layer base`, logo depois de `.superficie-escura` (D-09):

```css
  /* 0.5.0 (03, 6.4 do DEC-DEM-20261214-0021-v1): a caixa clara do aviso do Sair fica dentro da superfície marinho; o
     anel volta à cor do claro, porque o branco não chega a 3:1 sobre erro-fundo. */
  .superficie-clara {
    --cor-foco: var(--color-acao-escura);
  }

  /* 0.5.0 (03, 3.1): com o aviso do Sair na barra do celular, a barra cresce, e a folga do topo acompanha (WCAG 2.4.11).
     Sem script: o atributo só existe na caixa do aviso visível no cabeçalho. */
  @media (width < 768px) {
    :root:has([data-aviso-do-sair='cabecalho']) {
      --altura-cabecalho: 12rem;
    }
  }
```

Nenhum token, cor, hexadecimal ou animação novos. `PISO` ganha `e2e/casca-aviso-do-sair.spec.ts` e a contagem nova de
`src/components/casca/aviso-do-sair.test.ts`.

Se a barra com o aviso passar de 184 px em 320 px (o texto em mais de 4 linhas), **não** mude texto nem tamanho: devolva
a tarefa ao `03-interface` com a medida (a 03 garante 4 linhas em 320 px).

- [ ] **Passo 4: ver passar** — os dois arquivos isolados, `pnpm -C <repo> test test/estatico/contraste-tokens.test.ts
  test/estatico/casca-qa.test.ts`, depois `pnpm test` e `pnpm test:e2e` inteiros (segundo plano), `lint` e `typecheck`.
  Na entrega: o tempo de cada teste do spec novo (nenhum acima de 24 s).

## Fase 2 — Gaveta e voltar (R-03)

### T04. A gaveta fecha no voltar e no avançar (`popstate`), com a reserva de foco em "Menu"

**Engenheiro:** `engenheiro-frontend` · **Risco:** baixo · **Cobre:** RF-01 (CA-01.1 a CA-01.5), RF-02 (regressão),
RF-03 (CA-03.2), RF-05 (CA-05.2 pelo voltar), GS-06 (sem `pushState`, pela regra da T02), GS-07, GS-08, GS-09, RNF-02,
RNF-08 · **Regra de comando:** G0.

**Arquivos:**
- Criar: `src/components/casca/voltar.ts`, `src/components/casca/voltar.test.ts`, `e2e/casca-voltar.spec.ts`
- Modificar: `src/components/casca/GavetaMenu.tsx`, `src/components/casca/FocoNaTrocaDeTela.tsx`,
  `src/components/CabecalhoPainel.tsx`; G5: `src/components/casca/gaveta-qa.test.ts`, `test/estatico/casca.test.ts`;
  `test/estatico/piso-de-assercoes.test.ts`

**Interfaces produzidas:** `AlvoDoVoltar`, `ouvirVoltar`, `reservaDoVoltar`, `alvoDoFocoNaTroca` (G7); props
`reservaDeFoco` da `GavetaMenu` e `reservaDeFoco` e `botaoMenu` do `FocoNaTrocaDeTela`.

- [ ] **Passo 1: escrever os testes que falham**

`src/components/casca/voltar.test.ts` (novo):

```ts
// T04 do DEC-DEM-20261214-0021-v1 (R-03; ADR-41, ADR-42; GS-07, GS-09): a gaveta ouve popstate só enquanto aberta e
// fecha pelo caminho de Esc e véu; quando o caminho muda, reserva o foco para "Menu", e o FocoNaTrocaDeTela o consome.
// Funções puras e varredura da fonte, sem DOM.
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import { alvoDoFocoNaTroca, ouvirVoltar, reservaDoVoltar, type AlvoDoVoltar } from './voltar';

const semComentario = (fonte: string) => fonte.replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, '');
const fonteDe = (a: string) => semComentario(readFileSync(fileURLToPath(new URL(a, import.meta.url)), 'utf8'));

// Um alvo de eventos de verdade (EventTarget do Node), com a lista dos ouvintes ligados por tipo.
function alvoQueConta() {
  const real = new EventTarget();
  const ligados = new Map<string, Set<() => void>>();
  const alvo: AlvoDoVoltar = {
    addEventListener: (tipo, ouvinte) => {
      ligados.set(tipo, (ligados.get(tipo) ?? new Set()).add(ouvinte));
      real.addEventListener(tipo, ouvinte);
    },
    removeEventListener: (tipo, ouvinte) => {
      ligados.get(tipo)?.delete(ouvinte);
      real.removeEventListener(tipo, ouvinte);
    },
  };
  const total = () => [...ligados.values()].reduce((n, s) => n + s.size, 0);
  return { alvo, real, ligados, total };
}

describe('ouvirVoltar (ADR-41; GS-09)', () => {
  it('ouve popstate só enquanto ligado; três aberturas e fechamentos não deixam ouvinte', () => {
    const { alvo, real, ligados, total } = alvoQueConta();
    let voltas = 0;
    for (let i = 0; i < 3; i++) {
      const parar = ouvirVoltar(alvo, () => voltas++);
      expect([...ligados.keys()]).toEqual(['popstate']);
      expect(total()).toBe(1);
      real.dispatchEvent(new Event('popstate'));
      parar();
      expect(total()).toBe(0);
      real.dispatchEvent(new Event('popstate'));
    }
    expect(voltas).toBe(3);
  });
});

describe('reservaDoVoltar e alvoDoFocoNaTroca (ADR-42)', () => {
  it('reserva o caminho novo só quando o caminho mudou; consulta e fragmento não reservam', () => {
    expect(reservaDoVoltar('/demandas/DEM-20261022-0001', '/demandas')).toBe('/demandas');
    expect(reservaDoVoltar('/demandas', '/demandas')).toBeNull();
    expect(reservaDoVoltar(null, '/demandas')).toBe('/demandas');
  });

  it('a troca de tela foca "Menu" só quando a reserva é o caminho novo; senão, o h1 (a regra da 0.1.13)', () => {
    expect(alvoDoFocoNaTroca('/demandas', '/demandas')).toBe('menu');
    expect(alvoDoFocoNaTroca(null, '/demandas')).toBe('h1');
    expect(alvoDoFocoNaTroca('/demandas', '/demandas/nova')).toBe('h1');
    expect(alvoDoFocoNaTroca('/demandas', null)).toBe('h1');
  });
});

describe('fontes (ADR-41, ADR-42; GS-07, GS-08)', () => {
  const gaveta = fonteDe('./GavetaMenu.tsx');
  const foco = fonteDe('./FocoNaTrocaDeTela.tsx');
  const cabecalho = fonteDe('../CabecalhoPainel.tsx');

  it('a gaveta liga o ouvinte só aberta e fecha pelo mesmo caminho de Esc e véu (destino "menu", close())', () => {
    expect(gaveta).toMatch(/if \(!aberta \|\| !dialogo\) return;\s*return ouvirVoltar\(window, \(\) => \{/);
    expect(gaveta.match(/ouvirVoltar\(/g)).toHaveLength(1);
    expect(gaveta).toMatch(/reservaDeFoco\.current = reservaDoVoltar\(caminhoAtual\.current, window\.location\.pathname\);\s*destino\.current = 'menu';\s*dialogo\.close\(\);/);
  });

  it('o endereço lido no popstate só vai à reserva: nunca a navegação, href, HTML ou texto (GS-07)', () => {
    expect(gaveta.match(/location\.pathname/g)).toHaveLength(1);
    for (const [nome, f] of [['GavetaMenu', gaveta], ['FocoNaTrocaDeTela', foco], ['CabecalhoPainel', cabecalho]] as const)
      expect(f, nome).not.toMatch(/router\.(?:push|replace)\(|innerHTML|dangerouslySetInnerHTML/);
    // A única leitura da reserva é a do FocoNaTrocaDeTela, que só a compara (alvoDoFocoNaTroca).
    expect([...gaveta.matchAll(/=\s*reservaDeFoco\.current\b/g)]).toHaveLength(0);
    expect([...cabecalho.matchAll(/=\s*reservaDeFoco\.current\b/g)]).toHaveLength(0);
    expect(foco.match(/=\s*reservaDeFoco\.current\b/g)).toHaveLength(1);
  });

  it('o FocoNaTrocaDeTela consome a reserva em toda troca de caminho e decide por alvoDoFocoNaTroca', () => {
    expect(foco).toMatch(/const reservado = reservaDeFoco\.current;\s*reservaDeFoco\.current = null;/);
    expect(foco).toMatch(/alvoDoFocoNaTroca\(reservado, caminho\) === 'menu'/);
  });

  it('a reserva só é escrita na gaveta (o caminho) e no FocoNaTrocaDeTela (null)', () => {
    const escritas = (f: string) => [...f.matchAll(/reservaDeFoco\.current = ([^;]+);/g)].map((m) => m[1]);
    expect(escritas(gaveta)).toEqual(['reservaDoVoltar(caminhoAtual.current, window.location.pathname)']);
    expect(escritas(foco)).toEqual(['null']);
    expect(escritas(cabecalho)).toEqual([]);
  });
});
```

`e2e/casca-voltar.spec.ts` (novo; D-13):

```ts
// DEC-DEM-20261214-0021-v1, T04 (R-03; RF-01, RF-02, CA-03.2 e CA-05.2; ADR-41 e ADR-42; RNF-02): em 390 × 844, a gaveta
// fecha em toda volta ou avanço do histórico (caminho, consulta ou fragmento), em até 1 s, com a página rolando, "Menu"
// com aria-expanded="false" e o foco nele; abrir e fechar a gaveta não deixa entrada no histórico. As entradas vêm de
// navegação do próprio app (link da fila, contador de status, "Nesta página"), nunca de page.goto: assim o voltar é o
// do roteador (popstate), e não uma recarga. Só leitura (C-36); o teste do Sair não encerra a sessão.
import type { Page } from '@playwright/test';
import { abrirGaveta, entrarComo, expect, test } from './apoio';
import { AVISO_DO_SAIR, com500, LIMITE_DE_1_S, prenderSaida } from './saida';

test.use({ viewport: { width: 390, height: 844 } });

const gaveta = (page: Page) => page.getByRole('dialog', { name: 'Menu' });
const botaoMenu = (page: Page) => page.getByRole('button', { name: 'Menu', exact: true });
const h1 = (page: Page) => page.locator('main h1');

// Da fila à T05 da primeira demanda da lista, pelo link (entrada do histórico do app). Devolve o caminho da T05.
async function daFilaAoDetalhe(page: Page): Promise<string> {
  await page.goto('/demandas');
  await expect(h1(page)).toHaveText('Demandas');
  const link = page.locator('main a[href^="/demandas/DEM-"]').first();
  const caminho = (await link.getAttribute('href')) ?? '';
  await link.click();
  await expect(page).toHaveURL(new RegExp(`${caminho}$`));
  await expect(h1(page)).not.toHaveText('Demandas');
  return caminho;
}

async function conferirGavetaFechada(page: Page): Promise<void> {
  await expect(page.locator('dialog#gaveta-menu')).not.toHaveAttribute('open', LIMITE_DE_1_S);
  await expect(page.locator('html')).not.toHaveClass(/\bgaveta-aberta\b/, LIMITE_DE_1_S);
  await expect(botaoMenu(page)).toHaveAttribute('aria-expanded', 'false', LIMITE_DE_1_S);
  await expect(botaoMenu(page)).toBeFocused(LIMITE_DE_1_S);
}

async function conferirQueRola(page: Page): Promise<void> {
  expect(await page.evaluate(() => getComputedStyle(document.documentElement).overflowY)).not.toBe('hidden');
  expect(await page.evaluate(() => document.documentElement.scrollHeight - window.innerHeight), 'a tela é mais alta que a janela').toBeGreaterThan(100);
  await page.evaluate(() => window.scrollTo(0, 0));
  await page.mouse.move(195, 600);
  await page.mouse.wheel(0, 400);
  await expect.poll(() => page.evaluate(() => window.scrollY)).toBeGreaterThan(0);
}

test.beforeEach(async ({ page }) => {
  await entrarComo(page, 'cto');
});

test('CA-01.1: na T05, vinda da fila, o voltar fecha a gaveta e mostra a fila; a página rola; foco em "Menu"', async ({ page }) => {
  await daFilaAoDetalhe(page);
  await abrirGaveta(page);
  await page.goBack();
  await expect(page).toHaveURL(/\/demandas$/);
  await conferirGavetaFechada(page);
  await expect(h1(page)).toHaveText('Demandas');
  await conferirQueRola(page);
});

test('CA-01.2: só a consulta muda (contador de status da fila): o voltar fecha a gaveta', async ({ page }) => {
  await page.goto('/demandas');
  const contador = page.getByRole('group', { name: 'Filtrar por status' }).locator('button[aria-pressed="false"]').first();
  await contador.click();
  await expect(page).toHaveURL(/\/demandas\?.*status=/);
  await abrirGaveta(page);
  await page.goBack();
  await expect(page).toHaveURL(/\/demandas$/);
  await conferirGavetaFechada(page);
});

test('CA-01.3: só o fragmento muda ("Nesta página" da T05): o voltar fecha a gaveta; a página rola', async ({ page }) => {
  await daFilaAoDetalhe(page);
  await page.getByRole('navigation', { name: 'Nesta página' }).getByRole('link', { name: 'Histórico' }).click();
  await expect(page).toHaveURL(/#/);
  await abrirGaveta(page);
  await page.goBack();
  await expect(page).not.toHaveURL(/#/);
  await conferirGavetaFechada(page);
  await conferirQueRola(page);
});

test('CA-01.4 e ADR-42: o avanço até a T05 fecha a gaveta com o foco em "Menu", e não no h1; depois, um item da gaveta volta a mandar o foco ao h1', async ({ page }) => {
  const detalhe = await daFilaAoDetalhe(page);
  await page.goBack();
  await expect(page).toHaveURL(/\/demandas$/);
  await abrirGaveta(page);
  await page.goForward();
  await expect(page).toHaveURL(new RegExp(`${detalhe}$`));
  await conferirGavetaFechada(page);
  await expect(h1(page)).not.toBeFocused();
  await conferirQueRola(page);
  // A reserva foi consumida: o item de outra tela segue a regra da 0.1.13 (CA-02.1).
  await abrirGaveta(page);
  await gaveta(page).getByRole('link', { name: 'Agentes e teto' }).click();
  await expect(page.getByRole('heading', { level: 1, name: 'Agentes e teto de gasto' })).toBeFocused();
});

test('CA-01.5: abrir e fechar a gaveta (Fechar menu, Esc, véu) não deixa entrada no histórico: um voltar leva à fila', async ({ page }) => {
  await daFilaAoDetalhe(page);
  await abrirGaveta(page);
  await gaveta(page).getByRole('button', { name: 'Fechar menu' }).click();
  await abrirGaveta(page);
  await page.keyboard.press('Escape');
  await abrirGaveta(page);
  await page.mouse.click(380, 400);
  await expect(gaveta(page)).toBeHidden();
  await page.goBack();
  await expect(page).toHaveURL(/\/demandas$/);
  await expect(h1(page)).toHaveText('Demandas');
});

test('CA-03.2 e CA-05.2: o voltar fecha a gaveta no "Saindo…"; a falha aparece no banner da tela nova, com o foco em "Menu"', async ({ page }) => {
  await daFilaAoDetalhe(page);
  await abrirGaveta(page);
  const { metodos, soltar } = await prenderSaida(page);
  await gaveta(page).getByRole('button', { name: 'Sair', exact: true }).click();
  await expect(gaveta(page).getByRole('button', { name: 'Saindo…' })).toBeDisabled();
  await page.goBack();
  await expect(page).toHaveURL(/\/demandas$/);
  await conferirGavetaFechada(page);
  soltar(com500());
  await expect(page.getByRole('banner').getByRole('status')).toHaveText(AVISO_DO_SAIR, LIMITE_DE_1_S);
  await expect(botaoMenu(page)).toBeFocused();
  expect((await page.request.get('/api/demandas')).status(), 'a sessão segue valendo').toBe(200);
  expect(metodos).toEqual(['POST']);
});
```

Se a fila em 390 × 844 não for mais alta que a janela (a asserção "a tela é mais alta que a janela" do CA-01.1), não
tire a asserção: troque o CA-01.1 para conferir a rolagem depois de um avanço até a T05 (como no CA-01.4) e diga na
entrega.

- [ ] **Passo 2: ver falhar**

Rodar: `pnpm -C <repo> test src/components/casca/voltar.test.ts` — FAIL (`voltar.ts` não existe).
Rodar: `pnpm -C <repo> test:e2e e2e/casca-voltar.spec.ts` — FAIL no CA-01.1 a CA-01.4 e no CA-03.2 (a gaveta fica aberta
depois do voltar: é o R-03). O CA-01.5 nasce verde (guarda, declarada na entrega).

- [ ] **Passo 3: o código**

`src/components/casca/voltar.ts` (novo):

```ts
// O voltar e o avançar do histórico com a gaveta aberta (R-03; ADR-41 e ADR-42 do DEC-DEM-20261214-0021-v1). A gaveta
// ouve popstate só enquanto aberta e fecha pelo mesmo caminho de Esc e véu, sem entrada própria no histórico. Quando o
// caminho mudou, ela reserva o foco para "Menu"; o FocoNaTrocaDeTela consome a reserva na troca de tela. O endereço
// lido só é comparado e guardado: nunca vira navegação, link ou texto (GS-07).
export type AlvoDoVoltar = {
  addEventListener(tipo: 'popstate', ouvinte: () => void): void;
  removeEventListener(tipo: 'popstate', ouvinte: () => void): void;
};

export function ouvirVoltar(alvo: AlvoDoVoltar, aoVoltar: () => void): () => void {
  const ouvinte = () => aoVoltar();
  alvo.addEventListener('popstate', ouvinte);
  return () => alvo.removeEventListener('popstate', ouvinte);
}

export function reservaDoVoltar(caminhoDaTela: string | null, caminhoDoEndereco: string): string | null {
  return caminhoDoEndereco === caminhoDaTela ? null : caminhoDoEndereco;
}

export function alvoDoFocoNaTroca(reservado: string | null, caminho: string | null): 'menu' | 'h1' {
  return reservado !== null && reservado === caminho ? 'menu' : 'h1';
}
```

`src/components/casca/GavetaMenu.tsx`: prop nova `reservaDeFoco: RefObject<string | null>`; o caminho mais novo num ref,
como o `aoFecharAtual`:

```tsx
  const caminhoAtual = useRef(caminho);
  useEffect(() => {
    caminhoAtual.current = caminho;
  }, [caminho]);

  // R-03 (ADR-41): com a gaveta aberta, a página está inerte, e as únicas mudanças de endereço possíveis são o item da
  // gaveta (que já fecha) e a travessia do histórico. Esta fecha pelo caminho de Esc e véu (evento close), com o foco
  // em "Menu"; se o caminho mudou, reserva o foco para "Menu" (ADR-42), e o h1 da tela nova não o toma.
  useEffect(() => {
    const dialogo = ref.current;
    if (!aberta || !dialogo) return;
    return ouvirVoltar(window, () => {
      if (!dialogo.open) return;
      reservaDeFoco.current = reservaDoVoltar(caminhoAtual.current, window.location.pathname);
      destino.current = 'menu';
      dialogo.close();
    });
  }, [aberta, reservaDeFoco]);
```

O comentário do topo ganha: "Fecha também na volta ou no avanço do histórico (R-03), sem pushState".

`src/components/casca/FocoNaTrocaDeTela.tsx`: props `{ reservaDeFoco, botaoMenu }` e o efeito passa a:

```tsx
  useEffect(() => {
    if (caminhoAnterior.current === caminho) return;
    caminhoAnterior.current = caminho;
    // ADR-42: a reserva vale para uma troca só, e sai em toda troca.
    const reservado = reservaDeFoco.current;
    reservaDeFoco.current = null;
    if (alvoDoFocoNaTroca(reservado, caminho) === 'menu') {
      botaoMenu.current?.focus();
      return;
    }
    const h1 = document.querySelector<HTMLElement>('main h1');
    if (!h1) return;
    if (!h1.hasAttribute('tabindex')) h1.setAttribute('tabindex', '-1');
    h1.focus();
  }, [caminho, reservaDeFoco, botaoMenu]);
```

`src/components/CabecalhoPainel.tsx`: `const reservaDeFoco = useRef<string | null>(null);`,
`<FocoNaTrocaDeTela reservaDeFoco={reservaDeFoco} botaoMenu={botaoMenu} />` e `reservaDeFoco={reservaDeFoco}` na
`GavetaMenu`. Mudanças da G5 em `gaveta-qa.test.ts` e `casca.test.ts`; `PISO` ganha `voltar.test.ts` e
`e2e/casca-voltar.spec.ts`.

- [ ] **Passo 4: ver passar** — os dois arquivos novos isolados, `pnpm -C <repo> test:e2e e2e/casca.spec.ts
  e2e/casca-qa.spec.ts e2e/moldura.spec.ts` (RF-02 sem edição), depois `pnpm test` e `pnpm test:e2e` inteiros (segundo
  plano), `lint` e `typecheck`. Na entrega: as quatro buscas da G4 e o tempo de cada teste do spec novo.

## Fase 3 — Textos (ORQ-25)

### T05. Passada de textos T-01 a T-11 por literal, com o teste contra a 03

**Engenheiro:** `engenheiro-frontend` · **Risco:** medio (textos de `auth-cliente.ts`, `decidir.ts` e `conferir.ts`,
sem comportamento novo) · **Cobre:** RF-07 (CA-07.1), RF-08 (CA-08.1 a CA-08.5), RNF-04, RNF-05, GS-12, GS-13, GS-14,
GS-15 · **Regra de comando:** G0.

**Arquivos:**
- Criar: `src/components/textos-0021.test.ts`
- Modificar: `src/modules/pacotes-decisao/decidir.ts`, `src/modules/pedido-construcao/conferir.ts`,
  `src/components/dados-do-pedido.ts`, `src/components/dados-das-etapas.ts`, `src/components/dados-da-demanda.ts`,
  `src/lib/auth-cliente.ts`; os testes da linha T05 da G5; `test/estatico/piso-de-assercoes.test.ts`

- [ ] **Passo 1: escrever o teste que falha**

`src/components/textos-0021.test.ts` (novo):

```ts
// DEC-DEM-20261214-0021-v1, T05 (ORQ-25; RF-07, RF-08; GS-12 a GS-15): cada texto revisto é o da própria entrega da
// ux-ui-design, por igualdade exata, lido do arquivo da entrega (03, seções 8.1 e 8.2); o inventário da seção 7 é
// fechado (T-01 a T-13); e o que os textos não podem afrouxar fica fixado: os 409 sem id nem nome e em minúscula, o 429
// num ramo só e sem prometer menos que o bloqueio real, e o alcance do C-28.
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { MENSAGENS_2FA, MENSAGENS_ENTRAR, mensagemDoErro, type EtapaDoAuth } from '../lib/auth-cliente';
import { MENSAGENS_DECISAO } from '../modules/pacotes-decisao/decidir';
import { MENSAGENS_PEDIDO } from '../modules/pedido-construcao/gerar';
import { TEXTOS_SAIR } from './casca/sair';
import { TEXTOS_DEMANDA } from './dados-da-demanda';
import { TEXTOS_ETAPAS_INDISPONIVEIS } from './dados-das-etapas';
import { MENSAGENS_PEDIDO_DO_SERVIDOR, orientacaoDoPedido, TEXTOS_PEDIDO } from './dados-do-pedido';

const entrega = readFileSync(new URL('../../docs/construcao/DEC-DEM-20261214-0021-v1/03-ux-ui-design.md', import.meta.url), 'utf8');
const trecho = (de: string, ate: string) => entrega.slice(entrega.indexOf(de), entrega.indexOf(ate));
const SECAO_7 = trecho('### 7.', '### 8.');
const SECAO_8 = trecho('#### 8.1', '#### 8.3');
const celulas = (linha: string) => linha.split('|').slice(1, -1).map((c) => c.trim());
const linhasDaTabela = (s: string) => s.split('\n').filter((l) => /^\| T-\d{2} \|/.test(l));
const constanteDa = (linha: string) => /^`([A-Z_]+\.[A-Za-z]+)`$/.exec(celulas(linha)[1] ?? '')?.[1];
function textoDa(constante: string): string | undefined {
  const linha = linhasDaTabela(SECAO_8).find((l) => constanteDa(l) === constante);
  const ultima = linha ? celulas(linha).at(-1) : undefined;
  return ultima ? ultima.slice(ultima.indexOf('"') + 1, ultima.lastIndexOf('"')) : undefined;
}

// O valor de cada constante da 8.1 e da 8.2 no código. ORIENTACAO não é exportada: sai pela orientacaoDoPedido, com um
// erro só no campo da linha (a primeira linha da lista é a do campo).
const NO_CODIGO: Readonly<Record<string, string | undefined>> = {
  'MENSAGENS_DECISAO.aguardaConfirmacao': MENSAGENS_DECISAO.aguardaConfirmacao,
  'MENSAGENS_PEDIDO.aguardaConfirmacao': MENSAGENS_PEDIDO.aguardaConfirmacao,
  'TEXTOS_SAIR.sair': TEXTOS_SAIR.sair,
  'TEXTOS_SAIR.saindo': TEXTOS_SAIR.saindo,
  'TEXTOS_SAIR.falhou': TEXTOS_SAIR.falhou,
  'TEXTOS_SAIR.deNovo': TEXTOS_SAIR.deNovo,
  'TEXTOS_SAIR.fecharAviso': TEXTOS_SAIR.fecharAviso,
  'TEXTOS_ETAPAS_INDISPONIVEIS.barra': TEXTOS_ETAPAS_INDISPONIVEIS.barra,
  'TEXTOS_ETAPAS_INDISPONIVEIS.acao': TEXTOS_ETAPAS_INDISPONIVEIS.acao,
  'TEXTOS_ETAPAS_INDISPONIVEIS.detalhe': TEXTOS_ETAPAS_INDISPONIVEIS.detalhe,
  'MENSAGENS_DECISAO.demandaFinal': MENSAGENS_DECISAO.demandaFinal,
  'MENSAGENS_PEDIDO.demandaFinal': MENSAGENS_PEDIDO.demandaFinal,
  'MENSAGENS_DECISAO.desatualizado': MENSAGENS_DECISAO.desatualizado,
  'MENSAGENS_PEDIDO.desatualizado': MENSAGENS_PEDIDO.desatualizado,
  'TEXTOS_DEMANDA.dicaNome': TEXTOS_DEMANDA.dicaNome,
  'TEXTOS_DEMANDA.avisoMinimizacao': TEXTOS_DEMANDA.avisoMinimizacao,
  'MENSAGENS_ENTRAR.muitasTentativas': MENSAGENS_ENTRAR.muitasTentativas,
  'MENSAGENS_2FA.naoCopiou': MENSAGENS_2FA.naoCopiou,
  'TEXTOS_PEDIDO.avisoDadoPessoal': TEXTOS_PEDIDO.avisoDadoPessoal,
  'TEXTOS_PEDIDO.confirmacao': TEXTOS_PEDIDO.confirmacao,
  'TEXTOS_PEDIDO.semConfirmacao': TEXTOS_PEDIDO.semConfirmacao,
  'MENSAGENS_PEDIDO.semConfirmacao': MENSAGENS_PEDIDO.semConfirmacao,
  'MENSAGENS_PEDIDO_DO_SERVIDOR.semConfirmacao': MENSAGENS_PEDIDO_DO_SERVIDOR.semConfirmacao,
  'ORIENTACAO.nome': orientacaoDoPedido(['demanda.titulo: nome'])[0],
  'ORIENTACAO.demanda': orientacaoDoPedido(['demanda.titulo: e-mail'])[0],
  'ORIENTACAO.esp': orientacaoDoPedido(['especificacao.conteudo: e-mail'])[0],
  'ORIENTACAO.risco': orientacaoDoPedido(['risco.conteudo: e-mail'])[0],
  'ORIENTACAO.decisao': orientacaoDoPedido(['decisao.opcaoEscolhida: e-mail'])[0],
  'TEXTOS_PEDIDO.orientacao': TEXTOS_PEDIDO.orientacao,
};

describe('03, seção 7: o inventário é fechado (CA-07.1)', () => {
  it('T-01 a T-13, cada um uma vez, na ordem, com as seis colunas preenchidas', () => {
    const linhas = linhasDaTabela(SECAO_7);
    expect(linhas.map((l) => celulas(l)[0])).toEqual(Array.from({ length: 13 }, (_, i) => `T-${String(i + 1).padStart(2, '0')}`));
    for (const l of linhas) expect(celulas(l).filter((c) => c.length > 0), celulas(l)[0]).toHaveLength(6);
  });
});

describe('03, seções 8.1 e 8.2: o texto no código é o da entrega (CA-08.1)', () => {
  it('a tabela foi achada, e este teste cobre exatamente as 29 linhas dela', () => {
    const constantes = linhasDaTabela(SECAO_8).map(constanteDa);
    expect(constantes).toHaveLength(29);
    expect([...constantes].sort()).toEqual(Object.keys(NO_CODIGO).sort());
  });

  it.each(Object.entries(NO_CODIGO))('%s', (constante, valor) => {
    const texto = textoDa(constante);
    expect(texto, `${constante} na 03`).toBeTruthy();
    expect(valor).toBe(texto);
  });

  it('RN-08: as duas cópias do 422 sem a confirmação são iguais', () => {
    expect(MENSAGENS_PEDIDO_DO_SERVIDOR.semConfirmacao).toBe(MENSAGENS_PEDIDO.semConfirmacao);
  });
});

describe('GS-12 e CA-08.4: os 409 revistos', () => {
  const DO_409: Readonly<Record<string, string>> = {
    'MENSAGENS_DECISAO.aguardaConfirmacao': MENSAGENS_DECISAO.aguardaConfirmacao,
    'MENSAGENS_PEDIDO.aguardaConfirmacao': MENSAGENS_PEDIDO.aguardaConfirmacao,
    'MENSAGENS_DECISAO.demandaFinal': MENSAGENS_DECISAO.demandaFinal,
    'MENSAGENS_PEDIDO.demandaFinal': MENSAGENS_PEDIDO.demandaFinal,
    'MENSAGENS_DECISAO.desatualizado': MENSAGENS_DECISAO.desatualizado,
    'MENSAGENS_PEDIDO.desatualizado': MENSAGENS_PEDIDO.desatualizado,
  };

  it.each(Object.entries(DO_409))('%s: texto fixo, sem id nem nome, em minúscula', (_constante, texto) => {
    expect(typeof texto).toBe('string');
    expect(texto).not.toMatch(/DE[CM]-/);
    expect(texto).not.toMatch(/Ficticia|Fictícia/);
    expect(texto).toMatch(/^[a-zà-ú]/);
  });
});

describe('GS-13: o 429 num ramo só', () => {
  const ETAPAS: readonly EtapaDoAuth[] = ['senha', 'codigo', 'recuperacao', 'ativar', 'verificarAtivacao'];

  it('em toda etapa, com e sem code, sempre o mesmo texto (não separa o limite por IP do bloqueio por conta)', () => {
    for (const etapa of ETAPAS)
      for (const code of [undefined, 'VERIFICACAO_BLOQUEADA', 'TOO_MANY_REQUESTS', 'qualquer-coisa'])
        expect(mensagemDoErro(etapa, code === undefined ? { status: 429 } : { status: 429, code }), `${etapa} ${code}`).toEqual({
          mensagem: MENSAGENS_ENTRAR.muitasTentativas,
          expirou: false,
        });
  });

  it('o texto não promete espera menor que o bloqueio de 15 minutos', () => {
    expect(MENSAGENS_ENTRAR.muitasTentativas).toContain('até 15 minutos');
    expect(MENSAGENS_ENTRAR.muitasTentativas).not.toMatch(/um minuto|1 minuto|segundos/);
  });
});

describe('GS-15: o alcance do C-28 não encolhe', () => {
  const C28: Readonly<Record<string, string>> = {
    avisoDadoPessoal: TEXTOS_PEDIDO.avisoDadoPessoal,
    confirmacao: TEXTOS_PEDIDO.confirmacao,
    semConfirmacaoDoServidor: MENSAGENS_PEDIDO.semConfirmacao,
    semConfirmacaoDaTela: MENSAGENS_PEDIDO_DO_SERVIDOR.semConfirmacao,
  };

  it.each(Object.entries(C28))('%s cita nome, e-mail, telefone e CPF, sem CNPJ', (_nome, texto) => {
    for (const tipo of ['nome', 'e-mail', 'telefone', 'CPF']) expect(texto).toContain(tipo);
    expect(texto).not.toContain('CNPJ');
  });

  it('o aviso vale para qualquer pessoa ou o cliente; a confirmação e o 422, para ninguém', () => {
    expect(C28.avisoDadoPessoal).toContain('de qualquer pessoa ou do cliente');
    for (const t of [C28.confirmacao, C28.semConfirmacaoDoServidor, C28.semConfirmacaoDaTela]) expect(t).toContain('de ninguém');
  });
});
```

E as mudanças da G5 (linha T05): cada teste que fixa o texto antigo por extenso passa ao texto novo, por extenso.

- [ ] **Passo 2: ver falhar**

Rodar: `pnpm -C <repo> test src/components/textos-0021.test.ts`
Esperado: FAIL nas linhas que mudam (T-01, T-02, T-04, T-05, T-06, T-07, T-08, T-09, T-11) e no "até 15 minutos";
passam as que ficam (T-03, já da T01, e os mantidos).

- [ ] **Passo 3: os literais (ADR-45: só o valor; condição, rota, status, `erro`, chave e ordem ficam)**

`src/modules/pacotes-decisao/decidir.ts`, em `MENSAGENS_DECISAO`:

```ts
  // Revisto na 0.5.0 (03-ux-ui-design do DEC-DEM-20261214-0021-v1, seção 8.1, T-06).
  desatualizado: 'o pacote está desatualizado: a demanda tem uma ESP ou um parecer de risco mais novo que o citado. Para aprovar, crie um pacote novo.',
  // M-08 (DEC-DEM-20261103-0007-v1); revisto na 0.5.0 (idem, T-05).
  demandaFinal: 'a demanda já está em Entregue ou Encerrada. Nesses status, o pacote não pode mais ser decidido.',
  // 0.4.2 (ORQ-05), sem id nem nome; revisto na 0.5.0 (idem, T-01).
  aguardaConfirmacao: 'a demanda veio de uma integração e ainda não foi confirmada por uma pessoa. Confirme a demanda no detalhe dela e depois aprove o pacote.',
```

`src/modules/pedido-construcao/conferir.ts`, em `MENSAGENS_PEDIDO`:

```ts
  // Revisto na 0.5.0 (03-ux-ui-design do DEC-DEM-20261214-0021-v1, seção 8.1, T-06).
  desatualizado:
    'o pacote está desatualizado: a demanda tem uma ESP ou um parecer de risco mais novo que o citado. Para gerar o pedido, crie e aprove um pacote novo.',
  // M-08 (DEC-DEM-20261103-0007-v1); revisto na 0.5.0 (idem, T-05).
  demandaFinal: 'a demanda já está em Entregue ou Encerrada. Nesses status, o pacote não gera mais o Pedido de Construção.',
  // 0.4.2 (ORQ-05), sem id nem nome; revisto na 0.5.0 (idem, T-02).
  aguardaConfirmacao:
    'a demanda veio de uma integração e ainda não foi confirmada por uma pessoa. Confirme a demanda no detalhe dela e depois gere o Pedido de Construção.',
  // D3 do 0013, sem lista; revisto na 0.5.0 (idem, 8.2, T-07). Cópia em MENSAGENS_PEDIDO_DO_SERVIDOR (RN-08).
  semConfirmacao: 'Confirme que o título, a descrição, a ESP e o parecer de risco não têm nome, e-mail, telefone nem CPF de ninguém. O pedido não foi gerado.',
```

`src/components/dados-do-pedido.ts`:

```ts
// em MENSAGENS_PEDIDO_DO_SERVIDOR
  semConfirmacao: 'Confirme que o título, a descrição, a ESP e o parecer de risco não têm nome, e-mail, telefone nem CPF de ninguém. O pedido não foi gerado.',
// em TEXTOS_PEDIDO (comentários: "C-28 (04); revisto na 0.5.0 (03-ux-ui-design do DEC-DEM-20261214-0021-v1, 8.2, T-07)")
  avisoDadoPessoal:
    'O pedido vai para o repositório git da estruturaAutonoma. Antes de gerar, tire do título, da descrição, da ESP e do parecer de risco todo nome, e-mail, telefone ou CPF, de qualquer pessoa ou do cliente.',
  confirmacao: 'Confirmo que o título, a descrição, a ESP e o parecer de risco deste pacote não têm nome, e-mail, telefone nem CPF de ninguém.',
// em ORIENTACAO (o comentário de cima perde o "para revisão da ux-ui-design")
  nome: 'O nome do solicitante, inteiro ou só uma parte com inicial maiúscula, aparece nos campos da lista. Tire o nome desses campos e gere de novo.',
  demanda: 'Título e descrição (demanda.titulo, demanda.descricao): corrija na demanda, em "Editar dados". Este pacote guarda a cópia antiga e não muda.',
```

`src/components/dados-das-etapas.ts`, em `TEXTOS_ETAPAS_INDISPONIVEIS` (comentário: "revisto na 0.5.0 (…, 8.1, T-04)"):

```ts
  barra: 'Etapas indisponíveis: alguns dados desta demanda se contradizem.',
  detalhe: 'Alguns dados desta demanda se contradizem. O resto da página continua valendo. Avise o responsável técnico.',
```

`src/components/dados-da-demanda.ts`, em `TEXTOS_DEMANDA` (o comentário de M-1 e B-4 fica e ganha "revisto na 0.5.0
(…, 8.1, T-08)"):

```ts
  avisoMinimizacao:
    'O agente recebe só o texto, sem a origem. E-mails, telefones, CPF e CNPJ viram marcadores. O nome do solicitante também vira marcador, inteiro ou em partes: cada parte com 3 letras ou mais e escrita com inicial maiúscula, fora partículas como dos, das e Júnior. Nomes de outras pessoas não são trocados. Você revisa a proposta antes de qualquer decisão.',
  dicaNome:
    'Este campo não vai ao agente de IA. Evite repetir o nome no texto: o sistema troca o nome do solicitante por um marcador, mas não troca o de outras pessoas nem a parte do nome escrita toda em minúscula.',
```

`src/lib/auth-cliente.ts` (comentários: "revisto na 0.5.0 (…, 8.1, T-09: muda sentido, aceito por Fabiano na P1 em
14/12/2026)" e "(…, T-11)"):

```ts
  muitasTentativas: 'Muitas tentativas. Por segurança, o acesso fica bloqueado por até 15 minutos. Espere e tente de novo.',
  naoCopiou: 'Não foi possível copiar. Selecione o texto e copie com Ctrl+C.',
```

Nenhuma outra linha desses seis arquivos muda (G4). `PISO` (D-14) com o comentário "T05 do DEC-DEM-20261214-0021-v1
(GS-12 a GS-15): contado no fim da tarefa." e as contagens finais de `src/components/textos-0021.test.ts`,
`src/components/dados-da-demanda.test.ts` (era 70), `src/components/dados-do-pedido.test.ts` (41) e
`src/lib/auth-cliente.test.ts` (25).

- [ ] **Passo 4: ver passar** — `pnpm -C <repo> test src/components src/lib src/modules/pacotes-decisao
  src/modules/pedido-construcao 'src/app/(painel)' src/app/api/pacotes-decisao`, `pnpm -C <repo> test:e2e
  e2e/autenticacao-qa.spec.ts e2e/pedido-construcao.spec.ts`, depois `pnpm test` e `pnpm test:e2e` inteiros (segundo
  plano), `lint` e `typecheck`. Na entrega: o diff dos seis arquivos de texto (só literais e comentários) e a busca de
  cada texto antigo em `src`, `test`, `e2e` e `scripts` vazia (`git -C <repo> grep -n -F -e "<trecho antigo>" -- src
  test e2e scripts`, um trecho por comando, com os trechos da G5).

## Fase 4 — Acessibilidade e versão

### T06. axe com a gaveta aberta em T03 a T12 e no 404, e versão 0.5.0

**Engenheiro:** `engenheiro-frontend` · **Risco:** baixo · **Cobre:** RNF-01 (gaveta aberta em 390 em T04 a T12 e no
404; o 404 do painel em 390 com a gaveta fechada; T03 já coberta), RNF-07 (versão), GS-16 · **Regra de comando:** G0.

**Arquivos:**
- Modificar: `e2e/axe-todas.spec.ts` (acréscimos), `package.json` (só `version`), `test/estatico/projeto.test.ts` (G5)

- [ ] **Passo 1: escrever os testes que falham**

`test/estatico/projeto.test.ts`: o comentário da linha 32 ganha "0.5.0: DEC-DEM-20261214-0021-v1 (gaveta, Sair e
textos: R-03, B-4 e ORQ-25)."; o título e o `toBe` passam a `0.5.0`.

`e2e/axe-todas.spec.ts`, no fim:

```ts
// 0.5.0 (T06 do DEC-DEM-20261214-0021-v1; RNF-01): em 390 × 844, cada tela da casca com a gaveta do menu aberta (a T03
// já roda assim, acima), e o 404 do painel também com a gaveta fechada. Só GET e telas abertas; nada é gravado. A
// gaveta não existe a partir de 768 px: lá, "aberta e fechada" vale só para o celular.
async function axeComAGaveta(page: Page, caminho: string, rotulo: string): Promise<void> {
  await page.goto(caminho);
  await expect(page.locator('main h1')).toBeVisible();
  await abrirGaveta(page);
  await semViolacoes(page, `${rotulo} com a gaveta aberta (390 × 844)`);
}

test.describe('gaveta aberta em 390 × 844 (RNF-01 da 0.5.0)', () => {
  test.use({ viewport: CELULAR });

  test('T04, T05, T06 e T07', async ({ page }) => {
    await entrarComo(page, 'cto');
    const bug = await demandaDoSeed(page, 'bug');
    const melhoria = await demandaDoSeed(page, 'melhoria');
    await axeComAGaveta(page, '/demandas/nova', 'T04');
    await axeComAGaveta(page, `/demandas/${bug}`, 'T05');
    await axeComAGaveta(page, `/demandas/${bug}/editar`, 'T06');
    await axeComAGaveta(page, `/demandas/${melhoria}/especificacoes/nova`, 'T07');
  });

  test('T08, T09, T10 e T11', async ({ page }) => {
    await entrarComo(page, 'cto');
    const bug = await demandaDoSeed(page, 'bug');
    const melhoria = await demandaDoSeed(page, 'melhoria');
    await axeComAGaveta(page, `/demandas/${melhoria}/pareceres-risco/novo`, 'T08');
    await axeComAGaveta(page, `/demandas/${bug}/pacotes-decisao/novo`, 'T09');
    await axeComAGaveta(page, `/especificacoes/ESP-${bug}-v1`, 'T10');
    await axeComAGaveta(page, `/pacotes-decisao/DEC-${bug}-v1`, 'T11');
  });

  test('T12 e o 404 do painel (também com a gaveta fechada)', async ({ page }) => {
    await entrarComo(page, 'cto');
    await axeComAGaveta(page, '/configuracao/agentes', 'T12');
    await page.goto('/demandas/DEM-20000101-0001');
    await expect(page.getByRole('heading', { level: 1, name: 'Página não encontrada' })).toBeVisible();
    await semViolacoes(page, '404 do painel com a gaveta fechada (390 × 844)');
    await abrirGaveta(page);
    await semViolacoes(page, '404 do painel com a gaveta aberta (390 × 844)');
  });
});
```

- [ ] **Passo 2: ver falhar**

Rodar: `pnpm -C <repo> test test/estatico/projeto.test.ts` — FAIL (0.4.2). Os testes do axe nascem verdes se a
interface já estiver certa (guarda, declarada na entrega); se algum acusar violação, a correção é do componente da tela,
dentro desta tarefa, e vai descrita na entrega.

- [ ] **Passo 3: a versão**

`package.json`: `"version": "0.5.0"`. Nada mais no arquivo (GS-16).

- [ ] **Passo 4: ver passar** — `pnpm -C <repo> test test/estatico/projeto.test.ts`, `pnpm -C <repo> test:e2e
  e2e/axe-todas.spec.ts`, depois `pnpm test` e `pnpm test:e2e` inteiros (segundo plano), `lint` e `typecheck`. Na
  entrega: `git -C <repo> diff 7053565 -- package.json pnpm-lock.yaml` só com a linha `version`, e o tempo de cada teste
  novo (nenhum acima de 24 s).

---

## Para as etapas 07 a 10

- **07-qa-funcional:** o roteiro da G2 (UAT do CA-01.6; Safari do iOS; GS-11 no celular real) e o exploratório dos
  estados da 03, seção 9, nas duas larguras, com leitor de tela no anúncio do `role="status"`.
- **08-revisao:** a G4 inteira sobre o ramo; a ressalva da D-12 no GS-04; CA-07.3 com o T-09 já aceito; o checklist
  da seção 12 do padrão técnico; achado alto em GS-01 a GS-03 volta ao engenheiro e passa por reteste.
- **09-entrega:** sem migration nem variável nova; o ensaio de rollback é só de imagem.
- **10-documentacao:** a linha da G2.

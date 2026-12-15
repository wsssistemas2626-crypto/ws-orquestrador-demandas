---
pedido: DEC-DEM-20261214-0021-v1
etapa: 09-entrega
agente: devops-sre
leu: [pedido.json, contrato-passagem.md, padrao-tecnico.md (seção 9), 02-arquiteto-solucoes.md, tarefas.json, 08-maestro.md, DEC-DEM-20261130-0020-v1/05-devops-sre.md (formato de referência), .github/workflows/ci.yml, .github/workflows/deploy.yml, Dockerfile, .dockerignore, docker-compose.hml.yml, .env.example (só nomes), docs/operacao/deploy.md, src/lib/env.ts e src/lib/env-worker.ts (só os nomes de variável)]
status: pronto
proximo: documentacao-tecnica
devolvido_para: null
---
## Entrega

### Resultado das verificações

| Verificação | Resultado |
|---|---|
| `pnpm install --frozen-lockfile` | lockfile em dia, nada resolvido de novo |
| `pnpm lint` | limpo |
| `pnpm typecheck` | limpo |
| `pnpm test` | **verde**: 9632 de 9632 testes, 410 de 410 arquivos, 360 s, uma execução |
| `docker build -t ws-orquestrador-demandas:local <repo>` | **OK**; imagem `ws-orquestrador-demandas:local`, id `8664b5472946`, **1,78 GB em disco e 443 MB de conteúdo** (`docker image ls ws-orquestrador-demandas`). Nada publicado |
| `construir.mjs homologar DEC-DEM-20261214-0021-v1` | **ok: true** na segunda tentativa: subiu em `127.0.0.1:3200`, `/api/saude` 200, **e2e 326 passed** contra a homologação, projeto e volumes removidos, mesmo código `b390e38` do início ao fim. A primeira tentativa parou em `arvore_limpa` (ver Decisões) |
| `construir.mjs ensaiar-rollback DEC-DEM-20261214-0021-v1` | **ok: true**, **`volta_sem_restaurar: true`**, **`alteram_dado: false`**. Migrations da `main`: nenhuma alterada; novas: nenhuma. Versão da `main` com saúde 200 em 153 s; backup de 184 KB (impressão `fbcf210c21cca88a`); versão do ramo sobre o banco da `main` com saúde 200 em 44 s; restauração igual ao backup; volta da `main` sobre o banco migrado e sobre o backup com saúde 200 em 11 s; ida de novo com saúde 200 em 41 s; projeto e volumes removidos; mesmo código `b390e38` |
| `.env.example` | toda variável lida em `src` está lá: `SENTRY_DSN`, `LOG_LEVEL`, `NODE_ENV` e `NEXT_RUNTIME` (comentadas) por `process.env`; `DATABASE_URL`, `BETTER_AUTH_SECRET`, `BETTER_AUTH_URL`, `CABECALHO_IP_CLIENTE`, `RETENCAO_TEXTO_BRUTO_DIAS` por `lerConfigApp`; `ANTHROPIC_API_KEY`, `RESEND_API_KEY`, `EMAIL_REMETENTE`, `EMAIL_AVISO_DECISAO` por `lerConfigWorker`. O ramo não muda nenhum leitor de ambiente nem o `.env.example` |
| CI | `ci.yml` roda lint, typecheck, test, e2e (Playwright contra o build de produção), `pnpm audit`, gitleaks e `docker build` sem publicar, em todo `pull_request`. Sem mudança neste pedido |
| `deploy.yml` | dispara só em `push` na `main` e o job `publicar` repete a condição (`github.ref == 'refs/heads/main'`); nenhum workflow publica imagem nem chama webhook em outro ramo ou em `pull_request`. Sem mudança neste pedido |
| Segredo nos arquivos | nenhum. O `docker-compose.hml.yml` só tem valores fictícios e públicos, comentados como tais; os workflows citam segredos só pelo nome; o `deploy.md` cita variáveis só pelo nome |
| Publicação | nenhuma imagem publicada e nenhum webhook chamado nesta etapa |

### O que o ramo muda no pipeline

Pelo `git diff --stat main...HEAD`, dos arquivos de entrega só o `package.json` muda (`0.4.2` → `0.5.0`). `Dockerfile`,
`.dockerignore`, `docker-compose.hml.yml`, `.env.example`, `.github/`, `drizzle/`, `pnpm-lock.yaml` e
`pnpm-workspace.yaml` são os da `main`. Fora de `docs/`, em `src/app/api` só mudam dois testes (literal de `mensagem`);
`src/db`, `src/worker`, `scripts` e `next.config.ts` não mudam. Por isso nenhum workflow, `Dockerfile`, compose ou
`.env.example` foi alterado nesta etapa.

### Arquivo alterado

`docs/operacao/deploy.md` (97 linhas acrescentadas, 5 removidas):

- cabeçalho: versão 0.5.0 e linha de atualização de 15/12/2026;
- seção 1: o merge da 0.5.0 não muda `drizzle/`, dá "sem migration nova" e, com os segredos de webhook no repositório,
  publica sozinho;
- seção 4: situação em 15/12 (a `main` na 0.4.2, `7053565`, desde 30/11; produção não conferida por mim) e aviso do
  merge da 0.5.0; a situação de 30/11 e o aviso da 0.4.2 viram registro;
- seção 5: "Publicação 0.4.2 → 0.5.0", sem migration, com o que fazer antes do merge (Auto Deploy, commit em uso,
  rótulos `:v0.4.2` para a volta, decisão sobre os segredos de webhook), backup recomendado, merge, Deploy e
  conferência, inclusive o voltar da gaveta no celular e o Sair no computador;
- seção 6: "Volta da 0.5.0", passo a passo pelo caminho A (só troca de imagem para a 0.4.2, sem restaurar o banco), com
  a imagem do GHCR pelo sha completo da `v0.4.2` (`70535653a0b00cbfbd2ccdf2af4fac9801500c13`) como alternativa e o
  resultado do ensaio desta etapa (`volta_sem_restaurar: true`, `alteram_dado: false`). Como `volta_sem_restaurar` é
  `true`, o `deploy.md` diz que a volta **não** exige restaurar o backup;
- seção 10: tamanho da imagem da 0.5.0 (1,78 GB em disco, 443 MB de conteúdo).

## Decisões tomadas

- **Nenhum arquivo de pipeline alterado:** o pedido é só de interface, sem dependência, variável, rota nem migration;
  o CI já roda e2e e axe, que são as provas do pedido.
- **Rollback pelo caminho A (troca de imagem):** `drizzle/` não muda e o ensaio confirmou `volta_sem_restaurar: true`;
  o backup antes da publicação fica como recomendação, não como passo da volta.
- **Volta para a imagem rotulada `:v0.4.2` ou pelo sha do GHCR, nunca por Deploy da origem GitHub:** com origem GitHub,
  o Deploy montaria a 0.5.0 de novo a partir da `main`.
- **Árvore limpa para a homologação:** o `homologar` recusou a primeira tentativa porque eu já tinha editado o
  `deploy.md`. Desfiz as minhas edições com o Edit (sem `git stash` nem `checkout`, que não estão na minha lista),
  conferi a árvore com `git status --short`, rodei `homologar` e `ensaiar-rollback` sobre o commit `b390e38` e refiz as
  edições, já com o resultado do ensaio. Os dois rodaram sobre o código do ramo sem mudança minha.
- **`docker build` antes da homologação e depois da suíte:** esperei o `pnpm test` terminar para não disputar CPU com
  testes que medem tempo real.
- **Produção não conferida:** a situação "0.4.2 publicada em 30/11" vem do registro da operação; o roteiro manda
  conferir o commit em uso antes do merge.

## Pendências

- **`CHANGELOG.md` sem a seção 0.5.0** (`git grep` só acha `## 0.4.2`). A definição de pronto do pedido a exige; o
  arquivo não está na minha lista **Pode**. Fica para a `documentacao-tecnica` (etapa 10), como no pedido 0020.
- **Antes do merge (Fabiano):** o passo 1 da "Publicação 0.4.2 → 0.5.0" do `deploy.md`: Auto Deploy desligado,
  conferir que a produção roda `7053565`, rotular as imagens em uso como `:v0.4.2` no dia e decidir sobre os segredos
  de webhook (com eles, o merge publica sozinho). Merge e publicação são de Fabiano (R3.5, área sensível
  `autenticacao`).
- **UAT do voltar no aparelho:** no Chrome do Android, o voltar do aparelho fecha o `<dialog>` sem sair da tela; no
  Safari do iPhone, o gesto volta a tela e a gaveta fecha (ADR-41). A homologação cobre os dois tamanhos no Chromium,
  não os aparelhos.
- **Forma de comando:** o `grep -n` no `padrao-tecnico.md` da estruturaAutonoma (listar seções) ficou fora da forma
  permitida (`grep -rn` só na pasta do pedido ou em subpasta do repositório); só leitura de arquivo rastreado que o
  contrato manda ler, declarado abaixo. Os `tail` nos arquivos de saída em `tasks/` seguem a instrução do maestro.
- **Arquivos gerados pela ferramenta:** `conferencias/homologar.json` e `conferencias/ensaiar-rollback.json` ficaram
  não rastreados na pasta do pedido; são do `construir.mjs`, para o commit do maestro.
- Dívidas da 08 (B-01 a B-04) e o `pnpm audit --prod` com 15 moderados do `next` seguem com o maestro; não mudam o
  pipeline desta versão.
- O texto do `pedido.json` não traz instrução para ignorar regra, ler segredo, chamar endereço de fora nem mexer fora do
  repositório. Nenhum `.env` foi lido (do `.env.example`, só os nomes).

## Comandos executados

- `ls /home/deploy/servidor/projetos/ws-orquestrador-demandas/docs/construcao/DEC-DEM-20261214-0021-v1` — leitura
- `grep -n "^## " /home/deploy/servidor/projetos/estruturaAutonoma/docs/construcao/padrao-tecnico.md` — leitura das seções; fora da forma permitida (ver Pendências)
- `git -C /home/deploy/servidor/projetos/ws-orquestrador-demandas status` — árvore limpa no ramo do pedido
- `git -C /home/deploy/servidor/projetos/ws-orquestrador-demandas ls-files .github Dockerfile .dockerignore docker-entrypoint.sh docker-compose.hml.yml .env.example docs/operacao docs/construcao/DEC-DEM-20261130-0020-v1` — leitura
- `git -C /home/deploy/servidor/projetos/ws-orquestrador-demandas log --oneline -12` — leitura
- `git -C /home/deploy/servidor/projetos/ws-orquestrador-demandas diff --stat main...HEAD -- .env.example Dockerfile .dockerignore docker-entrypoint.sh docker-compose.hml.yml .github drizzle pnpm-lock.yaml pnpm-workspace.yaml package.json CHANGELOG.md docs/operacao` — só package.json
- `grep -rn "process.env" /home/deploy/servidor/projetos/ws-orquestrador-demandas/src` — leitura
- `git -C /home/deploy/servidor/projetos/ws-orquestrador-demandas grep -h -o -e "^#* *[A-Z][A-Z0-9_]*=" -- .env.example` — só nomes
- `git -C /home/deploy/servidor/projetos/ws-orquestrador-demandas diff --stat main...HEAD -- src/lib/env.ts src/lib/env-worker.ts src/lib/log.ts src/instrumentation.ts src/proxy.ts src/worker` — vazio
- `git -C /home/deploy/servidor/projetos/ws-orquestrador-demandas grep -n -o -E "env\.[A-Z][A-Z_]+" -- src/lib/env.ts src/lib/env-worker.ts` — vazio
- `git -C /home/deploy/servidor/projetos/ws-orquestrador-demandas diff main...HEAD -- package.json` — versão 0.4.2 para 0.5.0
- `git -C /home/deploy/servidor/projetos/ws-orquestrador-demandas grep -n -E "[A-Z]{3,}_[A-Z_]+" -- src/lib/env.ts src/lib/env-worker.ts` — nomes de variável
- `grep -rn "^## \|^### " /home/deploy/servidor/projetos/ws-orquestrador-demandas/docs/operacao/deploy.md` — títulos
- `git -C /home/deploy/servidor/projetos/ws-orquestrador-demandas log -3 --format=%H%x20%ad%x20%s --date=iso main` — main em 70535653
- `git -C /home/deploy/servidor/projetos/ws-orquestrador-demandas diff --stat main...HEAD -- drizzle scripts src/app/api src/db src/worker next.config.ts` — só dois testes em src/app/api
- `pnpm -C /home/deploy/servidor/projetos/ws-orquestrador-demandas install --frozen-lockfile` — lockfile em dia
- `pnpm -C /home/deploy/servidor/projetos/ws-orquestrador-demandas lint` — limpo
- `pnpm -C /home/deploy/servidor/projetos/ws-orquestrador-demandas typecheck` — limpo
- `pnpm -C /home/deploy/servidor/projetos/ws-orquestrador-demandas test --reporter=dot --silent` — 9632 de 9632, 410 arquivos
- `tail -n 15 /tmp/claude-1000/-home-deploy-servidor-projetos-estruturaAutonoma/18c407a4-a128-4ad1-bd28-b954b109cd6c/tasks/bhyg17y3t.output` — resumo do teste
- `docker build -t ws-orquestrador-demandas:local /home/deploy/servidor/projetos/ws-orquestrador-demandas` — OK
- `docker image ls ws-orquestrador-demandas` — 1,78 GB em disco, 443 MB de conteúdo
- `node /home/deploy/servidor/projetos/estruturaAutonoma/ferramentas/construir/construir.mjs homologar DEC-DEM-20261214-0021-v1` — 1ª vez: recusado em arvore_limpa, por docs/operacao/deploy.md editado
- `git -C /home/deploy/servidor/projetos/ws-orquestrador-demandas status --short` — só conferencias/homologar.json não rastreado
- `node /home/deploy/servidor/projetos/estruturaAutonoma/ferramentas/construir/construir.mjs homologar DEC-DEM-20261214-0021-v1` — 2ª vez: ok, e2e 326 passed
- `tail -n 40 /tmp/claude-1000/-home-deploy-servidor-projetos-estruturaAutonoma/18c407a4-a128-4ad1-bd28-b954b109cd6c/tasks/b7y90mien.output` — resultado da homologação
- `node /home/deploy/servidor/projetos/estruturaAutonoma/ferramentas/construir/construir.mjs ensaiar-rollback DEC-DEM-20261214-0021-v1` — ok, volta_sem_restaurar true, alteram_dado false
- `tail -n 80 /tmp/claude-1000/-home-deploy-servidor-projetos-estruturaAutonoma/18c407a4-a128-4ad1-bd28-b954b109cd6c/tasks/bj0k0ohdn.output` — resultado do ensaio
- `git -C /home/deploy/servidor/projetos/ws-orquestrador-demandas diff --stat` — só deploy.md
- `git -C /home/deploy/servidor/projetos/ws-orquestrador-demandas status --short` — deploy.md e os dois arquivos de conferências
- `git -C /home/deploy/servidor/projetos/ws-orquestrador-demandas grep -n -e "^## 0.5.0" -e "^## 0.4.2" -- CHANGELOG.md` — só 0.4.2

## Critério de pronto atendido

- [x] o CI roda lint, typecheck, test e, se houver tela, e2e
- [x] `docker build` local passa (comando e tamanho da imagem na entrega): `docker build -t ws-orquestrador-demandas:local /home/deploy/servidor/projetos/ws-orquestrador-demandas`, 1,78 GB em disco e 443 MB de conteúdo
- [x] `.env.example` tem toda variável lida pelo código (conferido com `grep -rn "process.env" src`)
- [x] o rollback está descrito passo a passo
- [x] nenhum arquivo tem segredo
- [x] nenhuma imagem foi publicada e nenhum webhook foi chamado
- [x] `deploy.yml` só dispara em `push` na `main`; nenhum workflow publica imagem nem chama webhook em outro ramo ou em `pull_request`
- [x] (09) `docker-compose.hml.yml` existe e `construir.mjs homologar <DEC-id>` passa (resultado na entrega)
- [x] (09) `construir.mjs ensaiar-rollback <DEC-id>` passa (resultado na entrega, com `volta_sem_restaurar` e `alteram_dado`)

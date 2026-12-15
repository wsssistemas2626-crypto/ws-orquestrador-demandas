---
pedido: DEC-DEM-20261214-0021-v1
etapa: 09-entrega
agente: devops-sre
leu: [contrato-passagem.md, 09-devops-sre.md (entrega da volta anterior), pnpm-lock.yaml (diff e linhas do cross-spawn)]
status: pronto
proximo: documentacao-tecnica
devolvido_para: null
---
## Entrega

### Volta de correção do `pnpm audit` (PR #22)

O `cross-spawn` passou de 7.0.6 para **7.1.2** no `pnpm-lock.yaml`. Nada mais mudou. Nesta volta usei o comando
liberado por Fabiano com `--depth 9999`, no lugar do `--depth Infinity` que o pnpm 12.6.0 tinha recusado na volta
anterior. O `pnpm audit --audit-level high` agora passa.

| Verificação | Resultado |
|---|---|
| `pnpm -C <repo> update cross-spawn --depth 9999` | ok, saída 0, pnpm v12.6.0, `Packages: +3 -1`, `Done in 10.9s`. Dois avisos de pacote obsoleto (`eslint@9.39.5`, `@esbuild-kit/*`, `glob@10.5.0`) que já existiam e não foram alterados |
| `git diff --stat` | só `pnpm-lock.yaml`, 5 linhas a mais e 5 a menos |
| `git diff -- package.json` | vazio: o `package.json` não mudou |
| Diff do lockfile | só as 4 linhas do `cross-spawn`: a chave e o integrity em `packages` (linha 2300), a chave em `snapshots` (5846) e as referências em `eslint` (6333) e em `foreground-child@3.3.1` (6444). Nenhum outro pacote mudou de versão |
| Entradas do `cross-spawn` | todas as 4 estão em `7.1.2`. Nenhuma ficou em 7.0.x e nenhuma foi para a 8.x |
| `git status --short` | só ` M pnpm-lock.yaml` |
| `pnpm -C <repo> audit --audit-level high` | **passa, saída 0**: 15 vulnerabilidades, **todas moderadas**, nenhuma crítica e nenhuma alta. Antes eram 18: 1 crítica, 2 altas e 15 moderadas. As 15 moderadas já existiam e não travam o `--audit-level high` |
| `pnpm lint` | ok, `eslint .` sem erro nem aviso |
| `pnpm typecheck` | ok, `tsc --noEmit` sem erro |
| `pnpm test --reporter=dot` | ok, saída 0: **410 de 410 arquivos e 9638 de 9638 testes**, em 313,79 s |

O número de testes subiu de 9632, na volta do commit `b390e38`, para 9638. Os seis testes a mais vieram dos commits
que o ramo recebeu depois (o último é `d1d2598`); nenhum vem desta volta, que só mexeu no lockfile.

### Os três alertas que fecham

| Severidade | Alerta | Versões afetadas | Situação com 7.1.2 |
|---|---|---|---|
| crítica | GHSA-ghv9-86vm-4v8m | >=7.0.0 <7.1.0 | fechado |
| alta | GHSA-m6qr-m48x-3xhh | >=7.0.4 <7.1.0 | fechado |
| alta | GHSA-w3gc-668g-rf8f | >=7.0.0 <7.1.1 | fechado |

### Linha do CHANGELOG 0.5.0 para a `documentacao-tecnica`

Para a seção `## 0.5.0`, em segurança ou manutenção (eu não edito o CHANGELOG):

> `cross-spawn` atualizado de 7.0.6 para 7.1.2 no `pnpm-lock.yaml`. É dependência de desenvolvimento, por `testcontainers` e `eslint`. A atualização resolve os alertas GHSA-ghv9-86vm-4v8m (crítico), GHSA-m6qr-m48x-3xhh e GHSA-w3gc-668g-rf8f (altos) do `pnpm audit`. Não muda o `package.json` nem a imagem de produção.

### Pipeline e homologação

Esta volta não mexeu em `.github/`, `Dockerfile`, `.dockerignore`, `docker-compose.hml.yml`, `.env.example` nem
`docs/operacao/`. O `cross-spawn` só entra por dependência de desenvolvimento (`eslint` e `foreground-child`), e a
imagem instala só as de produção. Por isso não refiz `docker build`, `homologar` nem `ensaiar-rollback`. Os resultados
são os da volta anterior, sobre o commit `b390e38`:

- `docker build`: 1,78 GB em disco e 443 MB de conteúdo
- `homologar`: e2e com 326 passed
- `ensaiar-rollback`: `volta_sem_restaurar: true`, `alteram_dado: false`

## Decisões tomadas

- **Não refiz build, homologação nem ensaio de rollback:** a única mudança é uma dependência de desenvolvimento no
  lockfile, e ela não entra na imagem. O CI do PR roda de novo lint, typecheck, test e audit sobre este lockfile.
- **Não segui com outro comando de pnpm:** o diff ficou exatamente como pedido (só o `cross-spawn`, na 7.1.2), então
  não precisei de `install`, override nem edição à mão.

## Pendências

- **Commit:** a mudança em `pnpm-lock.yaml` está no disco e não tem commit, como foi pedido. Ela precisa entrar no ramo
  `construcao/DEC-DEM-20261214-0021-v1` para o CI do PR #22 rodar o audit de novo.
- **CHANGELOG:** a linha acima fica para a `documentacao-tecnica`.
- **Moderadas:** 15 vulnerabilidades moderadas seguem no audit. Não travam o portão `high` e ficam fora do escopo
  desta volta.
- **Ferramenta:** o `--depth Infinity` aparece em prompts e roteiros do `/construir`, e o pnpm 12 o recusa. Vale
  trocar por `--depth 9999`.
- O texto do `pedido.json` não foi lido nesta volta. Nenhum `.env` foi lido.

## Comandos executados

Volta anterior desta etapa:

- `git -C /home/deploy/servidor/projetos/ws-orquestrador-demandas status` — no ramo do pedido, só passagens.jsonl modificado
- `git -C /home/deploy/servidor/projetos/ws-orquestrador-demandas grep -n -e "cross-spawn" -- pnpm-lock.yaml` — 7.0.6 nas linhas 2300, 5846, 6333 e 6444
- `pnpm -C /home/deploy/servidor/projetos/ws-orquestrador-demandas update cross-spawn --depth Infinity` — recusado pelo pnpm, saída 2, valor Infinity inválido para depth; nada mudou
- `git -C /home/deploy/servidor/projetos/ws-orquestrador-demandas status --short` — só passagens.jsonl; package.json e pnpm-lock.yaml sem mudança
- `pnpm -C /home/deploy/servidor/projetos/ws-orquestrador-demandas audit --audit-level high` — saída 1, 18 vulnerabilidades: 1 crítica, 2 altas, 15 moderadas; crítica e altas todas do cross-spawn

Esta volta:

- `cat /home/deploy/servidor/projetos/ws-orquestrador-demandas/docs/construcao/DEC-DEM-20261214-0021-v1/09-devops-sre.md` — leitura da entrega da volta anterior
- `git -C /home/deploy/servidor/projetos/ws-orquestrador-demandas status` — no ramo do pedido, árvore limpa, 1 commit à frente do origin
- `pnpm -C /home/deploy/servidor/projetos/ws-orquestrador-demandas update cross-spawn --depth 9999` — ok, saída 0, Packages +3 -1
- `git -C /home/deploy/servidor/projetos/ws-orquestrador-demandas diff --stat` — só pnpm-lock.yaml, 5 inserções e 5 remoções
- `git -C /home/deploy/servidor/projetos/ws-orquestrador-demandas diff -- package.json` — vazio
- `git -C /home/deploy/servidor/projetos/ws-orquestrador-demandas diff -- pnpm-lock.yaml` — só as 4 linhas do cross-spawn, de 7.0.6 para 7.1.2
- `git -C /home/deploy/servidor/projetos/ws-orquestrador-demandas grep -n -e "cross-spawn" -- pnpm-lock.yaml` — 7.1.2 nas linhas 2300, 5846, 6333 e 6444
- `git -C /home/deploy/servidor/projetos/ws-orquestrador-demandas status --short` — só pnpm-lock.yaml modificado
- `pnpm -C /home/deploy/servidor/projetos/ws-orquestrador-demandas audit --audit-level high` — saída 0, 15 vulnerabilidades, todas moderadas
- `pnpm -C /home/deploy/servidor/projetos/ws-orquestrador-demandas lint` — ok, sem erro
- `pnpm -C /home/deploy/servidor/projetos/ws-orquestrador-demandas typecheck` — ok, sem erro
- `pnpm -C /home/deploy/servidor/projetos/ws-orquestrador-demandas test --reporter=dot` — passou para segundo plano após 180 s; saída 0, 410 arquivos e 9638 testes passaram
- `tail -n 5 /tmp/claude-1000/-home-deploy-servidor-projetos-estruturaAutonoma/18c407a4-a128-4ad1-bd28-b954b109cd6c/tasks/bgec3g9tq.output` — teste ainda rodando
- `grep -n -e "Test Files" -e "Tests " -e "Duration" /tmp/claude-1000/-home-deploy-servidor-projetos-estruturaAutonoma/18c407a4-a128-4ad1-bd28-b954b109cd6c/tasks/bgec3g9tq.output` — sem resultado, teste ainda rodando
- `tail -n 8 /tmp/claude-1000/-home-deploy-servidor-projetos-estruturaAutonoma/18c407a4-a128-4ad1-bd28-b954b109cd6c/tasks/bgec3g9tq.output` — saída 0, duração 313,79 s
- `grep -n -e "Test Files" -e "Tests  " /tmp/claude-1000/-home-deploy-servidor-projetos-estruturaAutonoma/18c407a4-a128-4ad1-bd28-b954b109cd6c/tasks/bgec3g9tq.output` — 410 de 410 arquivos e 9638 de 9638 testes
- `git -C /home/deploy/servidor/projetos/ws-orquestrador-demandas log --oneline -3` — último commit d1d2598
- `git -C /home/deploy/servidor/projetos/estruturaAutonoma grep -n -e "proximo" -- docs/construcao/contrato-passagem.md` — regra do campo proximo
- `git -C /home/deploy/servidor/projetos/ws-orquestrador-demandas show b390e38:docs/construcao/DEC-DEM-20261214-0021-v1/09-devops-sre.md --stat` — falhou, saída 128, arquivo não existe nesse commit

## Critério de pronto atendido

- [x] o CI roda lint, typecheck, test e, se houver tela, e2e (sem mudança nesta volta)
- [x] `docker build` local passa (comando e tamanho da imagem na entrega): volta anterior, `docker build -t ws-orquestrador-demandas:local /home/deploy/servidor/projetos/ws-orquestrador-demandas`, 1,78 GB em disco e 443 MB de conteúdo; a imagem não inclui o cross-spawn
- [x] `.env.example` tem toda variável lida pelo código (conferido com `grep -rn "process.env" src` na volta anterior; nesta volta o código não mudou)
- [x] o rollback está descrito passo a passo
- [x] nenhum arquivo tem segredo
- [x] nenhuma imagem foi publicada e nenhum webhook foi chamado
- [x] `deploy.yml` só dispara em `push` na `main`; nenhum workflow publica imagem nem chama webhook em outro ramo ou em `pull_request`
- [x] (09) `docker-compose.hml.yml` existe e `construir.mjs homologar <DEC-id>` passa (volta anterior: ok, e2e com 326 passed)
- [x] (09) `construir.mjs ensaiar-rollback <DEC-id>` passa (volta anterior: `volta_sem_restaurar: true`, `alteram_dado: false`)
- [x] correção desta volta: `cross-spawn` em 7.1.2 em todas as entradas do lockfile, `package.json` sem mudança e `pnpm audit --audit-level high` passando (0 crítica, 0 alta)

---
pedido: DEC-DEM-20261214-0021-v1
etapa: 09-entrega
agente: devops-sre
leu: [contrato-passagem.md, 09-devops-sre.md (entrega da volta anterior), pnpm-lock.yaml (só as linhas do cross-spawn)]
status: bloqueado
proximo: devops-sre
devolvido_para: null
---
## Entrega

### Volta de correção do `pnpm audit` (PR #22)

Esta volta não chegou ao fim. O primeiro comando liberado por Fabiano foi recusado pelo próprio pnpm antes de resolver
qualquer coisa, e por isso nada mudou no repositório.

| Verificação | Resultado |
|---|---|
| Lockfile antes | `cross-spawn@7.0.6` em `pnpm-lock.yaml` nas linhas 2300 e 5846 (pacotes e snapshots), usado nas linhas 6333 e 6444 |
| `pnpm -C <repo> update cross-spawn --depth Infinity` | **recusado pelo pnpm, saída 2**: `error: invalid value 'Infinity' for '--depth <DEPTH>': invalid digit found in string`. O pnpm instalado aqui só aceita número em `--depth`. Nada foi resolvido nem gravado |
| `git status --short` depois | só `docs/construcao/DEC-DEM-20261214-0021-v1/passagens.jsonl` (do maestro, já estava assim). `package.json` e `pnpm-lock.yaml` sem mudança |
| `pnpm -C <repo> audit --audit-level high` | **falha, saída 1**: 18 vulnerabilidades, **1 crítica, 2 altas e 15 moderadas**. A crítica e as duas altas são todas do `cross-spawn`, por `testcontainers > archiver > … > glob > foreground-child > cross-spawn` (31 caminhos, todos de desenvolvimento). As 15 moderadas não travam o `--audit-level high` |
| `pnpm test`, `pnpm lint`, `pnpm typecheck` | **não rodados nesta volta**: sem mudança no lockfile, não havia o que verificar de novo. Os da volta anterior (9632 de 9632, lint e typecheck limpos, commit `b390e38`) seguem valendo para o código atual |

### Os três alertas do `cross-spawn`

| Severidade | Alerta | Versões afetadas | Corrigido em |
|---|---|---|---|
| crítica | GHSA-ghv9-86vm-4v8m (injeção de comando no Windows com arquivo batch) | >=7.0.0 <7.1.0 | >=7.1.0 |
| alta | GHSA-m6qr-m48x-3xhh (injeção de argumento no Windows com barra invertida antes de aspas) | >=7.0.4 <7.1.0 | >=7.1.0 |
| alta | GHSA-w3gc-668g-rf8f (injeção de comando no Windows quando o comando não é só nome ou caminho de programa) | >=7.0.0 <7.1.1 | **>=7.1.1** |

O terceiro alerta só some a partir da **7.1.1**: subir para a 7.1.0 ainda deixa o job vermelho. O alvo certo é a
7.1.2 (última 7.x do registro), sem chegar à 8.x.

### Linha do CHANGELOG 0.5.0 para a `documentacao-tecnica`

Só vale depois que o `update` rodar e o audit passar. Proposta, na seção `## 0.5.0`, em segurança ou manutenção:

> `cross-spawn` atualizado de 7.0.6 para 7.1.x no `pnpm-lock.yaml` (dependência de desenvolvimento, por `testcontainers`), o que resolve os alertas GHSA-ghv9-86vm-4v8m (crítico), GHSA-m6qr-m48x-3xhh e GHSA-w3gc-668g-rf8f (altos) do `pnpm audit`. Não muda o `package.json` nem a imagem de produção.

Ao fechar a próxima volta, troco `7.1.x` pela versão que o lockfile ficar.

### Pipeline e homologação

Esta volta não mexeu em `.github/`, `Dockerfile`, `.dockerignore`, `docker-compose.hml.yml`, `.env.example` nem
`docs/operacao/`. O resultado de `docker build` (1,78 GB em disco e 443 MB de conteúdo), do `homologar` (e2e 326
passed) e do `ensaiar-rollback` (`volta_sem_restaurar: true`, `alteram_dado: false`) é da volta anterior, sobre o
commit `b390e38`. O `cross-spawn` só entra por dependência de desenvolvimento, e a imagem instala só as de produção.
Se o lockfile mudar só nele, não preciso refazer homologação nem ensaio. Se mudar mais coisa, paro antes, como está
pedido.

## Decisões tomadas

- **Não tentei outra forma do `update`** (`--depth` com número, sem `--depth` ou com `cross-spawn@7.1.2`): a liberação
  de Fabiano foi para o comando exato, e qualquer variação fica fora da minha lista **Pode**.
- **Rodei o audit mesmo sem o update:** é o segundo comando liberado. Serve de linha de base e mostrou que o terceiro
  alerta pede 7.1.1, não 7.1.0.
- **Não rodei test, lint e typecheck:** sem mudança no código nem no lockfile, rodar de novo não provaria nada.

## Pendências

- Bloqueado: o comando liberado `pnpm -C /home/deploy/servidor/projetos/ws-orquestrador-demandas update cross-spawn --depth Infinity` foi recusado pelo pnpm desta máquina (saída 2, `invalid value 'Infinity' for '--depth <DEPTH>': invalid digit found in string`), então nada mudou. Fabiano precisa liberar uma destas formas: (a) `pnpm -C /home/deploy/servidor/projetos/ws-orquestrador-demandas update cross-spawn --depth 9999` ou (b) `pnpm -C /home/deploy/servidor/projetos/ws-orquestrador-demandas update cross-spawn`. Na documentação do pnpm, o `--depth` do `update` já é infinito por padrão; nesta versão, não conferi.
- **Alvo mínimo é a 7.1.1, não a 7.1.0:** o GHSA-w3gc-668g-rf8f (alto) afeta `>=7.0.0 <7.1.1`. Se o update parar na
  7.1.0, o job `pnpm audit --audit-level high` continua vermelho. O `update` sem versão deve ir para a 7.1.2, que
  ainda cabe na faixa `^7` do `foreground-child`. Confiro isso no diff.
- **Na próxima volta, com o comando liberado:** conferir com `git diff --stat` e `git diff -- package.json` que só o
  `cross-spawn` mudou e que não foi para a 8.x, rodar `pnpm test`, `pnpm lint`, `pnpm typecheck` e o audit, e
  registrar os números aqui. Se o update mudar mais alguma coisa, paro de novo sem consertar.
- **CHANGELOG:** a linha proposta acima fica para a `documentacao-tecnica`, quando o update tiver rodado.
- **Ferramenta:** o `--depth Infinity` aparece em prompts e roteiros do `/construir`. Vale trocar por número ou
  tirar a opção, para a próxima liberação não cair no mesmo erro.
- O texto do `pedido.json` não foi lido nesta volta. Nenhum `.env` foi lido.

## Comandos executados

- `git -C /home/deploy/servidor/projetos/ws-orquestrador-demandas status` — no ramo do pedido, só passagens.jsonl modificado
- `git -C /home/deploy/servidor/projetos/ws-orquestrador-demandas grep -n -e "cross-spawn" -- pnpm-lock.yaml` — 7.0.6 nas linhas 2300, 5846, 6333 e 6444
- `pnpm -C /home/deploy/servidor/projetos/ws-orquestrador-demandas update cross-spawn --depth Infinity` — recusado pelo pnpm, saída 2, valor Infinity inválido para depth; nada mudou
- `git -C /home/deploy/servidor/projetos/ws-orquestrador-demandas status --short` — só passagens.jsonl; package.json e pnpm-lock.yaml sem mudança
- `pnpm -C /home/deploy/servidor/projetos/ws-orquestrador-demandas audit --audit-level high` — saída 1, 18 vulnerabilidades: 1 crítica, 2 altas, 15 moderadas; crítica e altas todas do cross-spawn

## Critério de pronto atendido

- [x] o CI roda lint, typecheck, test e, se houver tela, e2e (sem mudança nesta volta)
- [x] `docker build` local passa (comando e tamanho da imagem na entrega): volta anterior, `docker build -t ws-orquestrador-demandas:local /home/deploy/servidor/projetos/ws-orquestrador-demandas`, 1,78 GB em disco e 443 MB de conteúdo
- [x] `.env.example` tem toda variável lida pelo código (conferido com `grep -rn "process.env" src` na volta anterior; nada mudou)
- [x] o rollback está descrito passo a passo
- [x] nenhum arquivo tem segredo
- [x] nenhuma imagem foi publicada e nenhum webhook foi chamado
- [x] `deploy.yml` só dispara em `push` na `main`; nenhum workflow publica imagem nem chama webhook em outro ramo ou em `pull_request`
- [x] (09) `docker-compose.hml.yml` existe e `construir.mjs homologar <DEC-id>` passa (volta anterior: ok, e2e 326 passed)
- [x] (09) `construir.mjs ensaiar-rollback <DEC-id>` passa (volta anterior: `volta_sem_restaurar: true`, `alteram_dado: false`)
- [ ] correção desta volta: `cross-spawn` >=7.1.1 no lockfile e `pnpm audit --audit-level high` verde (bloqueado, ver Pendências)

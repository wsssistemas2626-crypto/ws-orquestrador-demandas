# WS Orquestrador de Demandas

| Campo | Valor |
|---|---|
| Versão | 0.5.0 (`package.json`) |
| Atualizado em | 15/12/2026 (0.5.0: gaveta que fecha com o voltar no celular, aviso de falha do Sair no cabeçalho e textos das telas revistos); 30/11/2026 (0.4.2: confirmação da demanda de integração na aprovação e na geração, aviso de falha no Sair, etapas "indisponível" no detalhe, prazo da transação e auditoria do CI sem `--prod`); 14/11/2026 (0.4.1: situação do pedido para o `/construir`, D1 com o nome da criação, arquivamento com pacote em vigor, avisos da T11, C-27 e migration pelo serviço `migrar`); 13/11/2026 (0.4.0: andamento do Pedido de Construção informado pelo `/construir`); 12/11/2026 (0.3.1: correções da revisão da 0.3.0 antes dos tokens de produção; 0.3.0: integrações `awave` e `construir`) |
| Dono do sistema | Fabiano (CTO) |
| Dono deste documento | `documentacao-tecnica` |
| Repositório | `wsssistemas2626-crypto/ws-orquestrador-demandas` (privado) |
| Pedido de origem | `DEC-DEM-20261022-0001-v1` (`docs/construcao/DEC-DEM-20261022-0001-v1/`) |

Sistema interno da WS Sistemas. Recebe uma demanda técnica (bug, melhoria, novo projeto, estudo ou produto próprio),
guarda a especificação técnica (ESP), o parecer de risco (RSK) e o pacote de decisão (DEC) em versões que não mudam
depois de gravadas, registra a decisão de uma pessoa com 2FA (com dupla aprovação quando o nível pede) e, de um DEC
aprovado, gera o **Pedido de Construção** que o `/construir` aceita. Desde a 0.3.0, o `/construir` pode buscar sozinho
o pedido gerado e confirmar o recebimento; com a busca desligada, o pedido é baixado e copiado à mão para `pedidos/` da
estruturaAutonoma ([manual, cap. 05](docs/manual-tecnico/05-pedido-de-construcao.md#entrega-ao-construir-030)). Só o
DEC aprovado mais novo da demanda gera o pedido: aprovar um DEC novo substitui o
aprovado anterior, e não se usa pedido gerado de DEC substituído
([manual, cap. 04](docs/manual-tecnico/04-versoes-e-decisao.md#substituição-do-dec-aprovado)). Ele só é gerado
depois que a pessoa confirma que o texto não tem dado pessoal, é recusado quando o texto tem o nome do solicitante e
leva o papel de quem aprovou, e não o nome ([manual, cap. 05](docs/manual-tecnico/05-pedido-de-construcao.md)).

Quatro agentes de IA (orquestrador, insumo técnico, risco e consolidação) podem preencher rascunhos como jobs, mas
**nascem desligados e com teto de gasto zero**. Na 0.1.0 a pessoa preenche tudo pelo painel.

Desde a 0.2.0, o painel tem a identidade da WS: menu lateral marinho, que vira gaveta no celular, fila com contadores
por status, demanda com a barra de etapas e o cartão "Próxima ação", e decisão por três botões, com um arranjo próprio
no celular. As fontes Noto saem do próprio app, sem chamada a outro domínio. Só a camada visual mudou: API, regras e
banco são os da 0.1.13 ([manual, cap. 08](docs/manual-tecnico/08-painel.md)).

Desde a 0.3.0, duas integrações internas entram na API com token próprio, fora dos agentes de IA
([manual, cap. 02](docs/manual-tecnico/02-acesso-e-seguranca.md#atores-de-integração-030)):

- **Awave:** cria demanda quando o dono aprova em `/aprovacoes` do Awave (no máximo 10 por hora) e lê só as que criou.
  A demanda nasce como rascunho, com origem "Awave" na fila, e **nenhum agente de IA trabalha nela até uma pessoa
  apertar "Confirmar demanda"** no detalhe ([manual, cap. 03](docs/manual-tecnico/03-demandas.md#demanda-aberta-pelo-awave-030)).
- **`/construir`:** lista os Pedidos de Construção que uma pessoa gerou, busca os mesmos bytes da geração e confirma o
  recebimento pelo SHA-256. A T11 mostra "Recebido pelo /construir em …".

A fila mostra a origem de cada demanda (Pessoa, Agente de IA ou Awave), com filtro. Os tokens se emitem e se revogam
pelos scripts, e o procedimento de produção está em
[docs/operacao/tokens-de-integracao.md](docs/operacao/tokens-de-integracao.md).

A 0.3.1 fecha os achados médios da revisão da 0.3.0 antes de emitir os tokens de produção
([CHANGELOG](CHANGELOG.md)):

- antes da confirmação por pessoa, um agente de IA não lê nem grava nada na demanda do Awave. Para ele, a demanda
  responde o 404 da inexistente e não aparece nas listas;
- o insumo técnico que chegou cedo roda uma vez depois da confirmação;
- o `/construir` só confirma o recebimento da última entrega;
- cada transação das integrações tem prazo total, de 8 s, ou 12 s na entrega do pedido, contando a espera por conexão.
  Passou do prazo: 503 e nada gravado.

Desde a 0.4.0, o `/construir` informa o andamento de cada Pedido de Construção gerado no painel: a fase, as tarefas
prontas e a situação da construção ([manual, cap. 05](docs/manual-tecnico/05-pedido-de-construcao.md#andamento-da-construção-040)):

- a fila mostra o selo de fase nas demandas em construção (por exemplo, "Construindo · 9/17"), e o detalhe mostra a
  seção "Andamento da construção", com a fase, a barra de tarefas e a última mudança informada;
- duas mudanças de status passam a ser do `/construir`: de Aprovada para Em construção quando a construção começa, e de
  Em construção para Devolvida quando ela é cancelada. **Entregue é sempre marcado por uma pessoa**: quando a construção
  termina, a Próxima ação pede essa conferência;
- o Awave lê o andamento das demandas que ele criou, com a fase e as tarefas, sem prazo nem previsão;
- o envio nasce desligado no `/construir` e só liga depois da publicação
  ([docs/operacao/deploy.md, seção 5](docs/operacao/deploy.md)).

A 0.4.1 fecha as sobras da 0.1.13 e da revisão da 0.4.0 ([CHANGELOG](CHANGELOG.md)):

- o `/construir` pode perguntar se o pacote de um pedido continua **vigente** ou foi **substituído**
  (`GET /api/pedidos-construcao/<DEC-id>/situacao`), antes de começar a construção
  ([manual, cap. 05](docs/manual-tecnico/05-pedido-de-construcao.md#situação-do-pedido-041)). A rota só informa; o lado
  do `/construir` que para com o pacote substituído é da outra frente;
- o Pedido de Construção é recusado também pelo nome do solicitante que valia quando o pacote foi criado, e não só pelo
  atual, nos pacotes criados a partir da 0.4.1;
- arquivar o pacote mais novo, com um pacote aprovado em vigor, deixa a demanda em Aprovada (ou em Em análise, se o
  pacote em vigor está desatualizado), e não mais em Encerrada; a T11 avisa antes, na dica do Arquivar, e mostra três
  avisos sobre o pacote em vigor ([manual, cap. 04](docs/manual-tecnico/04-versoes-e-decisao.md#arquivar-o-dec-mais-novo-041));
- a migration de produção passa a rodar pelo serviço `migrar` do Easypanel, com o terminal como alternativa
  ([docs/operacao/deploy.md, seção 2](docs/operacao/deploy.md)).

A 0.4.2 é um lote de débito técnico só de código, sem migration, rota, tela nem variável de ambiente novos
([CHANGELOG](CHANGELOG.md)):

- aprovar o pacote de decisão e gerar o Pedido de Construção de uma demanda do Awave que nenhuma pessoa confirmou
  respondem 409, sem gravar nada ([manual, cap. 04](docs/manual-tecnico/04-versoes-e-decisao.md#rf-13-decisão));
- o "Sair" tem limite próprio e, quando falha por erro devolvido ou rede, avisa que a sessão pode continuar aberta
  ([manual, cap. 08](docs/manual-tecnico/08-painel.md#casca-e-gaveta-rf-03-rf-04));
- com dado incoerente nas etapas, o detalhe da demanda abre e mostra a barra e a Próxima ação como indisponíveis
  ([manual, cap. 08](docs/manual-tecnico/08-painel.md#demanda-t05-rf-08-a-rf-10)).

A 0.5.0 mexe só na interface do painel e nos textos, sem migration, rota, mudança de API, pacote nem variável de
ambiente novos ([CHANGELOG](CHANGELOG.md)):

- no celular, a gaveta do menu fecha com o voltar e o avançar do navegador e com o voltar do aparelho; a página volta a
  rolar, e o foco volta ao botão "Menu" ([manual, cap. 08](docs/manual-tecnico/08-painel.md#casca-e-gaveta-rf-03-rf-04));
- o estado do "Sair" é da casca: fechar a gaveta durante o "Saindo…" não descarta mais o aviso de falha, que aparece no
  cabeçalho com `role="status"` e só some por "Fechar aviso" ou por nova tentativa
  ([manual, cap. 08](docs/manual-tecnico/08-painel.md#sair-e-o-aviso-de-falha-050));
- os textos que esperavam a `ux-ui-design` foram revistos numa passada só, sem mudar regra; o 429 do login agora diz
  que o acesso fica bloqueado por até 15 minutos ([manual, cap. 08](docs/manual-tecnico/08-painel.md#textos-revistos-050)).

## Onde está cada coisa

| Assunto | Documento |
|---|---|
| Como o sistema funciona, requisito por requisito | [Manual técnico](docs/manual-tecnico/README.md) |
| Deploy, serviços do Easypanel, variáveis, rollback | [docs/operacao/deploy.md](docs/operacao/deploy.md) |
| Tokens das integrações `awave` e `construir` (desde a 0.4.0, o `construir` também escreve o andamento): emitir, guardar, trocar, revogar | [docs/operacao/tokens-de-integracao.md](docs/operacao/tokens-de-integracao.md) |
| O que entrou em cada versão e o que ficou pendente | [CHANGELOG.md](CHANGELOG.md) |
| Spec aprovada na Parada 1 | [docs/superpowers/specs/2026-10-25-ws-orquestrador-demandas-design.md](docs/superpowers/specs/2026-10-25-ws-orquestrador-demandas-design.md) |
| Plano de implementação (47 tarefas) | [docs/superpowers/plans/2026-10-25-ws-orquestrador-demandas-plano.md](docs/superpowers/plans/2026-10-25-ws-orquestrador-demandas-plano.md) |
| Spec e plano do novo visual (0.2.0, 17 tarefas) | [spec](docs/superpowers/specs/2026-11-10-ws-orquestrador-demandas-novo-visual-design.md) e [plano](docs/superpowers/plans/2026-11-10-ws-orquestrador-demandas-plano.md) |
| Spec e plano das integrações (0.3.0, 20 tarefas; a 0.3.1 mudou o que o manual e o CHANGELOG descrevem) | [spec](docs/superpowers/specs/2026-11-11-ws-orquestrador-demandas-integracoes-design.md) e [plano](docs/superpowers/plans/2026-11-11-ws-orquestrador-demandas-plano.md) |
| Spec e plano do andamento do Pedido de Construção (0.4.0, 14 tarefas) | [spec](docs/superpowers/specs/2026-11-12-ws-orquestrador-demandas-andamento-design.md) e [plano](docs/superpowers/plans/2026-11-12-ws-orquestrador-demandas-plano.md) |
| Spec e plano das sobras da 0.1.13 e da 0.4.0 (0.4.1, 14 tarefas) | [spec](docs/superpowers/specs/2026-11-13-ws-orquestrador-demandas-sobras-design.md) e [plano](docs/superpowers/plans/2026-11-13-ws-orquestrador-demandas-sobras-plano.md) |
| Spec e plano da gaveta, do Sair e dos textos (0.5.0, 6 tarefas) | [spec](docs/superpowers/specs/2026-12-14-ws-orquestrador-demandas-gaveta-sair-textos-design.md) e [plano](docs/superpowers/plans/2026-12-14-ws-orquestrador-demandas-plano.md) |

## Requisitos da máquina

- Node 24 (`engines.node >=24`) com corepack. O pnpm vem do `packageManager` (`pnpm@12.6.0`).
- Docker: o `pnpm test` sobe um Postgres por suíte pelo Testcontainers, e o `pnpm test:e2e` sobe o dele.
- Porta 3101 livre. Nunca use a 3000: é o painel do Easypanel.

## Instalar e verificar

```bash
corepack enable
pnpm install --frozen-lockfile
pnpm lint
pnpm typecheck
pnpm test
pnpm exec playwright install chromium
pnpm test:e2e
pnpm audit --audit-level high
```

- `pnpm test` roda o Vitest com Postgres real (Testcontainers). Nenhum teste chama o provedor de IA nem o Resend.
- `pnpm test:e2e` roda o Playwright com axe. Sem `BASE_URL`, o `e2e/servidor.ts` sobe um Postgres descartável, aplica
  as migrations, cria os dados fictícios, faz o `next build` e o `next start` em `127.0.0.1:3101`. Desde a 0.3.0, ele
  também emite um token `awave` e um `construir` nesse banco descartável e os grava num arquivo temporário (permissão
  600, fora do repositório, apagado no fim), para os e2e das integrações. Com `BASE_URL`, roda contra um ambiente que
  já está de pé e não sobe nada; aí os testes de API das integrações pulam, com o motivo escrito, porque não há token.
- Os dados do e2e vêm do seed fictício (contas e demandas achadas pelo título) e da API (o que os testes criam). Contra
  o mesmo banco, as demandas do seed acumulam versões e decisões entre execuções. Sem a variável `CI`, os testes que
  precisam de banco recém-semeado são pulados com a mensagem `exige banco recém-semeado: <motivo>`; com `CI` (GitHub
  Actions e homologação do `/construir`), eles reprovam, porque ali o banco é sempre novo. A suíte inteira repetida na
  mesma hora contra o mesmo banco recebe 429 do limite de demandas por hora: espere uma hora entre as execuções.
- `pnpm audit --audit-level high` é o portão do CI desde a 0.4.2: sem `--prod`, porque a imagem leva também as
  `devDependencies`. Alta ou crítica bloqueia. O resultado sem `--prod` ainda não foi medido (a medida é a do job do CI
  do PR da 0.4.2). O `pnpm audit:prod` continua no `package.json`, cobre só as dependências de produção e não é o
  portão. O `pnpm-workspace.yaml` fixa o `zod` em 4.6.6 por `overrides`, inclusive o que vem pelo better-auth. Não tire
  essa linha sem rodar o audit.
- As fontes Noto Sans e Noto Sans Mono vêm de `@fontsource/noto-sans` e `@fontsource/noto-sans-mono`, que estão em
  `devDependencies`. O `next build` lê os arquivos delas em `node_modules` (`src/app/fontes.ts`). Por isso, instale
  sempre com as `devDependencies`: com `pnpm install --prod`, o build falha.
- O `e2e/capturas.spec.ts` grava as capturas do manual (`docs/manual-tecnico/capturas/`) só com o servidor em
  `127.0.0.1` ou `localhost` e sem a variável `CI`, e pula a captura que já existe. Para regravar uma tela, apague o
  PNG dela ([cap. 08 do manual](docs/manual-tecnico/08-painel.md#capturas-de-tela)).

## Ver o sistema de pé com dados fictícios

O `docker-compose.hml.yml` sobe banco, app e worker só com valores fictícios escritos no próprio arquivo, sem `.env`,
e publica só o app em `127.0.0.1`:

```bash
HML_PORTA=3200 docker compose -f docker-compose.hml.yml -p hml-local up --build -d
```

1. Espere o app ficar saudável (`docker compose -f docker-compose.hml.yml -p hml-local ps`).
2. Abra `http://127.0.0.1:3200/entrar`. As contas fictícias, com senha e 2FA, estão em `CONTAS_FICTICIAS`, no
   `scripts/seed-ficticio.ts`.
3. Ao terminar, derrube tudo, volumes inclusive:

```bash
docker compose -f docker-compose.hml.yml -p hml-local down -v
```

## Desenvolver com banco local

1. Suba o Postgres de desenvolvimento, publicado só em `127.0.0.1:5434`:
   ```bash
   docker compose -f docker-compose.dev.yml up -d
   ```
   O dono do banco (o papel migrator) e o nome do banco estão no próprio `docker-compose.dev.yml`.
2. Crie o papel da aplicação, sem DDL, com uma senha local sua. Sem ele, a migration de privilégios falha de
   propósito:
   ```bash
   docker compose -f docker-compose.dev.yml exec db psql -U migrator_dev -d orquestrador_dev -c "CREATE ROLE orquestrador_app LOGIN PASSWORD '<senha local>' NOSUPERUSER NOCREATEDB NOCREATEROLE NOREPLICATION NOBYPASSRLS;"
   ```
3. Copie `.env.example` para `.env.local` (fora do git pelo `.gitignore`) e preencha:
   - `DATABASE_URL_MIGRATOR`: URL do papel migrator, em `127.0.0.1:5434`;
   - `DATABASE_URL`: URL do papel `orquestrador_app`, no mesmo banco;
   - `BETTER_AUTH_SECRET`: 32 bytes ou mais;
   - `BETTER_AUTH_URL`: `http://127.0.0.1:3101`. Abra o painel por esse mesmo endereço: rota que muda estado exige o
     `Origin` igual ao do `BETTER_AUTH_URL`, e `localhost` dá 403.
   Deixe `ANTHROPIC_API_KEY` e `RESEND_API_KEY` vazias.
4. Aplique as migrations (o comando lê o `.env.local`):
   ```bash
   pnpm db:migrate
   ```
5. Crie os dados fictícios (só com o banco vazio e o `BETTER_AUTH_URL` no loopback, como no passo 3):
   ```bash
   SEED_FICTICIO=1 pnpm exec tsx --env-file=.env.local scripts/seed-ficticio.ts
   ```
   Com o `BETTER_AUTH_URL` fora de `127.0.0.1`, `localhost` ou `[::1]`, o seed recusa com código 1 e não grava nada
   ([cap. 10 do manual](docs/manual-tecnico/10-configuracao-e-scripts.md#scripts-de-operação)).
6. Suba o painel e a API em `http://127.0.0.1:3101`. O Next lê o `.env.local`:
   ```bash
   pnpm dev
   ```
7. Em outro terminal, suba o worker. O `pnpm worker` não lê o `.env.local`, então passe o arquivo ao `tsx`:
   ```bash
   pnpm exec tsx --env-file=.env.local src/worker/index.ts
   ```

## Comandos do `package.json`

| Comando | O que faz |
|---|---|
| `pnpm dev` | `next dev` na porta 3101 |
| `pnpm build` / `pnpm start` | build de produção; `next start` na porta de `PORT` (padrão 3101) |
| `pnpm start:hml` | homologação: migrations, seed fictício e `pnpm start`, sem passar `DATABASE_URL_MIGRATOR` ao app |
| `pnpm worker` | processo worker (pg-boss): agentes, aviso por e-mail, expurgo, batimento |
| `pnpm lint` / `pnpm typecheck` / `pnpm format` | ESLint, `tsc --noEmit`, Prettier |
| `pnpm test` / `pnpm test:e2e` | Vitest com Testcontainers / Playwright com axe |
| `pnpm db:generate` | `drizzle-kit generate` (migration de esquema) |
| `pnpm db:migrate` | migrations e filas do pg-boss com `DATABASE_URL_MIGRATOR` |
| `pnpm audit:prod` | `pnpm audit --prod --audit-level high` (só dependências de produção; o CI roda sem `--prod`) |

Scripts de operação (contas, tokens de agente e de integração, preço de modelo, seed) estão no
[capítulo 10 do manual](docs/manual-tecnico/10-configuracao-e-scripts.md).

## Regras que valem para quem mexe no código

- Segredo só por variável de ambiente, citada pelo nome. `.env` e `.env.*` não entram no git.
- Só dado fictício em código, teste, fixture e log (JUR-2026-002, 7.4).
- Classe de erro nova com `name` próprio: termine o nome em `Error` ou `Exception`, ou acrescente o nome a
  `CLASSES_DO_PROJETO` (`src/lib/reduzir-erro.ts`). Fora dessa regra, a classe sai como `Error` no log e no Sentry, e
  o `test/estatico/classes-de-erro.test.ts` reprova
  ([manual, cap. 02](docs/manual-tecnico/02-acesso-e-seguranca.md#log-e-sentry-rnf-10-c-20-c-21)).
- Migration de esquema só por `pnpm db:generate`; SQL à mão só em migration custom `rls_<nome>`; migration commitada
  não se edita.
- Migration em produção nunca roda pelo `/construir`: é passo de Fabiano, na ordem backup → migrate → deploy
  ([deploy.md, seção 5](docs/operacao/deploy.md)). Desde a 0.4.1, o migrate é o Deploy do serviço `migrar` do
  Easypanel, parado entre versões ([deploy.md, seção 2](docs/operacao/deploy.md)).

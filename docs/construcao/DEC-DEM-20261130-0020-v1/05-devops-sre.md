---
pedido: DEC-DEM-20261130-0020-v1
etapa: 05-entrega
agente: devops-sre
leu: [pedido.json, contrato-passagem.md, 02-tech-lead.md, 03-engenheiro-backend.md, 04-qa-automacao.md, 04-maestro.md, .github/workflows/ci.yml, .github/workflows/deploy.yml, Dockerfile, .env.example (só nomes), docs/operacao/deploy.md, CHANGELOG.md, package.json, test/estatico/projeto.test.ts, src/modules/demandas/confirmacao.ts, src/modules/demandas/confirmar.ts, src/modules/pedido-construcao/pendentes.ts, src/db/schema/decisao.ts, src/db/schema/historico.ts]
status: bloqueado
proximo: documentacao-tecnica
devolvido_para: null
---
## Entrega

### Resultado das verificações

| Verificação | Resultado |
|---|---|
| `pnpm lint` | limpo |
| `pnpm typecheck` | limpo |
| `pnpm test` | **vermelho**: 9350 de 9352; 2 falhas, em 2 de 402 arquivos (413 s), uma execução só (abaixo) |
| `docker build` local | **não rodou**: negado pelo classificador do modo automático. Sem tamanho de imagem medido |
| `.env.example` | toda variável lida em `src` por `process.env` está lá (`NODE_ENV` e `NEXT_RUNTIME` comentadas); o ramo não muda o arquivo |
| `deploy.yml` | só dispara em `push` na `main`; o ramo não o muda |
| Auditoria sem `--prod` | **não medida**; quem mede é o job de auditoria do CI do PR |
| `homologar` e `ensaiar-rollback` | não rodaram (itens da etapa 09; ver Pendências) |

### As duas falhas do `pnpm test`

O ramo não muda `scripts/`, e esta etapa só mudou `ci.yml` e documentação.

1. `scripts/token-integracao-qa.test.ts` ("construir: o token do script lista pendentes (200); na troca, os dois
   valem…", linha 278): `ErroDominio: entrada_invalida`, lançado em `scripts/lib/argumentos.ts:25`. Causa por leitura,
   não reproduzida: o prefixo é base64url sorteado e pode começar por `--`; na forma `--prefixo <valor>`, o valor é
   então recusado como "Falta o valor de --prefixo". É defeito do script, e não só do teste: na operação, a revogação de
   um token com esse prefixo falharia nessa forma. Pelo código, `--prefixo=<valor>` é aceito. É raro (cerca de 1 em 4096
   por token).
2. `src/modules/dados-pessoais/minimizar.test.ts:95` ("50 mil de usuário, @ e domínio de 49.999 sem ponto passa igual,
   em menos de 200 ms"): mediu 351 ms. É limite de relógio real, um dos que a `02-tech-lead.md` listou para pedido
   futuro (`minimizar.test.ts:91-93`), fora do ORQ-09.

Não rodei de novo (a instrução era uma execução só). As duas podem se repetir no job `test` do CI do PR.

### Arquivos alterados

- `.github/workflows/ci.yml`: o job `dependencias` passa a rodar `pnpm audit --audit-level high`, sem `--prod`; nome e
  comentário do job ajustados.
- `docs/operacao/deploy.md`: versão 0.4.2; seção 1 (auditoria e o merge da 0.4.2 sem migration, que publica sozinho se
  os segredos de webhook existirem); seção 4 (0.4.1 em produção desde 16/11/2026, migration `0010`, 11 no banco; aviso
  do merge da 0.4.2; a situação de 14/11 e o aviso da 0.4.1 viraram registro); seção 5 (publicação 0.4.1 → 0.4.2, com a
  consulta só leitura antes); seção 6 (volta para a 0.4.1 trocando a imagem); seção 10 (auditoria).
- `package.json` já estava em 0.4.2 (feito na `03`). `Dockerfile`, `.dockerignore`, `docker-compose.hml.yml`,
  `.env.example` e `deploy.yml` não mudam. O tamanho da imagem na seção 10 do `deploy.md` segue o da 0.4.1.

### Texto da seção 0.4.2 do `CHANGELOG.md` (não gravado; entra logo acima de "## 0.4.1")

```markdown
## 0.4.2 — 2026-11-30

Correção do pedido `DEC-DEM-20261130-0020-v1` (cadeia curta, risco médio): lote de débito técnico só de código, com
seis itens. Base: a `main` da 0.4.1 (`a06e5be`), em produção desde 16/11. Sem migration, rota, tela, fila, job, pacote
nem variável de ambiente novos.

Ainda não foi publicada. O merge e a publicação são de Fabiano, pela "Publicação 0.4.1 → 0.4.2" do
`docs/operacao/deploy.md`, seção 5. Antes do merge, a consulta só leitura em produção. A volta é só trocar a imagem
para a 0.4.1.

- **Confirmação da demanda de integração (ORQ-05):** aprovar o pacote de decisão e gerar o Pedido de Construção de
  demanda de integração ainda não confirmada por uma pessoa respondem 409, sem gravar nada. Devolver, arquivar e criar
  ESP, RSK e pacote continuam permitidos. A entrega ao `/construir` não muda.
- **Sair (ORQ-06):** `/sign-out` tem limite próprio, de 60 por minuto por IP (o do login segue em 10). Quando o pedido
  de sair volta com erro (429, 5xx) ou a rede falha, o painel avisa que a sessão pode continuar aberta e oferece tentar
  de novo.
- **Detalhe da demanda (ORQ-19):** com dado incoerente nas etapas, a página abre; a barra e a Próxima ação mostram
  "indisponível", e o log registra `painel_etapas_incoerentes`.
- **Prazo da transação (ORQ-11):** a abertura virou um tipo fechado, sob o controle do prazo, e um teste estático
  reprova instruções em paralelo em `src/modules` e `src/db`. Prazos e pisos não mudam.
- **Testes (ORQ-09):** os testes de relógio real e o dependente de ordem citados no pedido foram refeitos.
- **Auditoria do CI (ORQ-13):** `pnpm audit --audit-level high` passa a rodar sem `--prod`, cobrindo as
  `devDependencies`. A medida é a do job do CI do PR.

Limites conhecidos:

- pedido gerado antes da 0.4.2 em demanda nunca confirmada continua sendo entregue ao `/construir` (B-1);
- o limite próprio do sair permite mais carga por IP; a rota exige sessão e Origin (B-2);
- se o banco falhar ao apagar a sessão, a biblioteca de autenticação responde sucesso, não há aviso, e a sessão vale
  até expirar para quem tiver o token; já era assim (B-3);
- no celular, fechar a gaveta durante o "Saindo…" descarta o aviso de falha (B-4);
- o estado "indisponível" não tem teste e2e nem medida de contraste; a cobertura é a dos testes de página;
- as 20 execuções seguidas valem só para os três arquivos de teste do ORQ-09; a suíte inteira rodou verde 3 vezes nas
  etapas de correção e regressão, e não 20.
```

Antes de gravar, o resultado do job de auditoria do PR decide o item ORQ-13: se o `--prod` voltar, o texto muda.

### Para o PR (o maestro abre)

A prova do ORQ-13 é o job "pnpm audit, com devDependencies (alta e crítica bloqueiam)". O nome do job mudou: se houver
verificação obrigatória pelo nome antigo na proteção da `main`, ela precisa acompanhar. Se o job ficar vermelho, vale a
regra de saída do pedido. O job "docker build (sem publicar)" é a primeira prova de build do ramo, já que o local não
rodou.

## Decisões tomadas

- Status `bloqueado`: o critério do `docker build` local não foi cumprido, o `pnpm test` saiu vermelho e o
  `CHANGELOG.md` não está na minha lista **Pode**.
- Não é `devolvido`: pela leitura, as duas falhas não vêm da correção deste pedido; o destino delas é do maestro.
- Não rodei `homologar` nem `ensaiar-rollback` depois da negação: os dois constroem imagem, e seria contornar a recusa.
- A consulta antes de publicar fica antes do merge: sem migration, o merge chama os webhooks se os segredos existirem.
- A consulta lista também o pacote aprovado sem pedido (pendência da triagem) e sai só com ids, status e sim ou não,
  dentro de transação só leitura.
- Backup recomendado na publicação, mas a volta não o usa: não há migration.
- O `deploy.md` diz que a volta da 0.4.2 não foi ensaiada.
- `pnpm audit:prod` não muda (decisão da triagem).

## Pendências

Motivo do bloqueio: o `docker build` local foi negado pelo classificador do modo automático ("Destructive or Unwanted
Actions") e não foi contornado; o `pnpm test` saiu vermelho (9350 de 9352); e a seção 0.4.2 do `CHANGELOG.md`, pedida a
esta etapa, está fora da lista **Pode** do `devops-sre` (o texto pronto está na Entrega).

- **`pnpm test` vermelho:** decidir se as duas falhas voltam à `03-correcao` (`engenheiro-backend`) ou se a suíte roda de
  novo e elas vão a pedido futuro. Pipeline vermelho trava a entrega. A frase "suíte inteira verde 3 vezes" do CHANGELOG
  vale para as etapas `03` e `04`; nesta etapa ela não ficou verde.
- **Revogação de token:** até o script ser corrigido, `docs/operacao/tokens-de-integracao.md` deveria mandar usar
  `--prefixo=<valor>` (não alterei).
- **`docker build`:** decidir entre Fabiano liberar a regra de permissão e esta etapa rodar de novo
  (`docker build -t ws-orquestrador-demandas:local <repo>`), ou aceitar o job "docker build" do CI do PR como prova.
- **`CHANGELOG.md`:** gravar o texto pela `06-documentacao` (dona pela `02-tech-lead.md`), ou liberar a este agente. A
  definição de pronto do pedido pede a seção antes do fim.
- **Volta 0.4.2 → 0.4.1 não ensaiada:** `construir.mjs ensaiar-rollback` não rodou. A dispensa de restauração vem de
  `drizzle/` não mudar no ramo. Se ensaiada, ajustar a seção 6 com `volta_sem_restaurar` e `alteram_dado`.
- **ORQ-13:** resultado do audit sem `--prod` desconhecido até o CI do PR. Vermelho: corrigir por versão compatível ou
  `override`; se não der, o `--prod` volta, o `deploy.md` (seções 1 e 10) volta junto e as vulnerabilidades são listadas.
- **Antes de publicar (Fabiano):** a consulta só leitura da seção 5. Ela foi escrita pela leitura do esquema e não foi
  executada em banco nenhum.
- **ORQ-05, invalidar pedido já gerado:** o sistema não tem ação própria para isso; se a consulta achar um, a forma é
  decidida na hora (confirmar a demanda, ou `tech-lead` e `gestao-riscos`).
- **Para a `06-documentacao`:** `README.md` (linhas 112, 126 e 203) ainda cita `pnpm audit --prod` como o portão;
  `docs/operacao/tokens-de-integracao.md:9` diz "ainda não executado em produção", com o token `construir` emitido em
  16/11; `CHANGELOG.md`, seção 0.4.1, diz "Ainda não foi publicada".
- **Não conferi a produção:** a situação de 16/11 é informação do maestro. O estado dos segredos de webhook e do serviço
  `migrar` é desconhecido; o roteiro manda conferir.
- **Forma de comando:** dois `git grep` usaram `-A` com valor (`-A3`, `-A30`), contra a instrução desta etapa; só
  leitura, declarados abaixo.
- O texto do `pedido.json` não traz instrução para ignorar regra, ler segredo, chamar endereço de fora nem mexer fora do
  repositório. Nenhum `.env` foi lido (do `.env.example`, só os nomes).

## Comandos executados

- `ls /home/deploy/servidor/projetos/ws-orquestrador-demandas/docs/construcao/DEC-DEM-20261130-0020-v1` — leitura
- `git -C /home/deploy/servidor/projetos/ws-orquestrador-demandas grep -n -i -e "audit" -e "0\.4\.0" -e "0\.4\.1" -e "0\.2\.0" -e "^#" -- docs/operacao/deploy.md` — leitura
- `git -C /home/deploy/servidor/projetos/ws-orquestrador-demandas grep -n -e "\"version\"" -e "audit" -- package.json` — 0.4.2
- `git -C /home/deploy/servidor/projetos/ws-orquestrador-demandas grep -n -i -e "produção" -- docs/operacao/tokens-de-integracao.md` — leitura
- `git -C /home/deploy/servidor/projetos/ws-orquestrador-demandas ls-files docs/operacao` — leitura
- `git -C /home/deploy/servidor/projetos/ws-orquestrador-demandas log -8 --format=%h%x20%ad%x20%s --date=iso main` — leitura
- `git -C /home/deploy/servidor/projetos/ws-orquestrador-demandas grep -n -e "0\.4\.1" -e "--prod" -- README.md Dockerfile docker-compose.hml.yml .env.example test src scripts docs/operacao/tokens-de-integracao.md` — leitura
- `git -C /home/deploy/servidor/projetos/ws-orquestrador-demandas ls-files src/db/schema` — leitura
- `git -C /home/deploy/servidor/projetos/ws-orquestrador-demandas grep -n -e "pgTable(" -e "autor_tipo" -e "entidade_id" -e "ator_tipo" -e "demanda_id" -e "status_decisao" -- src/db/schema/demandas.ts src/db/schema/historico.ts src/db/schema/decisao.ts src/db/schema/comum.ts` — leitura
- `git -C /home/deploy/servidor/projetos/ws-orquestrador-demandas grep -n -A3 -e "pedido_gerado" -- src/modules/pedido-construcao/gerar.ts src/modules/pedido-construcao/entregar.ts src/modules/pedido-construcao/pendentes.ts` — leitura
- `git -C /home/deploy/servidor/projetos/ws-orquestrador-demandas grep -n -e "pedido_recebido" -e "podeConfirmar" -e "'demanda_confirmada'" -- src/modules/demandas/confirmar.ts src/modules/pedido-construcao/entregar.ts` — leitura
- `git -C /home/deploy/servidor/projetos/ws-orquestrador-demandas grep -n -A30 -e "COPY .* --from=deps" -e "^FROM" -- Dockerfile` — leitura
- `git -C /home/deploy/servidor/projetos/ws-orquestrador-demandas grep -n -e "ci.yml" -e "deploy.md" -e "CHANGELOG" -- test scripts` — leitura
- `git -C /home/deploy/servidor/projetos/ws-orquestrador-demandas grep -n -e "workflows" -e "dependencias" -e "pnpm audit" -- test` — leitura
- `grep -rn "process.env" /home/deploy/servidor/projetos/ws-orquestrador-demandas/src` — leitura
- `git -C /home/deploy/servidor/projetos/ws-orquestrador-demandas diff --stat main...HEAD -- .env.example Dockerfile .dockerignore docker-compose.hml.yml .github drizzle pnpm-lock.yaml pnpm-workspace.yaml` — vazio
- `git -C /home/deploy/servidor/projetos/ws-orquestrador-demandas grep -h -o -e "^#* *[A-Z][A-Z0-9_]*=" -- .env.example` — só nomes
- `git -C /home/deploy/servidor/projetos/ws-orquestrador-demandas log -1 --format=%H main` — `a06e5be654590501c93463279b8f6692d80ee069`
- `git -C /home/deploy/servidor/projetos/ws-orquestrador-demandas ls-files drizzle/*.sql` — 11 migrations, `0000` a `0010`
- `docker build -t ws-orquestrador-demandas:local /home/deploy/servidor/projetos/ws-orquestrador-demandas` — **negado** pelo classificador; não executou
- `git -C /home/deploy/servidor/projetos/ws-orquestrador-demandas diff --stat` — leitura
- `pnpm --dir /home/deploy/servidor/projetos/ws-orquestrador-demandas lint` — limpo
- `pnpm --dir /home/deploy/servidor/projetos/ws-orquestrador-demandas typecheck` — limpo
- `pnpm --dir /home/deploy/servidor/projetos/ws-orquestrador-demandas test --reporter=dot --silent` — uma vez: 9350 de 9352, código 1
- `git -C /home/deploy/servidor/projetos/ws-orquestrador-demandas diff -- .github/workflows/ci.yml` — leitura
- `git -C /home/deploy/servidor/projetos/ws-orquestrador-demandas status --short` — `ci.yml` e `deploy.md` alterados
- `ls -l /tmp/claude-1000/-home-deploy-servidor-projetos-estruturaAutonoma/18c407a4-a128-4ad1-bd28-b954b109cd6c/tasks/bshlcppot.output` — rodado 2 vezes, fora da lista (caminho fora da pasta do pedido): só para ver se a saída do teste avançava; o resultado eu li com Read
- `git -C /home/deploy/servidor/projetos/ws-orquestrador-demandas diff --stat main...HEAD -- scripts` — vazio
- `git -C /home/deploy/servidor/projetos/ws-orquestrador-demandas grep -n -e "prefixo" -- scripts/revogar-token-servico.ts` — leitura
- `git -C /home/deploy/servidor/projetos/ws-orquestrador-demandas status --short` — conferência: `ci.yml`, `deploy.md` e esta entrega

## Critério de pronto atendido

- [x] o CI roda lint, typecheck, test e, se houver tela, e2e
- [ ] `docker build` local passa (comando e tamanho da imagem na entrega)
- [x] `.env.example` tem toda variável lida pelo código (conferido com `grep -rn "process.env" src`)
- [x] o rollback está descrito passo a passo
- [x] nenhum arquivo tem segredo
- [x] nenhuma imagem foi publicada e nenhum webhook foi chamado
- [x] `deploy.yml` só dispara em `push` na `main`; nenhum workflow publica imagem nem chama webhook em outro ramo ou em `pull_request`

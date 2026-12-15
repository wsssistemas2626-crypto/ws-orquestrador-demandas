# Orquestrador 0.5.0: gaveta que fecha com o voltar, aviso do Sair no cabeçalho e passada de textos (DEC-DEM-20261214-0021-v1)

Cadeia completa (melhoria), risco baixo, **sem migration, sem rota e sem dependência nova** (só a atualização do `cross-spawn` no lockfile, abaixo). Base: `main` da 0.4.2
(`7053565`). Aprovado por Fabiano (CTO) em 14/12/2026. É também o 2º pedido de medição do gancho do /construir
(CA-P6-13).

## O que muda

| Item | Mudança |
|---|---|
| R-03 (ORQ-29) | No celular, a gaveta do menu fecha com o voltar ou o avançar do navegador e com o gesto ou o botão do aparelho; a página volta a rolar e o foco volta a "Menu". Sem entrada nova no histórico (ADR-41, ADR-42) |
| B-4 | O estado do Sair sai da gaveta e passa à casca (`useSair`, redutor puro em `sair.ts`). Fechar a gaveta durante o "Saindo…" não descarta mais o aviso de falha, que aparece no cabeçalho com `role="status"` e o botão "Fechar aviso"; a segunda falha é anunciada de novo (ADR-43, ADR-44) |
| ORQ-25 | Passada da `ux-ui-design` nos textos pendentes T-01 a T-13, só por literal: 409 de decidir e de gerar, seção do pedido (C-28), minimização, "indisponível" da T05, copiar da T02 e o 429 do login (**T-09, muda sentido, aceito por Fabiano na P1**: "bloqueado por até 15 minutos"). T-10 ficou fora do escopo (pediria validação nova) |
| Lockfile | `cross-spawn` 7.0.6 → 7.1.2 (dependência de desenvolvimento via testcontainers e glob): o primeiro CI deste PR caiu no `pnpm audit --audit-level high` por 1 crítica e 2 altas novas, só de Windows. Decisão de Fabiano na P3: corrigir neste PR, só esse pacote, sem override. Só 4 linhas do `pnpm-lock.yaml` mudaram; `package.json` igual |
| Testes | Guarda CV-16 com o dono novo do `signOut` e uma regra nova contra `history`/`postMessage`; e2e do voltar e do Sair com a gaveta; axe em todas as telas nos dois tamanhos, com a gaveta aberta e com o aviso |

Spec: `docs/superpowers/specs/2026-12-14-ws-orquestrador-demandas-gaveta-sair-textos-design.md`. Plano:
`docs/superpowers/plans/2026-12-14-ws-orquestrador-demandas-plano.md`. Manual: cap. 08 e ADR-41 a ADR-46 no cap. 01.

## Etapas e tempos

| Etapa | Agente | Minutos |
|---|---|---|
| 01 requisitos | analista-requisitos | 6 |
| 02 arquitetura | arquiteto-solucoes | 7 |
| 03 interface | ux-ui-design | 11 |
| 04 ameaças | seguranca-aplicacao | 6 |
| P1 (spec) | Fabiano | aprovada 14/12 16:43 |
| 05 plano | tech-lead | 35 |
| P2 (plano) | Fabiano | aprovada 14/12 17:19, modo `por_risco` |
| 06 T01 a T06 (construção, revisão e testes) | engenheiro-frontend, tech-lead, qa-automacao | 418 |
| 07 QA funcional | qa-funcional | 7 |
| 08 revisão | maestro | 5 |
| 09 entrega | devops-sre | 37 |
| P3 → 09 (cross-spawn) | devops-sre | 10 |
| 10 documentação | documentacao-tecnica | 10 |
| **Total** | 87 passagens | **551 min de agentes** |

Bloqueios: 25 passagens de bloqueio por leitura fora da lista do agente (22 liberadas pelo maestro pela regra de 25/10
e 3 por Fabiano), mais o CI da P3 e o `--depth Infinity` que o pnpm recusou. O `pnpm update` do `cross-spawn` foi
pré-liberado por Fabiano. Nenhum comando perigoso. O cruzamento da entrega com o registro do gancho (CA-P6-13, passo 3)
saiu limpo em todas as versões: nenhum comando omitido nem inventado.

## Verificar

| Verificação | Resultado | Detalhe |
|---|---|---|
| ramo, árvore, versão, changelog, ci, remoto | ok | 0.4.2 → 0.5.0 |
| test | ok | 9639 de 9639 |
| lint, typecheck | ok | limpos |
| mesmo código | ok | `55290cc` do início ao fim (verificar, homologar e ensaiar-rollback refeitos depois do lockfile) |

## Homologar

| Verificação | Resultado | Detalhe |
|---|---|---|
| subir, saúde | ok | `127.0.0.1:3200`, `/api/saude` 200 |
| e2e | ok | 326 passaram |
| derrubar | ok | projeto e volumes removidos |

## Ensaiar rollback

| Verificação | Resultado | Detalhe |
|---|---|---|
| migrations da main / novas | ok | nenhuma alterada, nenhuma nova |
| anterior, backup, nova | ok | saúde 200 nas duas versões; backup de 184 KB |
| restauração, volta, ida de novo | ok | banco igual ao backup |
| `volta_sem_restaurar` / `alteram_dado` | `true` / `false` | a volta é só trocar a imagem |

## Testes

- Cada tarefa passou por teste antes do código (vermelho esperado), construção, revisão do `tech-lead` e testes da
  `qa-automacao`. Na T05: 9585 de 9585 na unidade e 332 e2e sem falha.
- Instáveis fora deste pedido, apontados pela `qa-automacao`: `scripts/scripts.test.ts` (tempo limite na trava do seed;
  passa sozinho) e o registrado na T06. Ficam como débito.

## Revisão (08)

Código (`feature-dev:code-reviewer`) e segurança (`seguranca-aplicacao`, **veredito libera**, GS-01 a GS-17
atendidos): **nenhum crítico, alto ou médio**. Diff dos textos conferido à mão pelo maestro: só literais. **Nenhuma
supressão de ferramenta de segurança.** Área sensível: **`autenticacao`** (o caminho do `signOut` mudou de dono). Baixos
abertos:

- B-01: sucesso do `signOut` com navegação que não conclui deixa o botão em "Saindo…" até recarregar (ADR-46, D-01).
- B-02: reabrir ou fechar a gaveta com o aviso aberto pode não reanunciar o aviso.
- B-03 e B-04: reforços possíveis da guarda estática (`href` por espalhamento; `history['…']`).

## Pendências

- **Antes do merge (Fabiano):** o passo 1 da "Publicação 0.4.2 → 0.5.0" do `docs/operacao/deploy.md` (Auto Deploy
  desligado, conferir a produção em `7053565`, rotular as imagens em uso como `:v0.4.2`, decidir os segredos de
  webhook).
- UAT em celular real (CA-01.6): no Android, o voltar do aparelho fecha só o diálogo; no iPhone, o gesto fecha e volta a
  tela. A homologação cobre o Chromium, não os aparelhos.
- O CHANGELOG 0.5.0 ainda não cita a atualização do `cross-spawn` (a volta da P3 foi só à 09): entra numa linha na
  próxima versão ou à mão antes do merge.
- Fora deste pedido: `pnpm audit` com 15 moderados (7 do `next` até 16.4.4, corrigidos na 16.4.5); pedido
  próprio recomendado.
- Depois do merge: fechar R-03 (ORQ-29), B-4 e ORQ-25 na lista de débito técnico.

Merge: pela política (`construir.mjs merge`, CA-P7-05) quando ela está ligada e permite; senão, de Fabiano. Serviço no
Easypanel é ação de Fabiano. Neste pedido o merge fica com Fabiano: a política está desligada e o ramo mexe em área
sensível (R3.5).

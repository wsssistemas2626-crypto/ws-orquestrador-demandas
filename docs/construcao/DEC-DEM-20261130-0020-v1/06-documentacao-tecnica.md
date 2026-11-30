---
pedido: DEC-DEM-20261130-0020-v1
etapa: 06-documentacao
agente: documentacao-tecnica
leu: [contrato-passagem.md, 01-qa-funcional.md, 02-tech-lead.md, 03-engenheiro-backend.md, 04-qa-automacao.md, 04-maestro.md, 05-devops-sre.md, README.md, CHANGELOG.md, package.json, docs/manual-tecnico/, docs/operacao/tokens-de-integracao.md, docs/operacao/deploy.md, scripts/lib/argumentos.ts, scripts/revogar-token-servico.ts, src/db/transacao.ts, src/modules/integracoes/tempo-limite.ts, src/modules/acesso/auth.ts, src/components/casca/BotaoSair.tsx, src/components/casca/sair.ts, src/components/dados-das-etapas.ts, src/modules/pacotes-decisao/decidir.ts, src/modules/pedido-construcao/conferir.ts, src/modules/demandas/confirmacao.ts, .github/workflows/ci.yml, e2e/casca-sair-falha.spec.ts]
status: pronto
proximo: maestro
devolvido_para: null
---
## Entrega

Documentação da 0.4.2: notas de versão, README, manual técnico e as pendências que a `05-entrega` apontou. Só mudaram
arquivos de documentação; sem commit.

### Trechos conferidos e o que mudou

Caminhos a partir da raiz do repositório. Linhas depois da edição (as aproximadas levam "cerca de").

| Arquivo:linha | O que mudou |
|---|---|
| `CHANGELOG.md:6-53` | Seção 0.4.2 nova, com o texto da `05`, as duas falhas de teste da `05` nos limites conhecidos e as pendências abertas |
| `CHANGELOG.md:69-71` | 0.4.1: "Ainda não foi publicada" trocado pela publicação de 16/11/2026 (PR #20, `a06e5be`, migration `0010`); o roteiro fica como registro |
| `README.md:5-6` | Versão 0.4.2 e data |
| `README.md:36` | Conferido (demanda do Awave sem confirmação): continua certo; sem mudança |
| `README.md:81-89` | Parágrafo novo da 0.4.2 |
| `README.md:122`, `:136-140`, `:216` | Portão de auditoria sem `--prod`, resultado não medido; `audit:prod` descrito como só de produção |
| `docs/operacao/tokens-de-integracao.md:5-6`, `:9` | Versão e data; situação: token `construir` emitido em produção em 16/11/2026 |
| `docs/operacao/tokens-de-integracao.md:205-209` (cerca de) | Revogação na forma `--prefixo=<prefixo>`, com o motivo |
| `docs/manual-tecnico/README.md:5-6`, `:213` | Versão 0.4.2, data e glossário da confirmação |
| `docs/manual-tecnico/README.md:238` | Conferido (barra de etapas, `etapasDaDemanda`): continua certo; sem mudança |
| `docs/manual-tecnico/01-arquitetura.md:5`, `:54`, `:197-199` | Data; quem grava o piso da transação; auditoria do CI |
| `docs/manual-tecnico/01-arquitetura.md:50` | Conferido (`dados-das-etapas.ts` no mapa de módulos): sem mudança |
| `docs/manual-tecnico/02-acesso-e-seguranca.md:5`, `:33-38` (cerca de) | Data; limite do `/sign-out`, falha do Sair e limite B-3 |
| `docs/manual-tecnico/02-acesso-e-seguranca.md:92-101` (cerca de) | `limitarTempo` e `SET LOCAL` saíram; `PisoDeTempo`, `pisoDe` e o teste estático |
| `docs/manual-tecnico/03-demandas.md:5`, `:205-209` (cerca de) | Data; aprovação e geração esperam a confirmação |
| `docs/manual-tecnico/04-versoes-e-decisao.md:5`, `:161-165` (cerca de) | Data; 409 na aprovação, sem renumerar os passos do RF-13 |
| `docs/manual-tecnico/05-pedido-de-construcao.md:5`, `:38-42` (cerca de) | Data; 409 na geração e `exigirConfirmacao`, sem renumerar os passos do RF-22 |
| `docs/manual-tecnico/05-pedido-de-construcao.md:352-356` (cerca de) | Entrega ao `/construir` sem a conferência; limite B-1 |
| `docs/manual-tecnico/05-pedido-de-construcao.md:25`, `:185` | Conferidos (`conferirEMontarPedido`): continuam certos; sem mudança |
| `docs/manual-tecnico/06-agentes-de-ia.md:25` | Conferido (`aguardaConfirmacao` nos agentes): sem mudança |
| `docs/manual-tecnico/08-painel.md:5`, `:128-135` (cerca de) | Data; comportamento do Sair (saiu a frase "mesma função da 0.1.13") |
| `docs/manual-tecnico/08-painel.md:299-307` (cerca de) | Estado "indisponível" no lugar de "a T05 mostra a tela de erro" |
| `docs/manual-tecnico/08-painel.md:334-336` (cerca de) | Os dois 409 vistos pela tela, na demanda do Awave |
| `docs/manual-tecnico/08-painel.md:571`, `:601-603` | `casca.spec.ts` conferido, sem mudança; e2e novo do Sair com falha |
| `docs/manual-tecnico/08-painel.md:687-696` (cerca de) | Pendências de interface da 0.4.2 |
| `docs/manual-tecnico/08-painel.md:702` | Linhas citadas na R-08-1 atualizadas (`dados-das-etapas.ts:193` e `:295`) |
| `docs/manual-tecnico/08-painel.md:724` | R-02 marcada como resolvida |
| `docs/manual-tecnico/09-referencia-api.md:5`, `:306-311` (cerca de) | Data; os 409 novos nas duas rotas |
| `docs/manual-tecnico/10-configuracao-e-scripts.md:5`, `:49` | Data; revogação com `=` |

Links: os acrescentados apontam para arquivos e títulos que já existem nos capítulos citados (conferido por leitura e
busca; nenhum verificador de links foi rodado).

## Decisões tomadas

- Os passos novos dos RF-13 e RF-22 entraram como parágrafo dentro da lista: outros trechos citam os passos por número.
- A revogação com `=` foi escrita também no cap. 10, que repetia a forma que falha.
- Nas notas da 0.4.2, a suíte verde fica restrita às etapas de correção e regressão; a falha da etapa de entrega está
  escrita com os números.
- O manual não afirma que falha de banco no sair é avisada (B-3).
- O prefixo do token de produção não foi escrito em documento nenhum.
- `docs/operacao/deploy.md` não foi alterado: a `05-entrega` o atualizou, e as buscas desta etapa não acharam trecho que
  peça mudança em `Dockerfile` ou workflow.

## Pendências

- **Suíte de testes:** a última execução registrada (`05-entrega`) terminou vermelha, 9350 de 9352. As duas falhas podem
  se repetir no verificar da P3 e no CI do PR. Pedido futuro: `minimizar.test.ts:95` e `scripts/lib/argumentos.ts`.
- **ORQ-13:** auditoria sem `--prod` não medida. Se o `--prod` voltar, ajustar `CHANGELOG.md`, `README.md`,
  `docs/manual-tecnico/01-arquitetura.md` e o índice do manual, além do `deploy.md`.
- **Publicação da 0.4.2:** quando acontecer, trocar "Ainda não foi publicada" nas notas. Antes dela, a consulta só
  leitura de Fabiano (B-1). A volta para a 0.4.1 não foi ensaiada.
- **Produção:** a publicação de 16/11/2026 e a emissão do token `construir` são informação do maestro e das etapas
  anteriores; não conferi. Sobre o token `awave` e sobre troca ou revogação em produção não há informação.
- **`ux-ui-design`:** os textos novos seguem sem revisão.
- **Spec do sistema:** não descreve a 0.4.2; vale o código, descrito no manual.
- Achados baixos da revisão (B-1 a B-4) continuam abertos.

## Comandos executados

Nenhum.

## Critério de pronto atendido

- [x] (06) o `CHANGELOG.md` tem a entrada da versão do `package.json`, com o que foi corrigido e as pendências abertas
- [x] (06) todo trecho de `README.md` e `docs/manual-tecnico/` que cita a função, o arquivo ou o RF corrigido descreve o código depois da correção (trechos achados com Grep e listados na entrega)
- [x] os links internos apontam para arquivos que existem

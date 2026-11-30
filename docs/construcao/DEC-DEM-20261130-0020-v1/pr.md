# Orquestrador 0.4.2: lote de débito técnico só de código (DEC-DEM-20261130-0020-v1)

Cadeia curta (correção), risco médio, **sem migration**. Base: `main` da 0.4.1 (`a06e5be`). Aprovado por Fabiano (CTO)
em 30/11/2026.

## O que muda

| Item | Correção |
|---|---|
| ORQ-05 | Aprovar o pacote e gerar o Pedido de Construção de demanda de integração não confirmada respondem 409, sem gravar |
| ORQ-06 | `/sign-out` com limite próprio (60 por minuto por IP; login segue em 10) e aviso quando o sair falha |
| ORQ-19 | Dado incoerente nas etapas não derruba mais a tela da demanda: barra e Próxima ação mostram "indisponível" |
| ORQ-11 | Abertura da transação com prazo é um tipo fechado; teste estático contra instruções em paralelo |
| ORQ-09 | Testes de relógio real e de ordem citados no pedido refeitos |
| ORQ-13 | `pnpm audit --audit-level high` sem `--prod`; a medida é o job deste PR |

## Etapas e tempos

| Etapa | Passagens | Minutos de agentes |
|---|---|---|
| 01 reprodução | 1 | 4 |
| 02 triagem | 3 | 7 |
| 03 correção | 3 | 114 |
| 04 regressão | 3 | 78 |
| 04 revisão | 1 | 2 |
| 05 entrega | 5 | 25 |
| 06 documentação | 1 | 4 |
| **Total** | **17** | **234** |

## Verificar

| Verificação | Resultado | Detalhe |
|---|---|---|
| ramo, árvore, versão, changelog, ci, remoto | ok | 0.4.1 → 0.4.2 |
| test | ok | 9353 de 9353 |
| lint, typecheck | ok | limpos |

## Homologar

| Verificação | Resultado | Detalhe |
|---|---|---|
| subir, saúde | ok | 200 |
| e2e | ok | 291 passaram |
| derrubar | ok | projeto e volumes removidos |

## Ensaiar rollback

| Verificação | Resultado | Detalhe |
|---|---|---|
| migrations da main / novas | ok | nenhuma alterada, nenhuma nova |
| anterior, backup, nova | ok | saúde 200 nas duas versões |
| restauração, volta, ida de novo | ok | banco igual ao backup |
| `volta_sem_restaurar` / `alteram_dado` | `true` / `false` | a volta é só trocar a imagem |

O ensaio rodou depois da documentação: onde o `deploy.md` e o CHANGELOG dizem que a volta não foi ensaiada, vale esta
tabela.

## Testes

- 03: 9347 de 9347; 20 execuções seguidas verdes dos três arquivos do ORQ-09 (295 testes).
- 04: 9349 de 9349, com e2e novo do Sair com falha.
- 05: **vermelha**, 9350 de 9352 (relógio em `minimizar.test.ts:95` e prefixo começado por `--` em
  `scripts/lib/argumentos.ts`). Fabiano decidiu seguir; a suíte do `verificar` rodou verde depois.
- `docker build` local rodado por Fabiano (imagem de 1,78 GB); o classificador de permissões barrou o do agente.

## Revisão

Código (`feature-dev:code-reviewer`, Sonnet) e segurança (`seguranca-aplicacao`, Opus, veredito libera): **nenhum
crítico, alto ou médio**. Baixos abertos:

- B-1: pedido gerado antes da 0.4.2 em demanda nunca confirmada continua sendo entregue ao `/construir`.
- B-2: limite próprio do sair permite mais carga por IP.
- B-3: falha do banco ao apagar a sessão responde sucesso (biblioteca; já era assim).
- B-4: na gaveta do celular, fechar durante o "Saindo…" descarta o aviso.

## Pendências

- Antes de publicar: consulta só leitura em produção (B-1; `docs/operacao/deploy.md`, seção 5).
- Pedido futuro: as duas falhas de teste da 05; B-1 a B-4; outros testes de relógio real.
- Desvio da especificação: as 20 execuções seguidas não foram da suíte inteira (custo), e sim dos três arquivos.
- Estado "indisponível" sem e2e, axe e medida de contraste.
- Textos novos aguardam a `ux-ui-design`. A spec do sistema não descreve a 0.4.2.

Merge: autorizado por Fabiano em 30/11 ("pode seguir até o fim, autorizado commit e merge"). Publicação no Easypanel é
ação de Fabiano.

🤖 Generated with [Claude Code](https://claude.com/claude-code)

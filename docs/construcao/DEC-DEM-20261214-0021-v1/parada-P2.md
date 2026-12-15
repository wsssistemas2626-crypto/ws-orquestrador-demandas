# Parada 2 · DEC-DEM-20261214-0021-v1 · Orquestrador 0.5.0: navegação no celular e textos das telas (gaveta que fecha com o voltar, aviso de falha do Sair que não some, passada da ux-ui-design nos textos pendentes)

**Decidir:** aprovar o plano e escolher onde parar entre as fases.
**Ler:** `docs/superpowers/plans/2026-12-14-ws-orquestrador-demandas-plano.md`
**Risco do pedido:** baixo

## Até aqui
- 14 passagens, 166 min de agentes, 11 min de espera, 0 voltas, 4 bloqueios.

## O plano
- 6 tarefas em 4 fases: Estado do Sair (3), Gaveta e voltar (1), Textos (1), Acessibilidade e versão (1).
- Risco alto: T02 Estado do Sair na casca: useSair, BotaoSair só de apresentação, AvisoDoSair e guarda CV-16 (GS-01 a GS-03).
- Paradas entre fases: só risco alto 0 · até o fim 0 · a cada fase 3.

## Para você decidir
- (05-tech-lead) (para a `08-revisao`) CA-07.3: o único "muda sentido" é o T-09, já aceito por Fabiano na P1 em 14/12/2026; basta o registro.
- (05-tech-lead) (para Fabiano, fora deste pedido; da 04) `pnpm audit --prod`: 15 moderadas, 7 do `next` ≤ 16.4.4, corrigidas na 16.4.5. Recomendação: pedido próprio.
- Mais 5 pendências que não bloqueiam, nos arquivos da pasta do pedido.

## Opções
- Aprovo, parando só nas fases de risco alto (recomendado)
- Aprovo, até o fim
- Aprovo, parando a cada fase
- Ajuste ou Cancelo (com o texto)

---
pedido: DEC-DEM-20261214-0021-v1
etapa: 08-revisao
agente: maestro
leu: [construir.md seção 3, pedido.json, spec 2026-12-14-ws-orquestrador-demandas-gaveta-sair-textos-design.md, 04-seguranca-aplicacao.md, 07-qa-funcional.md (Pendências), git diff main...HEAD --stat, diff dos arquivos de texto, relatórios das duas revisões]
status: pronto
proximo: devops-sre
devolvido_para: null
abertos_critico: 0
abertos_alto: 0
abertos_medio: 0
abertos_baixo: 4
sensivel: [autenticacao]
---
## Entrega

Revisão do ramo `construcao/DEC-DEM-20261214-0021-v1` contra a `main` (`7053565`, 0.4.2): fora de `docs/`, 55 arquivos,
3.002 linhas acrescentadas e 159 removidas (a maior parte é teste novo).

**Resultado: segue para a entrega. Nenhum achado crítico, alto ou médio; quatro baixos.**

**Área sensível: `autenticacao`.** O ramo reescreve o único caminho que encerra a sessão: o `signOut` sai do `BotaoSair`
e passa ao `useSair`/`conduzirSaida`. Também muda o dono da guarda estática CV-16 e o texto do 429 do login e da
verificação em duas etapas (T-09). Autorização não muda: não há diff de produção em `src/modules/acesso`, `src/proxy.ts`
nem `src/app/api`. Dado pessoal também não muda: só os textos que explicam a minimização e o C-28. Pela R3.5, o merge
fica com Fabiano.

### Revisões usadas

1. **Código:** agente `feature-dev:code-reviewer` (modelo Sonnet), só leitura, sobre a árvore do ramo. A skill
   `code-review:code-review` não lê o repositório do pedido. O agente não tem Bash: não viu o diff dos textos, o
   `globals.css` nem os testes. **O diff dos textos eu conferi à mão** (`decidir.ts`, `conferir.ts`, `auth-cliente.ts`,
   `dados-das-etapas.ts`, `dados-da-demanda.ts`, `dados-do-pedido.ts`): só mudam os literais de mensagem e os
   comentários, nenhuma condição, status ou código de erro. As duas cópias de `semConfirmacao` são iguais, e o T-09
   saiu com o texto aceito por Fabiano.
2. **Segurança:** agente `seguranca-aplicacao`, com o diff do ramo e o modelo de ameaças da 04. A skill
   `security-review` revisa o ramo da sessão, que é a estruturaAutonoma. **Veredito: libera.** GS-01 a GS-17 atendidos,
   cada um com prova (arquivo e linha); GS-17 depende dos testes verdes, que a etapa 09 e o `verificar` conferem.
   **Supressões de ferramenta de segurança (R3.3): nenhuma.** Não há `gitleaks:allow`, `nosemgrep` nem regra do axe
   desligada; `package.json` só muda `version` e o `pnpm-lock.yaml` não mudou. Os dois `eslint-disable-next-line
   react-hooks/immutability` em `FocoNaTrocaDeTela.tsx` são de regra de hook do React, não de segurança, e já foram
   aceitos na revisão da T04.

### Achados

| Id | Severidade | Onde | Achado | Origem |
|---|---|---|---|---|
| B-01 | baixo | `src/components/casca/useSair.ts:21-24`, `sair.ts:99-102` | Depois do sucesso do `signOut`, se o `router.replace('/entrar')` não concluir (rede cai na navegação), o botão fica em "Saindo…" sem recuperação, até recarregar a página. É decisão de desenho (ADR-46: sem tempo limite no cliente), coberto pela dívida D-01 da 02 | código |
| B-02 | baixo | `src/components/casca/AvisoDoSair.tsx:20-25`, `GavetaMenu.tsx:150` | Reabrir ou fechar a gaveta com o aviso aberto monta a região `role="status"` já com o texto, e região que nasce com texto pode não ser anunciada. O caso principal (falha durante o "Saindo…") é anunciado. A ADR-44 aceitou esse novo anúncio como opcional | código |
| B-03 | baixo | `test/estatico/casca.test.ts:93-94` | A checagem "sem link" de `CabecalhoPainel.tsx` e `GavetaMenu.tsx` usa `\bhref\s*=` (a forma do CV-19) e não `\bhref\b`, porque `GavetaMenu.tsx` já tem o parâmetro `href` na `main`. Um `href` por espalhamento escaparia. Não é afrouxamento: antes não havia checagem nesses dois arquivos | segurança (GS-03) |
| B-04 | baixo | `test/estatico/casca.test.ts:26` | A regra nova de `history` só vê a forma com ponto; `history['pushState']` escaparia. Consulta e fragmento têm cobertura complementar em `sair-casca-qa.test.ts:320-340` | segurança (GS-06) |

Notas sem defeito: o `diff --stat` do GS-04 mostra `decisao.test.ts` e `confirmacao-0020.test.ts` em `src/app/api`, mas
são testes com só o literal de `mensagem` trocado (status 409 e `erro` iguais). A redação do GS-04 na 04 devia excluir
os testes.

## Decisões tomadas

- **`status: pronto`, `proximo: devops-sre`:** nenhum crítico nem alto; os quatro baixos vão para Pendências, sem volta
  à correção.
- **`sensivel: [autenticacao]`:** pela recomendação da `seguranca-aplicacao`, porque o caminho do `signOut` mudou de
  dono, mesmo sem diff no servidor. Isso deixa o merge com Fabiano (R3.5), que já seria dele pela política desligada.
- **CA-07.3 (T-09 "muda sentido"):** o aceite de Fabiano está registrado na P1, em 14/12/2026 (passagem `P1` de
  `fabiano` e spec, seção 7). Não precisa de nova decisão antes do merge.

## Pendências

- (baixo, dívida) B-01 a B-04, para um pedido futuro de casca. B-01 entra junto com a D-01 (tempo limite do sign-out,
  com o R-04/B-2); B-03 e B-04 são reforços da guarda estática.
- (Fabiano, fora deste pedido) `pnpm audit --prod`: 15 moderados, nenhum alto ou crítico; 7 do `next` até 16.4.4,
  corrigidos na 16.4.5. Recomendação: pedido próprio.
- (débito) Testes instáveis fora deste pedido, apontados pela `qa-automacao`: `scripts/scripts.test.ts` (tempo limite na
  trava do seed) e o apontado nos testes da T06.
- (maestro, depois do merge) Fechar R-03 (ORQ-29), B-4 e ORQ-25 na lista de débito técnico.

## Comandos executados

- `R=/home/deploy/servidor/projetos/ws-orquestrador-demandas; grep -n -i -e 'revisão usada' -e 'skill' -e 'code-reviewer' -e 'security-review' $R/docs/construcao/DEC-DEM-20261130-0020-v1/04-maestro.md $R/docs/construcao/DEC-DEM-20261112-0019-v1/08-maestro.md 2>/dev/null | head; git -C $R diff main...HEAD --stat | tail -5`
- `date -u +%Y-%m-%dT%H:%M:%SZ`
- `R=/home/deploy/servidor/projetos/ws-orquestrador-demandas; sed -n 15,30p $R/docs/construcao/DEC-DEM-20261130-0020-v1/04-maestro.md; git -C $R diff main...HEAD --stat -- . ':!docs' | tail -40`
- `git -C /home/deploy/servidor/projetos/ws-orquestrador-demandas diff main...construcao/DEC-DEM-20261214-0021-v1 -- src/modules/pacotes-decisao/decidir.ts src/modules/pedido-construcao/conferir.ts src/lib/auth-cliente.ts src/components/dados-das-etapas.ts src/components/dados-da-demanda.ts src/components/dados-do-pedido.ts | grep -E '^[-+]' | grep -v -E '^(\+\+\+|---)' | cut -c1-170`
- `R=/home/deploy/servidor/projetos/ws-orquestrador-demandas; sed -n 1,14p $R/docs/construcao/DEC-DEM-20261130-0020-v1/04-maestro.md; grep -n -A12 '## Comandos executados' $R/docs/construcao/DEC-DEM-20261130-0020-v1/04-maestro.md | head -14; grep -n -B2 -A8 'abertos_critico' /home/deploy/servidor/projetos/estruturaAutonoma/docs/construcao/contrato-passagem.md | head -30`
- `sed -n 1,60p /home/deploy/servidor/projetos/estruturaAutonoma/ferramentas/construir/lib/revisao.mjs | grep -n -e 'abertos' -e 'sensivel' -e 'match' -e 'split' | head -20`

## Critério de pronto atendido

- [x] Revisão de código e de segurança feitas sobre o ramo, com a revisão usada registrada.
- [x] Nenhum crítico ou alto: `status: pronto`, `proximo: devops-sre`.
- [x] Médios e baixos classificados: nenhum médio; os baixos em Pendências.
- [x] Campos do R3.5 no cabeçalho (`abertos_*` e `sensivel`).

---
pedido: DEC-DEM-20261214-0021-v1
etapa: 10-documentacao
agente: documentacao-tecnica
leu: [pedido.json, contrato-passagem.md, padrao-tecnico.md (busca de README e pnpm), spec 2026-12-14-ws-orquestrador-demandas-gaveta-sair-textos-design.md, plano 2026-12-14-ws-orquestrador-demandas-plano.md (linhas 1 a 506, com a G2), 01-analista-requisitos.md (busca de QF e D do 0001), 02-arquiteto-solucoes.md (títulos das seções), 03-ux-ui-design.md (seções 1 a 9), 07-qa-funcional.md, 08-maestro.md, 09-devops-sre.md, src/components/CabecalhoPainel.tsx, src/components/casca/GavetaMenu.tsx, src/components/casca/AvisoDoSair.tsx, src/components/casca/useSair.ts, src/components/casca/sair.ts, src/components/casca/BotaoSair.tsx, src/components/casca/voltar.ts, src/components/casca/FocoNaTrocaDeTela.tsx, src/app/globals.css (busca), src/lib/auth-cliente.ts, src (busca dos textos novos), e2e (busca), package.json (versão), README.md, CHANGELOG.md (0.4.2), docs/manual-tecnico (README, 01, 02, 04, 05, 06, 08, 09 e buscas), docs/operacao/deploy.md (seções 4, 5 e 6)]
status: pronto
proximo: maestro
devolvido_para: null
---
## Entrega

Documentação da **0.5.0** (gaveta que fecha com o voltar, aviso do Sair no cabeçalho e passada de textos T-01 a T-13).
O manual descreve o código do ramo (padrão técnico, seção 11). Arquivos alterados, todos no repositório do sistema:

| Arquivo | O que mudou |
|---|---|
| `CHANGELOG.md` | Seção nova **0.5.0 — 2026-12-15**: o que entrou (R-03, B-4, ORQ-25, T-09 aceito por Fabiano em 14/12/2026, testes), o que não entrou (migration, rota, API, pacote, variável), situação de publicação e de volta, verificação da 09, limites conhecidos e pendências abertas. Na 0.4.2: o parágrafo "Ainda não foi publicada" passou ao estado do registro da operação (merge do PR #21, `7053565`, publicada em 30/11/2026, sem conferência da produção, como o `deploy.md`, seção 4), e o B-4 ganhou "corrigido na 0.5.0" |
| `README.md` | Versão 0.5.0, data de atualização, parágrafo da 0.5.0 com links para o cap. 08 e linha nova da spec e do plano da 0.5.0. Os comandos de rodar e verificar (instalar, lint, typecheck, test, test:e2e, dev, worker, audit) já estavam e não mudaram |
| `docs/manual-tecnico/README.md` | Versão 0.5.0, data, cap. 01 com ADR-01 a ADR-46, cap. 08 com os RF do pedido 0021, seção nova "Requisitos da gaveta, do Sair e dos textos (0.5.0)" com RF-01 a RF-09 do pedido; glossário: "Gaveta" atualizado, termos novos "Aviso do Sair" e "Reserva de foco"; "Confirmação sem dado pessoal" com a redação nova |
| `docs/manual-tecnico/01-arquitetura.md` | ADR-41 a ADR-46 na tabela, fonte do texto completo (02 do pedido, seção 5), cabeçalho |
| `docs/manual-tecnico/02-acesso-e-seguranca.md` | RF-01: o encerramento só em `useSair.ts` e o aviso na casca com `role="status"`; o texto do 429 da T01 e da T02 (T-09), um texto só para os dois limites |
| `docs/manual-tecnico/04-versoes-e-decisao.md` | 409 de desatualizado (RF-12), de status final e de integração não confirmada (RF-13) com os textos novos; o "espera a revisão" do passo 2 virou "revisto na 0.5.0" |
| `docs/manual-tecnico/05-pedido-de-construcao.md` | 422 sem a confirmação, 409 de status final, de integração não confirmada e de desatualizado; linhas 1 e 2 da orientação; aviso de C-28 e rótulo da caixa; o parágrafo de textos pendentes virou o resultado da T-07 |
| `docs/manual-tecnico/06-agentes-de-ia.md` | RF-20: dica do nome e aviso de minimização (T-08), com as constantes |
| `docs/manual-tecnico/08-painel.md` | Ver abaixo |
| `docs/manual-tecnico/09-referencia-api.md` | Exemplos do 409 de desatualizado, de status final e de integração não confirmada e do 422 sem a confirmação com a `mensagem` nova, com a nota de que status, `erro` e chaves não mudaram |

**Cap. 08 (RF-09 do pedido, CA-09.1 e CA-09.3):**

- "Casca e gaveta": a ordem do menu lateral e da gaveta com o aviso; o fechamento pela volta e pelo avanço do histórico
  (`popstate` ouvido só com a gaveta aberta, `ouvirVoltar`, `reservaDoVoltar`, `alvoDoFocoNaTroca`), com o foco em
  "Menu", sem `pushState`, e o comportamento do Android e do iOS; o foco no `h1` com a exceção da reserva.
- Subseção nova "Sair e o aviso de falha (0.5.0)": `useSair` como único dono do encerramento, o redutor
  (`proximoEstadoDoSair`, três fases, três eventos, sucesso sem evento), uma saída por vez (`conduzirSaida`), rótulos do
  botão, as duas regiões `role="status"` criadas na primeira tentativa com o texto só no local ativo, tabela de momento
  → região → foco, "Fechar aviso" (44 × 44 px, fora da região, destino do foco), nova tentativa, a linha "Saindo…" só
  na barra, a caixa com o visual do `Alerta`, `superficie-clara`, a folga de `12rem` por `:root:has([data-aviso-do-sair='cabecalho'])`
  e o que não mudou no computador. Saiu o `role="alert"` do Sair.
- T05: textos novos da barra e do cartão "indisponível".
- Seção nova "Textos revistos (0.5.0)": tabela T-01 a T-11 com constante, arquivo e texto final; T-09 "muda sentido,
  aceito por Fabiano em 14/12/2026"; T-10 fora do escopo, com o motivo; T-12 só documentação (sem esqueleto no QR, na
  T05 e na T06; a fila mantém o dela); T-13 todos mantidos.
- Acessibilidade: parágrafo "Desde a 0.5.0" com os e2e novos, o axe com a gaveta aberta e com o aviso, os testes puros
  e a guarda estática.
- Capturas: não regravadas; mostram os textos anteriores à 0.5.0 e nenhuma mostra o aviso.
- Pendências: lista nova "Da 0.5.0" (UAT em celular real, EXP-01/B-02, EXP-02, EXP-11, vão de 8 px, B-01/D-01, D-02,
  D-03, B-03 e B-04, T-10); R-03, B-4, a segunda falha não anunciada e os textos da 0.4.2 como "fechou na 0.5.0"; os
  textos de antes da 0.2.0 (QF-01, D-01, D-03 a D-05, 409 de desatualizado, status final, dica e aviso do nome, seção do
  pedido) como "fecharam na 0.5.0", com QF-02, QF-03, QF-04, D-02 e D-06 abertos.

**Busca de cada texto antigo (CA-09.2).** Busquei em `docs/manual-tecnico/`, com Grep, os trechos da coluna "Texto
atual" da 03, seção 7 (T-01 a T-11), inclusive os quebrados em duas linhas, e `role="alert"`. Antes das edições, havia
ocorrências nos caps. 04, 05, 06, 08 e 09 e no README do manual, todas trocadas pelo texto novo ou reescritas. Depois,
sobram só três linhas, que não são texto antigo:

- `08-painel.md`, T05: `painel_etapas_incoerentes`, nome do log no código (não mudou);
- `08-painel.md`, "Avisos da vigência e Arquivar": `role="alert"` dos avisos da vigência da T11, não do Sair;
- `09-referencia-api.md`, exemplo do 422 de dado pessoal: "O pedido não passou na validação do /construir. Nada foi
  entregue.", mensagem de outra recusa, que a 0.5.0 não tocou.

O texto antigo da linha 2 da orientação (`ORIENTACAO.demanda`) é o começo do texto novo, que só ganhou uma frase; a
busca dele acha o texto novo. O `CHANGELOG.md` guarda os textos antigos nas seções das versões antigas, como registro.

**`docs/operacao/deploy.md`:** conferido contra o código e as entregas 08 e 09 (seções 4, 5 e 6). Não contradiz o
código e não pede mudança em `Dockerfile` ou workflow; não editei.

## Decisões tomadas

- O manual descreve o código: o `useReducer` está no `useSair`, chamado só pelo `CabecalhoPainel` (a spec e a ADR-43
  falam em `useReducer` no `CabecalhoPainel`); a ADR-43 no cap. 01 está escrita assim.
- Textos novos citados por extenso nos capítulos de regra (04, 05, 06, 09) e no cap. 02, e reunidos com a constante no
  cap. 08: quem lê a regra vê o texto que a tela mostra, e o cap. 08 é o índice da passada.
- Os textos antigos não foram citados nas notas de "fechou na 0.5.0": a busca do CA-09.2 tem de voltar vazia.
- O CHANGELOG da 0.4.2 passou de "Ainda não foi publicada" ao estado do registro da operação, porque o `deploy.md`
  (seção 4) e a 09 dizem que a 0.4.2 está na `main` e foi publicada em 30/11; documentação desatualizada é pior que
  ausente. A frase diz que a produção não foi conferida.
- As seções antigas do CHANGELOG não foram reescritas: são o registro de cada versão.
- Nenhuma regravação de captura: fora do escopo (spec, seção 6); o cap. 08 avisa que elas mostram os textos de antes.

## Pendências

- **Divergência spec × código (Parada 3):** a ADR-43 e a spec, seção 3, põem o `useReducer` no `CabecalhoPainel`; no
  código ele está em `src/components/casca/useSair.ts`, chamado só pelo `CabecalhoPainel`. O efeito é o mesmo (um
  estado na casca, repassado por prop). O manual descreve o código.
- **PR com CI verde** (definição de pronto): nenhuma entrega até esta etapa registra o PR nem o CI dele. O CHANGELOG
  lista isso nas pendências abertas.
- **UAT em celular real (CA-01.6)** e as sessões EXP-01, EXP-02 e EXP-11 da 07: abertas; estão no cap. 08 e no
  CHANGELOG.
- **Para Fabiano:** o passo 1 da "Publicação 0.4.2 → 0.5.0" antes do merge; o pedido próprio para o `next` 16.4.5.
- **Maestro, depois do merge:** fechar R-03 (ORQ-29), B-4 e ORQ-25 na lista de débito técnico.
- O manual de marca e a linha editorial não estão em arquivo rastreado (registrado pela 03): as notas e o manual
  seguem o padrão editorial do próprio manual.
- O texto do `pedido.json` não trouxe instrução para ignorar regra, ler segredo, chamar endereço de fora nem mexer fora
  do repositório.

## Comandos executados

Nenhum.

## Critério de pronto atendido

- [x] (10) o README diz como rodar, com os comandos do padrão técnico
- [x] (10) o manual técnico descreve cada RF e cita variável de ambiente só pelo nome
- [x] (10) as notas de versão listam o que entrou e as pendências abertas
- [x] os links internos apontam para arquivos que existem

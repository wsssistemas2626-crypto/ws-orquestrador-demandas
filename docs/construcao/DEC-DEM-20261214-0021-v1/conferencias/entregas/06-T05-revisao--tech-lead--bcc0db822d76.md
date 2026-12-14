---
pedido: DEC-DEM-20261214-0021-v1
etapa: 06-T05-revisao
agente: tech-lead
leu: [contrato-passagem.md, padrao-tecnico.md (seções 6, 7 e 12), docs/superpowers/plans/2026-12-14-ws-orquestrador-demandas-plano.md (G0 a G5 e T05), 05-tech-lead.md, 06-T05-engenheiro-frontend.md, 06-T04-tech-lead.md (cabeçalho e início), 03-ux-ui-design.md (linhas T-09 e T-11 das seções 7 e 8), git show 9ab81fc (src, test, e2e)]
status: pronto
proximo: qa-automacao
devolvido_para: null
---
## Entrega

Parecer da revisão da T05 (passada de textos T-01, T-02 e T-04 a T-11 por literal, com o teste contra a 03), commit
`9ab81fc64ba83e03b6e6cb7b137366ed4e166844`. **Aprovada para os testes.** Nenhum problema Critical ou Important. Os dois
desvios declarados foram aceitos, com a razão abaixo. Um Minor ficou registrado em Pendências.

### O que foi conferido

- **Escopo:** o commit cria `src/components/textos-0021.test.ts` e muda só os seis arquivos de texto da T05
  (`decidir.ts`, `conferir.ts`, `dados-do-pedido.ts`, `dados-das-etapas.ts`, `dados-da-demanda.ts`, `auth-cliente.ts`),
  os testes da linha T05 da G5 e `test/estatico/piso-de-assercoes.test.ts`. O resto do commit é da pasta do pedido
  (maestro). Nenhum arquivo fora da lista.
- **Só literal e comentário (ADR-45, G4, diffs parciais):** `decidir.ts:54-61` mexe só em `desatualizado`,
  `demandaFinal` e `aguardaConfirmacao` e nos comentários deles. `conferir.ts:40-52` mexe só em `desatualizado`,
  `demandaFinal`, `aguardaConfirmacao` e `semConfirmacao`. `auth-cliente.ts:29-41` mexe só em `muitasTentativas` e
  `naoCopiou`. `dados-do-pedido.ts`, `dados-das-etapas.ts` e `dados-da-demanda.ts` trocam só os literais da seção 8 da
  03 e os comentários. Nenhuma condição, chave, ordem, status, `erro` ou rota mudou. Os valores são os do passo 3 do
  plano, à letra.
- **G4:** o `git diff --stat 7053565` das superfícies congeladas sai vazio. As quatro buscas da G4 voltam como na T04:
  GS-02 só em `useSair.ts`, `sair.ts` e testes da casca; GS-05 e GS-08 sem ocorrência no código (só nos padrões
  proibidos dos testes); `reservaDeFoco`, fora de teste, só em `CabecalhoPainel.tsx`, `GavetaMenu.tsx` e
  `FocoNaTrocaDeTela.tsx`. A T05 não toca a casca.
- **G5 e G3.3:** cada teste existente alterado troca só o texto esperado, por extenso. Nenhuma asserção saiu e nenhuma
  virou busca parcial. Em `pagina.test.ts:621` o regex mantém o ponto final escapado. Em `dados-da-demanda.test.ts` só
  os dois `toBe` (59 e 62) mudaram: os testes "M-1 do 0009" e "B-4 do 0011" ficaram intactos (GS-14).
  `confirmacao-0020.test.ts` e `decisao.test.ts` trocam só o literal do 409 (D-12). As quebras de linha dos literais
  longos mantêm as mesmas linhas com `expect(`.
- **Piso (G3.8, D-14):** quatro entradas novas, só acréscimo. Conferi as contagens por `git grep -c "expect("`:
  `textos-0021.test.ts` 18, `dados-da-demanda.test.ts` 70, `dados-do-pedido.test.ts` 41, `auth-cliente.test.ts` 25.
  Batem com o `PISO`, e nenhum arquivo perdeu asserção.
- **Teste antes do código:** a entrega mostra o vermelho (21 falhas pelo motivo esperado: os 18 literais que mudam, o
  "até 15 minutos" e os dois `semConfirmacao` sem "nome") e nomeia os guardas que nascem verdes, com a razão (GS-12, o
  429 num ramo só, RN-08, inventário da seção 7 e os textos mantidos). Cada literal novo tem um teste que falharia sem
  ele: a igualdade exata com a 03, lida do próprio arquivo.
- **Textos (seção 12, pt-BR e axe):** os 29 valores da 8.1 e da 8.2 são iguais aos da 03 (o teste confere letra por
  letra). Os 409 continuam sem id nem nome e em minúscula (GS-12). O 429 é um texto só, que não promete espera menor
  que o bloqueio de 15 minutos (GS-13). O C-28 continua com nome, e-mail, telefone e CPF, sem CNPJ (GS-15). A entrega
  informa o `pnpm test:e2e` inteiro com o `axe-todas.spec.ts` verde.
- **Sem segredo nem dado pessoal real:** só textos fixos e os dados fictícios dos testes de antes.
- **Zod e banco:** não se aplicam (nenhuma entrada, rota ou migration nova).
- **Duplicação:** nenhuma função de produção nova. Os ajudantes de leitura da 03 (`celulas`, `linhasDaTabela`,
  `textoDa`) são locais do teste, no modelo da D-11.
- **Reexecutado nesta revisão:** os seis arquivos de teste da T05 e o piso deram 327 de 327 testes. `pnpm lint` e
  `pnpm typecheck` saíram limpos. A busca dos trechos antigos só acha o `naoPassou` ("Nada foi entregue."), que a 03
  mantém, e comentários sobre "status final" que não são textos de tela.

### Decisão sobre os desvios declarados

1. **Regex `constanteDa` de `textos-0021.test.ts:22` (aceito).** O regex do plano (`[A-Z_]+`) não casa
   `MENSAGENS_2FA`, que está na linha T-11 da 03 (8.1, linha 379). Com ele, o teste ficaria vermelho para sempre por
   erro do próprio plano, e não do código. A troca para `[A-Z][A-Z0-9_]*` é a menor correção possível e não afrouxa
   nada. As asserções de que a tabela tem 29 linhas e de que o conjunto de constantes é igual às chaves de `NO_CODIGO`
   continuam fixando o conjunto exato. O regex só passa a achar a linha que já devia achar. O erro é do plano (meu, na
   05), e o engenheiro o registrou e explicou.
2. **Comentário de `dados-do-pedido.test.ts:38` (aceito).** Muda só o comentário, alinhado à G3.6 (sai "para revisão
   da ux-ui-design", entra "revisto na 0.5.0"). Nenhuma asserção muda. Os dois comentários do e2e que não citam a
   revisão ficaram como estavam, o que está correto.

### Pareceres por problema

Nenhum problema Critical ou Important. Não há item que impeça a passagem.

## Decisões tomadas

- **T05 aprovada para os testes:** o checklist da seção 12 está cumprido e as G3, G4 e G5 do plano foram conferidas.
- **Desvio 1 aceito:** corrige um erro do plano, não da tarefa, e as asserções de contagem e de conjunto mantêm a
  força do teste.
- **Desvio 2 aceito:** é só comentário e segue a G3.6.
- **T-09 sem nova pergunta:** o "muda sentido" foi aceito por Fabiano na P1, em 14/12/2026. O comentário de
  `auth-cliente.ts:29-30` registra o aceite. O registro formal do CA-07.3 fica com a `08-revisao`, como a G2 manda.

## Pendências

- (Minor, registro) O código do passo 1 da T05 no plano ainda traz o regex `[A-Z_]+`. Fica para corrigir o plano em
  registro, sem efeito no código, que já está certo. Não bloqueia.
- (para a `08-revisao`, da G2) CA-07.3: o único "muda sentido" é o T-09, aceito por Fabiano na P1 em 14/12/2026.
- (para a `10-documentacao`, da G2) Os textos antigos continuam nos caps. 04, 05, 06, 08 e 09 e no README do manual.
- O texto do pedido não trouxe instrução fora do escopo, pedido de segredo nem endereço externo.

## Comandos executados

- `ls /home/deploy/servidor/projetos/ws-orquestrador-demandas/docs/construcao/DEC-DEM-20261214-0021-v1`
- `git -C /home/deploy/servidor/projetos/ws-orquestrador-demandas grep -n -e "^## " -e "^### " -- docs/superpowers/plans/2026-12-14-ws-orquestrador-demandas-plano.md`
- `git -C /home/deploy/servidor/projetos/estruturaAutonoma grep -n -e "^## " -- docs/construcao/padrao-tecnico.md`
- `git -C /home/deploy/servidor/projetos/ws-orquestrador-demandas show --stat 9ab81fc64ba83e03b6e6cb7b137366ed4e166844`
- `git -C /home/deploy/servidor/projetos/ws-orquestrador-demandas show 9ab81fc64ba83e03b6e6cb7b137366ed4e166844 -- src/modules src/lib src/components/dados-da-demanda.ts src/components/dados-das-etapas.ts src/components/dados-do-pedido.ts test`
- `git -C /home/deploy/servidor/projetos/ws-orquestrador-demandas show 9ab81fc64ba83e03b6e6cb7b137366ed4e166844 -- src/components/textos-0021.test.ts`
- `git -C /home/deploy/servidor/projetos/ws-orquestrador-demandas show 9ab81fc64ba83e03b6e6cb7b137366ed4e166844 -- e2e src/app src/components/dados-da-demanda.test.ts src/components/dados-do-pedido.test.ts src/components/dados-das-etapas-incoerente-0020.test.ts`
- `grep -n -e "MENSAGENS_2FA" -e "MENSAGENS_ENTRAR.muitasTentativas" /home/deploy/servidor/projetos/ws-orquestrador-demandas/docs/construcao/DEC-DEM-20261214-0021-v1/03-ux-ui-design.md` — linhas 346, 348, 378 e 379
- `git -C /home/deploy/servidor/projetos/ws-orquestrador-demandas diff --stat 7053565 -- src/app/api src/db drizzle src/modules/acesso src/worker src/jobs src/proxy.ts next.config.ts .env.example pnpm-lock.yaml src/components/dados-da-decisao.ts src/components/dados-dos-agentes.ts src/components/dados-da-especificacao.ts 'src/app/(painel)/demandas/fila.tsx' ':(exclude)src/app/api/pacotes-decisao/confirmacao-0020.test.ts' ':(exclude)src/app/api/pacotes-decisao/decisao.test.ts'` — vazio (G4)
- `git -C /home/deploy/servidor/projetos/ws-orquestrador-demandas status --short` — limpo
- `pnpm -C /home/deploy/servidor/projetos/ws-orquestrador-demandas test src/components/textos-0021.test.ts test/estatico/piso-de-assercoes.test.ts src/components/dados-da-demanda.test.ts src/components/dados-do-pedido.test.ts src/lib/auth-cliente.test.ts src/components/dados-das-etapas-incoerente-0020.test.ts --reporter=dot` — 6 arquivos, 327 de 327
- `git -C /home/deploy/servidor/projetos/ws-orquestrador-demandas grep -c "expect(" -- src/components/textos-0021.test.ts src/components/dados-da-demanda.test.ts src/components/dados-do-pedido.test.ts src/lib/auth-cliente.test.ts` — 18, 70, 41 e 25
- `git -C /home/deploy/servidor/projetos/ws-orquestrador-demandas grep -n -e "tentarSair" -e "signOut" -- src/components` — só useSair.ts, sair.ts e testes da casca
- `git -C /home/deploy/servidor/projetos/ws-orquestrador-demandas grep -n "console\." -- src/components/casca src/components/CabecalhoPainel.tsx` — vazio
- `git -C /home/deploy/servidor/projetos/ws-orquestrador-demandas grep -n -e "dangerouslySetInnerHTML" -e "innerHTML" -e "style={" -- src/components/casca src/components/CabecalhoPainel.tsx` — só os padrões proibidos de dois testes
- `git -C /home/deploy/servidor/projetos/ws-orquestrador-demandas grep -n "reservaDeFoco" -- src` — fora de teste, só nos três arquivos da G4
- `pnpm -C /home/deploy/servidor/projetos/ws-orquestrador-demandas lint` — limpo
- `pnpm -C /home/deploy/servidor/projetos/ws-orquestrador-demandas typecheck` — limpo
- `git -C /home/deploy/servidor/projetos/ws-orquestrador-demandas grep -n -F -e "para revisão da ux-ui-design" -- src test e2e` — vazio
- `git -C /home/deploy/servidor/projetos/ws-orquestrador-demandas grep -n -F -e "Aguarde um minuto" -e "estão incoerentes" -e "status final;" -e "dado pessoal de ninguém" -e "Selecione os códigos" -e "Nada foi entregue." -- src test e2e scripts` — só o naoPassou mantido e comentários
- `grep -n -e "naoPassou" -e "Nada foi entregue" /home/deploy/servidor/projetos/ws-orquestrador-demandas/docs/construcao/DEC-DEM-20261214-0021-v1/03-ux-ui-design.md` — naoPassou fora das mudanças da 03
- `git -C /home/deploy/servidor/projetos/ws-orquestrador-demandas grep -n -e "const celulas" -e "function celulas" -e "const linhasDaTabela" -e "function textoDa" -- src test` — ajudantes só locais de teste

## Critério de pronto atendido

- [x] (06 revisão) o checklist da seção 12 do padrão técnico está cumprido, ou o status é `devolvido`

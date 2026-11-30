---
pedido: DEC-DEM-20261130-0020-v1
etapa: 04-regressao
agente: qa-automacao
leu: [pedido.json, contrato-passagem.md, 01-qa-funcional.md, 02-tech-lead.md, 03-engenheiro-backend.md, playwright.config.ts, e2e/casca.spec.ts, e2e/apoio.ts, e2e/servidor.ts, e2e/integracoes.ts, src/components/casca/BotaoSair.tsx, src/components/casca/sair.ts, src/components/casca/sair.test.ts, src/components/casca/GavetaMenu.tsx, src/components/Alerta.tsx, src/components/Botao.tsx, src/components/dados-das-etapas-incoerente-0020.test.ts, "src/app/(painel)/demandas/[id]/page.tsx", "src/app/(painel)/pacotes-decisao/[decId]/acoes.ts", src/app/api/pacotes-decisao/confirmacao-0020.test.ts, src/db/schema/decisao.ts, src/db/transacao-abertura-0020.test.ts, src/modules/acesso/limite-do-sair-0020.test.ts, test/estatico/sem-paralelo-na-transacao.test.ts, test/estatico/vigia.test.ts, test/estatico/docs-sem-token.test.ts, o diff main...HEAD dos testes e do código de cada item]
status: pronto
proximo: maestro
devolvido_para: null
---
## Entrega

Regressão do lote 0.4.2. A suíte inteira, o e2e, o lint e a conferência de tipos passaram. Nenhum arquivo de produção
foi alterado nesta etapa e não há commit. Segue para a revisão de código e de segurança (`04-revisao`).

### Resultado

| Comando | Resultado |
|---|---|
| `pnpm test` | 402 arquivos, 9349 de 9349 testes (365 s) |
| `pnpm test:e2e` | 309 testes: 300 passaram, 9 pulados, 0 falhas (24,8 min) |
| `pnpm lint` | limpo |
| `pnpm typecheck` | limpo |

- Os 9349 são os 9347 da `03`, mais o teste novo de unidade, mais um caso que `docs-sem-token.test.ts` gera para cada
  `.md` de `docs/` (o relatório da `03`).
- Os 9 pulados do e2e são de `e2e/capturas.spec.ts`, que já tem `test.skip` condicional (CV-17 e D-04) e não mudou
  neste ramo. A marca de falha em `e2e/vigia.spec.ts` na saída é esperada (`test.fail()`, controle negativo) e conta
  entre os que passaram.
- O e2e sobe o próprio Postgres descartável (Testcontainers); o `docker-compose.dev.yml` não foi usado.

### Testes acrescentados nesta etapa

1. `e2e/casca-sair-falha.spec.ts` (novo, 6 testes). Casca em 1280 × 720 e gaveta em 390 × 844, cada uma com 429, 500 e
   rede fora: "ORQ-06: <falha>: … avisa, foca "Tentar sair de novo", sessão viva; depois sai". Cada teste confere:
   - "Saindo…" desabilitado enquanto a resposta está presa, sem espera por tempo;
   - a tela fica em `/demandas`; um `role="alert"` com o texto fixo; botão "Tentar sair de novo" habilitado e com foco;
   - o cookie de sessão continua e `GET /api/demandas` responde 200 no servidor de verdade;
   - axe sem violação com o aviso na tela; aviso e botão dentro da largura do menu lateral e da gaveta;
   - segunda falha pelo teclado (segundo POST, mesmo estado, foco de volta);
   - sem a interceptação, Enter encerra a sessão: 200, `/entrar` e 401 com o cookie antigo.
2. `src/app/api/pacotes-decisao/confirmacao-0020.test.ts`, caso "a Server Action do painel (T11) recusa a aprovação com
   o mesmo 409 e a mesma mensagem, e não grava". A `03` cobria a Server Action só na geração. O arquivo passou 10 de 10.

O caminho feliz direto do Sair continua em `e2e/casca.spec.ts` (CA-03.5 e CV-16, e CV-16 pela gaveta), sem mudança.

### Critério do pedido e teste que o cobre

| Item | Teste (arquivo: nome) | Falharia sem a correção |
|---|---|---|
| ORQ-05 | `confirmacao-0020.test.ts`: "PATCH decisao `aprovada` pela pessoa cto com 2FA…", "DEC cto_e_administradora: a primeira das duas aprovações…", "a Server Action do painel (T11)…", "DEC já aprovado (herdado)…" | Sim. A `03` viu 6 falhas, `expected 200 to be 409`. O caso novo desta etapa não foi visto falhando |
| ORQ-05, o que não muda | mesmo arquivo: "`devolvida` e `arquivada`…", "pedido já gerado por pessoa antes da 0.4.2…", "confirmada por pessoa: aprovar e gerar…", "demanda criada por pessoa…" | "devolvida", o DEC de dois níveis confirmado e a demanda de pessoa são controles (passam antes e depois). "pedido já gerado…" e "confirmada por pessoa: aprovar e gerar…" também conferem um 409 e falhariam |
| ORQ-06, servidor | `limite-do-sair-0020.test.ts`: "/sign-out: 60 saídas…", "/sign-in/email não afrouxou…", "os demais caminhos seguem na regra global…" | Sim (vermelho na `03`); os dois últimos são controles |
| ORQ-06, tela | `sair.test.ts`: "erro devolvido com status %i", "exceção…", "não navega em `finally`…"; `casca-sair-falha.spec.ts` (6) | Unidade: sim (vermelho na `03`). e2e: por leitura, o `finally` da 0.4.1 ia a `/entrar` sem aviso; não rodei contra o código antigo |
| ORQ-19 | `dados-das-etapas-incoerente-0020.test.ts`: "%s → { tipo: indisponivel, motivo }…", "erro que não é DadoIncoerenteNasEtapas sobe…"; `detalhe.test.ts`: "DEC lido incoerente…", "ESP lida incoerente…", "DEC aprovado sem opção…", "dado coerente…"; `detalhe-vigente.test.ts`: "vigente lido com outro id…" | Sim. A `03` viu 17 falhas |
| ORQ-11 | `transacao-abertura-0020.test.ts`: "função livre não passa no tipo…", "prazo já vencido na abertura…", "restante abaixo do piso na abertura…" | Sim. A `03` viu 14 falhas |
| ORQ-11, paralelo | `sem-paralelo-na-transacao.test.ts`: "o código de hoje: nenhum uso…", "reprova cada forma plantada…" | O defeito é latente: passa na base; a prova são os casos plantados |
| ORQ-11, prazos e pisos | `prazo-total-0019.test.ts` (sem mudança); `tempo-limite.test.ts`: "pisoDe: o piso do orçamento…" | Controle |
| ORQ-09, ordem | `visibilidade-agente-0019.test.ts`: os três casos da listagem, com o que muda o estado em primeiro | Sim. A `03` viu 2 falhas com o estado dividido |
| ORQ-09, relógio | `minimizar.test.ts`: "20 mil e-mails colados por %j…", "controle da medida, sem relógio…"; `transacao-prazo.test.ts`: os dois primeiros casos | A falha antiga era intermitente: não há "vermelho antes"; o controle plantado reprova o quadrático |
| ORQ-13 | nenhum | Não corrigido ainda: `ci.yml:81` segue com `--prod`. A prova é o job de auditoria do CI do PR, na `05-entrega` |
| Documentação | nenhum | `05-entrega` |
| Reprodução do defeito da `01` | ORQ-05, ORQ-06 e ORQ-19 acima | Sim |

### Asserções de segurança (`git diff main...HEAD` dos testes alterados)

Não achei asserção de segurança apagada nem afrouxada, nem teste marcado para pular nos arquivos novos.

| Arquivo | Mudança | Leitura |
|---|---|---|
| `detalhe.test.ts`, `detalhe-vigente.test.ts` | de "a página rejeita" para a página renderizada como indisponível | Mais estrito: confere HTML, ausência de estado e o log sem id nem nome. Autorizado na triagem |
| `transacao-prazo.test.ts` | limites de 650 ms, 250 ms e 1 s trocados por contagem e temporizador falso | As demais asserções ficam; o teto continua provado |
| `minimizar.test.ts` | limite de 200 ms trocado por razão menor que 10 entre 10 mil e 40 mil; conteúdo conferido também com 40 mil | Linearidade continua provada. Deixa de haver teto absoluto (ver Pendências) |
| `visibilidade-agente-0019.test.ts` | cada caso monta o estado | Asserções mantidas, uma a mais |
| `tempo-limite.test.ts` | G3.6 reescrito; ator desconhecido passa a exercitar `pisoDe` | As três asserções dos `SET LOCAL` literais saíram com o código; entram regras sobre o `set_config` parametrizado e sobre todo `src/`. Para a `04-revisao` |
| `conferir.test.ts`, `conferir-bordas.test.ts`, `pendentes.test.ts`, `projeto.test.ts`, `dados-das-etapas.test.ts` (estático) | assinatura com `exigirConfirmacao`, aridade 3, versão 0.4.2, função nova na lista | Adaptação; nada removido |

## Decisões tomadas

- e2e do Sair em arquivo próprio, com a resposta interceptada no navegador: o caminho feliz de `casca.spec.ts` não muda.
- Sem teste de 429 real no e2e: dependeria da janela de 60 s do limite; o teto do servidor já é provado na unidade.
- e2e e axe da T05 indisponível não entraram: não cabem sem mexer em produção (ver Pendências).
- Um caso de unidade para a Server Action da aprovação: é o caminho que a tela usa e faltava.
- ORQ-09: não rodei a suíte inteira 20 vezes, por decisão do maestro.
- Sem teste estático para o ORQ-13: a linha do CI ainda não mudou e a regra de saída permite manter o `--prod`.

## Pendências

- **ORQ-09, desvio da especificação (decisão do maestro, pelo custo frente ao limite da assinatura):** as 20 execuções
  seguidas da suíte inteira não foram feitas. A suíte inteira rodou verde 3 vezes: 2 na `03` (9347 de 9347) e 1 nesta
  etapa (9349 de 9349). Os três arquivos do item têm 20 de 20 execuções seguidas verdes, 295 testes, feitas na `03`.
- **ORQ-13:** sem correção e sem teste até aqui. A `05-entrega` tira o `--prod` e decide pelo job do CI.
- **ORQ-19, e2e e axe do estado indisponível não feitos:** o servidor real não produz o estado. A página lê a ESP e os
  DEC pelos ids da própria demanda, e a aprovação sem opção é barrada pela restrição `decisao_aprovada_tem_opcao_check`.
  O e2e não tem acesso ao banco nem intercepta a renderização no servidor; forçar exigiria chave em produção ou remover
  restrição do banco. A cobertura é a dos testes de página. O contraste desse estado não foi medido.
- **ORQ-09, risco que sobra:** a razão de tempo do detector de e-mail ainda lê o relógio (folga de cerca de 2 vezes,
  medida na `03`) e não acusa mais uma lentidão linear. `limite-do-sair-0020.test.ts` usa o relógio do Better Auth: só
  falharia com intervalo de 60 s entre pedidos.
- **ORQ-06, para a `ux-ui-design` (por leitura, sem teste):** na segunda falha o aviso continua montado com o mesmo
  texto, e o leitor de tela pode não anunciá-lo de novo (o foco volta ao botão, cujo nome diz "Tentar sair de novo").
  Na gaveta, fechar e reabrir apaga o aviso, porque o conteúdo é desmontado.
- **ORQ-11, para a `04-revisao`:** conferir a reescrita do G3.6 em `tempo-limite.test.ts`.
- **ORQ-05, antes de publicar:** segue a consulta de Fabiano em produção, só leitura, apontada na triagem.
- **Forma dos comandos, fora da instrução desta etapa:** rodei `git grep -E` com alternativa (barra vertical dentro das
  aspas) em vez de um comando por alternativa, e um `git grep` com `-A 22` (opção com valor), que falhou. Todos só de
  leitura, declarados abaixo como rodaram.
- O texto do `pedido.json` não traz instrução para ignorar regra, ler segredo, chamar endereço de fora nem mexer fora
  do repositório. Nenhum `.env` foi lido. Dados de teste fictícios.

## Comandos executados

- `ls /home/deploy/servidor/projetos/ws-orquestrador-demandas/docs/construcao/DEC-DEM-20261130-0020-v1` — leitura
- `git -C /home/deploy/servidor/projetos/ws-orquestrador-demandas status --short` — rodado 3 vezes
- `git -C /home/deploy/servidor/projetos/ws-orquestrador-demandas log --oneline -6` — leitura
- `git -C /home/deploy/servidor/projetos/ws-orquestrador-demandas diff --stat main...HEAD` — leitura
- `git -C /home/deploy/servidor/projetos/ws-orquestrador-demandas diff main...HEAD -- "src/app/(painel)/demandas/[id]/detalhe-vigente.test.ts" "src/app/(painel)/demandas/[id]/detalhe.test.ts" src/app/api/demandas/visibilidade-agente-0019.test.ts` — leitura
- `git -C /home/deploy/servidor/projetos/ws-orquestrador-demandas diff main...HEAD -- src/db/transacao-prazo.test.ts src/modules/dados-pessoais/minimizar.test.ts src/modules/integracoes/tempo-limite.test.ts` — leitura
- `git -C /home/deploy/servidor/projetos/ws-orquestrador-demandas diff main...HEAD -- src/modules/pedido-construcao/conferir-bordas.test.ts src/modules/pedido-construcao/conferir.test.ts src/modules/pedido-construcao/pendentes.test.ts test/estatico/dados-das-etapas.test.ts test/estatico/projeto.test.ts` — leitura
- `git -C /home/deploy/servidor/projetos/ws-orquestrador-demandas ls-files e2e playwright.config.ts docker-compose.dev.yml scripts package.json` — leitura
- `git -C /home/deploy/servidor/projetos/ws-orquestrador-demandas diff main...HEAD -- src/components/dados-das-etapas.ts "src/app/(painel)/demandas/[id]/page.tsx" "src/app/(painel)/demandas/[id]/BarraDeEtapas.tsx" "src/app/(painel)/demandas/[id]/CartaoProximaAcao.tsx"` — leitura
- `git -C /home/deploy/servidor/projetos/ws-orquestrador-demandas grep -n -E "e2e/(servidor|integracoes|apoio)|globSync\('e2e|'e2e/|e2e\*\*|\be2e\b.*readdir" -- "test" "scripts" "src"` — leitura
- `git -C /home/deploy/servidor/projetos/ws-orquestrador-demandas ls-files src/db/schema drizzle` — leitura
- `git -C /home/deploy/servidor/projetos/ws-orquestrador-demandas grep -n -E "pacote_decisao" -- "drizzle/*.sql"` — leitura
- `git -C /home/deploy/servidor/projetos/ws-orquestrador-demandas grep -n -E "statusDecisao: 'aprovada'|status_decisao = 'aprovada'|set status_decisao|delete from decisao|delete from aprovacao" -- "test" "e2e" "scripts"` — leitura
- `git -C /home/deploy/servidor/projetos/ws-orquestrador-demandas diff main...HEAD -- src/modules/pacotes-decisao/decidir.ts src/modules/pedido-construcao src/modules/acesso/auth.ts src/db/transacao.ts src/modules/integracoes/tempo-limite.ts ":!*.test.ts"` — leitura
- `git -C /home/deploy/servidor/projetos/ws-orquestrador-demandas grep -n -E "export async function registrarDecisaoNoPainel" -A 22 -- "src/app/(painel)/pacotes-decisao/[[]decId]/acoes.ts"` — falhou (`unable to resolve revision: -A`); li o arquivo com Read
- `git -C /home/deploy/servidor/projetos/ws-orquestrador-demandas grep -n -E "e2e/casca\.spec\.ts|globSync\('e2e|readdirSync" -- "test/estatico/piso-de-assercoes-0018.test.ts" "test/estatico/piso-de-assercoes.test.ts" "test/estatico/vigia.test.ts" "test/estatico/trace-e2e.test.ts"` — leitura
- `pnpm --dir /home/deploy/servidor/projetos/ws-orquestrador-demandas test src/app/api/pacotes-decisao/confirmacao-0020.test.ts --reporter=dot` — 10 de 10
- `pnpm --dir /home/deploy/servidor/projetos/ws-orquestrador-demandas lint` — rodado 2 vezes, limpo nas duas
- `pnpm --dir /home/deploy/servidor/projetos/ws-orquestrador-demandas typecheck` — rodado 2 vezes, limpo nas duas
- `pnpm --dir /home/deploy/servidor/projetos/ws-orquestrador-demandas test:e2e` — 300 passaram, 9 pulados
- `git -C /home/deploy/servidor/projetos/ws-orquestrador-demandas diff --stat main...HEAD -- e2e` — vazio
- `git -C /home/deploy/servidor/projetos/ws-orquestrador-demandas grep -n -E "\.(skip|only|todo)\(" -- "*0020*" "e2e/casca-sair-falha.spec.ts" "src/components/casca/sair.test.ts" "test/estatico/sem-paralelo-na-transacao.test.ts"` — nenhum achado
- `git -C /home/deploy/servidor/projetos/ws-orquestrador-demandas grep -n -E "test\.fail\(|test\.skip\(" -- "e2e/vigia.spec.ts" "e2e/capturas.spec.ts"` — leitura
- `pnpm --dir /home/deploy/servidor/projetos/ws-orquestrador-demandas test --reporter=dot --silent` — 9349 de 9349
- `git -C /home/deploy/servidor/projetos/ws-orquestrador-demandas diff` — leitura
- `git -C /home/deploy/servidor/projetos/ws-orquestrador-demandas grep -n -E "(it|test)\.each\((arquivos|specs|fontes|ARQUIVOS|alvos|lista|todos)" -- "test/estatico"` — leitura
- `git -C /home/deploy/servidor/projetos/ws-orquestrador-demandas grep -n "pnpm audit" -- .github/workflows/ci.yml` — leitura
- `pnpm --dir /home/deploy/servidor/projetos/ws-orquestrador-demandas test test/estatico --reporter=dot --silent` — depois de gravar este relatório: 55 arquivos, 1293 de 1293
- `git -C /home/deploy/servidor/projetos/ws-orquestrador-demandas status --short` — conferência final

## Critério de pronto atendido

- [x] cada critério de aceite da tarefa tem teste (os itens de código da correção; ORQ-13 e documentação são da `05-entrega`)
- [x] a suíte inteira passa
- [x] `pnpm lint` e `pnpm typecheck` passam limpos
- [x] os testes novos não dependem de ordem nem do relógio real (ressalvas do relógio em Pendências)
- [x] nenhum teste existente foi apagado, marcado com `.skip`, `.only` ou `.todo`, nem teve a asserção afrouxada (conferido com `git diff`; as trocas pedidas pelo lote estão na tabela da Entrega)
- [x] teste, fixture e dado de teste não têm segredo, token, valor de `.env` nem dado pessoal real
- [x] (04 regressão) há um teste que reproduz o defeito descrito em `01-qa-funcional.md`

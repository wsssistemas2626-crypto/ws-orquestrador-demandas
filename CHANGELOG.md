# Notas de versão

Registro do que entra em cada versão do WS Orquestrador de Demandas e do que fica pendente. Dono:
`documentacao-tecnica` (sistema: Fabiano).

## 0.5.0 — 2026-12-15

Melhoria do pedido `DEC-DEM-20261214-0021-v1` (cadeia completa, risco baixo): **navegação no celular e textos das
telas**. Fabiano aprovou, como CTO, em 14/12/2026. Base: a `main` da 0.4.2 (`7053565`). Spec:
`docs/superpowers/specs/2026-12-14-ws-orquestrador-demandas-gaveta-sair-textos-design.md`; plano, com 6 tarefas:
`docs/superpowers/plans/2026-12-14-ws-orquestrador-demandas-plano.md`. É também o 2º pedido de medição do gancho do
`/construir` (CA-P6-13), o que não muda o escopo.

Só interface e texto. **Sem migration**, rota, mudança de API, fila, job, processo, pacote, dependência nem variável de
ambiente novos; o `package.json` muda só a versão.

Ainda não foi publicada. O merge e a publicação são de Fabiano (área sensível `autenticacao`), pela "Publicação 0.4.2 →
0.5.0" do `docs/operacao/deploy.md`, seção 5. A volta é só trocar a imagem para a 0.4.2, sem restaurar o banco: o
ensaio na homologação passou com `volta_sem_restaurar: true` e `alteram_dado: false` (seção 6, "Volta da 0.5.0").

- **Gaveta que fecha com o voltar (R-03, ORQ-29):** no celular, com a gaveta do menu aberta, o voltar ou o avançar do
  navegador, o gesto de voltar e o botão de voltar do aparelho fecham a gaveta, com mudança de caminho, de consulta ou
  de fragmento. A página volta a rolar e o foco volta ao botão "Menu", e não ao título da tela nova. A gaveta continua
  o `<dialog>` nativo, com o foco preso dentro dela e o Esc fechando, e não grava entrada no histórico
  ([manual, cap. 08](docs/manual-tecnico/08-painel.md#casca-e-gaveta-rf-03-rf-04)).
- **Aviso de falha do Sair que não some (B-4):** o estado do Sair passa do botão à casca do painel. Fechar a gaveta
  durante o "Saindo…" não descarta mais o resultado: se a saída falhar, o aviso aparece no cabeçalho, com
  `role="status"` (era `role="alert"`), e só some quando a pessoa o fecha pelo botão novo "Fechar aviso" ou tenta sair
  de novo. O aviso continua na troca de tela, e a segunda falha é anunciada de novo. No celular, a barra mostra a linha
  "Saindo…" com a gaveta fechada, e a folga do topo cresce enquanto o aviso está na barra. No computador, o Sair
  funciona como na 0.4.2 ([manual, cap. 08](docs/manual-tecnico/08-painel.md#sair-e-o-aviso-de-falha-050)).
- **Textos revistos (ORQ-25):** uma passada única da `ux-ui-design` pelos textos pendentes T-01 a T-13, aplicada só por
  literal no código e no manual: os 409 de integração não confirmada, de status final e de pacote desatualizado na
  decisão e na geração do pedido; o aviso do Sair; a barra e o cartão "indisponível" da T05; o aviso de dado pessoal, a
  caixa de confirmação, o 422 sem a confirmação e duas linhas da orientação do pedido na T11; a dica do nome e o aviso
  de minimização na T04 e na T06; o 429 do login e da verificação em duas etapas; e a falha ao copiar na T02. Status,
  `erro` e chaves das respostas 409 e 422 não mudam: só o texto de `mensagem`
  ([manual, cap. 08](docs/manual-tecnico/08-painel.md#textos-revistos-050)).
- **429 do login (T-09, muda sentido, aceito por Fabiano em 14/12/2026):** o texto passa a "Muitas tentativas. Por
  segurança, o acesso fica bloqueado por até 15 minutos. Espere e tente de novo.". O de antes prometia uma espera menor
  que o bloqueio da verificação por conta, que dura 15 minutos.
- **Testes:** e2e novos do voltar com a gaveta aberta e do Sair com a resposta retida e com falha simulada, nas duas
  larguras; axe com a gaveta aberta em todas as telas da casca e com o aviso visível; a guarda estática da casca exige
  um só dono do encerramento da sessão (`useSair.ts`) e reprova `pushState`, `replaceState`, `history.state` e
  `postMessage` na casca.

Verificação da etapa de entrega (commit `b390e38` do ramo): `pnpm test` com 9632 de 9632 testes; `pnpm lint` e
`pnpm typecheck` limpos; `docker build` local, com 1,78 GB em disco e 443 MB de conteúdo; e2e contra a homologação,
326 aprovados; ensaio de volta aprovado.

Limites conhecidos:

- o voltar no aparelho real não foi conferido: no Chrome do Android, o voltar do aparelho pode só fechar a gaveta, sem
  trocar de tela; no Safari do iOS, o gesto fecha e volta a tela. Os e2e rodam só no Chromium;
- abrir ou fechar a gaveta com o aviso visível troca o aviso de região, e o leitor de tela pode lê-lo de novo ou, ao
  reabrir, não lê-lo; a falha durante o "Saindo…" é anunciada (B-02 da revisão, ADR-44);
- se a saída der certo e a ida a `/entrar` não concluir, o botão fica em "Saindo…" até recarregar a página: não há
  tempo limite no cliente (B-01 da revisão, D-01);
- o aviso do Sair não sobrevive à recarga da página (ADR-46);
- a T02 continua sem texto próprio para a senha vazia (T-10, fora do escopo);
- as capturas do manual não foram regravadas e mostram os textos anteriores à 0.5.0.

Pendências abertas:

- **Antes do merge (Fabiano):** o passo 1 da "Publicação 0.4.2 → 0.5.0" do `deploy.md`: "Auto Deploy" desligado,
  conferir que a produção roda `7053565`, rotular as imagens em uso como `:v0.4.2` no dia e decidir sobre os segredos
  de webhook (com eles, o merge publica sozinho);
- o roteiro de aceite em celular real, com o Android e o iPhone (`07-qa-funcional.md` do pedido, seção 5);
- o PR com CI verde (definição de pronto do pedido): nenhuma entrega até esta etapa registra o PR nem o resultado do
  CI dele;
- `pnpm audit --prod` acusa 15 achados moderados, nenhum alto ou crítico; 7 são do `next` até 16.4.4, corrigidos na
  16.4.5. Recomendação: um pedido próprio para a atualização. Não bloqueia esta versão;
- reforços da guarda estática da casca, sem defeito no código de hoje (B-03 e B-04 da revisão);
- testes instáveis fora deste pedido, que podem deixar o CI vermelho de forma intermitente: `scripts/scripts.test.ts`
  (tempo limite na trava do seed) e o limite de relógio real de `src/modules/dados-pessoais/minimizar.test.ts`;
- fechar R-03 (ORQ-29), B-4 e ORQ-25 na lista de débito técnico, depois do merge (maestro).

## 0.4.2 — 2026-11-30

Correção do pedido `DEC-DEM-20261130-0020-v1` (cadeia curta, risco médio): lote de débito técnico só de código, com
seis itens. Base: a `main` da 0.4.1 (`a06e5be`), em produção desde 16/11. Sem migration, rota, tela, fila, job, pacote
nem variável de ambiente novos.

Merge do PR #21 na `main` (`7053565`). Pelo registro da operação, foi publicada em produção em 30/11/2026; a etapa de
entrega da 0.5.0 não conferiu a produção (`docs/operacao/deploy.md`, seção 4). O roteiro, a "Publicação 0.4.1 →
0.4.2" do `deploy.md`, seção 5, fica como registro. A volta é só trocar a imagem para a 0.4.1.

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
- no celular, fechar a gaveta durante o "Saindo…" descarta o aviso de falha (B-4; corrigido na 0.5.0);
- o estado "indisponível" não tem teste e2e nem medida de contraste; a cobertura é a dos testes de página;
- as 20 execuções seguidas valem só para os três arquivos de teste do ORQ-09; a suíte inteira rodou verde 3 vezes nas
  etapas de correção e regressão, e não 20;
- na etapa de entrega, a única execução do `pnpm test` terminou com 2 falhas (9350 de 9352), pela leitura fora do que
  este pedido mudou. Ficam para pedido futuro, e podem se repetir no CI do PR:
  - `src/modules/dados-pessoais/minimizar.test.ts:95`: limite de relógio real (200 ms; mediu 351 ms);
  - `scripts/token-integracao-qa.test.ts`: o script de revogação recusa, na forma `--prefixo <valor>`, o prefixo que
    começa por `--` (cerca de 1 em 4096 tokens). É defeito do script (`scripts/lib/argumentos.ts`): até a correção,
    revogue com `--prefixo=<valor>`
    ([tokens-de-integracao.md](docs/operacao/tokens-de-integracao.md), seção 5).

Pendências abertas:

- o resultado do job de auditoria do CI sem `--prod` ainda não foi medido. Se ficar vermelho e não houver correção por
  versão compatível ou `override`, o `--prod` volta, e estas notas mudam;
- a volta da 0.4.2 para a 0.4.1 não foi ensaiada;
- antes do merge, Fabiano roda a consulta só leitura da seção 5 do `deploy.md`; ela não foi executada em banco nenhum.

## 0.4.1 — 2026-11-14

Melhoria do pedido `DEC-DEM-20261111-0018-v1` (cadeia completa, risco baixo): **as sobras da 0.1.13 e da revisão final
da 0.4.0**. Fabiano aprovou, como CTO, em 11/11, com os acréscimos de 13/11 (B-08-1 e B-08-2) e de 14/11 (migration
pelo serviço `migrar` do Easypanel). Base: a `main` da 0.4.0 (`41108ee`, merge do PR #19), em produção desde 13/11.
Spec: `docs/superpowers/specs/2026-11-13-ws-orquestrador-demandas-sobras-design.md`; plano, com 14 tarefas:
`docs/superpowers/plans/2026-11-13-ws-orquestrador-demandas-sobras-plano.md`.

Fecha, do lado do Orquestrador, as pendências S-02, S-03 e S-04 da 0.1.13 (com os limites escritos abaixo), o teste
instável C-27, os textos da T11 que esperavam a `ux-ui-design` e os dois baixos da revisão da 0.4.0 (B-08-1 e B-08-2).
Nenhum controle existente foi afrouxado. Não há processo, fila, job, pacote nem variável de ambiente novos. **Há uma
migration, a `0010`, só aditiva**: a coluna `caminhos_com_nome_na_criacao` (`text[]`, anulável, sem padrão) em
`pacote_decisao`.

Publicada em produção em 16/11/2026 (merge do PR #20, `a06e5be`), com a migration `0010` aplicada (11 no banco). O
roteiro previsto, a "Publicação 0.4.0 → 0.4.1" do `docs/operacao/deploy.md`, seção 5, fica como registro. Era a
primeira publicação com a migration pelo serviço `migrar` do Easypanel:

1. antes do merge: criar o serviço `migrar` pelo roteiro da seção 2 e deixá-lo parado; "Auto Deploy" desligado no
   `app`, no `worker` e no `migrar`; as imagens da 0.4.0 rotuladas `:v0.4.0`; **nenhum outro merge** até o fim da
   publicação;
2. o snapshot, só depois de ler o aviso de que hoje ele congela a VPS, e o merge. O merge traz a `0010`, então o
   `deploy.yml` não chama os webhooks;
3. backup, com o aviso do maestro;
4. o Deploy do `migrar` até o log mostrar `Migrations aplicadas.` e, logo depois, o `migrar` parado. Em erro, pare o
   `migrar` na hora, porque o contêiner sobe de novo e tenta outra vez, em laço. O comando pelo terminal (linha `!`)
   continua como alternativa;
5. o Deploy do `worker` e depois o do `app`, e a conferência.

A volta (seção 6) tem um destino só: a 0.4.0, **com o backup restaurado** e o `migrar` parado. Se o `migrar` subisse
depois da restauração, ele aplicaria a `0010` de novo. O que foi gravado depois do backup se perde. Antes de voltar,
veja se o problema pede mesmo a volta: o D1 mais forte e o arquivamento do S-04 se resolvem sem ela.

### O que muda para quem usa

- **Arquivar o pacote mais novo não encerra mais a demanda que tem um pacote aprovado em vigor** (S-04, decisão S1 de
  Fabiano). Com a demanda em Nova, Em análise, Aguardando informação ou Pronta para decisão, arquivar o pacote mais
  novo leva a demanda:
  - para Aprovada, se há um pacote aprovado em vigor e atualizado. Ele continua gerando o Pedido de Construção;
  - para Em análise, se o pacote em vigor está desatualizado (decisão 7.1). Com a demanda já em Em análise, nada muda;
  - para Encerrada, se não há pacote aprovado, como antes.

  Fora desses quatro status (Aprovada, Em construção e Devolvida pela construção), arquivar não muda o status. A
  mudança é do ator "Sistema". Devolver não mudou.
- **A dica do Arquivar diz o destino certo**, pela mesma tabela do servidor:
  - "Arquivar: a demanda vai para Aprovada, e <v> continua em vigor.";
  - "Arquivar: a demanda vai para Em análise, porque <v>, o pacote em vigor, está desatualizado.";
  - "Arquivar: a demanda vai para Encerrada.";
  - "Arquivar: a demanda continua em <Status>.".

  O alerta depois de arquivar sai do status gravado, nunca da URL: "Pacote arquivado. A demanda foi para Encerrada.",
  "Pacote arquivado. A demanda está em Aprovada, e <v> continua em vigor." ou "Pacote arquivado. A demanda está em
  <Status>.".
- **Três avisos novos na T11**, só com a demanda fora de status final. Eles só informam: não habilitam nem escondem
  botão, e a regra continua no servidor.
  - (a) No pacote pendente mais novo, quando a demanda já tem um pacote aprovado em vigor: "Esta demanda já tem um
    pacote aprovado em vigor: <v>. Quando a aprovação deste pacote ficar completa, ele passa a valer no lugar de <v>, e
    um pedido já gerado de <v> deixa de valer.", com o link "Abrir o pacote <v>".
  - (b) No pacote em vigor, quando há um pacote mais novo pendente que pode substituí-lo: "Há um pacote mais novo
    pendente nesta demanda: <p>. Quando a aprovação dele ficar completa, ele passa a valer no lugar deste, e um pedido
    já gerado deste pacote deixa de valer.", com o link "Abrir o pacote <p>".
  - (c) No pacote pendente só do CTO, quando o pacote em vigor exigiu CTO e administradora: "A aprovação deste pacote
    será recusada: …", com o link "Criar pacote novo". Nesse caso, o (a) não aparece.
- **Textos revistos pela `ux-ui-design`** (eram da triagem da 0.1.13): o aviso e o link do pacote substituído, o 409
  do substituído na geração, a frase do histórico ("<DEC> foi substituído por <DEC>, aprovado depois dele"), a linha 6
  da orientação do 422 (com um texto próprio para o pacote de dupla aprovação) e o 409 do S-01. O selo "Substituído"
  não mudou. Os textos completos estão no [manual, cap. 08](docs/manual-tecnico/08-painel.md#avisos-da-vigência-e-arquivar-041).
- **Na T05**, com o pacote mais novo arquivado e um aprovado em vigor, a etapa 4 da barra mostra o pacote em vigor
  ("Aprovada, opção X"). A Próxima ação "Montar o pacote de decisão." vale também com o pacote mais novo arquivado e a
  demanda em Nova ou Em análise.
- **O D1 recusa também pelo nome que valia quando o pacote foi criado** (S-03). Trocar o nome do solicitante na
  demanda não faz mais passar um pacote antes recusado. Vale para o pacote criado a partir da 0.4.1; o anterior confere
  só o nome atual (limite abaixo).
- **Fila:** nada muda na tela. A leitura do andamento das demandas da página ficou mais leve (B-08-1).

A regra completa está no manual: [cap. 04](docs/manual-tecnico/04-versoes-e-decisao.md#arquivar-o-dec-mais-novo-041),
[cap. 05](docs/manual-tecnico/05-pedido-de-construcao.md#situação-do-pedido-041) e
[cap. 08](docs/manual-tecnico/08-painel.md#avisos-da-vigência-e-arquivar-041).

### O que mudou na API

- **Rota nova**, só para a integração `construir` (S-02): `GET /api/pedidos-construcao/:decId/situacao`.
  - 200 `{ "situacao": "vigente" }` ou `{ "situacao": "substituido" }`, só para DEC com Pedido de Construção gerado
    por pessoa. `vigente` é o aprovado mais novo da demanda: a mesma conta do 409 `decSubstituido` do andamento, então
    a rota responde `substituido` se e só se o andamento desse DEC recebe esse 409.
  - 404 igual, com o mesmo corpo, para DEC inexistente, sem pedido gerado por pessoa ou com o vínculo DEC ↔ demanda
    diferente.
  - Pessoa, agentes e Awave: 403. Prazo total de 8 s: 503 `indisponivel`.
  - Não grava nada, nem evento. A resposta não traz o status da demanda, o id do substituto nem texto.
  - A situação **informa, não autoriza**: a entrega, o recebimento e o andamento continuam com as recusas deles.
- Textos novos nos 409 do `PATCH .../decisao` (S-01) e do `POST .../pedido-construcao` (DEC substituído).
- `PATCH .../decisao` com `arquivada`: o status da demanda depois segue a tabela nova do S-04.
- Sem mudança: as outras rotas e as vistas de pessoa, de agente e do Awave. A coluna nova não sai em nenhuma resposta.

Referência completa no [manual, cap. 09](docs/manual-tecnico/09-referencia-api.md#exemplo-o-construir-consulta-a-situação-do-pedido).

### O que mudou no código

- **Matriz** (`src/modules/acesso/matriz.ts`, SB-01): a ação `ler_situacao_pedido`, na linha `SO_CONSTRUIR`. São 25
  ações; o `construir` tem exatamente cinco, e o `awave`, duas.
- **Situação** (ADR-36): `src/modules/pedido-construcao/situacao.ts`, só de leitura, sem trava nem evento, com o
  orçamento `padrao` e o prazo total das integrações; a rota fina
  `src/app/api/pedidos-construcao/[decId]/situacao/route.ts`.
- **Nome da criação** (ADR-37, SB-07, SB-08):
  - `drizzle/0010_magical_cammi.sql`, gerada:
    `ALTER TABLE "pacote_decisao" ADD COLUMN "caminhos_com_nome_na_criacao" text[]`. Nenhuma linha muda, e o `GRANT`
    da `0003` já cobre a coluna;
  - a criação do DEC (`pacotes-decisao/criar.ts`) grava, sob a trava da demanda, os **caminhos** dos textos que tinham
    o nome do solicitante. Não grava o nome nem um hash dele;
  - a conferência (`pedido-construcao/conferir.ts`) lê a coluna por uma lista de permissão
    (`caminhos-da-criacao.ts`) e falha fechada (500) com valor fora do formato;
  - `montar.ts`: `textosDoPedido` e `textosDaCriacao` saem de uma função só.
- **Arquivamento** (ADR-38, SB-11): a tabela pura `destinoDoArquivamento` (`demandas/arquivamento.ts`), lida pelo
  servidor e pela T11; `mudarStatusPorArquivamento` em `transicoes.ts`, no lugar da automática `decisao_arquivada`;
  `vigenteDaDemanda` em `substituido.ts`, lido por `decidir.ts` sob a trava, depois de gravar a decisão.
- **Fila** (ADR-39, B-08-1): `andamentosDasDemandas` (`andamento/consultas.ts`) lê, por `cross join lateral … order by
  id desc limit 1`, no máximo uma linha de andamento por demanda da página, pelo índice de hoje. O teste de plano passa
  a exigir que não haja `Sort` sobre `andamento_construcao`, e as duas asserções de antes continuam.
- **Painel** (ADR-40): `avisoDeVigencia`, `dicaDoArquivar` e `chegadaNaDecisao` em `dados-da-decisao.ts`; a T11 lê
  `vigenteDaDemanda` só depois de autorizar; `orientacaoDoPedido` recebe o nível do DEC (`dados-do-pedido.ts`); a frase
  do histórico em `rotulos.ts`; a etapa 4 e a linha 6 em `dados-das-etapas.ts`; os textos de `MENSAGENS_PEDIDO` e
  `MENSAGENS_DECISAO`.
- **C-27** (teste instável de `src/lib/deps-qa.test.ts`). **Causa provável:** o caso lia todas as sessões do banco do
  teste no `pg_stat_activity`, inclusive os processos de fundo do Postgres. Na suíte inteira, com centenas de bancos
  copiados do `modelo`, o autovacuum entra no banco novo logo depois da primeira atividade e aparece sem papel. Daí a
  falha do CI na 0.1.13: `[orquestrador_app, null]`. A causa não foi reproduzida em 11 execuções locais e foi achada por
  eliminação sobre a falha registrada. **Correção:** a verificação (`test/sessoes-do-banco.ts`) conta só as sessões de
  cliente (`backend_type = 'client backend'`), mantém o `distinct` e o `toEqual(['orquestrador_app'])`, e espera por
  tentativas contadas a sessão ainda sem papel. Ela lê o `pg_stat_activity` pelo superusuário do banco descartável de
  teste, porque, pelo papel do app, a sessão de outro papel vem com `backend_type` nulo e seria escondida. Um teste
  permanente prova que uma conexão do migrator no mesmo banco faz a verificação falhar (CA-04.3). Nenhuma asserção
  retirada (8 linhas com `expect(` antes e depois), e o arquivo entrou no piso de asserções. As 20 execuções seguidas
  depois da correção passaram (`06-T08-engenheiro-backend.md`).
- **Piso de asserções** (B-08-2, SB-15): `test/estatico/piso-de-assercoes.test.ts` ganhou o `registrar-qa.test.ts`
  (69), os testes de segurança da 0.3.0, da 0.3.1 e da 0.4.0 que estavam fora (38 entradas no total), o
  `deps-qa.test.ts` (8), o `test/sessoes-do-banco.test.ts` e os testes de segurança novos deste pedido. Nenhuma entrada
  saiu e nenhum valor desceu (`test/estatico/piso-de-assercoes-0018.test.ts`).
- **Seed** (`scripts/seed-ficticio.ts`): quatro demandas fictícias da vigência, pela conta `configurar2fa`. São 40 no
  total (eram 36).
- **Testes:** 9.276 no Vitest, em 396 arquivos. Cobrem os pares exatos da matriz, os três 404 iguais byte a byte, o
  403 sem consulta ao banco, as sentinelas de log, a corrida da criação com a troca do nome, o arquivamento com duas
  conexões e o plano da fila sem `Sort`. O e2e novo `e2e/vigencia.spec.ts` confere os três avisos e o arquivamento, com
  o axe nas duas larguras. Os testes que mudaram de sentido são os aprovados de antemão pelo SB-16: o par novo da
  matriz, a rota nova, `encerrada` → `aprovada` com vigente atualizado e os textos da `ux-ui-design`.
- **Versão:** o `package.json` passou de 0.4.0 para 0.4.1.
- **Documentação:**
  - estas notas e o `README.md`;
  - o manual técnico: caps. 04 (arquivamento, regra de uso revista, S-03 e "Limite conhecido") e 08 (avisos, dica e
    chegada na T11; etapa 4 e linha 6 na T05); caps. 01, 02, 03, 05, 09 e 10; o índice, o mapa dos RF do pedido e o
    glossário;
  - o `docs/operacao/tokens-de-integracao.md`, com o que o token `construir` passa a ler;
  - no `docs/operacao/deploy.md`, a versão. As seções 1 a 6 e 10 vieram da `09-devops-sre.md`.

### O que ficou fora desta versão

Pela spec (seção 6), não entraram:

- o lado do `/construir` do S-02 (a `00-inicio` parar com DEC substituído e o aviso por e-mail): é da outra frente e
  depende desta rota no ar;
- o `/construir` cancelar sozinho uma construção em curso;
- o envio do andamento sem rodar git na pasta dos agentes (item 10 do pedido, na estruturaAutonoma);
- a rota de situação dizer o status da demanda, o id do substituto ou um terceiro valor; evento por consulta; limite de
  taxa na rota;
- "Aprovar" indisponível no caso (c) e a dica do Devolver fora das origens: pedido futuro;
- o EXP-01 da 0.4.0, que segue como ponto de produto aberto;
- as dívidas da 0.4.0 que não estavam na ESP (abaixo) e a instabilidade de tempo de outros arquivos;
- deploy, migration em produção e token, que são de Fabiano.

### Verificações desta versão

- `pnpm test`: 9.276 de 9.276, em 396 arquivos (`06-T14-qa-automacao.md`).
- `pnpm lint` e `pnpm typecheck` limpos (`06-T14-qa-automacao.md`).
- `pnpm test:e2e`, contra o build de produção: verde em três execuções seguidas, com 294 passando, as 9 capturas
  puladas e nenhuma falha (`06-T14-qa-automacao.md`). Na homologação, 285 passaram (`09-devops-sre.md`).
- C-27: 20 execuções seguidas de `pnpm test src/lib src/db`, com o paralelismo padrão da máquina (8 vCPU, igual ou maior
  que o do CI), sem falha. A suíte inteira passou depois da correção.
- Revisão de código e de segurança (`08-maestro.md`): Workflow com seis revisores e verificação adversarial de cada
  achado, a pedido de Fabiano. Nenhum achado crítico, alto nem médio. Dois baixos tiveram voto dividido e ficam como
  pendência conhecida (R-08-1 e R-08-2, abaixo).
- Imagem (`docker build`): 1,78 GB em disco e 442 MB de conteúdo (na 0.4.0, 441 MB). Nenhuma dependência nova.
- Ensaio de rollback 0.4.1 → 0.4.0: `alteram_dado: false` e **`volta_sem_restaurar: false`**. A 0.4.0 só volta com o
  backup restaurado, e isso é o esperado.
- **Não rodaram:** as medidas de tempo do RNF-01 (rota de situação, 50 chamadas na homologação, p95 até 500 ms) e do
  RNF-05 (fila com 5.000 demandas e 6.000 linhas de andamento, p95 abaixo de 500 ms, na `main` e no ramo). Hoje, a
  prova do B-08-1 é o plano da consulta, sem `Sort` e com no máximo uma linha lida por demanda.
- O CI do PR fica para a Parada 3. Ele é também a prova definitiva do C-27, porque roda a suíte inteira como na falha
  registrada.

### Pendências abertas

Para Fabiano:

- **Publicação** (`deploy.md`, seções 2 e 5). Antes do merge, criar o `migrar` e conferir os itens do passo 1 (acima).
  Dois pontos do roteiro não foram verificados e são confirmados pelo teste seco opcional da seção 2: o nome exato dos
  campos do Easypanel (comando, réplicas, parar) e o Swarm subir de novo o contêiner que sai com erro. O teste seco roda
  com o papel dono do banco contra a produção; fazê-lo é decisão sua.
- **Risco do `migrar`, para aceite com a `seguranca-aplicacao`:** a URL do migrator, com o papel dono do banco, fica
  guardada na configuração do serviço no Easypanel. Ela é legível a quem lê a configuração do serviço no Docker do
  host, inclusive o usuário dos agentes enquanto a D-F3 (agentes sem docker) não for executada. A saída é usar o
  caminho `!` e apagar o `migrar`.
- **Aceite formal do risco residual** com a `gestao-riscos` (decisão 7.2, item 11), todos baixos:
  - o DEC criado antes da 0.4.1 confere só o nome atual do solicitante;
  - a rota de situação não tem limite de taxa;
  - um DEC pode ser substituído entre a resposta `vigente` e o início da construção.
- **S-02 do lado do `/construir`** (outra frente): a `00-inicio` parar com DEC substituído e o envio de andamento
  avisar por e-mail. O cliente deve falhar fechado: com 503, erro de rede ou tempo esgotado, não iniciar e tentar de
  novo; com 404, tratar como fora do Orquestrador; com 401 ou 403, parar a volta. **Até isso entrar, a regra de uso do
  S-02 continua valendo**: antes de usar um pedido, confira na T05 que o pacote dele não está "Substituído"
  ([manual, cap. 04](docs/manual-tecnico/04-versoes-e-decisao.md#substituição-do-dec-aprovado)).
- **Pendências conhecidas da revisão final** (baixos com voto dividido, não defeitos):
  - **R-08-1:** com o pacote mais novo arquivado, o pacote em vigor desatualizado e a demanda em Em análise, a barra da
    T05 marca a etapa 4 como feita e a 5 como atual, mas a Próxima ação diz "Montar o pacote de decisão.". O servidor
    continua recusando o pedido do pacote em vigor (409 de desatualizado), então o efeito fica só na leitura da tela. É
    o que a decisão 7.2, itens 3 e 4, manda, e um teste trava esse comportamento. Se confundir, a etapa 4 pode deixar de
    marcar como feito o pacote em vigor desatualizado, mas isso é mudança de decisão de produto;
  - **R-08-2:** o `src/components/dados-das-etapas-arquivamento.test.ts` não está no piso de asserções. O caso que ele
    cobre está repetido no `-qa`, que está no piso, e o link sai do mesmo guarda da `main`. Sugestão para a dívida: pôr
    o arquivo no piso com a contagem atual.
- **Spec do sistema e spec das integrações** (RF-09, CA-09.1): a A-02 e o S-01 no RF-13, os CA-22.x e o D1 com o nome
  da criação no RF-22, o arquivamento no RF-07 e a rota de situação na spec das integrações. As specs ficam fora da
  lista do que a `10-documentacao` edita; a atualização fica com o maestro, na Parada 3, com o texto proposto na
  `10-documentacao-tecnica.md` deste pedido. Vale o código, descrito no manual.
- **UAT** na homologação, nunca em produção: refazer o seed antes, porque o e2e grava em duas demandas da vigência; o
  roteiro da `07-qa-funcional.md`, seção 5; o leitor de tela (R-A11Y.1 a 4) e as exploratórias EXP-01, EXP-02 e EXP-07.
- **RNF-01 e RNF-05:** medir antes do PR, pelo maestro ou com os comandos liberados por você.
- **Pedido futuro:** "Aprovar" indisponível no caso (c) e a dica do Devolver fora das origens (`desenvolvimento-produto`);
  no job de anonimização, decidir se a coluna nova é mantida ou recalculada e conferir que "Solicitante removido" não
  conta como nome no D1.

Para outras áreas:

- `qa-automacao` e `qualidade`: a causa do C-27 ficou como provável. As 20 execuções usaram o paralelismo padrão da
  máquina, porque o `--maxWorkers` do CI não estava liberado. Se o CI falhar de novo nesse caso, a mensagem agora mostra
  `backend_type`, `usename` e `state` de cada sessão.
- `tech-lead`: o passo 3 da T08 no plano e o texto do SB-14 dão como aceitável filtrar `client backend` lendo pelo pool
  do app, o que esconde o migrator. Corrigir o texto para a próxima vez (a correção feita usa um observador).
- `qa-automacao` e `qualidade`: instabilidade de tempo sob carga, conhecida, em arquivos que não usam código deste
  pedido: `scripts/scripts.test.ts` T33, `test/desempenho/leitura.test.ts` (p95), `src/app/api/saude/route.test.ts`,
  `resumo-da-fila`, `minimizar` e, agora, `e2e/reflow-qa.spec.ts:152`, que mediu 5,5 s, 6,1 s e 18,1 s. Se o CI do PR
  falhar num deles, só conta como instabilidade a falha que passa quando o arquivo roda sozinho, e ela fica registrada,
  nunca contornada.
- `qa-automacao`: o piso conta linhas com `expect(`, então uma tabela de `it.each` não conta asserção. Fica para um
  pedido futuro.
- Dívida das revisões por tarefa, sem efeito para quem usa: a dica do Arquivar calculada em toda abertura da T11
  (`page.tsx:164`); o comentário de bloco de `dados-do-pedido.ts:46`; a guarda do CV-09, que confere o nome `vigenteDe`
  e o argumento, mas não de onde a função é importada; e os Minors de cada `06-Tnn-tech-lead.md`.
- `devops-sre`, herdadas: o `deploy.yml` comparar `drizzle/` com o commit em produção, e não com o push anterior; e
  tirar o `--prod` do `pnpm audit` no CI.
- `seguranca-informacao`, herdadas: o `x-real-ip` forjável pela rede interna do Easypanel e o `pnpm audit` sem
  `--prod`.
- As capturas do cap. 08 continuam as da 0.2.0 e não mostram os avisos nem a dica nova.

Fecham com esta versão: da 0.1.13, o S-02 do lado do Orquestrador, o S-03, o S-04 e os textos e os três avisos da
T11; da 0.4.0, o B-08-1 e o B-08-2. Seguem como estavam, sem mudança neste pedido, as outras pendências da 0.4.0
(entre elas o EXP-01 e as dívidas das revisões por tarefa) e as que ela herdou.

## 0.4.0 — 2026-11-13

Melhoria do pedido `DEC-DEM-20261111-0017-v1` (cadeia completa, risco médio): **o andamento do Pedido de Construção,
registrado pelo `/construir`**. Até aqui, o andamento real de um pedido só existia no `/construir`. No Orquestrador,
"Em construção" era marcado à mão, e quem olhava a fila não sabia em que fase o pedido estava. A opção aprovada por
Fabiano, como CTO, em 11/11 usa o token `construir` da 0.3.0, com três decisões:

- **A1:** Entregue é sempre marcado por uma pessoa;
- **A2:** o histórico ganha evento só quando muda a fase ou a situação da construção;
- **A3:** o pedido escrito direto, sem geração no painel, fica sem andamento.

Base: a `main` da 0.3.1 (`0ac099a`, merge do PR #18), em produção. Spec:
`docs/superpowers/specs/2026-11-12-ws-orquestrador-demandas-andamento-design.md`; plano, com 14 tarefas:
`docs/superpowers/plans/2026-11-12-ws-orquestrador-demandas-plano.md`.

Nenhum controle existente foi afrouxado. Pessoa, agentes de IA e Awave seguem com as mesmas permissões e os mesmos
limites. O lado do `/construir` (`ferramentas/construir/enviar-andamento.mjs`, commit aa01e2d) não mudou: ele define o
contrato da rota. Não há processo, fila, job, pacote nem variável de ambiente nova. **Há duas migrations, a `0008` e a
`0009`, só aditivas**: uma tabela nova e o privilégio dela.

Ainda não foi publicada. O merge, a publicação e o envio ligado são de Fabiano, pela "Publicação 0.3.1 → 0.4.0" do
`docs/operacao/deploy.md`, seção 5:

1. antes do merge: "Auto Deploy" desligado no `app` e no `worker`, `"andamento_ligado": false` no `/construir`, as
   imagens em uso rotuladas `:v0.3.1`, o `docker pull` do GHCR funcionando e **nenhum outro merge** até o fim da
   publicação (ou os segredos de webhook fora nesse intervalo);
2. backup;
3. as migrations `0008` e `0009` num passo separado;
4. o Deploy do `worker` e depois o do `app`, e a conferência;
5. só então, e depois de decidir a P-04 (abaixo), `"andamento_ligado": true`. Em até 2 minutos, a fase aparece na fila.

A volta (seção 6) tem um destino só: a 0.3.1, **com o backup restaurado**. O que foi gravado depois do backup se perde.
Antes de qualquer volta, veja se basta desligar o envio, revogar o token ou corrigir o status à mão.

### O que muda para quem usa

- **Fase na fila (T03).** Na demanda em Em construção, abaixo do status, aparece o selo de fase com as tarefas prontas,
  como "Construindo · 9/17". Sem plano de tarefas, só a fase ("Entendendo o pedido"). Com a construção terminada, o
  selo diz "Construção concluída". Não há coluna, filtro nem contador novo. Se a leitura do andamento falhar, a fila
  aparece sem os selos e com o aviso "Não foi possível ler o andamento da construção. A fila aparece sem a fase das
  demandas em construção.".
- **Andamento no detalhe (T05).** A seção nova "Andamento da construção" mostra o Pedido de Construção (com link), a
  fase, a situação (Em andamento, Concluída ou Cancelada), "9 de 17 tarefas" com uma barra e "Última mudança informada
  pelo /construir em <data e hora>.". Ela aparece em qualquer status, desde que a demanda tenha andamento, e é o
  primeiro item de "Nesta página". A página não se atualiza sozinha: recarregue para ver o andamento mais novo.
  - Construção cancelada: o alerta "A construção deste pedido foi cancelada no /construir.".
  - Andamento de um pacote já substituído: o alerta de que o andamento do pedido novo aparece quando o `/construir`
    começar.
- **Duas mudanças de status passam a ser do `/construir`:**
  - quando a construção começa, a demanda sai de Aprovada e vai **sozinha** para Em construção (a demanda do tipo Estudo
    não muda);
  - quando a construção é cancelada, ela sai de Em construção e vai para Devolvida pela construção.

  O histórico mostra a mudança por "/construir (prefixo …)". Qualquer outra mudança de status continua à mão, e a
  pessoa corrige pela mudança manual a que não deveria ter acontecido.
- **Entregue continua com uma pessoa (A1).** Quando o `/construir` termina, a demanda fica em Em construção, e a Próxima
  ação diz "Construção concluída: confira e marque como Entregue.", com "O /construir não marca Entregue: quem confere
  a entrega é uma pessoa." e o link "Mudar o status".
- **Histórico.** Textos novos, por "/construir (prefixo …)": "Registrou o andamento de <DEC>: Construindo, 9 de 17
  tarefas", "Registrou o fim da construção de <DEC>: …" e "Registrou o cancelamento da construção de <DEC>: …". Só
  entram quando muda a fase ou a situação (A2): uma tarefa pronta a mais atualiza a seção, sem linha nova no histórico.
- **Mudar status.** As opções e as regras não mudaram. A dica da demanda em Aprovada passou a ser "Quando o /construir
  começar o Pedido de Construção gerado no painel, a demanda passa sozinha para Em construção. Entregue é sempre marcado
  por uma pessoa.".
- **Awave.** A leitura das demandas que ele criou ganha o andamento, só com a fase, as tarefas e a data da última
  mudança. Sem situação da construção, sem pacote e sem prazo ou previsão de qualquer tipo.
- **Pedido escrito direto (A3).** O pedido gravado em `pedidos/` sem geração no painel não tem andamento: o envio
  recebe 404, e a demanda segue como hoje.
- **O envio nasce desligado** no `/construir` (`"andamento_ligado": false`). Até Fabiano ligar, nenhuma demanda tem
  selo nem seção de andamento.

A regra completa está no manual: [cap. 05](docs/manual-tecnico/05-pedido-de-construcao.md#andamento-da-construção-040),
[cap. 03](docs/manual-tecnico/03-demandas.md#rf-07-status-e-transições),
[cap. 08](docs/manual-tecnico/08-painel.md#fila-t03-rf-05-a-rf-07) e
[cap. 02](docs/manual-tecnico/02-acesso-e-seguranca.md#matriz-de-acesso).

### O que mudou na API

- **Rota nova**, só para a integração `construir`: `POST /api/pedidos-construcao/:decId/andamento`, com exatamente
  `{ "fase", "tarefasProntas", "tarefasTotal", "status" }`.
  - `fase`: `entendendo_o_pedido`, `planejando`, `construindo`, `testando`, `revisando_e_entregando` ou
    `documentando`. `status` (a situação da construção, não o status da demanda): `em_construcao`, `construido` ou
    `cancelado`. Tarefas: inteiros de 0 a 999, com prontas menor ou igual ao total.
  - 204 sem corpo, também quando o estado é o mesmo do último (nada é gravado).
  - 404 igual para DEC inexistente e para DEC sem Pedido de Construção gerado por pessoa.
  - 409 `conflito` para DEC substituído e para situação que contradiz o status final da demanda.
  - 422 `nao_processavel` para corpo fora do formato, sem `campos` e sem eco, antes de olhar o DEC.
  - 429 `limite_excedido` com 60 gravações do DEC, ou 600 no total, na última hora.
  - 503 `indisponivel` com o prazo total de 8 s esgotado, nada gravado.
- Pessoa, agentes e Awave recebem 403 na rota nova. O `construir` continua com 403 em toda rota fora das quatro dele.
- `GET /api/demandas/:id` da pessoa ganha `andamento`: `decId`, `fase`, `tarefasProntas`, `tarefasTotal`,
  `statusConstrucao` e `atualizadoEm`, ou `null`.
- A vista do Awave, no `GET /api/demandas/:id` e no 201 do `POST /api/demandas`, ganha a sétima chave, `andamento`, com
  `fase`, `tarefasProntas`, `tarefasTotal` e `atualizadoEm`, ou `null` (sempre `null` no 201). A demanda de outro autor
  continua com o mesmo 404 da inexistente.
- Sem mudança: a vista mínima do agente, a listagem `GET /api/demandas`, as leituras de ESP, RSK e DEC e as três rotas
  do `/construir` da 0.3.0.

Referência completa no [manual, cap. 09](docs/manual-tecnico/09-referencia-api.md).

### O que mudou no código

- **Matriz** (`src/modules/acesso/matriz.ts`, AN-01): a ação `registrar_andamento`, na linha `SO_CONSTRUIR`. São 24
  ações; o `construir` tem exatamente quatro, e o `awave`, duas.
- **Tabela e migrations** (ADR-30, AN-10): `andamento_construcao` (`src/db/schema/andamento.ts`), só de inclusão para o
  papel da aplicação, com uma linha por gravação aceita e o prefixo do token em cada uma.
  - `drizzle/0008_slippery_whirlwind.sql`, gerada: a tabela, cinco CHECK, duas chaves estrangeiras sem `CASCADE` e três
    índices.
  - `drizzle/0009_rls_andamento_construcao.sql`, custom: só `GRANT SELECT, INSERT` ao `orquestrador_app`
    (`src/db/privilegios.ts`).
  - Nenhuma coluna nova em `demanda` nem em `evento`, nenhuma linha muda.
- **Módulo novo `src/modules/andamento/`**: o corpo e as vistas (`schemas.ts`), as regras puras (`regras.ts`: mesmo
  estado, mudança de marco, decisão por status e a leitura que nunca lança), o registro (`registrar.ts`) e as leituras
  só de `SELECT` (`consultas.ts`).
- **Registro** (ADR-32, AN-03 a AN-06): numa transação com o orçamento `padrao` e o prazo total das integrações, com
  as travas na ordem pedido → demanda → limite. O pedido gerado por pessoa e o vínculo do DEC com a demanda são
  conferidos antes de travar a demanda; o mesmo estado vem antes dos 409.
- **Transições** (`src/modules/demandas/transicoes.ts`, ADR-34, AN-04): `AUTOMATICAS_DO_CONSTRUIR`,
  `CONTRADIZ_STATUS_FINAL` e `mudarStatusPeloConstruir`, com o ator de integração no `status_alterado`. `MANUAIS`, as
  automáticas do sistema e `mudarStatusPeloSistema` não mudaram.
- **Limite** (`src/modules/limites.ts`, ADR-31, AN-07 e AN-08): `LIMITE_ANDAMENTO` (60 e 600) e
  `conferirLimiteDeAndamento`, contado nas linhas da tabela, sob a trava `limite:andamento:integracao:construir`. Os
  limites de antes não mudaram.
- **`rota()`** (`src/lib/rota.ts`, ADR-33, AN-02): a opção `corpoInvalido`, que transforma a falha do Zod do corpo num
  422 com mensagem fixa. Só a rota do andamento a usa; sem ela, nenhuma rota muda.
- **Histórico** (`src/modules/historico/registrar.ts`): a ação `andamento_registrado`.
- **Leituras** (`src/modules/demandas/consultas.ts`, ADR-35, AN-09): `andamento` em `obterDemanda`; a vista do Awave
  com o último andamento na mesma consulta da autoria, montada chave a chave (`paraIntegracao`); a vista mínima sem a
  chave.
- **Painel:**
  - `src/components/dados-do-andamento.ts`, novo: `seloDeFase`, `secaoDoAndamento` e `TEXTOS_ANDAMENTO`;
  - `rotulos.ts`: `ROTULO_FASE`, `ROTULO_SITUACAO_CONSTRUCAO` e os textos do `andamento_registrado`;
  - `dados-das-etapas.ts`: a linha 15 da Próxima ação;
  - fila: `andamentosDaPagina` (`leituras-da-fila.ts`), o selo em `fila.tsx` e `CartoesDaFila.tsx`;
  - detalhe: `SecaoAndamento.tsx`, a seção na grade e o texto novo de `dicaAprovada` (`detalhe.ts`).
- **Seed** (`scripts/seed-ficticio.ts`): oito demandas fictícias do andamento, 36 no total, com o ator `construir` de
  prefixo `ficticio`, sem token.
- **Testes:** 7.736 no Vitest, em 348 arquivos.
  - Cobrem: pares exatos da matriz com a ação nova, matriz × rotas com os dois tokens e os quatro agentes, sentinelas
    de texto livre na rota, concorrência com duas conexões, prazo total com relógio falso, 404 idêntico, privilégios e
    imutabilidade da tabela nova e varredura das leituras a partir da matriz.
  - e2e novos: `andamento-fila.spec.ts`, `andamento-detalhe.spec.ts` e `andamento-construir.spec.ts` (envio com o token
    emitido no banco descartável do e2e). O axe roda sem violação nas telas tocadas, nas duas larguras.
  - Os testes que mudaram de texto (`dicaAprovada`, a sétima chave do Awave) estão entre as mudanças aprovadas de
    antemão pelo AN-13. A revisão final não achou teste afrouxado; achou um arquivo novo fora do piso de asserções
    (B-08-2, abaixo).
- **Versão:** o `package.json` passou de 0.3.1 para 0.4.0.
- **Documentação:**
  - estas notas e o `README.md`;
  - o manual técnico: cap. 05, com a seção "Andamento da construção"; caps. 01, 02, 03, 08, 09 e 10; o índice, o mapa
    dos RF do pedido e o glossário;
  - o `docs/operacao/tokens-de-integracao.md`, com o token `construir` que agora escreve;
  - no `docs/operacao/deploy.md`, a versão e o rótulo da data do detalhe nas seções 8 e 9. As seções 1, 4, 5, 6, 8, 9 e
    10 vieram da `09-devops-sre.md`.

### O que ficou fora desta versão

Pela spec (seção 6), não entraram:

- a tool `consultar_demanda` do Awave e o vínculo do contato com a demanda (E01, parte 3);
- prazo, previsão ou data estimada de qualquer tipo;
- texto livre no envio (nome de tarefa, arquivo, agente ou erro);
- o `/construir` marcar Entregue ou Encerrada, e qualquer transição automática além das duas;
- andamento para o pedido escrito direto (A3) e evento por tarefa pronta (A2);
- filtro da fila por fase, andamento na listagem `GET /api/demandas` e na vista do agente;
- selo de fase fora de Em construção e andamento na T11;
- atualização automática da T05;
- token novo ou mudança na emissão;
- expurgo de `andamento_construcao`;
- deploy, migration em produção e a troca de `"andamento_ligado"`, que são de Fabiano.

### Verificações desta versão

- `pnpm test`: 7.736 de 7.736, em 348 arquivos (`06-T14-qa-automacao.md`).
- `pnpm lint` e `pnpm typecheck` limpos (`06-T14-engenheiro-frontend.md`).
- `pnpm test:e2e`, contra o build de produção: verde em três execuções seguidas, com 290 passando, as 9 capturas
  puladas e nenhuma falha (`06-T14-engenheiro-frontend.md`). Na homologação, 281 passaram (`09-devops-sre.md`).
- Revisão de código e de segurança (`08-maestro.md`): revisão por Workflow, com seis revisores e verificação
  adversarial de cada achado, a pedido de Fabiano. Nenhum achado crítico, alto nem médio; dois baixos (abaixo).
- `pnpm audit --prod` em 12/11 (`04-seguranca-aplicacao.md`): nenhuma alta nem crítica, as mesmas 5 moderadas de
  ferramenta de build e teste. O `pnpm-lock.yaml` não mudou.
- Imagem (`docker build`): 1,77 GB em disco e 441 MB de conteúdo (na 0.3.1, 440 MB).
- Ensaio de rollback 0.4.0 → 0.3.1: `alteram_dado: false` e **`volta_sem_restaurar: false`**. A 0.3.1 só volta com o
  backup restaurado, e isso é o esperado.
- **Não rodaram:** a V-02 (o `enviar-andamento.mjs` contra a homologação com um pedido fictício, critério CP-9) e a
  medida de tempo do RNF-01 (50 envios, p95 até 1 s). As duas pedem comandos fora da lista da `09-entrega`. Hoje, a
  prova do RNF-01 é o plano de execução das leituras, com índice, sobre 6.000 linhas; o tempo do envio não foi medido.
- O CI do PR fica para a Parada 3.

### Pendências abertas

Para Fabiano:

- **Publicação** (`deploy.md`, seção 5). Antes do merge, conferir os cinco itens do passo 1 (acima). Snapshot no
  hPanel: hoje ele congela a VPS e exige reboot manual, então decida antes se tira ou fica só com o backup.
- **Antes de ligar o envio** (passo 8 da publicação), nesta ordem:
  - **P-04:** o aceite formal do risco residual, com a `gestao-riscos`. O token `construir` passa a escrever, e o
    arquivo dele é legível pelo usuário `deploy`, que roda os agentes com Bash. A recomendação é o envio rodar com um
    usuário do sistema que os agentes não usem. Também ficam no aceite: um token vazado pode gastar as 600 gravações da
    hora e parar o andamento de todos os pedidos por até 1 hora; e a tabela não tem expurgo;
  - conferir que o token `construir` de produção existe e não foi revogado
    ([tokens-de-integracao.md](docs/operacao/tokens-de-integracao.md));
  - apagar o estado do envio, se ele foi ligado antes da hora;
  - `"andamento_ligado": true`, e conferir a fase na fila em até 2 minutos;
  - **P-05:** conferir a tool do Awave (`awave-agents`) com a sétima chave antes da parte 3 da E01;
  - cadastrar de novo os segredos de webhook, se saíram no passo 1.
- **EXP-01 (ponto de produto, não defeito):** a fila e a leitura do Awave mostram o último andamento da demanda sem
  olhar se o DEC dele foi substituído. Exemplo: o pedido v1 termina, o v2 é aprovado e gerado, e uma pessoa volta a
  demanda a Em construção antes do primeiro envio do v2. A fila mostra "Construção concluída" do v1, e o detalhe mostra
  o alerta de substituído e a linha 11 da Próxima ação. A spec não pede vigência no selo, e marcar Entregue é sempre de
  uma pessoa, no detalhe, que avisa. Decidir se a fila e o Awave devem esconder o andamento de DEC substituído (isso
  pede uma consulta de vigência na fila, contra a ADR-35, ou o selo só depois do primeiro envio do DEC novo).
- **P-01 a P-03:** valem as decisões das entregas, se não houver outra: DEC substituído responde 409; a tabela de
  status final (Entregue aceita `construido`, Encerrada aceita `cancelado`, o resto é 409); os limites de 60 e 600 por
  hora.
- **V-02 e RNF-01:** rodar antes do PR, pelo maestro ou com os comandos liberados por Fabiano. O roteiro está no plano,
  na seção "Verificação na homologação".
- **UAT:** o roteiro de 12 passos (A-01 a A-12) da `07-qa-funcional.md`, seção 4, na homologação, nunca em produção.
- **Lembrete para a E01, parte 3:** quando o Awave mostrar o andamento ao cliente, usar os rótulos de fase do painel,
  sem número de tarefas fora da fase Construindo e sem prazo. O número de tarefas pode voltar quando o plano é refeito.

Para outras áreas:

- `engenheiro-backend` e `tech-lead`, na 0018 (**B-08-1**, baixo): a leitura do andamento da página da fila
  (`andamentosDasDemandas`, `src/modules/andamento/consultas.ts:45`) lê todas as linhas de andamento das demandas da
  página e ordena. O resultado é certo, mas o custo de `/demandas` cresce com o tempo. A correção indicada é um
  `CROSS JOIN LATERAL … LIMIT 1`, e o teste de plano deve exigir a ausência de Sort. Medir a fila no volume do RNF-01
  antes e depois.
- `qa-automacao` (**B-08-2**, baixo): pôr `src/modules/andamento/registrar-qa.test.ts` (69 asserções) no piso de
  asserções (`test/estatico/piso-de-assercoes.test.ts`). É ele que cobre o 404 sem oráculo, a corrida com entrega e
  recebimento e o prazo total.
- `qa-automacao` e `qualidade`: instabilidade de tempo sob carga, conhecida, em arquivos que não usam código deste
  pedido: `scripts/scripts.test.ts` T33, `test/desempenho/leitura.test.ts`, `src/app/api/saude/route.test.ts`,
  `resumo-da-fila` e `minimizar`. Todos passam sozinhos. Se o CI do PR falhar num deles, a falha fica registrada, nunca
  contornada. Proposta: tirar a dependência do relógio de parede desses testes.
- Dívida das revisões por tarefa (para a 0018 ou a 0.4.x), sem efeito para quem usa:
  - o comentário de `test/desempenho/leitura.test.ts:244` diz índice onde o banco vazio dá Seq Scan;
  - os casos depois do CA-04.6 rodam num banco sem os dois CHECK;
  - títulos de teste que ainda dizem "seis chaves" e o `a === null` em `paraIntegracao`;
  - a lista de status escrita à mão num teste e a guarda das importações de `dados-do-andamento.ts`;
  - o ramo morto de `SecaoAndamento.tsx` para o DEC sem link, que `secaoDoAndamento` nunca monta.
- `devops-sre`, herdadas: o `deploy.yml` comparar `drizzle/` com o commit em produção, e não com o push anterior (a
  0.4.0 mostra de novo o risco: o merge seguinte sem migration chamaria os webhooks); e tirar o `--prod` do
  `pnpm audit` no CI.
- `seguranca-informacao`, herdadas: o `x-real-ip` forjável pela rede interna do Easypanel e o `pnpm audit` sem
  `--prod`.
- As capturas do cap. 08 continuam as da 0.2.0 e não mostram o selo nem a seção do andamento.

Seguem abertas, sem mudança neste pedido, as pendências da 0.3.1 e da 0.3.0.

## 0.3.1 — 2026-11-12

Correção do pedido `DEC-DEM-20261112-0019-v1` (cadeia curta, tipo bug, risco médio). A revisão de código e de
segurança da 0.3.0 (`docs/construcao/DEC-DEM-20261111-0016-v1/08-maestro.md`) não achou nada crítico nem alto, mas
deixou cinco médios, M-1 a M-5. Esta versão corrige os cinco e três baixos, B-1 a B-3, **antes de emitir os tokens de
produção** das integrações. Fabiano aprovou, como CTO, em 12/11. Base: a `main` da 0.3.0 (`d49de53`, merge do PR #17).

Não há rota, tela, migration, variável de ambiente, dependência nem serviço novo. As mensagens são as de antes. Nenhum
controle da 0.3.0 foi afrouxado. Os testes que mudaram de sentido ficaram mais restritos e estão registrados como
mudança aprovada (abaixo).

Ainda não foi publicada. A 0.3.0 não vai ao ar sozinha: a produção sai da 0.2.0 direto para a 0.3.1, que leva a
migration `0007` da 0.3.0. O procedimento está no `docs/operacao/deploy.md`, seção 5, "Publicação conjunta 0.2.0 →
0.3.1":

1. antes do merge, o "Auto Deploy" desligado e os segredos de webhook ausentes. O merge da 0.3.1 não traz migration
   nova em relação à 0.3.0, e o `deploy.yml` chamaria os webhooks sem a `0007`;
2. backup;
3. a `0007` num passo separado;
4. o Deploy do `worker` e depois o do `app`.

A volta (seção 6) tem dois destinos:

- para a 0.3.0, só trocando a imagem, sem perder dado. Ela reabre o M-1 a M-5;
- para a 0.2.0, só com o backup restaurado.

Com a 0.3.1 no ar, os tokens `awave` e `construir` de produção podem ser emitidos
([tokens-de-integracao.md](docs/operacao/tokens-de-integracao.md)).

### O que muda para quem usa

- **Agente de IA não enxerga demanda do Awave antes da confirmação** (M-1). Para o token de agente e para o ator
  `sistema`, a demanda que nenhuma pessoa confirmou não existe:
  - `GET /api/demandas/:id` responde o mesmo 404 da demanda inexistente, com o mesmo corpo;
  - a listagem `GET /api/demandas` não a traz, e o `total` não a conta;
  - as leituras de ESP, RSK e DEC dela também respondem 404, inclusive as que uma pessoa gravou à mão, e a lista
    `GET /api/pacotes-decisao` não traz o DEC dela;
  - criar ESP, RSK ou DEC nela responde o mesmo 404, sem gravar nada e sem consumir o limite por ator.

  Depois que uma pessoa com 2FA confirma, tudo segue como na 0.3.0. A pessoa vê e age como antes, confirmada ou não.
  Isso substitui o CA-10.6 do pedido 0016, que dava a vista mínima ao agente antes da confirmação (decisão de Fabiano
  em 12/11). A spec do pedido pedia 409 na criação. A triagem trocou por 404 (P3, decisão do maestro autorizada por
  Fabiano), para o agente não saber que a demanda existe.
- **Só a confirmação de uma pessoa conta** (B-3). O evento `demanda_confirmada` de outro ator não libera a demanda, nem
  no servidor nem na tela. A seção "Confirmação do Awave" e o selo "Aguardando confirmação" da T05 usam a mesma regra
  (M-d da revisão deste pedido).
- **O insumo técnico roda depois da confirmação, mesmo que tenha chegado antes** (M-5). Uma execução de demanda do
  Awave que chegue ao worker antes da confirmação passa a esperar, e não é mais encerrada. Quando a pessoa confirma,
  ela roda uma vez. Se o agente estiver desligado ou suspenso pelo teto nessa hora, ela espera o agente voltar (A-3). Na
  0.3.0, essa execução ficava `ignorada` e o insumo nunca rodava.
- **O `/construir` só confirma a última entrega** (M-4). O recebimento aceita só o SHA-256 da entrega mais recente do
  DEC. O hash de uma entrega anterior recebe 409 "O SHA-256 enviado não confere com o pedido entregue. Busque o pedido
  de novo.", sem gravar nada. A entrega e o recebimento do mesmo DEC esperam um pelo outro.
- **Prazo total nas integrações** (M-3 e M-2). Cada pedido do Awave e do `/construir` tem um prazo para a transação
  inteira: 8 s, e 12 s na entrega do pedido. O prazo conta também a espera por uma conexão livre com o banco, e fica
  abaixo do tempo que o cliente espera (10 s no Awave, 15 s no `/construir`). Passou do prazo: nada é gravado, e a
  resposta é o 503 de sempre, "O Orquestrador não concluiu o pedido a tempo e nada foi gravado. Tente de novo em
  alguns minutos.". O 201 do Awave é montado dentro dessa transação. Assim, a demanda não fica gravada com o Awave
  recebendo erro, e a nova tentativa dele não cria uma segunda demanda. Pessoa e agentes não têm prazo total.

A regra completa está no manual:
[cap. 03](docs/manual-tecnico/03-demandas.md#demanda-aberta-pelo-awave-030),
[cap. 05](docs/manual-tecnico/05-pedido-de-construcao.md#recebimento-confirmar_recebimento_pedido),
[cap. 02](docs/manual-tecnico/02-acesso-e-seguranca.md#atores-de-integração-030) e
[cap. 06](docs/manual-tecnico/06-agentes-de-ia.md#rf-16-execução-dos-agentes).

### O que mudou na API

Não há rota, corpo, campo nem mensagem novos.

- Para agente (e `sistema`), a demanda do Awave não confirmada dá 404 em `GET /api/demandas/:id`, nas três listas
  `GET /api/demandas/:id/especificacoes`, `/pareceres-risco` e `/pacotes-decisao` e nos três `GET` por id de ESP, RSK
  e DEC. Ela fica fora de `GET /api/demandas` e de `GET /api/pacotes-decisao`, nos itens e no `total`.
- `POST /api/demandas/:id/especificacoes`, `/pareceres-risco` e `/pacotes-decisao` com token de agente, nessa demanda:
  404, antes do 409 de status final e do 429 do limite.
- `POST /api/pedidos-construcao/:decId/recebimento`: 409 com a mensagem de hash diferente para todo hash que não é o da
  última entrega.
- `POST /api/pedidos-construcao/:decId/entrega`: grava `pedido_entregue` sempre que o hash difere do da última entrega.
  A sequência X → Y → X grava três eventos, e repetir o mesmo hash não grava.
- 503 `indisponivel`: também quando o prazo total da transação de uma integração passa.

Referência no [manual, cap. 09](docs/manual-tecnico/09-referencia-api.md).

### O que mudou no código

- **Visibilidade para agente** (M-1, A-1 e M-c; `src/modules/demandas/confirmacao.ts`). `exigirVisivelPara` é o helper
  único: para agente e sistema, a demanda que aguarda confirmação lança o mesmo `nao_encontrado` do id inexistente. Ele
  é chamado em `lerDemandaPara`, nas seis rotas `GET` de ESP, RSK e DEC e nos três serviços de criação, logo depois de
  `travarDemanda` e antes de `recusarSeDemandaFinal` e do limite. A mesma regra em SQL é `condicaoVisivelAoAgente`, na
  listagem de demandas (`soVisiveisAoAgente`), e `demandaVisivelAoAgente`, na de DEC (`listarPacotesPara`, A-1). As
  duas regras fecham para autoria fora da lista (M-c), e um teste confere uma contra a outra.
- **Confirmação só de pessoa** (B-3 e M-d): `jaConfirmada` (`confirmacao.ts`) e `estadoDaConfirmacao`
  (`src/components/dados-da-confirmacao.ts`) só aceitam o evento com ator `pessoa`.
- **Worker** (M-5, A-3, M-a e M-b; `src/modules/agentes/`).
  - O passo "3a" novo de `executar.ts` acha a demanda pela chave da entrada (`demandaDaChave`, `entrada-agente.ts`). A
    execução cuja chave não acha, ou aponta outra demanda, ou nenhuma (fora o orquestrador), termina `falhou`, com o
    motivo `entrada_nao_encontrada`, sem chamar o provedor.
  - O passo "3c" passou a devolver a execução a `pendente`, sem job e sem contar a tentativa (`adiarAteConfirmacao`,
    `devolverAPendenteSemJob`), com o resultado novo `aguardando_confirmacao`. Grava o mesmo evento
    `agente_ignorado`/`sem_confirmacao` de antes. A decisão é conferida de novo sob a trava da demanda (M-a).
  - `confirmarDemanda` chama `dispararOuReenfileirar` (`gatilhos.ts`). Ele reenfileira a execução que esperava
    (`reenfileirarPendente`, que grava `atualizada_em`, M-b).
  - O batimento (`src/jobs/batimento.ts`) não reenfileira a pendente cuja demanda aguarda confirmação. Também não
    reenfileira a execução adiada cujo agente está desligado ou suspenso pelo teto (A-3).
- **Recebimento e entrega** (M-4; `src/modules/pedido-construcao/`). As duas operações abrem com a mesma trava
  consultiva, `travarPedido` (`pendentes.ts`), e o recebimento lê os hashes depois dela. `ultimoShaEntregue` decide o
  recebimento e a gravação da entrega.
- **Prazo total** (M-3 e A-2; `src/db/transacao.ts` e `src/modules/integracoes/tempo-limite.ts`):
  - `comTransacao` aceita `prazoMs`, que corre desde a espera por `pool.connect()`. Passou do prazo: lança
    `PrazoDaTransacaoEsgotado`, e a conexão que chegar tarde volta ao pool;
  - antes de cada instrução, o tempo-limite em vigor baixa até o que resta, por `set_config` com parâmetro;
  - `PRAZO_TOTAL_MS` (8 s e 12 s) e `prazoTotalDe` dão o prazo só para integração;
  - os `SET LOCAL` de antes (2 s de trava; 5 s por instrução, 10 s na entrega) continuam como piso. Eles rodam na
    abertura da transação, antes do restante (A-2);
  - `traduzirTempoEsgotado` leva o prazo esgotado ao 503. A classe entrou em `CLASSES_DO_PROJETO`. O pool não ganhou
    `connectionTimeoutMillis`, porque o prazo vale só para integração.
- **201 do Awave** (M-2; `src/modules/demandas/servico.ts`, `src/app/api/demandas/route.ts`). `criarDemanda` tem uma
  sobrecarga por tipo de ator. Para a integração, a vista de seis chaves sai de `obterDemandaDaIntegracao` dentro da
  transação com prazo, e nada é lido depois do COMMIT.
- **Script de token** (B-2; `scripts/criar-token-servico.ts`). `donoDosArgumentos` exige exatamente um entre `--agente`
  e `--integracao`. Sem nenhum ou com os dois, lança "Informe exatamente um entre --agente e --integracao.", e
  `executarCriarToken` decide o dono por `switch` com `never`. Não há caminho que saia com sucesso sem emitir.
- **e2e** (B-1): `e2e/integracoes.spec.ts` com `test.use({ trace: 'off' })`. O teste estático
  `test/estatico/trace-e2e.test.ts` reprova toda spec que mande credencial no cabeçalho sem desligar o trace.
- **Seed** (`scripts/seed-ficticio.ts`): a demanda do Awave encerrada no seed passou a ser achada pelo título da
  entrada, porque o 201 do Awave traz o título minimizado.
- **Testes:** 13 arquivos novos de regressão, cobrindo todos os achados, cada um visto falhando antes do código.
  - Mudaram de sentido, como mudança aprovada (IN-16), com a regra nova no lugar: `criacao-awave.test.ts` (CA-10.6),
    `executar-awave.test.ts`, `gatilhos-awave-qa.test.ts`, `executar.bordas.test.ts`, `origem.test.ts`,
    `origem-qa.test.ts` e `recebimento-qa.test.ts`.
  - Mudaram por inventário: `reduzir-erro.test.ts` e `projeto.test.ts`.
  - Nenhum teste foi apagado, pulado ou afrouxado.
- **Versão:** o `package.json` passou de 0.3.0 para 0.3.1.
- **Documentação:**
  - estas notas;
  - a versão no `README.md`, no manual técnico e no `docs/operacao/`;
  - no manual: cap. 01, 02, 03, 04, 05, 06, 08, 09 e 10, o índice e o glossário;
  - a limitação conhecida saiu das notas da 0.3.0 e do `tokens-de-integracao.md`;
  - as seções 1, 4, 5, 6 e 10 do `deploy.md` vieram da `05-devops-sre.md`.

### Verificações desta versão

- `pnpm test`: 6.485 de 6.485, em 306 arquivos (`04-correcao-engenheiro-backend.md`).
- `pnpm lint` e `pnpm typecheck` limpos.
- `pnpm test:e2e`, contra o build de produção: 276 passaram, 9 capturas puladas de propósito e nenhuma falha
  (`04-correcao-engenheiro-backend.md`; o mesmo na `04-qa-automacao.md`). Na homologação, 271 passaram
  (`05-devops-sre.md`).
- Revisão de código e de segurança (`04-maestro.md`): três altos (A-1 a A-3) e quatro médios (M-a a M-d), corrigidos
  no mesmo pedido. O reteste da `seguranca-aplicacao` (`04-seguranca-aplicacao.md`) não deixou crítico nem alto aberto.
- Imagem construída na homologação: 1,77 GB em disco e 440 MB de conteúdo, igual à da 0.3.0.
- Ensaio de rollback 0.3.1 → 0.3.0: `alteram_dado: false` e `volta_sem_restaurar: true`.
- `pnpm audit --prod` não rodou no pedido. O `pnpm-lock.yaml` é o da 0.3.0, e o job `dependencias` do CI do PR roda a
  auditoria.
- O CI do PR fica para a Parada 3.

### Pendências abertas

Para Fabiano:

- **Antes do merge** (`deploy.md`, seção 5, passo 1), confirmar quatro coisas:
  - os segredos `EASYPANEL_WEBHOOK_APP` e `EASYPANEL_WEBHOOK_WORKER` não existem no repositório;
  - o "Auto Deploy" está desligado no `app` e no `worker`;
  - as imagens da 0.2.0 estão rotuladas `:v0.2.0`;
  - o host faz `docker pull` da imagem privada do GHCR.
- **Publicação conjunta 0.2.0 → 0.3.1**, nesta ordem: backup antes, a `0007` num passo separado, Deploy do `worker` e
  depois do `app`, e conferência. Snapshot no hPanel: hoje ele congela a VPS e exige reboot manual. Depois disso:
  - emitir os tokens `awave` e `construir` e guardá-los ([tokens-de-integracao.md](docs/operacao/tokens-de-integracao.md));
  - ligar a busca em `pedidos/config/orquestrador.json`;
  - rodar a UAT da 0.3.0.
- **BR-3 (risco residual):** os ids das demandas são sequenciais. O agente pode perceber uma lacuna e deduzir que
  existe uma demanda escondida, sem ver o conteúdo dela. O aceite é de Fabiano, com a `gestao-riscos`.
- **Spec das integrações** (`docs/superpowers/specs/2026-11-11-ws-orquestrador-demandas-integracoes-design.md`): ainda
  descreve o comportamento da 0.3.0. Os trechos desatualizados são estes:
  - o RF-10 com o CA-10.6;
  - o RF-14 e o C09 (recebimento de qualquer hash entregue; um `pedido_entregue` por hash);
  - o ADR-26;
  - o ADR-28 e os "Tempos limite", sem o prazo total.

  Nenhum agente da cadeia curta edita a spec. A atualização fica com o maestro, na Parada 3. Vale o código, descrito no
  manual.

Para outras áreas:

- `devops-sre` (proposta para uma versão futura): o `deploy.yml` comparar `drizzle/` com o commit que está em produção,
  e não com o push anterior.
- `seguranca-aplicacao` e `tech-lead`, como dívida:
  - O-1: a opção `abertura` de `comTransacao` aceita qualquer função e roda fora do controle do prazo;
  - código 6: em transação com prazo, não usar `Promise.all`, porque cada instrução recebe o restante inteiro;
  - código 8: um `set_config` a mais por instrução abaixo do piso;
  - código 9: duplicação de `ultimoShaEntregue` com `shasEntregues`, e de `TEMPO_ESGOTADO`;
  - código 10: a regra de visibilidade é chamada à mão em cada rota e serviço, e o certo é centralizá-la.
- O-2 (funcional): um job que já está na fila quando o agente é desligado continua terminando `ignorada`/`desligado`.
  Isso vale também para a execução adiada que já tinha sido reenfileirada.
- O-3 (informativo): o adiamento no worker trava a demanda sem `lock_timeout`, e pode esperar uma edição de pessoa até
  o `statement_timeout` do pool.
- Não conferido: o `agentesEmAndamento` da T05 pode mostrar a execução que espera a confirmação como agente
  trabalhando.
- `qa-automacao`, para observar no CI:
  - dois testes de `src/db/transacao-prazo.test.ts` medem tempo real e podem oscilar. Se falharem, troque a medida por
    relógio injetado, sem alargar o limite;
  - `visibilidade-agente-0019.test.ts` depende da ordem dos testes dentro de um `describe`;
  - `reflow.spec.ts:57` e `reflow-t15-qa.spec.ts:105` estão perto do teto de 24 s.

Seguem abertas, sem mudança neste pedido, as pendências da 0.3.0, menos a limitação conhecida, que esta versão fecha.
Dos baixos da revisão da 0.3.0, esta versão fecha o B-1 a B-3; o B-4 a B-7 continuam. O B-7 permite que uma pessoa
grave à mão ESP, RSK e DEC numa demanda do Awave não confirmada.

## 0.3.0 — 2026-11-12

Melhoria do pedido `DEC-DEM-20261111-0016-v1` (cadeia completa, risco médio): **duas integrações internas com acesso
próprio e mínimo à API**, o Awave e o `/construir`. A opção aprovada por Fabiano, como CTO, em 11/11 foi a A: um tipo de
ator novo, `integracao`, fora dos agentes de IA. Base: a `main` da 0.2.0 (`a9fd9b8`, merge do PR #16). Spec:
`docs/superpowers/specs/2026-11-11-ws-orquestrador-demandas-integracoes-design.md`; plano, com 20 tarefas:
`docs/superpowers/plans/2026-11-11-ws-orquestrador-demandas-plano.md`.

Nenhum controle existente foi afrouxado. Pessoa e agentes de IA continuam com as mesmas permissões, os mesmos limites e
o mesmo comportamento. Os contratos que o Awave (`awave-agents`, commit 0ab8ced) e o `/construir`
(`buscar-pedidos.mjs`, commit dfedf16) já usam não mudaram. Não há processo, fila, job, pacote nem variável de
ambiente nova. **Há uma migration, a `0007`, só aditiva**: a primeira desde que o sistema entrou no ar.

Ainda não foi publicada. O merge, a publicação e os tokens de produção são de Fabiano. Desde a 0.3.1, a 0.3.0 não se
publica sozinha: entra na produção junto com a 0.3.1, pela "Publicação conjunta 0.2.0 → 0.3.1" do
`docs/operacao/deploy.md`, seção 5 (backup antes, migration num passo separado, Deploy do `worker` e depois do `app`).
A volta para a 0.2.0 **exige restaurar esse backup** (seção 6).

### O que muda para quem usa

- **O Awave abre demanda pela API.** Quando o dono aprova em `/aprovacoes` do Awave, a demanda nasce no Orquestrador:
  - como rascunho, com status Nova, solicitante "Awave" e origem "Awave", seja qual for o solicitante enviado;
  - **sem nenhum agente de IA trabalhando nela**, mesmo com o agente de insumo técnico ligado. O texto vem de fora e só
    vai a um modelo de IA depois que uma pessoa confirma;
  - no máximo 10 por hora. A 11ª recebe "Limite de 10 demandas por hora do Awave atingido. Tente de novo mais tarde.".
    Pessoa e agentes seguem com 30;
  - o Awave lê de volta só as demandas que ele criou, e só seis campos: id, título, tipo, status, criação e
    atualização. Ele não lista a fila e não lê ESP, RSK, DEC, histórico, texto recebido, configuração nem teto.
- **Confirmação da demanda do Awave (T05).** A demanda do Awave mostra o selo "Aguardando confirmação" e a seção
  "Confirmação do Awave", com o botão **"Confirmar demanda"**:
  - qualquer pessoa com 2FA confirma, sem diálogo. A consequência está escrita acima do botão;
  - ao confirmar, a demanda segue o fluxo de qualquer outra: com o agente de insumo técnico ligado, ele começa a
    especificação;
  - depois, a seção diz "Confirmada por <pessoa> em <data e hora>.";
  - para não seguir com a demanda, não confirme: use "Mudar status" e escolha Encerrada;
  - o cartão "Próxima ação" ganhou a linha "Confirmar a demanda aberta pelo Awave.", com o link "Ir para a
    confirmação".
- **Origem da demanda na fila (T03) e no detalhe (T05).** Cada demanda mostra a origem, Pessoa, Agente de IA ou Awave,
  na segunda linha do título (tabela), num item do cartão (celular) e nos Dados do detalhe. O filtro novo "Origem" fica
  entre Tipo e Linha de serviço, e os contadores respeitam esse filtro. As demandas de antes aparecem com origem
  "Pessoa" ou "Agente de IA".
- **O `/construir` busca o pedido sozinho (CA-F-01).** Com a busca automática ligada, o `/construir` pega o Pedido de
  Construção gerado no painel na busca seguinte (a cada 5 minutos), com os mesmos bytes da geração, e confirma o
  recebimento. A T11 passa a mostrar **"Recebido pelo /construir em <data e hora>."** no cabeçalho. Com a busca
  desligada, vale a cópia manual de antes. Nenhum dos dois muda o status da demanda.
- **Histórico.** Os atos das integrações aparecem com o nome e o prefixo do token, como "Awave (prefixo …)" ou
  "/construir (prefixo …)", e há textos novos: "Confirmou a demanda aberta pelo Awave", "Buscou o Pedido de Construção
  de <DEC-id>" e "Confirmou o recebimento do Pedido de Construção de <DEC-id>". Nenhum mostra token, hash nem SHA-256.
- **A tela "Agentes e teto" não muda.** O Awave e o `/construir` não são agentes de IA: não têm interruptor, não contam
  no teto e não gravam uso de IA.

A regra completa está no manual: [cap. 02](docs/manual-tecnico/02-acesso-e-seguranca.md#atores-de-integração-030),
[cap. 03](docs/manual-tecnico/03-demandas.md#demanda-aberta-pelo-awave-030),
[cap. 05](docs/manual-tecnico/05-pedido-de-construcao.md#entrega-ao-construir-030) e
[cap. 08](docs/manual-tecnico/08-painel.md).

### O que mudou na API

- `POST /api/demandas` e `GET /api/demandas/:id` aceitam o token da integração `awave`. O contrato do Awave não mudou:
  Bearer, sem `Origin`, 201 com um id `DEM-AAAAMMDD-NNNN`. Do corpo, o servidor aproveita só título, tipo, papel do
  solicitante, descrição e contexto; o resto é descartado, sem 400.
- `GET /api/demandas` ganhou o filtro `origem` (`pessoa`, `agente`, `awave`) e a chave `origem` em cada item.
- Três rotas novas, só para a integração `construir`:
  - `GET /api/pedidos-construcao/pendentes` → `{ itens: [{ decId }] }`;
  - `POST /api/pedidos-construcao/:decId/entrega` → o JSON do pedido, igual byte a byte ao da geração;
  - `POST /api/pedidos-construcao/:decId/recebimento` com `{ sha256 }` → 204, ou 409 se o hash não confere.
- Pedido com `Authorization: Bearer` e sem `Origin` continua aceito, também pela rede interna do Easypanel.
- Código de erro reaproveitado: 503 `indisponivel` quando a transação de uma integração passa do tempo limite, com
  "O Orquestrador não concluiu o pedido a tempo e nada foi gravado. Tente de novo em alguns minutos.".

Referência completa no [manual, cap. 09](docs/manual-tecnico/09-referencia-api.md).

### O que mudou no código

- **Ator e token** (ADR-20, ADR-21): `Ator` ganhou o tipo `integracao`, com a lista fechada `INTEGRACOES = ['awave',
  'construir']` em `src/db/schema/acesso.ts`. O token de integração fica na mesma tabela `token_servico`, com o mesmo
  formato e o mesmo hash do token de agente; a linha tem um dono só, agente ou integração.
- **Matriz** (ADR-22): cada linha ganhou a lista `integracoes`, vazia por padrão. Abrem só cinco pares: `awave` em
  `criar_demanda` e `ler_demanda`, e `construir` nas três ações novas. Entraram também `confirmar_demanda` (pessoa) e
  as três do `/construir`: são 23 ações. Todo ponto que decide pelo tipo de ator virou `switch` exaustivo.
- **Demanda do Awave** (ADR-23 a ADR-25): `criarDemanda` com lista de permissão de campos e sem disparo; leitura por
  consulta própria, com a autoria no `WHERE` (`obterDemandaDaIntegracao`); confirmação em `confirmar.ts`, pela Server
  Action `confirmarDemandaNoPainel`. O gatilho dos agentes e o worker (passo novo, motivo `sem_confirmacao`) conferem a
  confirmação antes de qualquer chamada ao provedor.
- **Entrega ao `/construir`** (ADR-26, ADR-27): a conferência e a montagem do pedido saíram de `gerar.ts` para
  `conferir.ts`, que a geração e a entrega chamam. O estado (pendente, entregue, recebido) sai dos eventos
  `pedido_gerado`, `pedido_entregue` e `pedido_recebido`, sem coluna nova.
- **Tempo limite** (ADR-28, `src/modules/integracoes/tempo-limite.ts`): só nas transações de integração, abaixo do
  corte do cliente.
- **Migration `0007`** (`drizzle/0007_greedy_wendigo.sql`), gerada e só aditiva: `token_servico.agente` passa a
  anulável, coluna nova `token_servico.integracao`, CHECK de autoria e de ator de integração em `demanda` e `evento`, e
  o índice `evento_acao_entidade_idx`. Nenhuma linha muda (`alteram_dado: false`), nenhum `GRANT` novo.
- **Scripts:** `criar-token-servico.ts` aceita `--integracao awave|construir`, exclusivo com `--agente`. O
  `revogar-token-servico.ts` revoga os dois tipos pelo prefixo, sem mudança de uso.
- **Seed fictício:** cinco demandas novas, 28 no total: três do Awave e duas com Pedido de Construção gerado, uma a
  buscar e uma já recebida. O seed não cria token.
- **Testes:** pares exatos da matriz, matriz × todas as rotas com os dois tokens, piso de asserções ampliado aos testes
  de segurança, sentinelas no histórico, no log e no Sentry das integrações, 404 idêntico, concorrência do limite e da
  confirmação, bytes da entrega iguais aos da geração, e2e das integrações contra o build de produção (com tokens
  emitidos num banco descartável, fora do repositório) e axe sem violação nas telas tocadas, nas duas larguras.
- **Versão:** o `package.json` passou de 0.2.0 para 0.3.0.
- **Documentação:** estas notas, o `README.md`, o manual técnico (índice, glossário e cap. 01, 02, 03, 05, 06, 08, 09 e
  10) e o `docs/operacao/tokens-de-integracao.md`, novo, com emissão, guarda, troca e revogação dos dois tokens. As
  seções 4, 5, 6 e 10 do `docs/operacao/deploy.md` vieram da `09-devops-sre.md`.

### O que ficou fora desta versão

Pela spec (seção 6), não entraram:

- o Awave alterar, cancelar, comentar ou listar demandas, e aviso de volta ao Awave;
- o andamento visível para o cliente final (E01);
- ligar os agentes de IA do Orquestrador;
- o `/construir` ler demanda, ESP, RSK ou DEC, ou gerar pedido;
- mudar o status da demanda na entrega ou no recebimento;
- tela para emitir ou revogar token;
- corte por data na lista de pendentes e limite de taxa nas três rotas do `/construir`;
- "Aguardando confirmação" na fila e aviso à pessoa quando chega demanda do Awave;
- rede própria do Easypanel para o Orquestrador e o Awave.

### Verificações desta versão

- `pnpm test`: 6.381 de 6.381, em 293 arquivos (`06-T20-qa-automacao.md`).
- `pnpm lint` e `pnpm typecheck` limpos.
- `pnpm test:e2e`, contra o build de produção e com `retries: 0`: verde em três execuções seguidas, com 273 passando e
  as 9 capturas puladas (`06-T20-engenheiro-frontend.md`); 276 passaram na conferência da `qa-automacao`. Na
  homologação, 271 passaram (`09-devops-sre.md`); ali os testes de API das integrações pulam, por falta de token.
- Revisão de código e de segurança (`08-maestro.md`): nenhum achado crítico nem alto; cinco médios e sete baixos.
  `pnpm audit --prod`: as mesmas 5 moderadas transitivas de antes, nenhuma alta nem crítica.
- Imagem construída na homologação: 1,77 GB em disco e 440 MB de conteúdo.
- Ensaio de rollback (`construir.mjs ensaiar-rollback`): `alteram_dado: false` e **`volta_sem_restaurar: false`**. A
  0.2.0 só volta com o backup restaurado.
- O CI do PR fica para a Parada 3.

### Pendências abertas

Para Fabiano:

- **Publicação** (`deploy.md`, seção 5): antes do merge, conferir que o "Auto Deploy" está desligado no `app` e no
  `worker` (com a origem GitHub, o merge publicaria a 0.3.0 sem a migration), rotular as imagens em uso como `:v0.2.0`
  e conferir que o host lê a imagem privada do GHCR. Snapshot no hPanel: hoje ele congela a VPS e exige reboot manual,
  então decida antes se tira ou fica só com o backup.
- **Tokens:** só com a 0.3.1 no ar, que corrige os cinco médios da revisão (ver a 0.3.1, acima). Depois dela: emitir
  os tokens `awave` e `construir`, guardá-los ([tokens-de-integracao.md](docs/operacao/tokens-de-integracao.md)),
  ligar a busca em `pedidos/config/orquestrador.json` e rodar o teste ponta a ponta pela rede interna.
- **UAT:** o roteiro de 16 passos da `07-qa-funcional.md`, seção 7, em produção, logo depois do deploy e antes do uso
  normal das integrações, só com dado fictício e sem a palavra "Awave" no título.
- **QF-0016-01 (baixa):** a palavra "Awave" vira "[nome removido]" no título e no contexto que o Awave lê de volta e
  que os agentes recebem, porque o solicitante gravado é "Awave" e a minimização troca o nome do solicitante. O painel
  mostra o original. Aceitar assim, ou abrir pedido próprio para tirar os nomes das integrações da minimização?
- **P-04:** o aceite dos riscos residuais (duplicata quando o 201 se perde; token do Awave sem TLS na rede interna;
  token do `/construir` legível pelo usuário `deploy`; o pedido entra na fila do `/construir` sem a cópia manual) foi
  dado em 11/11. Falta o registro com a `gestao-riscos`.
- **V-01 e V-02** (`buscar-pedidos.mjs` contra a homologação, com um pedido fictício) e as medidas de tempo dos RNF-01
  e RNF-02 não rodaram na 09: pedem subir a homologação e emitir token dentro dela. O e2e local cobre o contrato; o
  maestro decide se rodam antes do PR.

Para outras áreas:

- `juridico-contratos`: confirmar que o texto escrito pelo Awave fica com a retenção da demanda (status final + 5
  anos), sem o expurgo de 90 dias do texto colado.
- `seguranca-informacao`: pela rede interna do Easypanel, outro contêiner chega ao app sem o Traefik; avaliar rede
  própria para o Orquestrador e o Awave.
- `desenvolvimento-produto`: o título de demanda do Awave não deve levar nome de pessoa (registrado no manual, cap.
  03); e a sugestão de marcar "Aguardando confirmação" na fila.
- Quem cuida do `padrao-tecnico.md` da estruturaAutonoma: atualizar as versões da stack para as do ADR-29.

Dívida registrada:

- sete achados baixos da revisão (`08-maestro.md`, B-1 a B-7): limpeza de testes e de scripts, duplicação de código e
  consultas a mais. Nenhum muda o comportamento para quem usa;
- QF-0016-02: o resumo do DEC "pedido já recebido" no seed fala em "duas aprovações" num DEC só do CTO (só
  homologação);
- QF-0016-03: o teste de tempo `src/modules/dados-pessoais/minimizar.test.ts:642` é instável na suíte inteira; vai para
  `qualidade` e `tech-lead`;
- as capturas do cap. 08 continuam as da 0.2.0 e não mostram a origem, a confirmação nem o recebimento;
- herdadas: tirar o `--prod` do `pnpm audit` no CI e as 5 moderadas transitivas.

## 0.2.0 — 2026-11-11

Melhoria do pedido `DEC-DEM-20261110-0015-v1` (cadeia completa, risco médio): **o novo visual do painel**. A base de
todas as telas é a proposta A ("Mesa de controle"), e a tela de decisão no celular segue a proposta C (C2), como
Fabiano escolheu em 10/11. Base: a `main` da 0.1.13 (`198e97d`, merge do PR #15). Spec:
`docs/superpowers/specs/2026-11-10-ws-orquestrador-demandas-novo-visual-design.md`; plano, com 17 tarefas:
`docs/superpowers/plans/2026-11-10-ws-orquestrador-demandas-plano.md`.

**Só a camada visual muda.** Nenhuma rota da API, Server Action, esquema, migration, papel, permissão ou regra de
negócio mudou, e nenhum controle foi afrouxado: 2FA, papéis, dupla aprovação, revisão de rascunhos, CSP, C-10, C-13,
C-21, C-23, C-28, A-03 e C-36 seguem como na 0.1.13. Não há migration, coluna, status nem variável de ambiente nova.
Não mudaram `src/db/`, `drizzle/`, `src/proxy.ts`, `next.config.ts`, `.github/`, `Dockerfile`, `.env.example` nem os
nove arquivos `'use server'`.

Ainda não foi publicada: o merge, a publicação e a configuração no Easypanel são de Fabiano. A 0.1.13 está no ar desde
10/11, então a 0.2.0 é a primeira versão que entra por cima de uma produção em uso. A volta é o caminho A, só com a
troca de imagem para a `v0.1.13` (`docs/operacao/deploy.md`, seção 6). Antes de publicar, cadastre no Easypanel a
credencial de leitura do GHCR: sem ela, a volta não é rápida.

### O que muda para quem usa

- **A identidade da WS em todo o painel.** Cores do manual de marca (Marinho, Azul de ação, Azul de texto, Tinta,
  Superfície e Azul névoa) e as fontes Noto Sans e Noto Sans Mono. Ids, números dos contadores e etiquetas usam a Mono.
  As fontes vêm do próprio painel, sem nenhuma chamada a outro domínio.
- **Menu lateral, a partir de 768 px.** Fica à esquerda, em marinho, com a marca "WS Orquestrador de Demandas", os
  itens Demandas, Nova demanda e Agentes e teto, a conta (`<Nome> (<Papel>)`) e "Sair". O item da tela atual é marcado
  por fundo, barra e negrito, e não só pela cor.
- **Gaveta, no celular.** Abaixo de 768 px, o menu vira uma barra no topo com o botão "Menu". A gaveta abre com o foco
  em "Fechar menu" e fecha por Esc, por "Fechar menu", por um toque fora dela ou pelo item da tela atual. A página atrás
  não rola enquanto ela está aberta.
- **Fila (T03).**
  - No topo, os contadores "Todas" e um por status, cada um com o total. Clicar num contador filtra a fila por aquele
    status. O filtro vai para o endereço e mantém o tipo e a linha de serviço. Clicar de novo no contador marcado volta
    para "Todas".
  - O seletor de Status saiu dos filtros, porque os contadores fazem esse papel. Tipo e Linha de serviço continuam e
    só se aplicam pelo botão "Filtrar".
  - A tabela tem as colunas Id, Título, Tipo, Status, Etapas, Urgência, Linha de serviço e Idade. Etapas mostra ESP, RSK
    e DEC, cheias quando a demanda tem ao menos uma versão. A coluna "Criada em" virou **"Idade"** ("Hoje", "1 dia",
    "N dias"), com a data de criação embaixo.
  - No celular, a tabela vira uma lista de cartões, e Tipo e Linha de serviço ficam em "Mais filtros".
  - Se a contagem falhar, os contadores ficam sem número e continuam filtrando, com o aviso "Não foi possível contar
    as demandas por status. Os filtros por status continuam funcionando."
- **Demanda (T05).**
  - A barra das cinco etapas (Demanda, Especificação, Parecer de risco, Decisão e Pedido de Construção) mostra o estado
    de cada uma em texto e marca a etapa atual.
  - O cartão **"Próxima ação"** diz o que falta, quem age e leva à tela certa. Ele só informa: não libera nem esconde
    nada.
  - Entrou o botão "Mudar status" no cabeçalho. O histórico continua completo.
  - A partir de 1200 px, a tela tem duas colunas: Próxima ação e Histórico ficam à direita.
- **Decisão (T11).**
  - O rádio "Decisão" e o botão "Registrar decisão" deram lugar a três botões: **"Aprovar a opção X"** ("Aprovar"
    enquanto nenhuma opção está marcada), **"Devolver"** e **"Arquivar"**. A consequência fica escrita sob os botões:
    "Devolver: a demanda volta para Em análise." e "Arquivar: a demanda vai para Encerrada.".
  - **Nenhuma opção vem marcada.** A recomendação aparece em texto, antes das opções.
  - O documento assinado aparece desde o início, quando a aprovação o exige, com os rótulos "(obrigatório para
    aprovar)". O cabeçalho ganhou a linha "Repositório destino".
  - O diálogo de confirmação, os campos e as validações são os mesmos de antes.
  - Com o pacote desatualizado, "Aprovar" fica indisponível, explicado ("Indisponível: pacote desatualizado.") e não
    envia nada. "Devolver" e "Arquivar" continuam.
  - **No celular**, a tela segue a C2: "‹ Voltar para a demanda" no topo e os três botões num rodapé fixo. O detalhe das
    opções, os critérios de aceite e a definição de pronto ficam em "Ver vantagens, desvantagens e a revisão do pacote".
    Sistema alvo, repositório destino, níveis de risco, nível de aprovação, selos e alertas ficam sempre à vista.
- **Entrar, 2FA, Sem permissão, erro e 404.** Ganharam a marca e as cores, sem menu. O fluxo não mudou, e o QR da 2FA
  continua preto sobre branco.
- **Demais telas** (Nova demanda, Editar, Nova ESP, Novo RSK, Novo DEC, Ver ESP ou RSK, Agentes e teto). Agora as
  seções aparecem em cartões, com as cores novas. Os campos, a ordem, os textos de regra e as validações não mudaram.

As telas estão no [manual, cap. 08](docs/manual-tecnico/08-painel.md), com nove capturas feitas com dados fictícios.

### O que mudou no código

- **Tokens** (`src/app/globals.css`): cores, famílias, raios, alturas fixas e foco ficam só no `@theme`. O único
  hexadecimal fora dele é o do QR da T02 (`AssistenteDoisFatores.tsx`). O foco tem 2 px, em `acao-escura` no fundo
  claro e em branco no marinho. Os nomes antigos de cor (`texto`, `primaria`, `borda`…) saíram (T16), e
  `test/estatico/classes-antigas.test.ts` impede a volta deles.
- **Fontes** (`src/app/fontes.ts`, ADR-13): `next/font/local` com seis `woff2` do subconjunto `latin` dos pacotes
  `@fontsource/noto-sans` e `@fontsource/noto-sans-mono`. Os dois pacotes estão em `devDependencies`, com a versão
  exata 5.3.0. O `next build` copia os arquivos para `/_next/static/media`, a CSP não ganhou domínio, e nada é
  buscado na rede no build. O ADR-13 registra o desvio do padrão técnico. Por isso, o `next build` precisa das
  `devDependencies` instaladas.
- **Casca** (`src/components/casca/`, `src/components/marca/MarcaWs.tsx`). O `CabecalhoPainel.tsx` foi reescrito como
  o `header` da casca. A gaveta é um `<dialog>` nativo aberto com `showModal()`, e a volta do Tab é feita à mão
  (`GavetaMenu.tsx`, `foco.ts`). `MolduraPublica.tsx` é a moldura das telas sem login. A casca não decide acesso:
  nome e papel chegam do servidor, e o "Sair" é o de antes (`BotaoSair.tsx`).
- **Duas leituras novas, só `SELECT`**, em `src/modules/demandas/resumo-da-fila.ts` (ADR-16).
  `contarDemandasPorStatus` conta por status com o tipo e a linha da URL. `etapasDasDemandas` diz se cada demanda da
  página tem ESP, RSK e DEC, com um `exists` por tabela.
  - Só a página da T03 as chama, por `leituras-da-fila.ts`, depois de `exigirPessoaNaPagina` e de
    `autorizar(pessoa, 'listar_demandas')`. Devolvem só números e booleanos.
  - Uma carga de `/demandas` passou de 2 para 4 consultas, número fixo.
  - Se a contagem falha, o log é `painel_contadores_falhou`, sem filtro nem SQL.
  - `listarDemandas`, `DemandaResumo` e `GET /api/demandas` não mudaram.
- **T05:** a página passou a ler também o DEC mais novo, por `obterPacoteDecisao` (leitura que já existia), depois de
  `autorizar(pessoa, 'ler_pacote_decisao')`. A barra e a "Próxima ação" são funções puras
  (`etapasDaDemanda` e `proximaAcao`, `src/components/dados-das-etapas.ts`, ADR-17), chamadas só pela página.
- **T11** (`FormularioDecisao.tsx`, ADR-18): um formulário com três botões de envio.
  - O botão ativado (`submitter`) define a decisão. O mesmo valor vai ao diálogo e à Server Action
    `registrarDecisaoNoPainel`, que não mudou.
  - O Enter num campo de texto aciona o botão principal, que passa pela validação e pelo diálogo.
  - Os campos digitados não têm `name`, e o rodapé do celular é só CSS.
- **Superfícies congeladas** (CV-01): `git diff 198e97d` sai vazio em API, banco, migrations, acesso, proxy, worker,
  jobs, agentes, autenticação, QR e nos nove `'use server'`. Única exceção, aceita na revisão da T17: o teste
  `src/app/api/saude/route-qa.test.ts`, com 5 linhas a mais e nenhuma removida. A rota não mudou.
- **Testes:**
  - a fixture automática de `e2e/apoio.ts` (`e2e/vigia.ts`) reprova qualquer e2e com requisição a outra origem ou
    violação de CSP;
  - testes estáticos de recurso externo, de cor só por token, de fontes, de contraste dos tokens
    (`contraste-tokens.test.ts`) e o piso de asserções por arquivo (`piso-de-assercoes.test.ts`);
  - axe sem violação de T01 a T12 em 1280 × 720 e em 390 × 844 (`e2e/axe-todas.spec.ts`), também com a gaveta aberta;
  - e2e novos da casca, dos contadores, da T05, dos três botões, da decisão em 390 px (com a aprovação), das molduras
    públicas, das fontes, do reflow em 320 px e do alvo de toque;
  - os testes que já existiam mudaram só seletor, texto ou passo equivalente.
- **Seed** (`scripts/seed-ficticio.ts`): oito demandas fictícias novas para os e2e (`TITULOS_DO_E2E`), 23 no total.
- **Capturas:** nove PNG em `docs/manual-tecnico/capturas/`, gravadas por `e2e/capturas.spec.ts` só em loopback e
  fora do CI, com o seed fictício e sem a T02.
- **Versão:** o `package.json` passou de 0.1.13 para 0.2.0.
- **Documentação:**
  - estas notas, o `README.md` e o manual técnico: cap. 08 reescrito, com as capturas; cap. 01 com as fontes, o
    módulo e os ADR-13 a ADR-19; cap. 03 com as leituras da fila; o índice e o glossário;
  - no `docs/operacao/deploy.md`, a versão e o estado da produção em 10/11. As seções 4, 6 e 10 vieram da
    `09-devops-sre.md`.

### O que ficou fora desta versão

Pela spec (seção 6), não entraram:

- a busca por título ou id na fila, porque pede parâmetro novo na API;
- o item "Decisões pendentes" no menu, coberto pelo contador "Pronta para decisão";
- os subtítulos dos contadores do mockup ("1 rascunho de agente", "mais antiga: 3 dias");
- o "Ver histórico completo", porque a T05 mostra o histórico inteiro;
- o selo "Recomendada" e a opção recomendada marcada (P-01);
- a caixa de decisões da proposta C (C1) e o resto das propostas B e C;
- o modo escuro e o e-mail E01;
- o monograma "W." e qualquer arquivo de logotipo;
- o índice novo para a contagem, só se o `engenheiro-performance` medir necessidade;
- a imagem de produção só com dependências de produção;
- a revisão dos textos pendentes do cap. 08.

### Verificações desta versão

- `pnpm test`: 5.230 de 5.230, em 233 arquivos (`06-T17-tech-lead.md`).
- `pnpm lint` e `pnpm typecheck` limpos.
- `pnpm test:e2e`, contra o build de produção e com `retries: 0`: 249 passaram e as 9 capturas foram puladas, em três
  execuções seguidas (`06-T17-engenheiro-frontend.md`). Na homologação, 249 passaram de novo (`09-devops-sre.md`).
- Revisão de código e de segurança (`08-maestro.md`): nenhum achado crítico nem alto. Ficaram quatro médios e sete
  baixos, listados abaixo. `pnpm audit --audit-level high`, com e sem `--prod`: 5 moderadas transitivas, as de antes
  do pedido, e nenhuma alta.
- Imagem construída na homologação: 1,76 GB em disco e 438 MB de conteúdo.
- Ensaio de rollback (`construir.mjs ensaiar-rollback`): `alteram_dado: false` e `volta_sem_restaurar: true`.
- O CI do PR fica para a Parada 3.

### Pendências abertas

Para Fabiano:

- **UAT:** o roteiro de 11 passos da `07-qa-funcional.md`, seção 7, em homologação e nunca em produção, com o Chrome
  em pt-BR e um iPhone com Safari. Os e2e rodam só no Chromium. O teclado virtual sobre o rodapé fixo, a área segura,
  o `<dialog>` e o `:has()` no Safari do iOS só se conferem na UAT.
- **P-01:** quer a opção recomendada marcada, ou com o selo "Recomendada", na T11? Hoje nenhuma vem marcada. Mudar
  pede campo novo no DEC (migration), e a `seguranca-aplicacao` é contra marcar por padrão.
- **QF-0015-01 (baixa):** em 1280 px, a coluna "Idade" da fila aparece cortada e só aparece rolando a tabela. O id e o
  selo "Pronta para decisão" quebram em três linhas. Fabiano decide se aceita assim nesta versão.
- **Publicação:** só com a aprovação de Fabiano, depois do PR com CI verde. Antes, cadastrar a credencial de leitura
  do GHCR e conferir que a tag `198e97db928256fc301071f1bca9966a4de6bed4` existe em Packages. Os segredos de webhook
  (P16) só entram depois. No painel, confira que o "Auto Deploy" está desligado nos serviços `app` e `worker` do
  `orquestrador` (`09-devops-sre.md`).

Médios da revisão (`08-maestro.md`), para demanda própria ou decisão de Fabiano:

- **R-01:** a fila marca ESP, RSK e DEC como feitas com qualquer versão, e a barra da T05 só marca a Decisão feita
  quando aprovada (`resumo-da-fila.ts:37`). É o que o RF-06 aprovado manda. A proposta é ajustar o texto ("DEC
  registrada") ou a regra.
- **R-02:** `conferir()` e `opcaoAprovada()` (`src/components/dados-das-etapas.ts:62`) lançam erro com dado
  inconsistente, como um DEC aprovado sem opção. A T05 cai inteira, quando só a barra e a Próxima ação deveriam recuar.
- **R-03:** a gaveta (`GavetaMenu.tsx:112`) só fecha pelos próprios controles. Com o gesto de voltar do celular, o
  `<dialog>` fica aberto e a página não rola. Sugestão: fechar quando o endereço mudar.
- **R-04 (QF-0015-04, já existia na `main`):** com o limite de 10 por minuto por IP estourado, o "Sair" recebe 429, a
  tela vai a `/entrar` e a sessão continua válida. A correção mexe em `auth.ts`, congelado neste pedido.

Baixos da revisão:

- **R-05:** o Enter num campo envia pelo "Aprovar". É o desenho da 03, e o diálogo abre com o foco no cabeçalho, não
  em "Confirmar".
- **R-06:** sem JavaScript, o formulário dos contadores perde o `limit` (`ContadoresDaFila.tsx:93`). A 07 registrou
  ainda que, sem script, os contadores não filtram (EX-06). A decisão sobre o suporte sem script está com o
  `tech-lead`.
- **R-07:** a T05 lê a vista inteira do DEC só para a barra (`demandas/[id]/page.tsx:365`).
- **R-08:** a contagem roda a cada navegação da fila e repete à mão o filtro da lista (`resumo-da-fila.ts:18`).
- **R-09:** código morto do formulário antigo em `src/components/dados-da-decisao.ts:184` (`opcoesDaDecisao`,
  `legendaDecisao`, `statusDecisao`). As constantes de texto do rádio "Decisão" e do botão "Registrar decisão" seguem
  no arquivo, sem uso na T11.
- **R-10:** constantes de desenho (`CLASSE_DA_ETIQUETA`, `COR_DA_URGENCIA`, `COR_DO_PONTO`) em arquivo de rota,
  repetidas no `Selo`.
- **R-11:** a vigia de origem não acusa `data:` nem `blob:`, hoje barrados pela CSP. O teste de recurso externo não pega
  `//cdn`, `iframe`, `srcSet` nem `remotePatterns`. O teste de controle bidi não varre `.md`, `.json`, `.jsonl`,
  `.yaml` nem `.mjs`.

Registradas nas outras etapas:

- **QF-0015-02 (baixa):** "N demandas encontradas." aparece acima do título do resultado, e não ao lado. Vai para a
  `ux-ui-design`.
- **QF-0015-03 (documentação):** na captura da T11 no computador, a data da assinatura aparece como "mm/dd/yyyy". O
  campo é o nativo do navegador, igual ao da 0.1.13, e o Chromium dos testes mostra o formato americano. No Chrome em
  pt-BR, o campo mostra "dd/mm/aaaa". O `playwright.config.ts` já usa `locale: 'pt-BR'`, então a troca de formato
  pedida pela 07 precisa de outro ajuste. Fica com a `qa-automacao`.
- **Tempo de testes longos:** `e2e/decisao.spec.ts:148` levou de 11,2 s a 23,4 s, perto do limite de 30 s. Houve duas
  falhas intermitentes numa rodada da 06-T17-testes (`axe-todas.spec.ts:229`, "socket hang up", e `:267`). Na
  homologação, a suíte passou numa rodada só. A duração de cada teste se lê no log do job `e2e` do CI. Acima de 24 s,
  o teste volta ao `engenheiro-frontend` para ser dividido, sem subir `timeout` nem `retries`.
- **M1 (dívida de teste):** `h3ForaDaEscala` repete `h2ForaDaEscala` em `test/estatico/tipografia-h2.test.ts`.
- **Pipeline:** tirar o `--prod` do `pnpm audit` do `ci.yml`, porque a imagem leva as `devDependencies`. A auditoria
  sem `--prod` de 11/11 saiu sem alta nem crítica (`deploy.md`, seção 10).
- **Marca:** o bloco "WS" da marca precisa ser conferido pelo `marketing-comunicacao` contra o manual de marca, §1.1,
  §2 e §2.8. Se for vetado, a troca é só no `MarcaWs`. O comprovante de licença da marca (L-09) segue aberto. A
  licença das fontes (OFL 1.1) vem no pacote.
- **Textos do cap. 08** para a `ux-ui-design`: os pendentes de antes (QF-01 a QF-04, D-01 a D-06, o 409 em status
  final e os textos da 0.1.10 à 0.1.13) não mudaram, salvo o que o novo arranjo trocou.
- **Backlog:** o `next` 16.4.1 continua sem ADR de troca de linha. As 5 moderadas transitivas continuam.

Seguem abertas, sem mudança neste pedido: as pendências da 0.1.13 (S-02 a S-04, os textos e os três avisos da T11, a
observação de `opcoesDeStatus` e a atualização da spec do sistema) e as que ela herdou.

## 0.1.13 — 2026-11-10

Correção do pedido `DEC-DEM-20261104-0014-v1` (cadeia curta, tipo bug): o E5 do pedido 0013, pela opção (b) do
`tech-lead`, decidida por Fabiano em 04/11. **O DEC aprovado mais novo da demanda substitui o anterior**, e só ele gera
o Pedido de Construção. Base: a `main` da 0.1.12 (`89eca46`, merge do PR #14). Ainda não foi publicada: o merge, a
publicação e a configuração no Easypanel são de Fabiano. A regra da primeira publicação não muda: exige a 0.1.8 ou
posterior na `main`, e a 0.1.13 a cumpre (`docs/operacao/deploy.md`, seção 4).

Até a 0.1.12, a A-02 recusava a aprovação de qualquer DEC numa demanda que já tinha um DEC aprovado (409 "outro pacote
desta demanda já está aprovado."). Uma recusa do Pedido de Construção por nome de pessoa, inclusive a falsa (`Santos`
cidade, `Rosa` ou `Campos` no começo da frase), ou qualquer correção de ESP, RSK, título, descrição ou opção depois da
aprovação, não tinha saída dentro da demanda: a única saída era encerrá-la e abrir outra, refazendo ESP, RSK e DEC.

Não há migration nova, coluna nova, status novo, dependência nova nem variável de ambiente nova. Não mudaram
`src/db/`, `drizzle/`, `.github/`, `Dockerfile`, `.env.example` nem o lockfile. Mudaram `scripts/seed-ficticio.ts` (uma
demanda fictícia para o e2e), `e2e/decisao.spec.ts` e `e2e/pedido-construcao.spec.ts`.

### O que mudou

- **A aprovação do DEC mais novo substitui o aprovado anterior** (`src/modules/pacotes-decisao/decidir.ts`).
  - Saíram `temOutroAprovado` e a mensagem `MENSAGENS_DECISAO.outroAprovado`. A regra "só o DEC mais novo se decide"
    (A-01) continua.
  - A substituição acontece quando a decisão `aprovada` é gravada: no nível `cto`, na aprovação; no nível
    `cto_e_administradora`, na segunda aprovação. A primeira aprovação da dupla não substitui nada.
  - Valem todas as regras de antes: 2FA, matriz, P1-a, P1-b, mesma opção, documento da administradora, revisão de
    rascunho, desatualizado, A-01 e status final (M-08). A aprovação que substitui não muda o status da demanda (P1-d).
  - O helper `fecharAprovacao`, usado pelos dois níveis, lê o aprovado vigente sob a trava da demanda e antes do insert
    em `decisao` (C-13).
- **Um DEC só do CTO não substitui um aprovado que exigiu o CTO e a administradora** (S-01 da revisão deste pedido,
  `decidir.ts` e `aprovadoVigente` em `substituido.ts`).
  - Na aprovação de um DEC de nível `cto`, depois do P1-b e antes de gravar, se o aprovado vigente é
    `cto_e_administradora`, a resposta é 409 "o pacote aprovado em vigor nesta demanda exigiu a aprovação do CTO e da
    administradora; um pacote só do CTO não pode substituí-lo. Crie um pacote novo com aprovação do CTO e da
    administradora." (`MENSAGENS_DECISAO.nivelMenorQueOVigente`).
  - Nada é gravado: nem aprovação, nem decisão, nem evento. O inverso é permitido: um DEC `cto_e_administradora`, com
    as duas aprovações, substitui um vigente `cto`. O DEC `cto` recusado pode ser devolvido ou arquivado.
  - Sem esta regra, a `cto` criava um DEC de nível `cto` e, sozinha, tirava a geração de um DEC aprovado com o
    documento da administradora.
- **O substituído é calculado na leitura** (`src/modules/pacotes-decisao/substituido.ts`, novo; `consultas.ts`;
  `src/modules/demandas/consultas.ts`).
  - Aprovado vigente é o DEC de maior `versao` da demanda com decisão `aprovada`, pela versão e não pela data.
    Substituído é o DEC `aprovada` que não é o vigente; o `statusDecisao` dele continua `aprovada`.
  - A vista do DEC (`PacoteDecisaoVista`) e o resumo da lista da demanda (`PacoteResumo`) ganharam `substituido` e
    `substituidoPor`, também na vista mínima do agente. `substituidoPor` aponta sempre para o vigente atual: com v1,
    v2 e v3 aprovados, v1 e v2 apontam para o v3. Pendente, parcial, devolvido e arquivado ficam com `false` e `null`.
  - O filtro `statusDecisao=aprovada` (RF-23) traz o substituído, marcado.
- **Só o aprovado vigente gera o Pedido de Construção** (`src/modules/pedido-construcao/gerar.ts`).
  - O substituído recebe 409 "o pacote foi substituído por <id>, aprovado depois dele; só o pacote aprovado mais novo
    gera o Pedido de Construção." (`MENSAGENS_PEDIDO.substituido`, que passou a ser uma função com o id do vigente),
    sem arquivo nem evento.
  - A conferência é lida com o DEC, sob a trava da demanda, logo depois do "não aprovado" e antes do desatualizado:
    nunca há dois Pedidos válidos da mesma demanda, nem em corrida. O vigente gera como antes (CA-22.2, D1, C-28,
    `validarPedido`).
- **Histórico** (`src/modules/historico/registrar.ts`, `src/components/rotulos.ts`). A ação nova
  `pacote_decisao_substituido`, do DEC substituído, grava `depois: { "substituido": <id>, "substituidoPor": <id> }`, só
  os dois ids (C-30), depois de `aprovacao_registrada` e `decisao_registrada`. A T05 mostra "<DEC substituído> foi
  substituído por <DEC aprovado>, aprovado depois".
- **T11 e T05** (`page.tsx` das duas telas, `dados-da-decisao.ts`, `dados-do-pedido.ts`, `rotulos.ts`).
  - T11 do substituído: o selo "Substituído", o aviso "Este pacote foi substituído por <id>, aprovado depois dele. Só
    o pacote aprovado mais novo gera o Pedido de Construção. Não use um pedido gerado deste pacote." com o link
    "Abrir <id>", sem a seção do pedido e sem o lembrete do P1-d. T05: o selo ao lado de "Aprovada".
  - A linha 6 da orientação do 422 passou a "Depois de corrigir, crie um pacote novo e aprove-o: o pacote aprovado mais
    novo substitui este, e só ele gera o Pedido de Construção.", no lugar do aviso de que outro pacote não se aprova.
- **Seed:** a demanda fictícia `TITULOS_DO_E2E.substituicao` ("Frete da filial: substituição do pacote (fictício)"),
  com a solicitante `Carla Santos Ficticia` e "Santos" cidade no contexto, para o caminho completo do e2e.
- **Testes:**
  - novos: `substituicao.test.ts` (leitura, decisão, corridas, histórico e o bloco S-01) e `gerar-substituido.test.ts`
    (409 do substituído, A contra B, desatualizado e substituído, parcial, corrida de 10 rodadas, v3), mais casos nas
    rotas `decisao.test.ts`, `pedido.test.ts` e `pacotes.test.ts`, na Server Action e na página da T11;
  - trocados porque a regra mudou por decisão de Fabiano: o bloco A-02 de `decidir-versoes.test.ts` e o teste A-02 de
    `e2e/decisao.spec.ts`, que esperavam o 409, agora conferem a substituição. A asserção ficou mais forte, e nenhum
    teste foi apagado, pulado ou afrouxado;
  - `e2e/pedido-construcao.spec.ts`: o caminho completo (v1 aprovado, recusa pelo nome, contexto corrigido, v2
    aprovado, aba velha do v1 com o 409, só o v2 gera), com o axe em três estados;
  - por efeito da correção: a versão em `test/estatico/projeto.test.ts`, as 24 ações em `rotulos-qa.test.ts`, a
    contagem de demandas do seed em `scripts.test.ts`, os dois campos novos em fixtures de tipo e no `toEqual` de
    `demandas/consultas.test.ts`, e o texto da linha 6.
- **Versão:** o `package.json` passou de 0.1.12 para 0.1.13.
- **Documentação:** estas notas e a versão no `README.md`, no manual técnico e no `docs/operacao/deploy.md`.
  - No manual: cap. 04 (regra 5 do RF-13, seção "Substituição do DEC aprovado", regra de nível, RF-14 e o "Limite
    conhecido"), 03 (ação nova no RF-21), 05 (passo 6 do RF-22, "Corrigir uma recusa", T11 e RF-23), 08 (T05, T11, e2e
    e textos nas pendências), 09 (campos, exemplo do DEC substituído e tabela de erros) e o glossário.
  - No `deploy.md`, a seção 6 (rollback da 0.1.13) e a seção 4 vieram da `05-devops-sre.md`.

Fecha o E5 que a 0.1.12 deixou aberto e o médio do reteste da 08 (A-02 com o desatualizado deixava a demanda sem
saída). O C-10, o C-13, o C-21, o C-23, o C-28, o C-36, a A-03, a 2FA e o axe continuam sem exceção.

### Verificações desta versão

- `pnpm test`: 4.465 de 4.465, 202 arquivos, depois da correção do S-01 (`04-correcao-engenheiro-backend.md`).
- `pnpm lint` e `pnpm typecheck` limpos.
- `pnpm test:e2e`, contra o build de produção: 144 de 144 em três execuções seguidas (`04-qa-automacao.md`). As três
  rodaram antes da correção do S-01, que não mudou `e2e/` nem a T11 (ver Pendências).
- Revisão de código e de segurança (`04-maestro.md`): um alto (S-01), corrigido no `995ce77` e fechado no reteste da
  `seguranca-aplicacao` (`04-seguranca-aplicacao.md`); um médio (S-02) e dois baixos (S-03, S-04), abaixo.
  `pnpm audit --prod`: 5 moderadas transitivas, já existentes, nenhuma alta.
- `pnpm build` passou (34 rotas). O `docker build` não rodou na `05-entrega`: as entradas da imagem são as da 0.1.12,
  salvo `src/`, `scripts/` e `package.json`. A imagem é construída na homologação e no CI do PR (`05-devops-sre.md`).
- A homologação, o ensaio de rollback (`construir.mjs ensaiar-rollback`) e o CI do PR ficam para a Parada 3. O rollback
  é o caminho A, só com a troca de imagem para a `v0.1.12` (`deploy.md`, seção 6). Na volta, a 0.1.12 lê sem erro o
  evento novo, mas não marca o substituído: ele volta a gerar Pedido, e a A-02 volta. Enquanto a 0.1.12 estiver no ar,
  só gere do DEC aprovado de maior versão.

### Pendências abertas

- **Regra de uso: não use Pedido de Construção gerado de DEC substituído** (S-02, médio, risco aceito no RSK do
  pedido). O sistema recusa gerar de novo do substituído, mas não alcança um pedido já baixado e copiado para
  `pedidos/` da estruturaAutonoma antes da substituição, nem uma construção em curso, inclusive com a demanda em
  `em_construcao`: nada avisa o `/construir`. Antes de usar um pedido, confira na T05 que o DEC dele não está
  "Substituído" (manual, cap. 04). O controle é só de processo. Vai para a `gestao-riscos` (risco residual) e para um
  pedido futuro: a `00-inicio` do `/construir` consultar `substituido` no Orquestrador e parar.
- **e2e depois da correção do S-01:** as três execuções verdes são de antes do `995ce77`. A correção não tocou `e2e/`
  nem a T11, mas os specs que aprovam DEC `cto` passariam a receber 409 se um DEC `cto_e_administradora` aprovado
  ficasse na mesma demanda antes deles. A homologação da Parada 3 roda a suíte de novo.
- **S-03 (baixo), para um pedido futuro:** o D1 confere o nome atual do solicitante (`gerar.ts`). Trocar o
  `solicitanteNome` faz um DEC antes recusado passar (E11 da reprodução, já aceito no 0013). Sugestão: conferir também
  o nome em vigor quando o DEC foi criado.
- **S-04 (baixo, desde a 0.1.0):** com o v1 aprovado e o v2 pendente, arquivar o v2 leva a demanda a `encerrada` se
  ela estiver em `pronta_para_decisao`, e aí o v1 também deixa de gerar (M-08). É decisão da pessoa; devolver o v2 não
  encerra a demanda.
- **Textos para a `ux-ui-design`:** o selo, o aviso e o link da T11 do substituído, a mensagem do 409 do substituído,
  a frase do histórico, a linha 6 da orientação e o 409 do S-01, escritos na triagem e na correção. Faltam três avisos
  antes do envio: na T11 do DEC pendente, que aprová-lo substitui o vigente; na T11 do vigente, que há DEC mais novo
  pendente; na T11 de um DEC `cto` com vigente de dupla aprovação, que a aprovação será recusada (manual, cap. 08).
- **Observação do revisor de código:** `opcoesDeStatus` (`detalhe.ts`) e `temPacoteAprovadoAtualizado`
  (`desatualizado.ts`) contam também o DEC substituído na transição manual para `aprovada`. Hoje não tem efeito: o
  substituto cita ESP e RSK iguais ou mais novos, então o substituído atualizado implica o substituto atualizado. Há
  teste de guarda (`substituicao.test.ts`, bloco "E7").
- **Spec do sistema** (`docs/superpowers/specs/2026-10-25-ws-orquestrador-demandas-design.md`): não tem o texto da A-02
  nem dos CA-22.x, só as linhas do RF-13 e do RF-22, e nenhum agente da cadeia curta a edita. A atualização (RF-13: a
  aprovação do DEC mais novo substitui o aprovado anterior; RF-22: só o aprovado vigente gera, o substituído dá 409)
  fica com o maestro, na Parada 3. Vale o código (manual, cap. 04).

Seguem abertas, sem mudança neste pedido: as pendências da 0.1.12 (B-1 a B-4 da revisão do 0013 e os textos da T11
da 0.1.12) e as que ela herdou da 0.1.11 à 0.1.5. A da 0.1.12 sobre o sha completo do merge do PR #13 fechou: o
`deploy.md` já traz `b9e52d6828ec2496a2fcdce066dfaa908f6160f8`.

## 0.1.12 — 2026-11-04

Correção do pedido `DEC-DEM-20261104-0013-v1` (cadeia curta, tipo bug): o Pedido de Construção sem nome de pessoa,
pelos pareceres de 04/11 da `gestao-riscos` (seção 5), da `juridico-contratos` e da `seguranca-aplicacao`, na
correção aprovada por Fabiano em 04/11. Base: o ramo do pedido 0012 no commit `c2340e6` (0.1.11), que entrou na `main`
pelo PR #13 (`b9e52d6`). Ainda não foi publicada: o merge, a publicação e a configuração no Easypanel são de Fabiano.
A regra da primeira publicação não muda: exige a 0.1.8 ou posterior na `main`, e a 0.1.12 a cumpre
(`docs/operacao/deploy.md`, seção 4).

O pedido gerado vai para a assinatura pessoal onde roda o `/construir`, e lá o JUR-2026-002, item 7.4, proíbe dado
pessoal real. Até a 0.1.11, o pedido levava o nome do solicitante escrito no texto e o nome de quem aprovou em
`aprovadoPor`, e a geração não pedia confirmação nenhuma.

Não há migration nova, coluna nova, dependência nova nem variável de ambiente nova. Não mudaram `src/db/`, `drizzle/`,
`scripts/`, `.github/`, `Dockerfile`, `.env.example` nem o lockfile. Mudou `e2e/pedido-construcao.spec.ts` (a caixa da
T11).

### O que mudou

- **D1: a geração é recusada com o nome do solicitante no texto** (`src/modules/pedido-construcao/gerar.ts`,
  `montar.ts` e `conteudo.ts`; `src/modules/dados-pessoais/minimizar.ts`; `src/modules/pacotes-decisao/criar.ts`).
  - Campos conferidos: título, descrição, ESP, parecer de risco, opção escolhida, sistema, repositório, cada critério
    de aceite e cada item da definição de pronto.
  - Regra: a mesma da minimização, sem cópia. O nome completo conta sem diferença de caixa e de acento, com espaço ou
    `_` entre os pedaços. Cada parte com 3 letras ou mais, fora das partículas, conta quando começa por maiúscula,
    também grudada em número, `_` ou CamelCase. Os passos 3 e 4 de `minimizar` foram extraídos para `trocarNomes`, sem
    mudar o resultado, e a função nova `temNome(texto, nomes)` diz se eles mudariam o texto. O cabeçalho de e-mail
    (`Para: o financeiro`) não conta.
  - Os rótulos do sistema não contam. A conferência corre sobre os valores antes do rótulo (`textosDoPedido`,
    `valoresDaEspecificacao`, `valoresDoParecer` e `descricaoSemRotulos`): "Campos críticos", o nível "Alto" e
    "Contexto" não recusam a geração.
  - O nome conferido é o `solicitanteNome` atual da demanda travada. Renomear o solicitante depois pode fazer o mesmo
    DEC, antes aceito, passar a ser recusado. O CA-22.2 (mesmo DEC, mesmo pedido) vale quando a geração é aceita.
  - Resposta: um 422 só, "O pedido não passou na validação do /construir. Nada foi entregue.". Os `erros` trazem
    primeiro a lista do C-28 (e-mail, telefone, CPF), na ordem de antes, e depois `<caminho>: nome`, sem o valor. Nada
    é entregue e nenhum evento é gravado. O `validarPedido` vem depois, como antes.
  - Exemplo fictício, com a solicitante `Joana Ficticia`: o título `Pedido da Joana Ficticia` e
    `contato@exemplo.test` na ESP dão `["especificacao.conteudo: e-mail", "demanda.titulo: nome"]`. Com
    `Rosa Dias Ficticia`, a ESP `camisa rosa em 30 dias` gera.
  - `nome` não virou um `TipoDadoPessoal`. A minimização do texto que vai ao agente não muda.
- **D3: a geração exige a confirmação de que o texto não tem dado pessoal** (`src/modules/pedido-construcao/schemas.ts`,
  novo; `gerar.ts`; a rota `src/app/api/pacotes-decisao/[decId]/pedido-construcao/route.ts`; a Server Action
  `acoes-pedido.ts`).
  - O `POST /api/pacotes-decisao/:decId/pedido-construcao` e a Server Action da T11 recebem
    `{ "confirmaSemDadoPessoal": true }`, pelo mesmo `confirmacaoDoPedidoSchema`.
  - Sem o campo, ou com `false`, a resposta é 422 "Confirme que o título, a descrição, a ESP e o parecer de risco não
    têm dado pessoal de ninguém. Nada foi entregue.", sem lista. O `gerarPedido` confere logo depois da matriz e antes
    do banco, então também quem chama a função direto é recusado, e a resposta não diz se o DEC existe.
  - Tipo errado (`"true"`, `1`), JSON inválido ou `POST` sem corpo dão 400 `entrada_invalida`. Chave a mais é
    descartada (C-11). O token de agente continua com 403.
  - O evento `pedido_gerado` grava `depois: { "confirmaSemDadoPessoal": true }`, um booleano fixo, sem texto. O
    histórico (`textoDoEvento`, `src/components/rotulos.ts`) mostra "Gerou o Pedido de Construção de <DEC-id>, com a
    confirmação de que o texto não tem dado pessoal". O evento antigo, sem o `depois`, fica com o texto de antes.
  - T11 (`SecaoPedido.tsx`): entre o aviso e o botão, a caixa obrigatória `confirma-sem-dado-pessoal`, com rótulo
    associado. A validação é no envio, e o botão fica habilitado. Com a caixa desmarcada, o clique não chama a Server
    Action, mostra "Marque a confirmação para gerar o pedido." como erro da caixa e põe o foco nela. Marcar a caixa
    limpa o erro, e ela continua marcada depois de gerar.
- **D2: `decisao.aprovadoPor` leva o papel de quem aprovou, e não o nome** (`montar.ts`).
  - O papel vem da aprovação gravada (`cto`, `administradora`), e não da conta: trocar o nome ou o papel da conta
    depois não muda o arquivo.
  - Na dupla aprovação, os dois papéis seguem a ordem da aprovação, unidos por " e ": pelo instante e, no mesmo
    instante, `cto` primeiro. Exemplo: `administradora e cto` quando a administradora aprovou antes. O `validarPedido`
    aceita.
  - O mesmo DEC gerado na 0.1.11 e na 0.1.12 dá arquivos diferentes.
- **T11: o aviso e a orientação do 422** (`src/components/dados-do-pedido.ts`).
  - O aviso passou a dizer "nome, e-mail, telefone ou CPF de qualquer pessoa ou do cliente no título, na descrição, na
    ESP nem no parecer de risco".
  - A orientação deixou de ser uma frase fixa. `orientacaoDoPedido(erros)` monta um parágrafo por situação: o nome do
    solicitante, onde corrigir cada campo da lista, e o aviso de que, com este pacote aprovado, outro pacote da
    demanda não se aprova. Sem nenhum campo conhecido na lista, fica a frase de antes. `ErroDoPedido.orientacao`
    passou a lista.
- **Testes:**
  - casos 1 a 16 da triagem (`gerar.test.ts`), mais o `14b` da 04-regressao (os quatro tipos num 422 só), a guarda de
    `textosDoPedido` e os testes da confirmação, do evento e do `aprovadoPor`;
  - `temNome` em `minimizar.test.ts`: 79 casos de equivalência com `minimizar` e os casos fixos;
  - a rota (`pedido.test.ts`, `pedido-bordas.test.ts`), a Server Action, a página, `dados-do-pedido.test.ts`,
    `rotulos.test.ts` e `criar.test.ts`;
  - `e2e/pedido-construcao.spec.ts`: a caixa, o corpo com a confirmação em todo `POST`, o histórico pela API e na T05,
    e o axe em sete estados da seção do pedido;
  - por efeito da correção, mudaram estes esperados:
    - três testes M-a de `pedido.test.ts` passaram de 200 para 422 com seis caminhos `: nome`. Entraram dois testes
      com 200: o nome de outra pessoa e a palavra comum em minúscula;
    - em `test/transversal/sentinelas.test.ts:291`, o solicitante do fixture passou a `Pessoa Ficticia Outra`;
    - `orientacao: null` passou a `[]`;
    - a versão em `test/estatico/projeto.test.ts`.
- **Versão:** o `package.json` passou de 0.1.11 para 0.1.12.
- **Documentação:** estas notas e a versão no `README.md`, no manual técnico e no `docs/operacao/deploy.md`.
  - No manual, mudaram os capítulos 03 (evento `pedido_gerado`), 05 (RF-22 inteiro: corpo, ordem, nome do
    solicitante, `aprovadoPor`, como corrigir uma recusa e a T11), 06 (`trocarNomes` e `temNome`), 08 (caixa da T11, e2e
    e textos nas pendências), 09 (corpo, exemplo e 422) e o glossário.
  - No `deploy.md`, a seção 6 (rollback da 0.1.12) e a seção 4 vieram da `05-devops-sre.md`.

Não houve `.skip`, `.only` ou `.todo` novo, nem asserção afrouxada. O C-10, o C-21, o C-23, o C-28, o C-36, a A-02 e o
axe continuam sem exceção.

### Verificações desta versão

- `pnpm test`: 4.415 de 4.415 (`04-qa-automacao.md`).
- `pnpm lint` e `pnpm typecheck` limpos.
- `pnpm test:e2e`, contra o build de produção: 143 de 143 em três execuções seguidas, com `retries: 0`.
- Revisão de código e de segurança (`04-maestro.md`): nenhum achado crítico, alto ou médio; quatro baixos (abaixo).
- `pnpm build` passou (34 rotas). O `docker build` não rodou na `05-entrega`: as entradas da imagem são as da 0.1.11,
  salvo `src/` e `package.json`. A imagem é construída na homologação e no CI do PR (`05-devops-sre.md`).
- A homologação, o ensaio de rollback (`construir.mjs ensaiar-rollback`) e o CI do PR ficam para a Parada 3. O rollback
  é o caminho A, só com a troca de imagem para a `v0.1.11` (`deploy.md`, seção 6). Na volta, os três defeitos voltam.
  Com a 0.1.11 de volta no ar, nenhum Pedido de Construção é gerado de demanda real.

### Pendências abertas

- **E5, no pedido `DEC-DEM-20261104-0014-v1`.** Fabiano decidiu em 04/11 pela opção (b): o DEC aprovado mais novo
  substitui o anterior. A mudança não está nesta versão. Até ela entrar, pela A-02, uma recusa num DEC aprovado não tem
  saída dentro da demanda, inclusive a recusa falsa (`Santos` cidade, `Rosa` no começo da frase, `Campos`). A saída é
  encerrar a demanda e abrir outra com o texto limpo. A linha da orientação da T11 sobre título e descrição ("corrija
  na demanda") não diz que a edição só vale para um DEC novo (manual, cap. 05).

Da revisão deste pedido (`04-maestro.md`):

- **B-1, para um pedido futuro** (`minimizar.ts:112`): o nome completo em minúscula ligado por hífen ou ponto passa
  (`joana-ficticia`, `joana.ficticia`). Em `sistema_alvo` e `repositorio_destino`, que só aceitam minúscula, a
  conferência do nome nunca dispara. A confirmação cobre o caso. Sugestão: aceitar `-` e `.` entre as partes do nome
  completo, com teste.
- **B-2, para o RSK do sistema:** quem quer esconder o nome consegue, com espaço invisível, letra cirílica ou letra de
  largura total. O controle mira o descuido de uma pessoa com 2FA.
- **B-3, para o RSK do sistema** (`gerar.ts`): a conferência roda com a demanda travada. No pior caso medido, com
  512 KB em NFD, leva cerca de 1 s.
- **B-4, para o `juridico-contratos`** (`montar.ts`): o papel identifica a pessoa, porque `cto` e `administradora` têm
  uma pessoa cada. Está dentro do que foi aprovado.

O que a conferência do nome não pega, coberto pela confirmação da T11 e pela regra de uso: o nome de outras pessoas, o
nome antigo do solicitante, a parte do nome escrita toda em minúscula, o nome completo em minúscula com hífen ou ponto
(B-1), o nome todo em maiúscula sem separador (`JOANAFICTICIA`) e a parte curta grudada a outra que começa por ela
(`AnaBelax`).

Registradas nas outras etapas deste pedido:

- **Textos da T11** (aviso, rótulo e erro da caixa, mensagem do 422 sem a confirmação e as linhas da orientação):
  escritos na triagem, esperam a revisão da `ux-ui-design` (manual, cap. 08).
- **Prettier:** o `pnpm format` não rodou na 03 nem na 04, porque não está na lista Pode delas. O `pnpm lint` passou.
  Se o CI conferir a formatação, a Parada 3 roda o Prettier.
- **Sha completo do merge do PR #13** (`b9e52d6`): o clone local não o tem. A seção 6 do `deploy.md` manda conferir a
  tag em Packages; na Parada 3, depois do `git fetch`, troque pelo sha completo (`05-devops-sre.md`).
- **Spec do sistema** (`docs/superpowers/specs/2026-10-25-ws-orquestrador-demandas-design.md`): a tabela de controles
  (C-28, linha 183) diz só e-mail, telefone e CPF, e a T11 (linhas 152 e 159) não tem a caixa de confirmação. A spec é
  o documento aprovado na Parada 1 e não foi editada. Vale o código (manual, cap. 05).

Seguem abertas, sem mudança neste pedido: as pendências da 0.1.11 (B-a, I-1, B-3 e B-4 da revisão do 0012, o teste
e2e do T11 sensível a carga e os textos do aviso e da dica da minimização) e as que ela herdou da 0.1.10 à 0.1.5. Da
0.1.10, o que ficou com Fabiano e `juridico-contratos` sobre ESP, RSK e o nome original no Pedido de Construção fecha
em parte: o nome do solicitante e o de quem aprovou não saem mais no pedido, e o nome de outras pessoas fica com a
confirmação. ESP e RSK continuam saindo com o texto original, sem minimizar.

## 0.1.11 — 2026-11-04

Correção do pedido `DEC-DEM-20261104-0012-v1` (cadeia curta, tipo bug), sobre a `main` da 0.1.10 (`2e621de`): o
médio M-a e os baixos B-1 a B-4 da revisão do 0011. Ainda não foi publicada: o merge, a publicação e a configuração no
Easypanel são de Fabiano. A regra da primeira publicação não muda: exige a 0.1.8 ou posterior na `main`, e a 0.1.11 a
cumpre (`docs/operacao/deploy.md`, seção 4).

Não há migration nova, coluna nova, dependência nova nem variável de ambiente nova. Não mudaram `src/db/`, `drizzle/`,
`e2e/`, `scripts/`, `.github/`, `Dockerfile`, `.env.example` nem o lockfile.

### O que mudou

- **M-a do 0011: o detector de e-mail ficou linear** (`DETECTORES['e-mail']` em
  `src/modules/dados-pessoais/detectores.ts`). Antes, uma sequência longa de caracteres de usuário sem `@` custava
  tempo quadrático: 100 mil caracteres, o limite do texto bruto, levavam cerca de 20 s e travavam o event loop do
  `worker` ou do `app` em cada `minimizar` e na busca de dado pessoal do Pedido de Construção.
  - O início do e-mail agora é ancorado: um lookbehind só deixa o casamento começar no primeiro caractere de uma
    sequência de usuário. Cada sequência e cada `@` são tentados uma vez só. Não há limite de tamanho no usuário nem no
    domínio, então o usuário com mais de 64 caracteres continua detectado.
  - A âncora sozinha deixava de trocar o e-mail colado no fim de outro (`ana@exemplo.test+bia@exemplo.test`), que a
    0.1.10 troca. Para isso, o detector é uma subclasse de `RegExp` (`DetectorDeEmail`). Quando continua uma busca
    global do ponto onde o casamento anterior terminou, o `exec` tenta antes, só naquela posição, a mesma regex sem o
    lookbehind (flag `y`). Se não casar ali, segue a regex ancorada. Assim, o e-mail colado no fim de outro continua
    virando dois marcadores, e o custo continua linear.
  - Medido nos testes: 100 mil caracteres sem `@` abaixo de 200 ms nos detectores, em `minimizar` e na busca do Pedido
    de Construção; uma cadeia de 20 mil e-mails colados (340 mil caracteres) abaixo de 200 ms; 1 milhão de caracteres
    com os casos ruins juntos em 66 ms.
  - Nenhum chamador mudou: `minimizar` usa `replace`, e o Pedido de Construção usa `search`, que começa do zero e não
    usa a tentativa extra.
- **B-2 do 0011: o usuário do e-mail aceita letra com acento** (mesmo detector). O usuário aceita letra, marca
  combinante e número de qualquer alfabeto, além de `._%+-`. `joão.ficticia@exemplo.test` vira um marcador só, também
  com o texto em NFD. Antes, saía `joã[e-mail removido]`. O domínio e o TLD continuam só ASCII.
- **B-1 do 0011: o nome grudado em número, `_` ou CamelCase vira marcador** (`src/modules/dados-pessoais/minimizar.ts`).
  - **Nome completo:** a borda passou a ser só letra e marca, e entre os pedaços vale espaço ou `_`. `Joana_Ficticia` e
    `joana_ficticia` viram um marcador só. Pedaços sem separador não casam como nome completo: `Ana Lise` não troca
    `análise`.
  - **Parte do nome:** a borda saiu da regex e foi para `haFronteira`, conferida no texto original nas duas pontas da
    parte. Há fronteira no começo e no fim do trecho, ao lado de qualquer coisa que não seja letra (número, `_`,
    pontuação, espaço, `@`), na passagem de minúscula para maiúscula (`Joana|Ficticia`) e no fim de uma sigla
    (`JOANA|Ficticia`). A parte continua tendo de começar por maiúscula.
  - Com o nome `Joana Ficticia`: `Joana2` sai `[nome removido]2`, `@JoanaFicticia` sai
    `@[nome removido][nome removido]`, `ContatoJoana` sai `Contato[nome removido]` e `JOANA_X` sai `[nome removido]_X`.
    Com o nome `Ana Ficticia`, `Mariana`, `ANATEL` e `ANABELA` ficam como estão.
  - Uma parte recusada não esconde outra que começa dentro dela: a busca recomeça um caractere depois (`AnAna` sai
    `An[nome removido]`). Teste de tempo: 100 mil caracteres abaixo de 1 s.
  - **Falsos positivos aceitos na triagem:** `RosaTech` (nome `Carla Rosa Campos`) sai `[nome removido]Tech`, e
    `MariAna` (nome `Ana Ficticia`) sai `Mari[nome removido]`.
- **B-3 do 0011: `reduzirErro` nunca lança** (`src/lib/reduzir-erro.ts`). Um getter que lança em `name`, `code` ou
  `cause`, ou um Proxy com armadilha que lança, fazia o erro escapar da `rota()` sem chegar ao log nem ao Sentry.
  - Exceção ao ler `name`, `code` ou `cause` devolve `{ classe: 'Error' }`, mesmo com o `name` já lido e aceito.
    O que não é Error, e o Proxy cujo protótipo não se lê, devolve `{ classe: 'desconhecido' }`.
  - `lerCode` devolve `undefined` e `erroJaReduzido` devolve `null` quando a leitura lança. Entraram `ehErro` (o
    `instanceof Error` que não lança) e `lerDigest` (o `digest` do Next, sem lançar).
  - `mapearErro` (`src/lib/erros.ts`) também não lança: a exceção vira o mesmo 500 `erro_interno`. `normalizarErro`
    (`src/lib/log.ts`), o console saneado (`src/lib/console-saneado.ts`) e `onRequestError` (`src/instrumentation.ts`)
    passaram a usar `ehErro` e `lerDigest`.
  - Resultado: com getter que lança ou Proxy, a rota responde 500 `erro_interno` com os cabeçalhos dela, escreve a
    linha `requisicao` e manda ao Sentry um evento com título `Error`. No console saneado, o Proxy cujo protótipo não
    se lê sai na linha `console_erro` sem o campo `erro`.
  - Em `capturarErro` (`src/lib/sentry.ts`), só o envio pode lançar agora. O objeto continua sem marca quando o envio
    falha, como desde a 0.1.10.
- **B-2 da revisão de segurança deste pedido: `quadrosDaPilha` lê `e.stack` uma vez só** (`src/lib/sentry.ts`). Um
  getter que devolvesse outro valor a cada leitura passaria na conferência do cabeçalho com um valor e entregaria outro,
  com a mensagem, aos quadros enviados ao Sentry.
- **B-4 do 0011: o aviso e a dica dizem os limites da troca do nome** (`avisoMinimizacao` e `dicaNome` em
  `src/components/dados-da-demanda.ts`).
  - O aviso diz: "O nome do solicitante também vira marcador, e cada parte com 3 letras ou mais, fora partículas como
    dos, das e Júnior, quando escrita com inicial maiúscula; nomes de outras pessoas, não."
  - A dica diz: "o sistema troca o nome do solicitante, mas não o de outras pessoas nem a parte do nome escrita toda em
    minúscula."
  - O exemplo de partícula é "dos, das e Júnior", e não "da, dos e Júnior" como no critério 5 do pedido. A troca veio do
    B-1 da revisão de segurança: "da" tem 2 letras e já fica de fora pelo mínimo de 3.
- **Testes:**
  - blocos novos em `detectores.test.ts` e `minimizar.test.ts`, com tempo, equivalência com a regex da 0.1.10 (corpora
    gerados com semente fixa), e-mails colados e os sete caminhos do `RegExp` (`replace`, `replaceAll`, `matchAll`,
    `match`, `search`, `exec` e `test`) com o `lastIndex` coerente;
  - bloco "B-1 do 0011: nome grudado" em `minimizar.test.ts`, com idempotência;
  - casos de getter e Proxy em `reduzir-erro.test.ts`, `log.test.ts`, `sentry.test.ts`, `rota.test.ts`,
    `erros.test.ts`, `instrumentation.test.ts` e `console-saneado.test.ts`, e dois casos do `stack` lido uma vez em
    `sentry.test.ts`.
  - Por efeito da regra nova, mudaram os esperados listados na `02-tech-lead.md`: o nome grudado em `minimizar.test.ts`
    (`Joana2 e Joana_x e x_Joana e 2Joana` e `PessoaXFicticia`), o texto do aviso e da dica em
    `dados-da-demanda.test.ts` e `formularios.test.ts`, e a versão em `test/estatico/projeto.test.ts`.
  - O teste do B-4 do 0010 em `sentry.test.ts` agora injeta a falha no `captureException`, porque o getter que lança
    não faz mais `capturarErro` lançar.
- **Versão:** o `package.json` passou de 0.1.10 para 0.1.11.
- **Documentação:** estas notas e a versão no `README.md`, no manual técnico e no `docs/operacao/deploy.md`.
  - No manual, mudaram os capítulos 02 (o que sobra do nome, `reduzirErro` e `mapearErro` sem lançar, `stack` lido uma
    vez), 03 (o que sobra do nome), 05 (detector de e-mail no bloqueio do Pedido), 06 (detector de e-mail, bordas do
    nome, aviso e dica, o que sobra), 08 (aviso e dica nas pendências), 09 (o que sobra do nome) e o glossário (parte do
    nome).
  - No `deploy.md`, as seções 4, 6 e 8 vieram da `05-devops-sre.md`.

Não houve `.skip`, `.only` ou `.todo` novo, nem asserção afrouxada. O C-10, o C-21, o C-23, o C-36, a A-02 e o axe
continuam sem exceção.

### Verificações desta versão

- `pnpm test`: 4.288 de 4.288 (`04-qa-automacao.md`).
- `pnpm lint` e `pnpm typecheck` limpos.
- `pnpm test:e2e`, contra o build de produção: 143 de 143 em três execuções seguidas (a 3ª, a 4ª e a 5ª da
  04-regressao). Na 2ª, o T11 do `e2e/axe-todas.spec.ts` estourou os 30 s uma vez (Pendências).
- A primeira correção (`930b277`) foi devolvida pela 04-regressao com 13 testes, porque o e-mail colado no fim de outro
  saía em claro (M-1 da revisão). A segunda (`e6faf79`) passou nos 13 sem mudar nenhum deles.
- Revisão de código e de segurança (`04-maestro.md`), com reteste da `seguranca-aplicacao` sobre 300 mil textos
  sorteados contra a `main`: nenhum achado crítico, alto ou médio aberto; quatro baixos e um informativo (abaixo).
  Nenhum texto que a 0.1.10 bloqueia no Pedido de Construção deixa de ser bloqueado.
- `pnpm build` passou (34 rotas). O `docker build` não rodou na `05-entrega`: as entradas da imagem são as da 0.1.10,
  salvo `src/` e `package.json`. A imagem é construída na homologação e no CI do PR (`05-devops-sre.md`).
- A homologação, o ensaio de rollback (`construir.mjs ensaiar-rollback`) e o CI do PR ficam para a Parada 3. O rollback
  é o caminho A, só com a troca de imagem para a `v0.1.10` (`deploy.md`, seção 6). Na volta, os cinco defeitos voltam,
  inclusive o M-a.

### Pendências abertas

Da revisão deste pedido (`04-maestro.md`), para um pedido futuro:

- **B-a** (`detectores.ts`, comentário do `DetectorDeEmail`): o comentário diz que todo caractere que a regex da 0.1.10
  cobria continua coberto. Isso não vale quando dois `@` dividem o domínio e há acento antes do primeiro
  (`é@b.cc@b.cc`). Nesses casos sobra no texto só `@domínio`, sem usuário: a 0.1.11 expõe menos que a 0.1.10.
  Sugestão: corrigir o comentário e testar esse caso.
- **I-1, informativo** (`DetectorDeEmail`): segundo o reteste, `split`, `new RegExp(detector)` e `test` encadeado não
  passam pela tentativa extra, então perderiam o e-mail colado no fim de outro. Pelo código, `split` cria a cópia com
  `y`, que pula a tentativa, e `new RegExp(detector)` é uma `RegExp` comum. O `test` chamado no próprio detector passa
  pelo `exec` da subclasse, e a 04-regressao o conferiu a partir de cada `lastIndex`. Nenhum chamador usa esses caminhos
  hoje: só `replace` e `search`. Sugestão: dizer no comentário da classe o que é coberto.
- **B-3** (`minimizar.ts`, `trocarNoTrecho`): depois de uma parte recusada, a busca não volta à alternativa mais curta
  na mesma posição. `AnaBelax`, com as partes `Ana` e `Anabela`, fica sem troca. Risco herdado da triagem.
- **B-4** (`console-saneado.ts`): um Error com `digest: undefined` explícito passa a ir ao Sentry pelo console
  saneado. O Next não produz esse caso.

Registradas nas outras etapas deste pedido:

- **Teste e2e sensível a carga** (`04-qa-automacao.md`): `e2e/axe-todas.spec.ts:273` (T11 Decisão) estourou os 30 s
  uma vez em cinco execuções, com a página já no estado final. Leva de 6 a 7 s quando passa. Para a `qa-automacao`
  (e a `devops-sre`, se for carga da máquina): medir cada passo do T11 numa execução com carga antes de decidir entre
  dividir o teste e corrigir uma espera.
- **Os textos do aviso e da dica** foram escritos na triagem e ajustados na revisão de segurança. Ainda esperam a
  revisão da `ux-ui-design` (manual, cap. 08).

Seguem abertas, sem mudança neste pedido:

- do M-1 da revisão do 0009, o que a 0.1.11 não fecha. Para o agente, continuam saindo em claro a parte escrita toda
  em minúscula, o nome todo em maiúscula sem separador entre as partes (`JOANAFICTICIA`), a parte curta grudada a outra
  parte que começa por ela (`AnaBelax`, B-3 acima), o nome antigo de antes de uma edição da demanda e o nome de outras
  pessoas (J-03 da spec). É risco residual e não bloqueia a publicação (`deploy.md`, seção 4). O domínio de e-mail com
  acento também não é detectado, como na 0.1.10;
- da 0.1.10: os dois testes que olham o relógio real (`minimizar.test.ts` e `nomes-antes-de-gravar.test.ts`; a 0.1.11
  acrescentou testes de tempo com limite de 200 ms e 1 s, todos com folga nas medições) e o que ficou com Fabiano e
  `juridico-contratos` sobre ESP, RSK e o nome original no Pedido de Construção;
- da 0.1.9: B-1 (`code` com 9 dígitos, dígitos separados por `_` e `JoanaSilvaError`) e B-5 (o que os testes estáticos
  não veem), a convenção de `CLASSES_DO_PROJETO` no padrão técnico e a barreira de `extras` só em
  `criarPacoteDecisao`;
- da 0.1.7: o risco do M-3 para a Parada 3;
- da 0.1.6: B-2 a B-5, `erroId` fora do Sentry, o risco do M-05 e o teste estático das actions por SHA;
- da 0.1.5: B-2, B-3, B-4 (foco da fila antes da hidratação, de interface) e B-6.

## 0.1.10 — 2026-11-04

Correção do pedido `DEC-DEM-20261104-0011-v1` (cadeia curta, tipo bug), sobre a `main` da 0.1.9 (`fb675ee`): o M-1
da revisão do 0009 pela opção (b) refinada, decidida por Fabiano em 04/11, a dica da tela e os baixos B-2, B-3 e B-4 da
revisão do 0010. Ainda não foi publicada: o merge, a publicação e a configuração no Easypanel são de Fabiano. A regra
da primeira publicação não muda: exige a 0.1.8 ou posterior na `main`, e a 0.1.10 a cumpre (`docs/operacao/deploy.md`,
seção 4).

Não há migration nova, coluna nova, dependência nova nem variável de ambiente nova. Não mudaram `src/db/`, `drizzle/`,
`e2e/`, `scripts/`, `.github/`, `Dockerfile`, `.env.example` nem o lockfile.

### O que mudou

- **M-1 do 0009 (RF-20): cada parte do nome do solicitante também vira `[nome removido]`**
  (`src/modules/dados-pessoais/minimizar.ts`). Vale no texto que vai ao agente (entrada do worker) e na API de quem
  não é pessoa (vista da demanda, título da listagem, leituras de ESP, RSK e DEC e o 201 dos `POST`), porque todos
  esses caminhos já passavam por `minimizar` e `minimizarValor`. A ordem agora é esta: cabeçalhos de e-mail, depois
  e-mail, CNPJ, CPF e telefone, depois o nome completo de cada solicitante e, por último, as partes de todos os nomes.
  - **Nome completo:** como antes, sem diferença de caixa, com qualquer espaço entre os pedaços e sem ser pedaço de
    outra palavra. Agora também sem diferença de acento, nos dois sentidos (`Conceicao` casa com `Conceição` e o
    inverso), e com texto em NFD. O nome completo é trocado antes das partes e vira um marcador só.
  - **Parte do nome** (`partesDoNome`): o nome é cortado em espaço, hífen e apóstrofo. Entra a parte com 3 letras ou
    mais que não esteja em `PARTICULAS_DO_NOME`. Essa lista é fechada e exportada: `da`, `das`, `de`, `do`, `dos`,
    `du`, `del`, `della`, `di`, `van`, `von`, `der`, `den`, `le`, `la`, `e`, `y`, mais os sufixos de parentesco
    `filho`, `filha`, `neto`, `neta`, `junior` e `sobrinho`, comparados sem caixa e sem acento.
  - A parte só é trocada quando, no texto, **começa por letra maiúscula**. O resto da parte não diferencia caixa nem
    acento. Com o nome `Bruno Dias Lima`, o texto `Prazo de 30 dias; suco de lima; Lima aprovou.` sai
    `Prazo de 30 dias; suco de lima; [nome removido] aprovou.`. Com o nome `Ana dos Santos`, `dos` fica no texto.
  - Nada é trocado dentro de um marcador, e o texto original não é normalizado: só a faixa casada muda.
  - **A pessoa e o Pedido de Construção continuam com o texto original.**
  - **O que sobra, risco aceito no RSK:** a parte escrita toda em minúscula (`a joana pediu`). O nome completo em
    minúscula continua trocado.
  - **Falsos positivos aceitos:** palavra com maiúscula igual a uma parte do nome (`Dias depois`, `Paulo` em
    `São Paulo`, `Santos` cidade). Também a parte que o nome de outra pessoa tem em comum com o do solicitante: com
    `Ana Exemplo Lima` como solicitante, `Bruno Exemplo Rocha` sai `Bruno [nome removido] Rocha`. O hífen conta como
    borda: `Ana-Clara` sai `[nome removido]-[nome removido]`.
- **Dica do campo "Nome do solicitante" e aviso de minimização do modo agente** (`dicaNome` e `avisoMinimizacao` em
  `src/components/dados-da-demanda.ts`). Antes, os dois davam a entender que o nome nunca chegava ao agente. A dica
  agora diz "O campo não vai ao agente de IA. Evite repetir o nome no texto: o sistema troca o nome do solicitante, mas
  não o de outras pessoas.". O aviso diz que o nome do solicitante e cada parte dele escrita com inicial maiúscula
  viram marcador, e que nomes de outras pessoas não viram. A tela de edição usa a mesma dica.
- **B-3 do 0010: o 201 dos três `POST` de criação minimiza com o nome da demanda travada.** Em
  `src/app/api/demandas/[id]/{especificacoes,pareceres-risco,pacotes-decisao}/route.ts`, a rota não chama mais
  `nomesDaDemanda`. Ela chama `criarEspecificacaoComNomes`, `criarParecerRiscoComNomes` ou
  `criarPacoteDecisaoComNomes`, com 4 argumentos e sem `t` nem `extras`. Cada função devolve a vista e os nomes. Os
  nomes saem de `nomesDoSolicitante` sobre a linha travada por `travarDemanda`, no fim da mesma transação da gravação.
  Assim, uma renomeação do solicitante no meio do `POST` não deixa o nome novo sair em claro no 201. Se essa conta
  falhar, a resposta é 500 `erro_interno` e nada é gravado, como na 0.1.9. O 404, o 409, o 429 e o 400 com `faltando`
  não mudam. `criarEspecificacao`, `criarParecerRisco` e `criarPacoteDecisao` ficaram com a mesma assinatura e o
  mesmo retorno, então o worker e as Server Actions não mudaram. A guarda estática
  `test/estatico/pacote-sem-extras.test.ts` passa a cobrir também `criarPacoteDecisaoComNomes`.
- **B-2 do 0010: `reduzirErro` lê `e.name` uma vez só e só a usa se for texto aceito por `classeAceita`**
  (`src/lib/reduzir-erro.ts`). Um `name` que não é texto (objeto com `toString`, array, símbolo, número) sai como
  `Error`, no log e no título do Sentry. Um getter que muda entre leituras não troca mais o valor depois da
  conferência: sai o valor da leitura única, se ele passar na regra.
- **B-4 do 0010: `capturarErro` marca o erro como enviado só depois de `Sentry.captureException`**
  (`src/lib/sentry.ts`). Se `reduzirErro` ou o envio lançarem, o objeto fica sem marca, e a próxima chamada com ele
  tenta de novo. O envio continua único por objeto quando dá certo (B-a do 0008).
- **Testes:** em `minimizar.test.ts`, um bloco com os casos da reprodução e da triagem e outro com as bordas da
  regressão, todos com nomes fictícios e com idempotência. Há também um teste de tempo: nome de 200 caracteres sobre
  texto de 100.000, abaixo de 1 s. Entraram casos de integração em `demandas.test.ts`, `entrada-agente.test.ts` (os
  quatro agentes), `vistas-para-agente.test.ts` (o 201 dos três `POST`, as sete leituras do agente e as da pessoa) e
  `pedido.test.ts` (o Pedido com o original). `nomes-antes-de-gravar.test.ts` ganhou a corrida real com trava de linha
  nos três `POST`, e "falha não grava nada" foi refeito sobre `nomesDoSolicitante`. Há blocos novos em
  `reduzir-erro.test.ts` e `sentry.test.ts`. Por efeito da regra nova, mudaram seis esperados existentes, listados
  com o antes e o depois em `03-engenheiro-backend.md`: a parte em comum com o nome de outra pessoa
  (`minimizar.test.ts:252`, `demandas.test.ts:489-490`), a parte com maiúscula igual a uma palavra
  (`minimizar.test.ts:204`, `test/transversal/sentinelas.test.ts:430`) e a versão (`test/estatico/projeto.test.ts`).
  Nenhuma fixture foi trocada para fugir do efeito.
- **Versão:** o `package.json` passou de 0.1.9 para 0.1.10.
- **Documentação:** estas notas e a versão no `README.md`, no manual técnico e no `docs/operacao/deploy.md`. No
  manual, mudaram os capítulos 02 (limite da vista mínima, `name` lido uma vez, marca depois do envio), 03 (limite da
  vista mínima), 04 e 09 (nomes do 201 tirados da linha travada), 06 (regra das partes, dica e aviso, o que sobra), 08
  (texto da dica e do aviso nas pendências de interface) e o glossário (parte do nome). No `deploy.md`, as seções 4, 6
  e 8 vieram da `05-devops-sre.md`.

Não houve `.skip`, `.only` ou `.todo` novo, nem asserção afrouxada. O C-10, o C-21, o C-23, o C-36, a A-02 e o axe
continuam sem exceção.

### Verificações desta versão

- `pnpm test`: 4.081 de 4.081 (`04-qa-automacao.md`).
- `pnpm lint` e `pnpm typecheck` limpos.
- `pnpm test:e2e`, contra o build de produção: 143 de 143, três vezes seguidas. Nenhum e2e conferia as frases antigas.
- Os testes que reproduzem os cinco defeitos da `01-qa-funcional.md` usam dados fictícios e foram vistos falhando
  antes do código (`03-engenheiro-backend.md`): 9 falhas no B-2 e no B-4, 34 no M-1, 4 na dica e 11 no B-3.
- Revisão de código e de segurança (`04-maestro.md`): nenhum achado crítico nem alto; um médio que já existia na
  `main` e quatro baixos (abaixo).
- `pnpm build` passou (34 rotas). O `docker build` não rodou na `05-entrega`: as entradas da imagem são as da 0.1.9,
  salvo `src/` e `package.json`. A imagem é construída na homologação e no CI do PR (`05-devops-sre.md`).
- A homologação, o ensaio de rollback (`construir.mjs ensaiar-rollback`) e o CI do PR ficam para a Parada 3. O rollback
  é o caminho A, só com a troca de imagem para a `v0.1.9` (`deploy.md`, seção 6). Na volta, os cinco defeitos voltam.

### Pendências abertas

Da revisão deste pedido (`04-maestro.md`), para um pedido curto a decidir por Fabiano:

- **M-a, médio, já existia na `main`** (`src/modules/dados-pessoais/detectores.ts:9`): a regex de e-mail tem custo
  quadrático numa sequência longa de caracteres de usuário sem `@`. Medido: 30 mil caracteres levam 1,7 s, e 100 mil
  levam 20,6 s, no limite do texto bruto. Cada `minimizar` e a busca do Pedido de Construção travam o event loop. Só
  pessoa autenticada dispara. Sugestão: ancorar e limitar a regex, com teste de tempo.
- **B-1** (`minimizar.ts`): o nome grudado em número, `_` ou CamelCase (`Joana2`, `Joana_Ficticia`,
  `@JoanaFicticia`) sai em claro. O RSK do 0011 não cobre esses formatos.
- **B-2, já existia** (detector de e-mail): usuário de e-mail com acento sai cortado (`joã[e-mail removido]`).
- **B-3** (`reduzir-erro.ts`, `sentry.ts`): um getter que lança em `name`, `code` ou `cause`, ou um Proxy, faz
  `reduzirErro` lançar, e o erro escapa da `rota()` sem registro. Depois do B-4 do 0010, ele já não fica marcado sem
  envio. Sugestão: `try/catch` dentro de `reduzirErro`.
- **B-4** (`dados-da-demanda.ts`): o aviso diz "cada parte" sem dizer "com 3 letras ou mais" nem citar as partículas,
  e a dica não diz que a parte escrita em minúscula sobra. Os textos foram escritos na triagem e esperam a revisão da
  `ux-ui-design` (manual, cap. 08).

Registradas nas outras etapas deste pedido:

- **Dois testes olham o relógio real** (`04-qa-automacao.md`): o teste de tempo de `minimizar.test.ts`
  (`performance.now()`, 47 ms contra o limite de 1 s) e a espera da trava em `nomes-antes-de-gravar.test.ts` (prazo de
  segurança de 10 s, sem efeito no resultado). Se o primeiro ficar instável no CI, aumente o limite ou mova o teste
  para `test/desempenho/`.
- **Fora do escopo** (`01-qa-funcional.md`, `02-tech-lead.md`): orientar quem preenche ESP e RSK a escrever "o
  solicitante" e o nome original no Pedido de Construção ficam com Fabiano e `juridico-contratos`, no pedido 0012
  (Pedido de Construção sem nome de pessoa, pareceres de 04/11).

Seguem abertas, sem mudança neste pedido:

- do M-1 da revisão do 0009, o que a 0.1.10 não fecha. Para o agente, continuam saindo em claro a parte em minúscula,
  o nome grudado (B-1 acima), o nome antigo de antes de uma edição da demanda (a troca usa só o `solicitanteNome`
  atual) e o nome de outras pessoas (J-03 da spec). É risco residual e não bloqueia a publicação (`deploy.md`, seção
  4). Também segue o limite do teste "nenhum dos fragmentos" para campo de texto novo nas três vistas;
- da 0.1.9: B-1 (`code` com 9 dígitos, dígitos separados por `_` e `JoanaSilvaError`) e B-5 (o que os testes estáticos
  não veem), a convenção de `CLASSES_DO_PROJETO` no padrão técnico e a barreira de `extras` só em
  `criarPacoteDecisao`;
- da 0.1.7: o risco do M-3 para a Parada 3;
- da 0.1.6: B-2 a B-5, `erroId` fora do Sentry, o risco do M-05 e o teste estático das actions por SHA;
- da 0.1.5: B-2, B-3, B-4 (foco da fila antes da hidratação, de interface) e B-6.

## 0.1.9 — 2026-11-04

Correção do pedido `DEC-DEM-20261104-0010-v1` (cadeia curta, tipo bug), sobre a `main` da 0.1.8 (`1d6d897`). Ainda
não foi publicada: o merge, a publicação e a configuração no Easypanel são de Fabiano. A regra da primeira publicação
não muda: exige a 0.1.8 ou posterior na `main`, e a 0.1.9 a cumpre (`docs/operacao/deploy.md`, seção 4).

Fecha cinco baixos que sobraram das revisões anteriores, todos do lado servidor: o B-1 e o B-3 da revisão da 0.1.8
(pedido 0009), o B-a da revisão da 0.1.7 (pedido 0008) e o B-1 e o B-5 da revisão da 0.1.5 (pedido 0006). O B-4 da
0.1.5 (foco da fila antes da hidratação) é de interface e fica para um pedido próprio. Não há migration nova, coluna
nova, dependência nova nem variável de ambiente nova. Não mudaram `src/db/`, `drizzle/`, `e2e/`, `scripts/`,
`.github/`, `Dockerfile`, `.env.example` nem o lockfile.

### O que mudou

- **B-1 do 0009: a classe e o `code` do erro reduzido têm regra mais estreita, no log e no título do Sentry**
  (`src/lib/reduzir-erro.ts`).
  - `lerCode` recusa o `code` que tenha 10 ou mais dígitos seguidos, em qualquer posição (`DIGITOS_DEMAIS`), no erro e
    na `cause`. Um CPF, CNPJ ou telefone sem máscara passado como `code` não sai mais. Continuam aceitos o `code` do
    Postgres (`23505`, `57P01`, `2200H`), os do Node (`ECONNREFUSED`) e os internos (`recusado`, `transitorio`).
  - A nova `classeAceita(nome)` decide a classe que pode sair. Aceita `desconhecido`, um identificador de até 64
    caracteres terminado em `Error` ou `Exception` (`Error`, `TypeError`, `DrizzleQueryError`) ou um nome da lista
    fechada `CLASSES_DO_PROJETO`: `ErroEnvioEmail`, `ErroDominio`, `ErroProvedor`, `ErroConfiguracao`,
    `ErroLeituraSessao`, `AvisoNaoEnviado`, `ExecucaoPerdida` e `TempoEsgotado`. Fora disso, o `Error` com esse
    `name` sai com a classe `Error` (`reduzirErro`), no log e no Sentry. O objeto já reduzido com essa classe não é
    reconhecido por `erroJaReduzido` e sai no log como `{ "classe": "desconhecido" }`, com o `code` só se passar em
    `lerCode`. Um nome como `Joana` ou `ErroJoana` não chega ao log nem ao Sentry.
  - **Convenção nova:** classe de erro nova do projeto, com `name` próprio e sem o sufixo `Error` ou `Exception`, tem de
    entrar em `CLASSES_DO_PROJETO`. Sem isso, ela aparece como `Error` no log e no Sentry. O teste
    estático `test/estatico/classes-de-erro.test.ts` lê pela AST toda string posta em `name` nos arquivos de `src/`
    que não são teste e reprova o nome que `classeAceita` recusar.
- **B-3 do 0009: nos três `POST` de criação, os nomes da demanda são lidos antes de gravar.** Em
  `src/app/api/demandas/[id]/{especificacoes,pareceres-risco,pacotes-decisao}/route.ts`, `nomesDaDemanda` roda antes do
  serviço de criação, e o 201 usa os nomes lidos. Se essa leitura falhar, a resposta é 500 `erro_interno` e nada é
  gravado: nem a versão, nem o evento, nem a mudança de status, nem o aviso do DEC. A nova tentativa cria a versão
  seguinte, sem duplicar. A demanda inexistente continua 404, porque `nomesDaDemanda` devolve `[]` e o 404 vem do
  serviço. O 409 de status final, o 429 do limite e o 400 com `faltando` do DEC também não mudam. Os `GET` e os
  serviços ficaram como estavam.
- **B-a do 0008: o mesmo objeto de erro vai ao Sentry uma vez só** (`src/lib/sentry.ts`). A duplicação foi conferida no
  fonte do Next 16.4.1 e existe no route handler. O erro que escapa do handler chega sem `digest` ao `console.error` e
  ao `onRequestError`, e é o mesmo objeto nos dois (`dist/server/route-modules/route-module.js:320-328`,
  `dist/build/templates/app-route.js:335-346`). Na página, no layout e no Server Component, o erro ganha `digest`
  antes (`dist/server/app-render/create-error-handler.js:100-103` e `:165-167`). A guarda de `digest` do console
  saneado já cobria esses casos. `capturarErro` marca agora o objeto num `WeakSet`: o que já foi enviado não vai de
  novo, nas duas ordens. Dois erros distintos com a mesma mensagem continuam indo os dois, e valor que não é objeto vai
  toda vez. O log não é deduplicado: cada `console.error` continua deixando a sua linha. A evidência está no
  comentário de `src/lib/console-saneado.ts`. As rotas que passam por `rota()` e o `/api/saude` tratam o próprio erro.
  O caso real hoje é a rota do Better Auth.
- **B-1 do 0006: um teste estático barra `extras` em `criarPacoteDecisao` vindos de `src/app/`**
  (`test/estatico/pacote-sem-extras.test.ts`). Pela AST do TypeScript, ele reprova o arquivo de `src/app/` que não é
  teste e que faça uma destas coisas com `criarPacoteDecisao`: chamar com mais de 4 argumentos, usar argumento
  espalhado ou usar a função fora da chamada direta (variável, `.call`, `.apply`, `bind`). O teste segue import
  renomeado e por namespace. Hoje os dois chamadores de `src/app/` passam 4 argumentos. O `especificacaoId` e o
  `parecerRiscoId` só vêm do worker. Não mudou código de produção.
- **B-5 do 0006: `demanda_final` tem rótulo no histórico** (`MOTIVO_IGNORADO` em `src/components/rotulos.ts`). O
  evento `agente_ignorado` com esse motivo aparece como "Agente de consolidação não rodou: demanda já entregue ou
  encerrada" (e o mesmo para os outros agentes). Motivo desconhecido continua só "não rodou".
- **Testes:** blocos novos em `src/lib/reduzir-erro.test.ts`, `src/lib/log.test.ts`, `src/lib/sentry.test.ts`,
  `src/lib/console-saneado.test.ts` e `src/components/rotulos.test.ts`. Três arquivos novos:
  `test/estatico/classes-de-erro.test.ts`, `test/estatico/pacote-sem-extras.test.ts` e
  `src/app/api/demandas/nomes-antes-de-gravar.test.ts`, com Testcontainers, os 3 `POST` e a pessoa e o agente. Na
  regressão entrou também `src/instrumentation-sentry.test.ts`, com o `onRequestError` real, o console saneado real e
  o Sentry real em transporte falso, na sequência do route handler do Next. Em `src/lib/sentry.test.ts`, a classe de
  exemplo de um teste existente passou de `ErroDeConsulta` a `ConsultaError`, com as mesmas três asserções. O nome
  antigo ganhou teste próprio, que confere a queda para `Error`.
- **Versão:** o `package.json` passou de 0.1.8 para 0.1.9, e `test/estatico/projeto.test.ts` confere a versão nova.
- **Documentação:** estas notas e a versão no `README.md`, no manual técnico e no `docs/operacao/deploy.md`. O
  `README.md` ganhou a convenção de `CLASSES_DO_PROJETO`. No manual, mudaram os capítulos 02 (log e Sentry, com a
  regra de classe e de `code`, o envio único e os limites que sobram), 04 (ordem do `POST` e teste dos `extras`), 06
  (rótulo de `demanda_final`) e 09 (ordem do `POST`). No `deploy.md`, as seções 4, 6 e 8 vieram da `05-devops-sre.md`.

Não houve `.skip`, `.only` ou `.todo` novo, nem asserção afrouxada. O C-10, o C-21, o C-23, o C-36, a A-02 e o axe
continuam sem exceção. As seis asserções de `ErroEnvioEmail` (`log.test.ts`, `aviso-dec.test.ts`, `enviador.test.ts`)
e o `src/instrumentation.test.ts` não mudaram.

### Verificações desta versão

- `pnpm test`: 3.999 de 3.999 (`04-qa-automacao.md`).
- `pnpm lint` e `pnpm typecheck` limpos.
- `pnpm test:e2e`, contra o build de produção: 143 de 143, três vezes seguidas, sem teste pulado e sem nova tentativa.
- Os testes que reproduzem os cinco defeitos da `01-qa-funcional.md` usam dados fictícios. Os casos: `code`
  `00000000191` e `11900000000`, classe `Joana`, falha simulada na leitura dos nomes, o mesmo erro no gancho e no
  console, e o evento `agente_ignorado` com `demanda_final`. Foram vistos falhando antes do código, com 40 falhas
  (`03-engenheiro-backend.md`).
- Revisão de código e de segurança (`04-maestro.md`): nenhum achado crítico, alto ou médio; cinco baixos (abaixo).
- `pnpm build` passou (34 rotas). O `docker build` não rodou na `05-entrega`, porque as entradas da imagem são as da
  0.1.8, salvo `src/` e `package.json`. A imagem é construída na homologação e no CI do PR (`05-devops-sre.md`).
- A homologação, o ensaio de rollback (`construir.mjs ensaiar-rollback`) e o CI do PR ficam para a Parada 3. O rollback
  é o caminho A, só com a troca de imagem para a `v0.1.8` (`deploy.md`, seção 6).

### Pendências abertas

Da revisão deste pedido (`04-maestro.md`), baixos:

- **B-1** (`src/lib/reduzir-erro.ts`), para um pedido futuro: o `code` ainda passa com 9 dígitos, com dígitos
  separados por `_` (`000_000_001_91`) ou com uma palavra. Só vira problema se um chamador futuro puser dado pessoal em
  `code`, e nenhum caminho de hoje faz isso. Sugestão: limitar os dígitos no total. Na mesma linha, o sufixo deixa
  passar um nome montado como `JoanaSilvaError`, limite aceito na triagem.
- **B-2** (`src/lib/reduzir-erro.ts`), no pedido `DEC-DEM-20261104-0011-v1`: `reduzirErro` não confere se `e.name` é
  string. Um `name` montado de propósito, com `toString` variável, passaria. Já existia antes.
- **B-3** (as 3 rotas `POST`), no pedido 0011: os nomes são lidos fora da transação, antes de `travarDemanda`. Se o
  solicitante for renomeado nesse intervalo, o 201 minimiza com o nome antigo, e o nome novo, se estiver no texto, sai
  para o agente. É uma variante do M-1 do 0009.
- **B-4** (`src/lib/sentry.ts`), no pedido 0011: a marca é gravada antes de `reduzirErro` e do envio. Se `reduzirErro`
  lançar, o erro fica marcado sem ter ido. O mesmo objeto reaproveitado por várias requisições também vai uma vez só,
  e nenhum caso assim foi achado no código.
- **B-5** (testes estáticos), para um pedido futuro: `classes-de-erro.test.ts` não vê `get name()` nem
  `X.name = '...'` fora de `this`. `pacote-sem-extras.test.ts` não segue reexport, barrel nem `import()` dinâmico.
  Hoje não há nenhum desses casos.

Registradas nas outras etapas deste pedido:

- **Convenção de `CLASSES_DO_PROJETO` no padrão técnico** (`02-tech-lead.md`, `03-engenheiro-backend.md`): está no
  `README.md` e no manual (cap. 02). O registro no `padrao-tecnico.md` da estruturaAutonoma fica para um pedido
  próprio.
- **Conferência parcial do fonte do Next** (`03-engenheiro-backend.md`): os caminhos do middleware/proxy e da Server
  Action não foram lidos em arquivo próprio. A marca por objeto vale para qualquer caminho, então a leitura não muda a
  correção.
- **Barreira de `extras` só em `criarPacoteDecisao`** (`02-tech-lead.md`): `criarEspecificacao` e `criarParecerRisco`
  também recebem `extras` (`execucaoAgenteId`). Estender o teste estático a elas fica para um pedido próprio.

Seguem abertas, sem mudança neste pedido:

- da 0.1.8: o **M-1 da revisão do 0009** (nome antigo ou parcial do solicitante em claro para o token de agente;
  risco residual, sem bloquear). A opção (b) refinada foi decidida por Fabiano em 04/11 e está no pedido 0011.
  Também segue o limite do teste "nenhum dos fragmentos" para campo de texto novo nas três vistas;
- da 0.1.7: o risco do M-3 para a Parada 3 (erro fora de requisição chega ao Sentry só se o Next o escrever por
  `console.error`);
- da 0.1.6: B-2 a B-5, `erroId` fora do Sentry, o risco do M-05 e o teste estático das actions por SHA;
- da 0.1.5: B-2, B-3, B-4 (foco da fila antes da hidratação, WCAG 2.4.3, de interface, para um pedido próprio) e
  B-6.

## 0.1.8 — 2026-11-03

Correção do pedido `DEC-DEM-20261103-0009-v1` (cadeia curta, tipo bug), sobre a `main` da 0.1.7 (`3c8a942`). Ainda
não foi publicada: o merge, a publicação e a configuração no Easypanel são de Fabiano. **Fecha o M-a da revisão da
0.1.7, que bloqueava a primeira publicação (CA-P5-16, CA-P5-21): a primeira publicação passa a exigir a 0.1.8 ou
posterior na `main`** (a 0.1.6 e a 0.1.7 não podem ser a primeira; `docs/operacao/deploy.md`, seção 4). O M-1 desta
revisão fica como risco residual, sem bloquear (em "Pendências abertas").

Fecha o médio M-a e o baixo B-b da revisão da 0.1.7. Não há migration nova, coluna nova, dependência nova nem variável
de ambiente nova. Não mudaram `src/db/`, `drizzle/`, `e2e/`, `scripts/`, `.github/`, `Dockerfile`, `.env.example` nem
o lockfile.

### O que mudou

- **M-a (RF-20): o texto livre de DEC, ESP e RSK sai minimizado para quem não é pessoa, na leitura, na listagem e no
  201 da criação.** `vistaDoPacotePara`, `vistaDaEspecificacaoPara` e `vistaDoParecerPara` recebem, como terceiro
  parâmetro obrigatório, os nomes do solicitante da demanda, e passam por `minimizarValor`:
  - no DEC, `demandaTitulo`, `demandaDescricao`, `resumoExecutivo`, `recomendacao`, `opcaoA` e `opcaoB` subcampo a
    subcampo (subcampo ausente continua ausente), `decisao.comentarios` e as listas `criteriosAceitePreliminares` e
    `definicaoDePronto` da ESP citada;
  - na ESP, os 15 campos de texto e de lista;
  - no RSK, `resumo`, os três `risco*Comentario`, `recomendacoesMitigacao`, `preCondicoes` e
    `envolverJuridicoOuAdministradoraQuando`.

  Campo nulo continua `null` e lista nula continua nula; ids, `sistemaAlvo`, `repositorioDestino`, níveis,
  `statusDecisao`, datas e `rascunhosCitados` não mudam. Valem as sete leituras (`GET /api/especificacoes/:espId`,
  `GET /api/pareceres-risco/:rskId`, `GET /api/pacotes-decisao/:decId`, `GET /api/pacotes-decisao` e as três listas de
  `GET /api/demandas/:id/...`) e o 201 dos três `POST` de criação (`especificacoes`, `pareceres-risco` e
  `pacotes-decisao`), que antes devolviam o retorno do serviço sem a vista do ator. Na lista `GET /api/pacotes-decisao`,
  cada DEC é minimizado com o nome do solicitante da própria demanda (`nomesDosSolicitantes`, uma consulta só para a
  página). A pessoa recebe o original, e o Pedido de Construção continua gerado do banco, com o texto original. Os
  utilitários de `src/modules/demandas/consultas.ts` passaram a ser exportados e reaproveitados nas três vistas, sem
  cópia.
- **B-b: `normalizarErro` reduz o erro em objeto que não é `Error`.** `src/lib/log.ts` grava `{ "classe":
  "desconhecido" }`, com `code` só quando passa no formato de `lerCode` (agora exportada de `src/lib/reduzir-erro.ts`).
  A exceção é o erro que já chega reduzido, na forma exata `{ classe, code? }` com a classe no formato de identificador
  (`erroJaReduzido`): o `onRequestError` já entrega `reduzirErro(err)` e mantém a classe. O retorno de `reduzirErro`
  não mudou.
- **Testes:** describe "M-a" em `src/app/api/vistas-para-agente.test.ts` (sete leituras e 201 dos três `POST`, dois
  atores, cenário com lista nula e subcampo ausente, fila cruzando duas demandas, CNPJ fictício e `opcaoA` com
  `quandoEscolher`), um teste em `src/app/api/pacotes-decisao/pedido.test.ts` (o Pedido mantém o texto original) e
  quatro em `src/lib/log.test.ts` (objeto simples, `code` no formato e fora dele, erro já reduzido, bordas como objeto
  com cara de `Error`, lista, `{}` e objeto sem protótipo). As duas verificações da segunda barreira do `redact` em
  `log.test.ts` passaram do campo `erro` para o campo `instancia`, sem afrouxar.
- **Versão:** o `package.json` passou de 0.1.7 para 0.1.8, e `test/estatico/projeto.test.ts` confere a versão nova.
- **Documentação:** estas notas; a versão no `README.md`, no manual técnico e no `docs/operacao/deploy.md`; no manual,
  cap. 02 (vista do agente e `normalizarErro`), 03 (M-a fechado e utilitários), 06 (alcance da minimização na API) e
  09 (201 dos `POST` e campos minimizados de DEC, ESP e RSK); no `deploy.md`, as seções 4 e 6 vieram da
  `05-devops-sre.md`.

Não houve `.skip`, `.only` ou `.todo` novo, nem asserção afrouxada. O C-10, o C-21, o C-23, o C-36, a A-02 e o axe
continuam sem exceção.

### Verificações desta versão

- `pnpm test`: 3.918 de 3.918 (`04-qa-automacao.md`).
- `pnpm lint` e `pnpm typecheck` limpos.
- `pnpm test:e2e`, contra o build de produção: 143 de 143, três vezes seguidas.
- Testes que reproduzem os defeitos da `01-qa-funcional.md`, com dados fictícios (nome, e-mail, CPF, telefone e CNPJ
  em todo texto de DEC, ESP e RSK e no comentário da decisão; objeto com `motivo` e `cpf` no log), vistos falhando na
  0.1.7.
- Revisão de código e de segurança (`04-maestro.md`): nenhum achado crítico ou alto; um médio (risco residual) e dois
  baixos abertos (abaixo); o B-2 fechou na própria regressão.
- `pnpm build` passou (34 rotas). `docker build` não rodou na `05-entrega`: as entradas da imagem são as da 0.1.7, salvo
  `src/` e `package.json`, e a imagem é construída na homologação e no CI do PR (`05-devops-sre.md`).
- A homologação, o ensaio de rollback (`construir.mjs ensaiar-rollback`) e o CI do PR ficam para a Parada 3. O rollback
  é o caminho A, só troca de imagem para a `v0.1.7` (`deploy.md`, seção 6).

### Pendências abertas

Da revisão deste pedido (`04-maestro.md`):

- **M-1 (risco residual de RF-20, dado pessoal), para Fabiano e a `gestao-riscos` aceitarem ou não antes da primeira
  publicação.** Só o nome atual e completo do solicitante é trocado. O `solicitanteNome` pode ser editado, e DEC, ESP e
  RSK guardam texto do momento da criação: nome antigo, ou escrito pela metade ("a Joana pediu…"), sai em claro para o
  token de agente. Não é regressão. Opções para pedido futuro: (a) guardar o nome anterior numa coluna só para
  minimizar, com o mesmo expurgo; (b) trocar cada parte do nome com 3 letras ou mais, com custo de falso positivo.
- **B-1** (`src/lib/reduzir-erro.ts`): `FORMATO_CODE` aceita CPF ou telefone só de dígitos, e `erroJaReduzido` aceita
  como classe um nome de uma palavra; depende de quem chama o log passar esse valor. Sugestão: recusar `code` só de
  dígitos com 10 ou mais e aceitar só classe terminada em `Error` ou de lista conhecida.
- **B-3** (`src/app/api/demandas/[id]/{especificacoes,pareceres-risco,pacotes-decisao}/route.ts`): nos três `POST`, os
  nomes são lidos depois de gravar; se essa leitura falhar, o artefato fica gravado, o agente recebe 500 genérico e
  pode repetir, criando versão duplicada. Sem vazamento. Sugestão: ler os nomes antes de chamar o serviço.

Registradas nas outras etapas deste pedido:

- Campo de texto novo numa das três vistas só fica coberto pelo teste "nenhum dos fragmentos" se o cenário o preencher
  com o dado fictício; o tipo obriga a montar o campo na vista mínima, não a minimizá-lo (`04-qa-automacao.md`).
- Seguem abertas as pendências da 0.1.7 que este pedido não tratou: B-a, o risco do M-3 para a Parada 3 e, da 0.1.6,
  B-2 a B-5, `erroId` fora do Sentry, o risco do M-05 e o teste estático das actions por SHA.

## 0.1.7 — 2026-11-03

Correção do pedido `DEC-DEM-20261103-0008-v1` (cadeia curta, tipo bug), sobre a `main` da 0.1.6 (`75a2b0f`). Ainda
não foi publicada: o merge, a publicação e a configuração no Easypanel são de Fabiano. **A primeira publicação continua
bloqueada**, agora pelo médio M-a desta revisão (em "Pendências abertas").

Fecha os médios M-1 (na demanda), M-2 e M-3 e o baixo B-1 da revisão da 0.1.6. Não há migration nova, coluna nova,
dependência nova nem variável de ambiente nova. Não mudaram `src/db/`, `drizzle/`, `e2e/`, `.github/`, `Dockerfile`,
`.env.example` nem o lockfile.

### O que mudou

- **M-1 (RF-20): na demanda, quem não é pessoa recebe o texto livre minimizado, na leitura, na criação e na
  listagem.** `vistaDaDemandaPara` (`GET /api/demandas/:id` e o 201 do `POST /api/demandas`) passa `titulo`,
  `contexto`, `descricaoProblema`, `justificativaUrgencia`, `impactoPercebido` e cada item de `duvidasEntrada` por
  `minimizarValor`, com o nome do solicitante da própria demanda entre os nomes trocados: nome, e-mail, CPF, CNPJ e
  telefone viram `[nome removido]`, `[e-mail removido]` e os outros marcadores. Campo nulo continua `null`, sem sumir a
  chave. A listagem `GET /api/demandas` usa a nova `listarDemandasPara`, que troca o `titulo` de cada item com o nome do
  solicitante daquele item; nenhum ator recebe a chave `solicitanteNome`. Só a pessoa recebe o texto original (lista de
  permissão: o ator `sistema` também recebe o minimizado). `minimizarValor` saiu de `entrada-agente.ts` para
  `src/modules/dados-pessoais/minimizar.ts`: a regra da entrada do agente e a da API são uma só. `listarDemandas`, usada
  pelo painel, não mudou. **O M-1 fechou só na demanda:** o DEC ainda devolve a cópia do texto da demanda sem minimizar
  (M-a, abaixo).
- **M-2: as leituras de ESP, RSK e DEC não dão nome de pessoa a quem não é pessoa.** As sete rotas
  (`GET /api/especificacoes/:espId`, `GET /api/pareceres-risco/:rskId`, `GET /api/pacotes-decisao/:decId`,
  `GET /api/pacotes-decisao` e as três listas `GET /api/demandas/:id/especificacoes`, `.../pareceres-risco` e
  `.../pacotes-decisao`) aplicam `vistaDaEspecificacaoPara`, `vistaDoParecerPara` e `vistaDoPacotePara`, montadas chave a
  chave: autor pessoa vira `{ "tipo": "pessoa" }` (autor agente fica igual); cada item de `aprovadores[]` fica só com
  `papel`, `opcao`, `registradaEm` e `dataDocumento` (somem `nome` e `referenciaDocumento`); `decisao` fica sem
  `decididaPor`, e `decisao: null` segue `null`. A pessoa recebe a vista inteira, como antes.
- **M-3: `console.error` de `Error` sem `digest` vai ao Sentry.** `src/lib/console-saneado.ts`, depois da linha
  `console_erro` do log, chama `capturarErro(erro, { evento: 'console_erro' })`, dentro da mesma guarda contra
  reentrada: falha do Sentry não entra em laço nem cai no console original. O `Error` com `digest` (inclusive os de
  controle do Next) não vai, porque já sai pelo `onRequestError`. `console.warn` continua só no log. Nenhuma integração
  do Sentry foi ligada (`defaultIntegrations` segue `false`).
- **B-1: `onRequestError` grava o erro reduzido.** `src/instrumentation.ts` passa `reduzirErro(err)` ao log; valor que
  não é `Error` vira `{ "classe": "desconhecido" }`, sem `query` nem `params`.
- **Testes:** 6 do M-1 em `src/app/api/demandas/demandas.test.ts`, 1 do B-1 em `src/instrumentation.test.ts`, o arquivo
  novo `src/app/api/vistas-para-agente.test.ts` (M-2, nas sete rotas, para os dois atores) e 4 do M-3 em
  `src/lib/console-saneado.test.ts`; na regressão, mais 13 (vista do agente igual à da pessoa só com os cortes,
  listagem e `minimizarValor`). Uma asserção existente mudou em `pareceres.test.ts`, para o contrato novo, e ficou mais
  estrita.
- **Versão:** o `package.json` passou de 0.1.6 para 0.1.7, e `test/estatico/projeto.test.ts` confere a versão nova.
- **Documentação:** estas notas; a versão no `README.md`, no manual técnico e no `docs/operacao/deploy.md`; no manual,
  cap. 02 (vista do agente nas leituras e console para o Sentry), 03 (vista mínima com texto minimizado), 06 (alcance
  da minimização na API) e 09 (rotas e exemplo); no `deploy.md`, as seções 4 e 6 vieram da `05-devops-sre.md`.

Não houve `.skip`, `.only` ou `.todo` novo, nem asserção afrouxada. O C-10, o C-21, o C-23, o C-36, a A-02 e o axe
continuam sem exceção.

### Verificações desta versão

- `pnpm test`: 196 arquivos, 3.907 de 3.907 (`04-qa-automacao.md`).
- `pnpm lint` e `pnpm typecheck` limpos.
- `pnpm test:e2e`, contra o build de produção: 143 de 143, sem teste pulado, três vezes seguidas, cada uma com banco
  novo. Nenhum spec precisou de ajuste: nenhum lê a API com token de agente.
- Testes que reproduzem os defeitos da `01-qa-funcional.md`, com dados fictícios: e-mail, CPF, telefone e nome do
  solicitante no texto livre, para agente, pessoa e `sistema`; nome da conta autora, da aprovadora e a referência do
  documento nas sete rotas; `Error` sem e com `digest` no console; objeto simples no `onRequestError`.
- Revisão de código e de segurança (`04-maestro.md`): nenhum achado crítico ou alto; um médio e dois baixos (abaixo).
- `docker build` local: 1,74 GB em disco e 426 MB de conteúdo, o mesmo da 0.1.6, nada publicado (`05-devops-sre.md`).
- A homologação, o ensaio de rollback (`construir.mjs ensaiar-rollback`) e o CI do PR ficam para a Parada 3.

### Pendências abertas

Da revisão deste pedido (`04-maestro.md`):

- **M-a (M-1 incompleto, RF-20, dado pessoal). Continua bloqueando a primeira publicação (CA-P5-16) até o pedido
  seguinte (0009) corrigi-lo ou até Fabiano e a `gestao-riscos` aceitarem o risco.** O DEC guarda cópia do título e da
  descrição da demanda, e `demandaTitulo` e `demandaDescricao` saem sem minimizar para quem não é pessoa em
  `GET /api/pacotes-decisao`, `GET /api/pacotes-decisao/:decId`, `GET /api/demandas/:id/pacotes-decisao` e no 201 do
  `POST /api/demandas/:id/pacotes-decisao` (que não passa pela `vistaDoPacotePara`). No mesmo grupo saem sem minimizar
  `decisao.comentarios` (texto livre de pessoa) e o texto de ESP e RSK, que a entrada do agente minimiza e a API não
  (`src/modules/pacotes-decisao/consultas.ts`, `src/modules/especificacoes/consultas.ts`). Efeito: o token de agente lê
  no DEC o mesmo texto que agora sai minimizado na demanda.
- **B-a** (`src/lib/console-saneado.ts`): a não duplicação no Sentry depende de o Next não mandar o mesmo erro sem
  `digest` ao `onRequestError` e ao `console.error`; não conferido no fonte do Next. No máximo, um evento a mais, sem
  dado.
- **B-b** (`src/lib/log.ts`): `normalizarErro` não reduz objeto que não é `Error`; o B-1 corrigiu só o
  `onRequestError`. Sugestão: reduzir na própria `normalizarErro`, junto do M-a no 0009.

Registradas nas outras etapas deste pedido:

- **Risco que sobra no M-3, para a Parada 3:** a prova é de unidade. Não está confirmado que `uncaughtException`,
  `unhandledRejection` e o `onError` do `after()` passam por `console.error` no runtime do Next 16; se algum for direto
  ao `process.stderr`, não chega ao Sentry.
- Seguem abertas as pendências da 0.1.6 que este pedido não tratou: B-2 a B-5, `erroId` fora do Sentry, o risco do M-05
  e o teste estático das actions por SHA.

## 0.1.6 — 2026-11-03

Correção do pedido `DEC-DEM-20261103-0007-v1` (cadeia curta, tipo bug), sobre a `main` da 0.1.5 (`e0d5f4c`). Ainda
não foi publicada: o merge, a publicação e a configuração no Easypanel são de Fabiano. **A primeira publicação continua
bloqueada**, agora pelo médio M-1 desta revisão (dado pessoal no texto livre lido pelo agente, em "Pendências abertas").

Fecha os médios M-05, M-06 e M-07 da 0.1.0 e o M-08 (novo na triagem do pedido 0006), corrige a classificação do 408 e
do 409 do Resend e fixa as actions dos workflows por SHA. **Cinco comportamentos do sistema mudam**, descritos abaixo.
Não há migration nova, coluna nova nem variável de ambiente nova. Não mudaram `src/db/`, `drizzle/`, `e2e/`,
`Dockerfile`, `.env.example` nem o lockfile.

### O que mudou

- **M-05 (C-21): erro não tratado de página, layout, metadados ou Server Component não sai mais pelo console com
  mensagem, pilha, `cause` ou parâmetros.** São três peças:
  - **na origem** (`src/modules/acesso/exigir-pessoa.ts`): toda falha do `getSession` do Better Auth vira
    `ErroLeituraSessao`, com mensagem fixa (`erro_leitura_sessao`), sem `cause` e só com o `code` validado. Vale para
    rota, Server Action, página, layout, metadados e `/configurar-2fa`. Na falha de banco, o token de sessão que ia nos
    parâmetros da consulta não chega a nenhuma saída;
  - **no registro** (`onRequestError` em `src/instrumentation.ts`, só no runtime Node): uma linha de log
    `erro_requisicao` com `metodo`, `rota` (o modelo, por exemplo `/demandas/[id]`, nunca o caminho com id ou query),
    `codigoErro: 'erro_interno'`, `erroId` e o erro reduzido a classe e código; o mesmo erro vai ao Sentry pelo
    `capturarErro` das rotas. O `erroId` é o `digest` do Next e só entra no formato `^[A-Za-z0-9_-]{1,64}$`.
    `redirect()` e `notFound()` não são registrados;
  - **no console** (`src/lib/console-saneado.ts`, instalado no `register()` depois da configuração e do Sentry):
    `console.error` e `console.warn` passam a gravar só `{ evento: 'console_erro' | 'console_aviso', erro, erroId }`
    pelo log. Texto solto e objeto não saem. `console.log` e `console.info` não mudam, e o erro de configuração do boot,
    que cita só o nome da variável (C-31), continua legível.
  - `erroId` entrou na lista de permissão do log (`CAMPOS_PERMITIDOS`, `src/lib/log.ts`), e o próprio log descarta valor
    fora do formato.
  - O que a operação vê: o log do `app` no Easypanel não traz mais mensagem nem pilha de erro de tela. O que sobra para
    o diagnóstico é, no log, o `erroId`, a rota, a classe e o código e, no Sentry, a tag `evento: erro_requisicao`, o
    título `<classe> <code>` e os quadros da pilha sem mensagem. O Sentry não recebe o `erroId`.
- **M-06 (C-10, RF-20): o ator que não é pessoa recebe a vista mínima da demanda.** `vistaDaDemandaPara`
  (`src/modules/demandas/consultas.ts`) é usada no `GET /api/demandas/:id` e na resposta do `POST /api/demandas`:
  - a pessoa recebe a vista inteira, como antes;
  - qualquer outro ator (o token de agente) recebe a vista montada chave a chave, por lista de permissão: sem as chaves
    `solicitanteNome` e `anexos` (a chave some, não vem `null`), com `responsavel` de pessoa igual a `{ "tipo": "pessoa" }`
    e o mesmo no `autor` das listas `especificacoes`, `pareceresRisco` e `pacotesDecisao`. Autor agente fica
    `{ "tipo": "agente", "agente": "<nome>" }`. Campo novo da vista não chega ao agente sem entrar na lista;
  - a listagem `GET /api/demandas` já não tinha esses campos e agora tem teste de contrato nos dois atores.
  - Os campos de texto livre da demanda continuam saindo para o agente sem minimização: é o M-1 (Pendências).
- **M-07 (C-37): o seed fictício recusa a configuração fora do loopback.** `scripts/seed-ficticio.ts` ganhou uma
  segunda guarda, independente de `SEED_FICTICIO` e do banco vazio: o host da origem validada do `BETTER_AUTH_URL`
  tem de ser `127.0.0.1`, `localhost` ou `[::1]`, por igualdade exata (`ehLoopback`, `src/lib/env.ts`, a mesma lista do
  cookie `Secure`). Fora disso, antes de abrir conexão ou transação:
  - o resultado é `recusado_producao`, com código de saída 1 e nada gravado;
  - a saída é a mensagem fixa "Seed fictício não rodou: BETTER_AUTH_URL não aponta para o loopback (127.0.0.1,
    localhost ou [::1]), e o seed só roda fora da produção. Nada foi alterado.", sem o valor da URL;
  - o log grava `seed_ficticio` com `codigoErro: 'url_fora_do_loopback'`;
  - no `pnpm start:hml`, a recusa imprime "Seed fictício não rodou (BETTER_AUTH_URL fora do loopback)." e não derruba a
    subida.

  A homologação (`127.0.0.1:3200`), o e2e (`127.0.0.1:3101`) e o banco de desenvolvimento seguem semeando.
- **M-08: decidir DEC e gerar Pedido numa demanda em status final dá 409.**
  - `registrarDecisao` (`src/modules/pacotes-decisao/decidir.ts`) trava a demanda e, se ela está `entregue` ou
    `encerrada` (`ehStatusFinal`), responde 409 `conflito` com "a demanda está em status final; o pacote não pode mais
    ser decidido.". A recusa vem antes de ler o DEC e de toda outra conferência: aprovar, devolver e arquivar recebem
    essa mensagem, também num DEC já decidido e na segunda aprovação de um DEC `cto_e_administradora`.
  - `gerarPedido` (`src/modules/pedido-construcao/gerar.ts`) passou a travar a demanda, como a decisão, e responde 409
    com "a demanda está em status final; o pacote não gera mais Pedido de Construção." antes de ler o DEC. O
    `desatualizado` agora é lido sob a trava.
  - Nada é gravado na recusa: nem `aprovacao`, nem `decisao`, nem evento, nem `pedido_gerado`. A matriz vem antes: token
    de agente segue 403 e sem credencial segue 401.
  - Consequência: depois de "Arquivar" (que leva a demanda a `encerrada`), decidir de novo o mesmo DEC dá o 409 da
    demanda final, não o "este pacote já tem decisão registrada."; e gerar de novo o Pedido de um DEC aprovado depois que
    a demanda foi a `entregue` passou a dar 409 (B-5, abaixo).
- **Aviso por e-mail: 408 e 409 do Resend são tentados de novo** (`src/modules/avisos/enviador.ts`). Passam a
  `transitorio`, com 429 e 5xx: o aviso fica `pendente` e a fila tenta até a 3.ª, quando termina `falhou`. Os outros 4xx
  (400, 401, 403, 410, 413, 422) seguem `recusado` e `falhou` na 1.ª. O 409 da mesma `Idempotency-Key` com corpo
  diferente, que não é passageiro, também gasta as 3 tentativas: é limitado, e aceito na triagem.
- **CI: actions fixadas por SHA** (`.github/workflows/ci.yml` e `deploy.yml`). As 9 linhas `uses:` são
  `actions/checkout@fbc6f3992d24b796d5a048ff273f7fcc4a7b6c09 # v5.1.0` (5 no `ci.yml`, 1 no `deploy.yml`) e
  `actions/setup-node@a0853c24544627f65ddf259abe73b1d18a591444 # v5.0.0` (3 no `ci.yml`), sem troca de versão maior. O
  "SHA pendente" saiu dos `uses:` e dos cabeçalhos. Os gatilhos não mudaram.
- **Testes:** os da correção e 13 novos na regressão (contrato HTTP do 409 nas rotas de decisão e de Pedido, e os casos
  exploratórios do console). Quatro asserções existentes mudaram porque fixavam o comportamento corrigido, sem ficar
  mais fracas: o 409 do DEC arquivado em `gerar.test.ts` e `acoes-pedido.test.ts` (agora com a mensagem da demanda
  final), o erro do `getSession` em `exigir-pessoa.test.ts` e `resolver-ator-qa.test.ts` (agora `ErroLeituraSessao`, sem
  a mensagem crua) e a linha do 409 em `enviador.test.ts` (de `recusado` para `transitorio`).
- **Versão:** o `package.json` passou de 0.1.5 para 0.1.6, e `test/estatico/projeto.test.ts` confere a versão nova.
- **Documentação:**
  - estas notas;
  - a versão no `README.md`, no manual técnico e no `docs/operacao/deploy.md`;
  - no manual: cap. 02 (log, console e `ErroLeituraSessao`), 03 (vista do agente e status final), 04 e 05 (409 da
    demanda final na decisão e no Pedido), 06 (alcance da minimização na API), 07 (408 e 409), 08 (textos para a
    `ux-ui-design`), 09 (rotas, erros e exemplos) e 10 (guarda do seed);
  - no `deploy.md`: a primeira publicação (seção 4, com o bloqueio do M-1), o seed (seção 7), o `erro_requisicao` e o
    aviso (seções 8 e 9); as seções 6 e 10 vieram da `05-devops-sre.md`.

Não houve `.skip`, `.only` ou `.todo` novo, nem asserção afrouxada. O C-10, o C-21, o C-36, o C-37, a A-02 e o axe
continuam sem exceção. O único `eslint-disable-next-line no-console` novo fica na linha de `console-saneado.ts` que troca
os dois métodos, com a razão (G3.7).

### Verificações desta versão

- `pnpm test`: 195 arquivos, 3.879 de 3.879 (`04-qa-automacao.md`; a `05-devops-sre.md` repetiu sem o build em
  paralelo, com o mesmo resultado).
- `pnpm lint` e `pnpm typecheck` limpos.
- `pnpm test:e2e`, contra o build de produção: 143 de 143, sem teste pulado, três vezes seguidas, cada uma com banco
  novo. Nenhum spec precisou de ajuste.
- Testes que reproduzem os defeitos da `01-qa-funcional.md`: o sentinela fictício em `message`, `cause`, `stack` e
  `params` do erro do `getSession`, no `onRequestError` e no console (com espião no `stdout` e no `stderr` do processo);
  o `GET` e o `POST` com token de agente; o seed com quatro URLs fora do loopback; decidir e gerar em `encerrada` e
  `entregue`, pela função e pela rota; 408 e 409 pelas três tentativas.
- Revisão de código e de segurança (`04-maestro.md`): nenhum achado crítico ou alto; três médios e cinco baixos
  (abaixo).
- `docker build` local: 1,74 GB em disco e 426 MB de conteúdo, o mesmo da 0.1.5, nada publicado (`05-devops-sre.md`).
- A homologação (`construir.mjs homologar`), o ensaio de rollback (`construir.mjs ensaiar-rollback`) e o CI do PR, que
  prova os 9 SHAs, ficam para a Parada 3.

### Pendências abertas

Da revisão deste pedido (`04-maestro.md`), médios, **abertos** (M-1 a M-3 são desta revisão; não confundir com os M-01
a M-03 da 0.1.0):

- **M-1 (RF-20, LGPD): dado pessoal no texto livre lido pelo agente. Bloqueia a primeira publicação (CA-P5-16) até o
  pedido seguinte (0008) corrigi-lo ou até Fabiano e a `gestao-riscos` aceitarem o risco.** A vista mínima tira as
  chaves e o nome do autor, mas devolve ao token de agente `titulo`, `contexto`, `descricaoProblema`,
  `justificativaUrgencia`, `impactoPercebido` e `duvidasEntrada` sem passar pelo `minimizar`
  (`src/modules/demandas/consultas.ts:199-222`); o `titulo` da listagem `GET /api/demandas` também. A entrada do agente
  troca nome, e-mail, CPF, CNPJ e telefone por marcadores; pela API, um nome ou contato escrito no texto livre sai
  inteiro. O comentário do código diz "o mesmo critério da entrada do agente", e isso não é verdade hoje. Por ser dado
  pessoal, não fica como dívida sem esse aceite.
- **M-2: autoria nas leituras próprias de ESP, RSK e DEC.** `GET /api/especificacoes/:espId`,
  `GET /api/pareceres-risco/:rskId` e `GET /api/pacotes-decisao/:decId` seguem dando ao token de agente o `autor.nome`
  da conta, e o DEC também `aprovadores[].nome`, `referenciaDocumento` e `decididaPor`
  (`src/modules/especificacoes/consultas.ts:63`, `src/modules/pacotes-decisao/consultas.ts:148-155`). Ficou fora do
  M-06 por não estar no texto aprovado da ESP; precisa de dono e prazo. Recomendação do maestro: no pedido 0008, junto
  com o M-1.
- **M-3: diagnóstico do erro fora de requisição** (`src/lib/console-saneado.ts:31-32`). O que não passa pelo
  `onRequestError` (`uncaughtException`, `unhandledRejection`, `onError` do `after()`) e chega ao console perde a pilha e
  não vai ao Sentry, que roda com `defaultIntegrations: false`; aviso só de texto do Next vira `console_erro` sem pista.
  Não vaza dado; dificulta o diagnóstico em produção. Sugestão da revisão: chamar `capturarErro` quando o argumento for
  `Error` sem `digest`. Recomendação do maestro: no pedido 0008.

Da revisão deste pedido, baixos:

- **B-1:** `onRequestError` passa `erro: err` cru ao log (`src/instrumentation.ts:51`); com valor que não é `Error`, o
  `redact` só cobre um nível. Não é explorável hoje, porque o Next converte antes; `reduzirErro(err)` fecha. Junto do
  0008.
- **B-2:** o Next pode guardar `console.warn` ao carregar um módulo, e o `onError: console.error` do `next-server`,
  antes do `register()`. São avisos de API dinâmica e erros do `after()`, sem token.
- **B-3:** a guarda do seed lê o `BETTER_AUTH_URL`, não o `DATABASE_URL`. Quem trocar só a URL ainda cai na guarda do
  banco com conta e demanda. Defesa em profundidade, aceitável.
- **B-4:** os dois textos novos de 409 (`demandaFinal` em `decidir.ts` e `gerar.ts`) foram escritos na triagem e pedem a
  revisão da `ux-ui-design`, que também decide se a tela do DEC esconde as ações quando a demanda está em status final.
- **B-5:** gerar de novo o Pedido de um DEC numa demanda `entregue` passou a dar 409. Antes, o mesmo DEC gerava sempre o
  mesmo Pedido (CA-22.2) em qualquer status. É o que a ESP aprovada pede; fica registrado para quem mexer no fluxo do
  Pedido.

Registradas nas outras etapas deste pedido:

- **`erroId` fora do Sentry** (achado da `06-documentacao`): a triagem (`02-tech-lead.md`) diz que o `erroId` casa a
  linha do log com o evento no Sentry, mas o `capturarErro` (`src/lib/sentry.ts:40-46`) manda só o título
  `<classe> <code>`, os quadros da pilha e a tag `evento`. O manual descreve o código; levar o `erroId` como tag é
  decisão para o pedido 0008.
- **Risco que sobra no M-05, para a Parada 3:** a prova é de unidade. Se o Next escrever o erro de renderização direto
  no `process.stderr`, ou guardar a referência do `console.error` antes do `register()`, a peça do console não pega, e
  só a origem (token) e o registro (`erro_requisicao`) seguem garantidos. A conferência é o passo 2 da D-01 da
  `01-qa-funcional.md` na homologação: parar o `db`, abrir `/demandas` e ler o log do `app`.
- **Teste estático das actions por SHA** (`04-qa-automacao.md`): um teste em `test/estatico/` que exija
  `owner/repo@<40 hex> # vX.Y.Z` em todo `uses:` de terceiros. Fora da lista **Pode** da `05-entrega`; vai a um próximo
  pedido. Sugestão da `05-devops-sre.md`: Dependabot ou Renovate para `github-actions`, para o SHA e o comentário mudarem
  juntos.
- **Segredos `EASYPANEL_WEBHOOK_APP` e `EASYPANEL_WEBHOOK_WORKER`:** sem mudança desde a 0.1.5. Até existirem, o merge
  publica a imagem no GHCR e fica vermelho no passo "Disparar o Easypanel", sem deploy. Antes de qualquer passo, tire um
  snapshot da VPS no hPanel.
- **Rollback da 0.1.6** pelo caminho A (só trocar a imagem de `worker` e `app`), para
  `ghcr.io/wsssistemas2626-crypto/ws-orquestrador-demandas:e0d5f4c39740275c31e4f4de55874128adb52e78` (a `v0.1.5`, merge
  do PR #7). Ao voltar, o M-05 e o M-06 deixam de valer até a correção ser publicada. Na cadeia curta a volta não foi
  ensaiada: o ensaio é o `ensaiar-rollback` da Parada 3.
- A imagem local `ws-orquestrador-demandas:local` (agora a da 0.1.6) ficou no Docker da VPS. Apagá-la depende de
  confirmação de Fabiano.

Continuam abertas, sem mudança: os baixos B-1 a B-6 da 0.1.5, as versões do Next e do Better Auth acima do padrão
técnico, o médio do reteste da 0.1.0 (demanda sem saída com DEC aprovado e versão nova), as pendências da 0.1.4 e da
0.1.2 e as da 0.1.0 (seções abaixo).

## 0.1.5 — 2026-11-03

Correção do pedido `DEC-DEM-20261103-0006-v1` (cadeia curta, tipo bug), sobre a `main` da 0.1.4 (`cf36ec5`). Ainda
não foi publicada: o merge, a publicação e a configuração no Easypanel são de Fabiano.

Fecha três médios de regra de domínio da 0.1.0 (seção abaixo): M-01, M-02 e M-03. **Três comportamentos do sistema
mudam**, descritos abaixo. Não há migration nova, coluna nova nem variável de ambiente nova: o motivo novo
`demanda_final` vai no `jsonb` do evento. Não mudaram `src/db/`, `drizzle/`, `scripts/`, `.github/`, `Dockerfile` nem
o lockfile.

### O que mudou

- **M-01: o DEC da consolidação cita a ESP e o RSK que o agente leu.**
  - Antes, o agente de consolidação lia o RSK da chave da execução e a ESP mais nova, e o DEC citava a ESP e o RSK mais
    novos no momento da gravação. Um RSK ou uma ESP gravados entre o agendamento e a gravação (inclusive durante a
    chamada ao provedor, que pode levar até 120 s) faziam o DEC citar uma versão que o modelo não leu.
  - Agora `montarEntrada` (`src/modules/agentes/entrada-agente.ts`) devolve também `citados`, com o id da ESP e do RSK
    que entraram no bloco enviado ao provedor. Os ids não vão para o conteúdo enviado. O worker passa esses ids ao
    `criarPacoteDecisao` (`src/modules/pacotes-decisao/criar.ts`), que lê **essas** versões sob a trava da demanda,
    filtrando pela demanda. Id inexistente ou de outra demanda dá 404 e nada é gravado.
  - Se entrou versão mais nova depois da leitura, o DEC da consolidação **nasce desatualizado**, e a aprovação dele é
    barrada pela regra que já existia (409 "o pacote está desatualizado e não pode ser aprovado."). A execução do RSK
    novo gera o DEC coerente. O DEC desatualizado leva a demanda a `pronta_para_decisao` e agenda o aviso, como qualquer
    DEC.
  - DEC criado por pessoa (painel, rota ou Server Action) continua citando a ESP e o RSK mais novos, sob a trava. Os ids
    citados nunca vêm do corpo da requisição nem da saída do modelo.
- **M-02: ESP, RSK e DEC são recusados em demanda `entregue` ou `encerrada`.**
  - Os três serviços (`src/modules/especificacoes/servico.ts`, `src/modules/pareceres-risco/servico.ts` e
    `src/modules/pacotes-decisao/criar.ts`), pela pessoa e pelo agente, respondem 409 `conflito` com a mensagem fixa
    "Esta demanda está em status final. Não aceita nova especificação, parecer de risco nem pacote de decisão.". A
    recusa vem logo depois da trava da demanda, antes do limite por ator e de qualquer insert, evento, agente, aviso ou
    job.
  - Os status finais saem da máquina de estados (`STATUS_FINAIS`, `ehStatusFinal` e `recusarSeDemandaFinal` em
    `src/modules/demandas/transicoes.ts`): hoje são `encerrada` e `entregue`. Nos outros sete status a criação continua
    permitida.
  - A execução de agente que já estava na fila quando a demanda chegou a status final termina `ignorada`, com evento
    `agente_ignorado` e motivo `demanda_final`, **sem chamar o provedor** (`src/modules/agentes/executar.ts`). Se a
    demanda for fechada durante a chamada, o serviço recusa com 409 e a execução termina `falhou`
    (`recusada_pelo_servico`), sem nova tentativa.
- **M-03: o aviso por e-mail falha na hora na recusa definitiva e conta o erro inesperado**
  (`src/modules/avisos/aviso-dec.ts`).
  - Resposta 4xx do Resend que não é 429 (por exemplo 400, 401, 403, 422) marca o aviso `falhou` na 1.ª tentativa, com
    `aviso_email_falhou` no log e no Sentry, e o job termina sem erro. Antes, era tentada de novo até a 3.ª.
  - 429, 5xx, erro de rede, tempo limite e resposta fora do formato continuam como antes: contam a tentativa, o aviso
    fica `pendente` e a fila tenta de novo até a 3.ª.
  - Erro inesperado fora do enviador (por exemplo, falha ao montar o e-mail ou do banco no meio do envio) passa a contar
    a tentativa, numa transação própria e com a trava da linha. Na 3.ª, o aviso fica `falhou` e vai ao Sentry como a
    falha comum. Antes, o aviso ficava `pendente` para sempre, sem alerta.
  - Só quando nem a contagem é possível (banco fora), o erro sobe sem contar, e o handler
    (`src/jobs/aviso-dec-pronto.ts`) registra `aviso_erro_inesperado`, como antes.
- **Testes:** 17 testes novos de regressão na 04 e os da correção, entre eles o arquivo novo
  `src/modules/pareceres-risco/servico.test.ts`. O contrato HTTP do 409 é conferido nas três rotas. Os dois `it.each`
  que afirmavam o comportamento antigo para `encerrada` (`criar.test.ts` e `especificacoes/servico.test.ts`) mudaram de
  lista, e o caso `encerrada` virou caso de recusa.
- **e2e:** quatro testes da fila (`e2e/fila-qa.spec.ts` e `e2e/fila.spec.ts`) passaram a esperar "N demandas
  encontradas." antes do clique que pede o foco. Corrige um teste instável que já existia, sem tirar asserção.
- **Versão:** o `package.json` passou de 0.1.4 para 0.1.5, e `test/estatico/projeto.test.ts` confere a versão nova.
- **Documentação:**
  - estas notas;
  - a versão no `README.md` e no manual técnico;
  - no manual: as regras novas nos cap. 03 (status final), 04 (citação do DEC e recusa), 06 (passo 3b da execução e
    citação da consolidação), 07 (nova tentativa do aviso) e 09 (o 409 de status final, com exemplo);
  - em `docs/operacao/deploy.md`: a versão, a primeira publicação com a 0.1.5 (seção 4), o rollback da 0.1.5 (seção 6)
    e o alerta do Sentry (seção 9).

Não houve `.skip`, `.only` ou `.todo` novo, nem asserção afrouxada. A A-02, o C-11, o C-21, o C-22, o C-25, o C-36 e o
axe continuam sem exceção. O `retryLimit` e o `singletonKey` da fila do aviso não mudaram.

### Verificações desta versão

- `pnpm test`: 194 arquivos, 3.811 de 3.811 (`04-qa-automacao.md`).
- `pnpm lint` e `pnpm typecheck` limpos.
- `pnpm test:e2e`, contra o build de produção: 143 de 143, sem teste pulado, três vezes seguidas, cada uma com banco
  novo. A contagem foi reiniciada depois da correção do teste instável da fila (`04-qa-automacao.md`).
- Testes que reproduzem os defeitos da `01-qa-funcional.md`: o RSK v2 criado depois de agendar a consolidação do v1
  (resumo enviado e citação do v1, DEC desatualizado, aprovação barrada), as variantes durante a chamada ao provedor
  (RSK v2 e ESP v2), a recusa em `entregue` e `encerrada` pela pessoa e pelo agente, o 4xx definitivo pelo handler e
  pelo pg-boss real, e quatro execuções simultâneas do erro inesperado terminando em exatamente 3 tentativas.
- Revisão de código e de segurança (`04-maestro.md`): nenhum achado crítico, alto ou médio; seis baixos (abaixo).
- `docker build` local: imagem de 1,73 GB em disco e 425 MB de conteúdo, praticamente igual à 0.1.4, nada publicado
  (`05-devops-sre.md`).
- A homologação (`construir.mjs homologar`), o ensaio de rollback (`construir.mjs ensaiar-rollback`) e o CI do PR ficam
  para a Parada 3.

### Pendências abertas

Da revisão deste pedido (`04-maestro.md`), baixos, para um pedido seguinte:

- **B-1:** a regra de que `especificacaoId` e `parecerRiscoId` só vêm do worker está garantida pelo código de hoje e
  por comentário (`src/modules/pacotes-decisao/criar.ts:79-81`). Falta um teste estático de que nada em `src/app/`
  passa esses extras. A leitura filtra pela demanda de qualquer forma.
- **B-2:** erro depois de o e-mail ter saído (falha ao gravar `enviado` ou no commit) conta tentativa e tenta de novo.
  A chave de idempotência `dec-<id>` segura o reenvio, mas, depois de três erros assim, o aviso termina `falhou` com o
  e-mail entregue. Já acontecia antes.
- **B-3:** `STATUS_FINAIS` é exportado e usado só nos testes.
- **B-4:** quem filtra ou pagina a fila antes de o React assumir a lista inicial pode ficar sem o foco no resultado
  (`src/app/(painel)/demandas/FiltrosFila.tsx`, WCAG 2.4.3). O e2e agora espera a página ficar pronta; o defeito é do
  produto.
- **B-5:** o motivo `demanda_final` não tem rótulo em `MOTIVO_IGNORADO` (`src/components/rotulos.ts:163`). O histórico
  mostra só "Agente X não rodou", sem o motivo. O texto é decisão da `ux-ui-design`.
- **B-6:** três comentários de cabeçalho passam de 120 colunas (`especificacoes/servico.ts:3`,
  `pareceres-risco/servico.ts:3`, `pacotes-decisao/criar.ts:4`).

Registradas nas outras etapas deste pedido, fora do escopo dele:

- **Decidir e gerar o Pedido em demanda `encerrada`** (`02-tech-lead.md`, novo médio à parte): `registrarDecisao`
  (`src/modules/pacotes-decisao/decidir.ts`) e `gerarPedido` (`src/modules/pedido-construcao/gerar.ts`) não conferem o
  status da demanda. Um DEC pendente de uma demanda levada a `encerrada` à mão ainda pode ser aprovado e gerar Pedido.
  Isso é o que sobra da N-04 da 0.1.3: criar DEC numa demanda Encerrada passou a dar 409, mas arquivar ainda é aceito,
  e o alerta continua dizendo "A demanda foi para Encerrada." quando ela já estava. Fechada na 0.1.6 (M-08).
- **Ações de nova ESP, RSK ou DEC em demanda final** (`02-tech-lead.md`, para a `ux-ui-design`): a tela de detalhe pode
  continuar mostrando essas ações; a pessoa recebe a mensagem fixa do 409. Esconder a ação é decisão de interface.
- **409 e 408 do Resend** (`04-qa-automacao.md`, a confirmar pelo `tech-lead`): pela regra nova, todo 4xx que não é 429
  falha na hora. Se o Resend responder 409 a uma requisição concorrente com a mesma `Idempotency-Key`, ou 408, esse caso
  passageiro deixa de ser tentado de novo. Fechada na 0.1.6.
- **Versões do Next e do Better Auth** (`05-devops-sre.md`): o build usa next 16.4.1 e better-auth 1.7.7, acima da
  referência do padrão técnico (16.3.8 e 1.7.6). Vem da 0.1.0 (correção S-01); falta ADR ou a atualização do padrão.
- **Médio do reteste da 0.1.0** (demanda sem saída com DEC aprovado e versão nova): continua aberto. A recusa da 0.1.5
  vale só para status final, não para demanda com DEC aprovado.

Da entrega (`05-devops-sre.md`), para Fabiano:

- **Segredos `EASYPANEL_WEBHOOK_APP` e `EASYPANEL_WEBHOOK_WORKER`.** Ainda não existem no GitHub. Até existirem:
  - todo push na `main` publica a imagem no GHCR (`:<sha>`, `:v0.1.5`, `:latest`) e fica vermelho no passo "Disparar o
    Easypanel", sem deploy;
  - a limpeza das versões antigas do GHCR não roda, e o pacote acumula mais de 2 versões.

  O merge da 0.1.5 cai nesse caso. Antes de qualquer passo, tire um snapshot da VPS no hPanel.
- **Primeira publicação de verdade** pela seção 4 do `docs/operacao/deploy.md`, com a `:latest`, que depois do merge é
  a 0.1.5, e as mesmas 7 migrations da 0.1.0. A 0.1.5 não traz migration: a seção 5 (backup → migrate → deploy) não se
  aplica a ela.
- **Rollback da 0.1.5** pelo caminho A (só trocar a imagem de `worker` e `app`, sem restaurar backup), para
  `ghcr.io/wsssistemas2626-crypto/ws-orquestrador-demandas:cf36ec5fe634ec27004817e30f656d92a80eb23d` (a `v0.1.4`, merge
  do PR #6). Antes de voltar, confirme a tag em Packages: o `devops-sre` não conferiu o GHCR. Na cadeia curta a volta
  não foi ensaiada: o ensaio é o `ensaiar-rollback` da Parada 3.
- **Mudança que a operação vê no Sentry:** o alerta "erro novo no Sentry" (seção 9 do `deploy.md`) passa a receber
  `aviso_email_falhou` também no 4xx definitivo e no erro inesperado; `aviso_erro_inesperado` fica só para o banco fora.
  Nenhuma das três mudanças pede ação no painel.
- **Conferência do `.env.example` sem grep nesta versão.** O diff não acrescenta nem remove leitura de `process.env`;
  a conferência se apoia nesse diff vazio e no grep do pedido 0003. Nenhuma variável nova.
- Continuam de antes, sem mudança neste pedido: as actions por SHA e a imagem de cerca de 1,7 GB por causa do `tsx`
  (seção 10 do `deploy.md`).
- A imagem local `ws-orquestrador-demandas:local` (1,73 GB, agora a da 0.1.5) ficou no Docker da VPS. Apagá-la depende
  de confirmação de Fabiano.

Continuam abertas, sem mudança: os médios M-04 a M-07 da 0.1.0, as pendências da 0.1.4 (B-1, B-2 e o Prettier fora do
CI), as da 0.1.2 registradas nas outras etapas (limite do C-36 em execuções repetidas, teste C-13 sensível a CPU, login
TOTP em falhas em sequência, buscadores do seed nas outras specs) e as da 0.1.0 (seções abaixo).

## 0.1.4 — 2026-11-02

Correção do pedido `DEC-DEM-20261102-0005-v1` (cadeia curta, tipo bug), sobre a `main` da 0.1.3 (`00a924e`). Ainda
não foi publicada: o merge, a publicação e a configuração no Easypanel são de Fabiano.

**Nenhum comportamento do sistema muda.** Mudaram só `e2e/decisao.spec.ts`, a conferência da versão em
`test/estatico/projeto.test.ts`, o campo `version` do `package.json`, e entrou o teste novo
`test/estatico/decisao-e2e.test.ts`. Não mudaram `src/`, `scripts/`, `drizzle/`, `.github/`, `Dockerfile`,
`playwright.config.ts` nem `e2e/apoio.ts`. Não há migration nova nem variável de ambiente nova. O axe não achou
violação na tela arquivada, então a tela não precisou de correção. A imagem só difere da 0.1.3 no `package.json`:
`e2e/` e `test/` não entram nela.

Fecha as duas pendências da revisão da 0.1.3 (seção abaixo): a B-1 estética do cabeçalho da `decisao.spec.ts` e o
estado arquivado sem axe.

### O que mudou

- **O teste "Arquivar" passa pelo axe na tela arquivada** (`e2e/decisao.spec.ts:348`). Depois do alerta "Pacote
  arquivado. A demanda foi para Encerrada." e das conferências `statusDecisao` `arquivada` e status `encerrada`, ele
  chama `semViolacoes(page, 'T11 arquivado')` (`:366`). A chamada é a mesma dos outros estados, sem regra desligada nem
  elemento excluído. A pré-condição (`exigeBancoRecemSemeado(ORIGENS_DO_FLUXO.includes(status), ...)`) e as
  conferências de status antes e depois de arquivar continuam iguais às da 0.1.3. Com isso, uma violação de
  acessibilidade na tela arquivada passa a reprovar o CI.
- **Comentário do cabeçalho da `decisao.spec.ts`** (`:1-28`): a quebra das linhas foi refeita, sem linha órfã e com no
  máximo 120 caracteres por linha (antes, as linhas 1, 3, 6 e 20 passavam disso, e a linha 7 tinha só "(08-correcao,
  A-04: o nível"). A frase do axe passou a listar todos os estados que têm axe: pendente (com e sem rascunho de agente),
  com erro, com o diálogo aberto, sem formulário, com o conflito da A-02, desatualizado e decidido (aprovado, aprovado
  nas duas contas, devolvido e arquivado). No diff, só mudaram linhas que começam com `//`.
- **Teste novo `test/estatico/decisao-e2e.test.ts`** (14 testes, só leitura de arquivo, sem banco nem relógio). Roda no
  `pnpm test` e confere:
  - que o cabeçalho da `decisao.spec.ts` não tem linha acima de 120 caracteres nem linha órfã, e que a frase do axe cita
    o arquivado;
  - que o "Arquivar" chama `semViolacoes(page, 'T11 arquivado')` uma vez, depois do alerta e das três conferências de
    status, sem navegação no meio, com a pré-condição e as conferências da 0.1.3;
  - que a spec só pula pela pré-condição, com mensagem;
  - que nenhum arquivo `e2e/**/*.ts` usa `disableRules`, `disableOtherRules`, `exclude`, `include`, `withRules` ou
    `options` do axe, e que só `e2e/apoio.ts` monta o `AxeBuilder`, com `TAGS_AXE`.
- **Versão:** o `package.json` passou de 0.1.3 para 0.1.4, e `test/estatico/projeto.test.ts` confere a versão nova.
- **Documentação:**
  - estas notas;
  - a versão no `README.md` e no manual técnico, e o teste estático do axe no cap. 08 do manual;
  - em `docs/operacao/deploy.md`: a versão, a primeira publicação com a 0.1.4 (seção 4) e o rollback da 0.1.4
    (seção 6).

Não houve `.skip`, `.only`, `.fixme` ou `.todo` novo, nem asserção afrouxada. O axe (`semViolacoes` e `TAGS_AXE`), o
C-36 e a A-02 ficaram iguais, e `retries`, `workers` e `fullyParallel` não mudaram.

### Verificações desta versão

- `pnpm test`: 193 arquivos, 3.711 de 3.711, com os 14 testes novos (`04-qa-automacao.md`).
- `pnpm lint` e `pnpm typecheck` limpos.
- `pnpm test:e2e`, contra o build de produção: 143 de 143, sem teste pulado, três vezes seguidas, cada uma com banco
  novo. Nas três, o "Arquivar" aparece aprovado, e não pulado (`04-qa-automacao.md`).
- `e2e/decisao.spec.ts --repeat-each=3` num banco só, sem `CI`: 19 passaram, 8 pulados e nenhuma falha. A 1.ª
  repetição passa os 9 testes, o "Arquivar" com o axe do arquivado incluído; a 2.ª e a 3.ª passam 5 (C-14, M-01, P1-b,
  A-02 e o de 404 e sessão) e pulam 4 ("nível cto: aprovar A", "dupla aprovação", "CA-12.4" e "Arquivar"). O reporter
  JSON mostrou a mensagem `exige banco recém-semeado: ...` em cada pulo.
- Controle negativo do axe, temporário e desfeito: com um `<img>` sem `alt` injetado na tela arquivada, o "Arquivar"
  reprovou com `axe em T11 arquivado`, regra `image-alt`. Sem a linha `semViolacoes` nova, o teste estático reprovou.
- Largura do cabeçalho: a linha mais longa tem 120 caracteres, medida pelo teste estático e conferida com `awk` na
  revisão (`04-maestro.md`).
- Revisão de código e de segurança (`04-maestro.md`): nenhum achado crítico, alto ou médio; dois baixos (abaixo).
- `docker build` local: imagem de 1,74 GB em disco e 425 MB de conteúdo, praticamente igual à 0.1.3, nada publicado
  (`05-devops-sre.md`).
- A homologação (`construir.mjs homologar`), o ensaio de rollback (`construir.mjs ensaiar-rollback`) e o CI do PR ficam
  para a Parada 3.

### Pendências abertas

Da revisão deste pedido (`04-maestro.md`), em testes e sem efeito no sistema:

- **B-1 (baixo), para quem mexer em `test/estatico/decisao-e2e.test.ts` ou em `e2e/apoio.ts`.** A trava "nenhum e2e
  desliga o axe" (`test/estatico/decisao-e2e.test.ts:186` e `:193-199`) não pega um `r.violations.filter(...)` posto em
  `e2e/apoio.ts` antes do `map`, e a varredura `e2e/**/*.ts` não olha `.tsx`, `.js` nem `.mjs`. Nada foi afrouxado
  neste pedido: é um limite do teste novo.
- **B-2 (baixo), para quem refatorar `e2e/decisao.spec.ts` ou `e2e/apoio.ts`.** O teste estático
  (`test/estatico/decisao-e2e.test.ts:144-150` e `:196-198`) confere trechos exatos do código desses arquivos (a linha
  de `ORIGENS_DO_FLUXO`, o `if (process.env.CI)`, o `new AxeBuilder`). Uma refatoração legítima reprova o teste e exige
  atualizá-lo junto. É de propósito: mudar esses controles exige decisão explícita.
- **Prettier fora do CI.** O `prettier --check` acusa 548 arquivos da `main`, inclusive os desta versão. O Prettier não
  está no CI nem no `pnpm lint`. Se o time quiser, cabe num pedido próprio.
- Para Fabiano: continuam as pendências da primeira publicação registradas nos PR #1 a #5 (abaixo).

Da entrega (`05-devops-sre.md`), para Fabiano:

- **Segredos `EASYPANEL_WEBHOOK_APP` e `EASYPANEL_WEBHOOK_WORKER`.** Ainda não existem no GitHub. Até existirem:
  - todo push na `main` publica a imagem no GHCR (`:<sha>`, `:v0.1.4`, `:latest`) e fica vermelho no passo "Disparar o
    Easypanel", sem deploy;
  - a limpeza das versões antigas do GHCR não roda, e o pacote acumula mais de 2 versões.

  O merge da 0.1.4 cai nesse caso. Antes de qualquer passo, tire um snapshot da VPS no hPanel.
- **Primeira publicação de verdade** pela seção 4 do `docs/operacao/deploy.md`, com a `:latest`, que depois do merge é
  a 0.1.4, e as mesmas 7 migrations da 0.1.0. A 0.1.4 não traz migration: a seção 5 (backup → migrate → deploy) não se
  aplica a ela.
- **Rollback da 0.1.4** pelo caminho A (só trocar a imagem de `worker` e `app`, sem restaurar backup), para
  `ghcr.io/wsssistemas2626-crypto/ws-orquestrador-demandas:00a924ec746d731c9c0c9fb9a95bcf4c6d7f3c17` (a `v0.1.3`, merge
  do PR #5). Antes de voltar, confirme a tag em Packages: o `devops-sre` não conferiu o GHCR. Na cadeia curta a volta
  não foi ensaiada: o ensaio é o `ensaiar-rollback` da Parada 3.
- **Conferência do `.env.example` sem grep nesta versão.** Como `src/` não mudou, ela se apoia no diff vazio e na
  conferência com grep da 0.1.2. Nenhuma variável nova.
- Continuam de antes, sem mudança neste pedido: as actions por SHA e a imagem de cerca de 1,7 GB por causa do `tsx`
  (seção 10 do `deploy.md`).
- A imagem local `ws-orquestrador-demandas:local` (1,74 GB, agora a da 0.1.4) ficou no Docker da VPS. Apagá-la depende
  de confirmação de Fabiano.

Continuam abertas, sem mudança: a N-04 da 0.1.3 (a API aceita criar e arquivar DEC numa demanda Encerrada, e o alerta
diz "A demanda foi para Encerrada." mesmo quando ela já estava), as pendências da 0.1.2 registradas nas outras etapas
(limite do C-36 em execuções repetidas, teste C-13 sensível a CPU, login TOTP em falhas em sequência, buscadores do
seed nas outras specs) e as da 0.1.0 (seções abaixo).

## 0.1.3 — 2026-11-02

Correção do pedido `DEC-DEM-20261102-0004-v1` (cadeia curta, tipo bug), sobre a `main` da 0.1.2 (`b8a8c44`). Ainda
não foi publicada: o merge, a publicação e a configuração no Easypanel são de Fabiano.

**Nenhum comportamento do sistema muda.** Mudaram só `e2e/decisao.spec.ts`, a conferência da versão em
`test/estatico/projeto.test.ts` e o campo `version` do `package.json`. Não mudaram `src/`, `scripts/`, `drizzle/`,
`.github/`, `Dockerfile`, `playwright.config.ts`, `e2e/apoio.ts`, `e2e/preparacao.ts` nem a função
`exigeBancoRecemSemeado`. Não há migration nova nem variável de ambiente nova. A imagem só difere da 0.1.2 no
`package.json`: `e2e/` e `test/` não entram nela.

Fecha a B-01 da revisão da 0.1.2 (seção abaixo): o "Arquivar" aceitava a demanda já `encerrada` e passava sem provar a
mudança de status.

### O que mudou

- **O teste "Arquivar" prova a mudança para Encerrada também fora do CI** (`e2e/decisao.spec.ts:346`, título
  `Arquivar → "Pacote arquivado. A demanda foi para Encerrada."`, sem o "; 404 e sem sessão" de antes).
  - A pré-condição (`:353`) aceita só a partida de um status de `ORIGENS_DO_FLUXO` (`nova`, `em_analise`,
    `aguardando_informacao`, `pronta_para_decisao`), a origem da transição `decisao_arquivada`. `encerrada` deixou de ser
    aceita: dela, arquivar grava a decisão mas não muda o status.
  - Com a demanda já `encerrada` e sem a variável `CI`, o teste é pulado com a mensagem
    `exige banco recém-semeado: a demanda <DEM-id> está encerrada, e o arquivamento não prova a mudança para Encerrada`.
    Com `CI` (GitHub Actions e `construir.mjs homologar`), a mesma pré-condição falsa **reprova** o teste.
  - O teste confere o status antes e depois de arquivar: `pronta_para_decisao` depois do DEC novo e antes de arquivar
    (`:357`), `statusDecisao` `arquivada` no DEC (`:362`) e `encerrada` na demanda (`:363`). O alerta "Pacote arquivado.
    A demanda foi para Encerrada." é texto fixo e não serve de prova sozinho.
- **Teste novo de 404 e sessão, separado do "Arquivar"** (`e2e/decisao.spec.ts:367`,
  `404 para DEC inexistente, id de outro tipo e caminho inválido; sem sessão, a decisão vai para /entrar`). As
  conferências que estavam no fim do "Arquivar" (três caminhos com 404 e o redirecionamento para `/entrar` sem sessão)
  foram para ele, sem perder nenhuma. Não tem pré-condição nem POST e roda em qualquer banco, inclusive quando o
  "Arquivar" é pulado numa execução repetida. A sessão usa o DEC de rascunho de agente do seed, e o 404 usa a versão
  seguinte à mais nova, lida no próprio teste.
- **Comentário do cabeçalho da `decisao.spec.ts`:** o "Arquivar" passou para a lista dos testes que exigem banco
  recém-semeado, e o de 404 e sessão foi para a dos que rodam em qualquer banco.
- **Versão:** o `package.json` passou de 0.1.2 para 0.1.3, e `test/estatico/projeto.test.ts` confere a versão nova.
- **Documentação:**
  - estas notas;
  - a versão no `README.md` e no manual técnico;
  - em `docs/operacao/deploy.md`: a versão, a primeira publicação com a 0.1.3 (seção 4) e o rollback da 0.1.3
    (seção 6).

Não houve `.skip`, `.only`, `.fixme` ou `.todo` novo, nem asserção afrouxada. O axe (`semViolacoes`), o C-36 e a A-02
ficaram iguais, e `retries`, `workers` e `fullyParallel` não mudaram.

### Verificações desta versão

- `pnpm test`: 192 arquivos, 3.697 de 3.697 (`03-engenheiro-frontend.md` e `04-qa-automacao.md`).
- `pnpm lint` e `pnpm typecheck` limpos.
- `pnpm test:e2e`, contra o build de produção: 143 de 143, sem teste pulado, três vezes seguidas, cada uma com banco
  novo (`04-qa-automacao.md`).
- `e2e/decisao.spec.ts --repeat-each=3` num banco só, sem `CI`: 19 passaram, 8 pulados com a mensagem
  `exige banco recém-semeado: ...` e nenhuma falha. A 1.ª repetição passa os 9 testes; a 2.ª e a 3.ª passam 5 (C-14,
  M-01, P1-b, A-02 e o de 404 e sessão) e pulam 4 ("nível cto: aprovar A", "dupla aprovação", "CA-12.4" e
  "Arquivar").
- Reprodução do defeito, `--grep "Arquivar" --repeat-each=2`: com as conferências novas e a pré-condição antiga, a 2.ª
  repetição falhou em "antes de arquivar" (esperado `pronta_para_decisao`, recebido `encerrada`); com a correção, ela é
  pulada com a mensagem (`03-engenheiro-frontend.md`).
- Revisão de código e de segurança (`04-maestro.md`): nenhum achado crítico, alto ou médio.
- `docker build` local: imagem de 1,73 GB em disco e 425 MB de conteúdo, igual à 0.1.2, nada publicado
  (`05-devops-sre.md`).
- O ramo com `CI` do "Arquivar" foi provado pela leitura: a prova executada fica com o `construir.mjs homologar` (que
  passa `CI`) e com o CI do PR, na Parada 3. A homologação e o ensaio de rollback (`construir.mjs ensaiar-rollback`)
  também ficam para a Parada 3.

### Pendências abertas

Da revisão deste pedido (`04-maestro.md`), em testes e sem efeito no sistema:

- **B-1 (baixo, estético), para quem mexer na `decisao.spec.ts` da próxima vez.** No comentário de cabeçalho
  (`e2e/decisao.spec.ts:6-8`), a quebra de linha deixou "(08-correcao, A-04: o nível" sozinho numa linha.
- **Axe no estado "arquivado" (observação, não é achado deste pedido).** O cabeçalho da `decisao.spec.ts` diz que o axe
  roda nos estados pendente, desatualizado, com erro e decidido, mas o estado arquivado não tem `semViolacoes`. Já era
  assim na 0.1.2. Se o time quiser cobrir, cabe num pedido próprio.
- Para Fabiano: continuam as pendências da primeira publicação registradas nos PR #1 a #3 (abaixo).

Da entrega (`05-devops-sre.md`), para Fabiano:

- **Segredos `EASYPANEL_WEBHOOK_APP` e `EASYPANEL_WEBHOOK_WORKER`.** Ainda não existem no GitHub. Até existirem:
  - todo push na `main` publica a imagem no GHCR (`:<sha>`, `:v0.1.3`, `:latest`) e fica vermelho no passo "Disparar o
    Easypanel", sem deploy;
  - a limpeza das versões antigas do GHCR não roda, e o pacote acumula mais de 2 versões.

  O merge da 0.1.3 cai nesse caso. Antes de qualquer passo, tire um snapshot da VPS no hPanel.
- **Primeira publicação de verdade** pela seção 4 do `docs/operacao/deploy.md`, com a `:latest`, que depois do merge é
  a 0.1.3, e as mesmas 7 migrations da 0.1.0. A 0.1.3 não traz migration: a seção 5 (backup → migrate → deploy) não se
  aplica a ela.
- **Rollback da 0.1.3** pelo caminho A (só trocar a imagem de `worker` e `app`, sem restaurar backup), para
  `ghcr.io/wsssistemas2626-crypto/ws-orquestrador-demandas:b8a8c4457dc0603ffb2fc30418cfe906d6684131` (a `v0.1.2`, merge
  do PR #4). Se essa tag não estiver em Packages, a alternativa com o mesmo código é a do merge do PR #3
  (`01a26a8321a1bd630c6bb1f70a8b68bfa5bd775f`). Antes de voltar, confirme a tag em Packages: o `devops-sre` não
  conferiu o GHCR. Na cadeia curta a volta não foi ensaiada: o ensaio é o `ensaiar-rollback` da Parada 3.
- **Conferência do `.env.example` sem grep nesta versão.** Como `src/` não mudou, ela se apoia no diff vazio e na
  conferência com grep da 0.1.2. Nenhuma variável nova.
- Continuam de antes, sem mudança neste pedido: as actions por SHA e a imagem de cerca de 1,7 GB por causa do `tsx`
  (seção 10 do `deploy.md`).
- A imagem local `ws-orquestrador-demandas:local` (1,73 GB, agora a da 0.1.3) ficou no Docker da VPS. Apagá-la depende
  de confirmação de Fabiano.

Registrada nas outras etapas deste pedido, fora do escopo dele:

- **N-04, observação de produto** (`01-qa-funcional.md`, `02-tech-lead.md`, `04-qa-automacao.md`): a API aceita criar e
  arquivar DEC numa demanda Encerrada, e o alerta diz "A demanda foi para Encerrada." mesmo quando ela já estava. Fica
  para uma demanda própria, se Fabiano quiser, com o `analista-requisitos`.

Continuam abertas, sem mudança, as pendências da 0.1.2 registradas nas outras etapas (limite do C-36 em execuções
repetidas, teste C-13 sensível a CPU, login TOTP em falhas em sequência, buscadores do seed nas outras specs) e as da
0.1.0 (seção abaixo).

## 0.1.2 — 2026-11-02

Correção do pedido `DEC-DEM-20261102-0003-v1` (cadeia curta, tipo bug), sobre a `main` da 0.1.1 (`30b71b5`). Ainda
não foi publicada: o merge, a publicação e a configuração no Easypanel são de Fabiano.

**Nenhum comportamento do sistema muda.** Mudaram só os testes e2e, o comentário do topo do `playwright.config.ts`, a
conferência da versão em `test/estatico/projeto.test.ts` e o campo `version` do `package.json`. Não mudaram `src/`,
`scripts/`, `drizzle/`, `.github/`, `Dockerfile`, `e2e/servidor.ts` nem nenhuma linha de configuração do Playwright
(`workers: 1`, `retries: 0`, `fullyParallel: false`, `forbidOnly`, `webServer`). Não há migration nova nem variável de
ambiente nova. A imagem só difere da 0.1.1 no `package.json`: `e2e/`, `test/` e `playwright.config.ts` não entram nela.

Fecha as pendências M-01, B-01 e B-02 de teste registradas na 0.1.1 (seção abaixo).

### O que mudou

- **M-01: a preparação da demanda da `decisao.spec.ts` completa uma falha parcial.** Antes, ela olhava só se a demanda
  tinha ESP e, se não tinha, criava a ESP e o RSK juntos. Se o RSK falhasse depois de a ESP gravar, as execuções
  seguintes pulavam o RSK, e os testes de decisão recebiam 400 `Faltam itens para o pacote.` até um seed novo. Agora a
  função `prepararEspERsk` (`e2e/preparacao.ts`, arquivo novo) confere a lista de ESP e a de RSK separadamente e cria só
  o que falta, primeiro a ESP. A falha de uma criação não é engolida: o teste reprova, e a chamada seguinte completa o
  que ficou faltando, sem versão a mais. A dupla aprovação usa a mesma preparação.
- **B-01: o duplo clique e a T07 não supõem mais `v1`** (`e2e/parecer-risco-qa.spec.ts`). Os dois leem a lista de RSK
  ou de ESP antes de agir e calculam o id esperado com `proximoId` (`e2e/preparacao.ts`): a versão mais nova mais 1, pelo
  número. O id vai no botão `Gravar`, com nome exato (sem isso, `-v1` casaria com `-v10`), na URL, no alerta e no corpo
  da Server Action. Depois de agir, a lista tem de ser exatamente a versão nova na frente e as antigas na mesma ordem. A
  T07 lê o `escopoInclui` da versão de id esperado, e não da primeira da lista. O sentinela do duplo clique passou a ser
  gerado em cada execução.
- **B-01: a `decisao.spec.ts` confere o estado de partida antes de agir.** "nível cto: aprovar A", "dupla aprovação" e
  "CA-12.4" precisam de uma demanda sem DEC aprovado ou num status de onde o fluxo ainda anda (`nova`, `em_analise`,
  `aguardando_informacao`, `pronta_para_decisao`). A conferência roda depois das leituras e antes de qualquer criação:
  - sem a variável `CI`, o teste é pulado com a mensagem `exige banco recém-semeado: <motivo>`;
  - com `CI` (GitHub Actions e `construir.mjs homologar`), a pré-condição falsa **reprova** o teste. Nesses ambientes o
    banco é sempre novo, e a pré-condição falsa ali é defeito.

  O teste pulado não gasta o limite do C-36 nem deixa estado no banco. Não há `return` silencioso, `test.skip` sem
  condição nem exceção à A-02 ou ao C-36.
- **Teste novo da A-02** em `e2e/decisao.spec.ts`, que roda em qualquer banco: com um DEC aprovado na demanda, aprovar
  outro mostra `Não foi possível concluir: outro pacote desta demanda já está aprovado.`, o pacote novo continua
  `pendente` e a demanda tem exatamente um DEC `aprovada`. O axe roda também nesse estado da T11.
- **Teste novo da M-01** em `e2e/decisao.spec.ts`: chama a preparação duas vezes contra o banco e confere que a lista
  vazia ganha só a v1 e a que já tinha versão fica igual.
- **`e2e/preparacao.spec.ts`, arquivo novo:** 12 testes sem navegador e sem API, com falsos, para `prepararEspERsk`
  (inclusive a falha parcial e a falha que se propaga), `procurarEmPaginas` e `proximoId`.
- **Busca no seed com paginação.** `demandaDoSeed` (`e2e/apoio.ts`) e a busca do DEC de rascunho de agente da
  `decisao.spec.ts` percorrem as páginas de 100 com `offset` até achar o item ou chegar ao total. Antes, liam só a
  primeira página.
- **Versão do 404 calculada.** O teste "Arquivar" usava `DEC-<demanda>-v9` como versão inexistente, que passa a existir
  na 3.ª execução contra o mesmo banco. Agora usa a versão seguinte à mais nova, lida logo antes.
- **Comentário do `playwright.config.ts`** (linhas 4-9): descreve as duas fontes de dado do e2e, o seed fictício e a API
  pela sessão da página. Diz também que as demandas do seed acumulam versões e decisões entre execuções contra o mesmo
  banco, e que o teste que precisa de banco recém-semeado diz isso ao ser pulado.
- **Versão:** o `package.json` passou de 0.1.1 para 0.1.2, e `test/estatico/projeto.test.ts` confere a versão nova.
- **Documentação:**
  - estas notas;
  - a versão no `README.md` e no manual técnico, e no `README.md` o que acontece ao rodar o e2e de novo contra o mesmo
    banco;
  - em `docs/operacao/deploy.md`: a versão, a primeira publicação com a 0.1.2 (seção 4) e o rollback da 0.1.2
    (seção 6).

### Verificações desta versão

- `pnpm test`: 192 arquivos, 3.697 de 3.697 (`03-engenheiro-frontend.md` e `04-qa-automacao.md`).
- `pnpm lint` e `pnpm typecheck` limpos.
- `pnpm test:e2e`, contra o build de produção: 142 de 142, sem teste pulado, três vezes seguidas, cada uma com banco
  novo (`04-qa-automacao.md`).
- As três specs do achado com `--repeat-each=3` num banco só: 75 passaram, 6 pulados com a mensagem
  `exige banco recém-semeado: ...` (só "aprovar A", "dupla aprovação" e "CA-12.4", na 2.ª e na 3.ª repetição) e nenhuma
  falha.
- Rodada com a M-01 forçada pelo estado (só a ESP gravada, sem o RSK): passou com a correção e falhou com a guarda
  antiga (`04-qa-automacao.md`).
- `docker build` local: imagem de 1,73 GB em disco e 425 MB de conteúdo, igual à 0.1.1, nada publicado
  (`05-devops-sre.md`).
- A homologação (`construir.mjs homologar`) e o ensaio de rollback (`construir.mjs ensaiar-rollback`) ficam para a
  Parada 3.

### Pendências abertas

Da revisão deste pedido (`04-maestro.md`), em testes e sem efeito no sistema:

- **B-01 desta revisão (baixo), para o `qa-automacao` num pedido seguinte.** Numa execução repetida, o teste "Arquivar"
  (`e2e/decisao.spec.ts:348`) aceita a demanda que já está `encerrada`. Nesse caso, a conferência de que o status passou
  a `encerrada` passa sem provar a mudança. No CI e no `homologar`, com banco novo, a mudança continua provada.
  Sugestão: no CI, exigir só os status de onde o fluxo anda; fora dele, anotar no teste que a mudança de status não foi
  conferida.
- Para Fabiano: continuam as pendências da primeira publicação registradas nos PR #1 e #2 (abaixo).

Da entrega (`05-devops-sre.md`), para Fabiano:

- **Segredos `EASYPANEL_WEBHOOK_APP` e `EASYPANEL_WEBHOOK_WORKER`.** Ainda não existem no GitHub. Até existirem:
  - todo push na `main` publica a imagem no GHCR (`:<sha>`, `:v0.1.2`, `:latest`) e fica vermelho no passo "Disparar o
    Easypanel", sem deploy;
  - a limpeza das versões antigas do GHCR não roda, e o pacote acumula mais de 2 versões.

  O merge da 0.1.2 cai nesse caso. Antes de qualquer passo, tire um snapshot da VPS no hPanel.
- **Primeira publicação de verdade** pela seção 4 do `docs/operacao/deploy.md`, com a `:latest`, que depois do merge é
  a 0.1.2, e as mesmas 7 migrations da 0.1.0.
- **Rollback da 0.1.2** pelo caminho A (só trocar a imagem, sem restaurar backup), para
  `ghcr.io/wsssistemas2626-crypto/ws-orquestrador-demandas:30b71b5185cb58d403847b95532e54b5a299e77a` (a `v0.1.1`). Antes
  de voltar, confirme a tag em Packages. Na cadeia curta ele não foi ensaiado: o ensaio é o `ensaiar-rollback` da
  Parada 3.
- Continuam de antes, sem mudança neste pedido: as actions por SHA e a imagem de cerca de 1,7 GB por causa do `tsx`
  (seção 10 do `deploy.md`).
- A imagem local `ws-orquestrador-demandas:local` (1,73 GB, agora a da 0.1.2) ficou no Docker da VPS. Apagá-la depende
  de confirmação de Fabiano.

Registradas nas outras etapas deste pedido, fora do escopo dele:

- **Limite do C-36 em execuções repetidas** (`02-tech-lead.md`, N-02): a suíte e2e **inteira** rodada duas vezes na
  mesma hora contra a mesma homologação recebe 429, porque a conta "cto" cria 27 demandas por execução e o limite é 30
  por hora. É o controle funcionando. Contra a mesma homologação, a 2.ª execução completa só vale com uma hora de
  intervalo.
- **N-04, observação de produto** (`01-qa-funcional.md`, `02-tech-lead.md`): a API cria DEC numa demanda Encerrada, e a
  devolução depois disso mostra "A demanda voltou para Em análise." sem que o status mude. Fica para uma demanda
  própria, se Fabiano quiser, com o `analista-requisitos` (relaciona-se com a M-02 da 0.1.0).
- **Teste C-13 sensível a CPU disputada** (`04-qa-automacao.md`): `src/modules/pacotes-decisao/concorrencia.test.ts:73`
  estourou os 30 s com o `pnpm test` rodando junto do lint e do typecheck, e passou sozinho. Para o `tech-lead` e a
  `qualidade`.
- **Login TOTP em falhas em sequência** (`04-qa-automacao.md`): quando vários testes falham em menos de 1 s, o login da
  conta "cto" na mesma janela do TOTP é recusado (`e2e/apoio.ts:39`), e isso esconde a causa real da falha. Para o
  `tech-lead`, numa demanda própria.
- **Buscadores do seed nas outras specs** (`02-tech-lead.md`, minor): `e2e/axe-todas.spec.ts` e
  `e2e/pedido-construcao.spec.ts` ainda têm busca própria, só na primeira página de 100 (`limit=100`, sem `offset`), e
  podem passar a usar a `demandaDoSeed` de `e2e/apoio.ts`, que pagina.
- **Arquivos de apoio da regressão** (`04-qa-automacao.md`): em `e2e/test-results/`, ignorado pelo git, ficaram o
  reporter auxiliar de contagem e os JSONs das execuções. Não entram em commit; podem ser apagados.

Continuam abertas, sem mudança, as pendências da 0.1.0 (seção abaixo): os médios M-01 a M-07 e o médio novo do
reteste, a leitura do QR com aparelho real, a configuração do pipeline e do Easypanel e as pendências das outras áreas
antes de ligar agente.

## 0.1.1 — 2026-11-02

Correção do pedido `DEC-DEM-20261102-0002-v1` (cadeia curta, tipo bug), sobre a `main` da 0.1.0 (`dd8ddee`). Ainda
não foi publicada: o merge, a publicação e a configuração no Easypanel são de Fabiano.

**Nenhum comportamento do sistema muda.** Mudaram só testes e2e, o seed fictício e a versão. Não mudaram `src/`,
`drizzle/`, `.github/`, `Dockerfile`, `playwright.config.ts` nem `e2e/servidor.ts`. Não há migration nova nem variável de
ambiente nova. A imagem só difere da 0.1.0 no `scripts/seed-ficticio.ts` e no `package.json`.

### O que mudou

- **Três testes e2e instáveis no CI do PR #1** (execução 41249512830, commit `e0f3933`) foram estabilizados, e nenhum
  deles verifica menos do que antes:
  - **`document-title` falso** em "T12 com agente ligado" (`e2e/agentes-teto.spec.ts`) e em "T11 decidido"
    (`e2e/decisao.spec.ts`). Depois de uma Server Action, o Next 16 re-renderiza a página, e o `<title>` chega por
    streaming depois do corpo. O axe rodava nesse intervalo. Agora `semViolacoes` (`e2e/apoio.ts`) espera a página ter
    `<title>` não vazio por até 5 s antes de rodar o axe. Se o título não chegar, o axe roda assim mesmo e reprova pela
    regra `document-title`. As `TAGS_AXE` são as mesmas, e nenhuma regra foi desligada ou filtrada.
  - **429 em "T07 da ESP com a correção da Lista de textos"** (`e2e/parecer-risco-qa.spec.ts`). A conta "cto" fechava a
    suíte com 30 de 30 demandas na hora. Quando um teste da `decisao.spec.ts` falhava, o worker novo do Playwright criava
    a 31ª demanda. Agora a T07, o duplo clique do parecer de risco e a `decisao.spec.ts` usam demandas fictícias do seed,
    pela função nova `demandaDoSeed` (`e2e/apoio.ts`), e não criam demanda pela API. A `decisao.spec.ts` deixou de
    guardar a demanda numa variável do módulo, e um worker novo não cria mais demanda. Com isso, a "cto" fecha a suíte
    com 27 de 30. O limite do C-36 (`conferirLimite`, 30 demandas por hora por ator) não mudou e continua testado em
    `src/modules/limites.test.ts` e `src/app/api/demandas/demandas.bordas.test.ts`.
- **Teste novo `e2e/sem-violacoes.spec.ts`**, em `/configuracao/agentes`, com dois casos:
  - corrida: o `<title>` volta 500 ms depois do corpo. Tem de passar, e antes da correção falhava com `document-title`;
  - controle negativo: uma tela sem `<title>` continua reprovada pela regra `document-title`.
- **Seed fictício** (`scripts/seed-ficticio.ts`): entraram três demandas próprias do e2e, de tipo `melhoria`, em Nova,
  sem versão e criadas pela conta fictícia `sem2fa`:
  - "Demanda da decisão (fictício)";
  - "Duplo clique no parecer de risco (fictício)";
  - "Lista de textos da especificação (fictício)".

  O seed passa de 11 para 14 demandas: 5 da conta `cto` e 9 próprias do e2e (`TITULOS_DO_E2E`). As regras do seed
  continuam as mesmas, inclusive a guarda `SEED_FICTICIO=1` com banco vazio. Os testes estão em `scripts/scripts.test.ts`.
- **Versão:** o `package.json` passou de 0.1.0 para 0.1.1, e o teste estático `test/estatico/projeto.test.ts` confere a
  versão nova.
- **Documentação:**
  - estas notas;
  - a versão no `README.md` e no manual técnico;
  - a verificação do axe no cap. 08 do manual e o seed no cap. 10;
  - em `docs/operacao/deploy.md`: a versão, a primeira publicação com a 0.1.1 (seção 4) e o rollback da 0.1.1 (seção 6).

### Verificações desta versão

- `pnpm test`: 192 arquivos, 3.697 de 3.697 (`03-engenheiro-frontend.md` e `04-qa-automacao.md`).
- `pnpm lint` e `pnpm typecheck` limpos.
- `pnpm test:e2e`, contra o build de produção: 128 testes em 22 arquivos, verde três vezes seguidas, sem mudança de
  código entre as corridas. Houve também uma corrida com uma falha forçada e temporária em `decisao.spec.ts`: só o teste
  forçado falhou, e não houve 429 no fim (`04-qa-automacao.md`).
- `docker build` local: imagem de 1,73 GB em disco e 425 MB de conteúdo, nada publicado (`05-devops-sre.md`).
- A homologação (`construir.mjs homologar`) e o ensaio de rollback (`construir.mjs ensaiar-rollback`) ficam para a
  Parada 3.

### Pendências abertas

Da revisão deste pedido (`04-maestro.md`), em testes e sem efeito no sistema:

- **M-01 deste pedido (médio), para o `qa-automacao` num pedido seguinte.** Em `e2e/decisao.spec.ts:39`, a guarda só
  confere se a demanda já tem ESP. Quando não tem, cria a ESP e o RSK juntos. Se o RSK falhar depois de a ESP ser
  gravada, o próximo worker acha a ESP e pula o RSK, e os testes de aprovar e decidir falham até um seed novo.
  Correção: conferir o RSK à parte.
- **B-01:** o duplo clique, a T07 e a `decisao.spec.ts` só passam com banco recém-semeado. Isso vale no CI e no
  `homologar`, que apaga os volumes. Duas corridas contra a mesma homologação fazem esses testes falharem.
- **B-02:** o comentário de `playwright.config.ts:4` ainda diz "Os dados de cada teste são criados pela API", o que já
  não vale para as demandas do seed. O arquivo está fora do que a etapa de documentação edita, então a correção fica
  para quem pode editar o arquivo.
- **Minor da triagem:**
  - `demandaDaDupla` (`e2e/decisao.spec.ts`) e os buscadores de demanda do seed nas outras specs podem passar a usar
    `demandaDoSeed`;
  - `demandaDoSeed` e `demandaDaDupla` procuram só entre as 100 primeiras demandas `melhoria`. Hoje a suíte usa perto de
    70. Se a suíte crescer, a busca deve filtrar pela API.

Da entrega (`05-devops-sre.md`), para Fabiano:

- **Segredos `EASYPANEL_WEBHOOK_APP` e `EASYPANEL_WEBHOOK_WORKER`.** Ainda não existem no GitHub. Até existirem:
  - todo push na `main` publica a imagem no GHCR (`:<sha>`, `:v0.1.1`, `:latest`) e fica vermelho no passo "Disparar o
    Easypanel", sem deploy;
  - a limpeza das versões antigas do GHCR não roda, e o pacote acumula mais de 2 versões.

  O merge da 0.1.1 cai nesse caso. Antes de qualquer passo, tire um snapshot da VPS no hPanel.
- **Primeira publicação de verdade** pela seção 4 do `docs/operacao/deploy.md`, com a `:latest`, que depois do merge é
  a 0.1.1, e as mesmas 7 migrations da 0.1.0.
- **Rollback da 0.1.1** pelo caminho A (só trocar a imagem, sem restaurar backup), para
  `ghcr.io/wsssistemas2626-crypto/ws-orquestrador-demandas:dd8ddee6d8a30cda8dff0f1a45f0abe30db8f364` (a `v0.1.0`). Na
  cadeia curta ele não foi ensaiado: o ensaio é o `ensaiar-rollback` da Parada 3.
- Continuam de antes, sem mudança neste pedido: as actions por SHA e a imagem de cerca de 1,7 GB por causa do `tsx`
  (seção 10 do `deploy.md`).
- A imagem local `ws-orquestrador-demandas:local` (1,73 GB) ficou no Docker da VPS. Apagá-la depende de confirmação de
  Fabiano.

Continuam abertas, sem mudança, as pendências da 0.1.0 (seção abaixo):

- os médios M-01 a M-07 e o médio novo do reteste;
- a leitura do QR com aparelho real;
- a configuração do pipeline e do Easypanel;
- as pendências das outras áreas antes de ligar agente.

## 0.1.0 — 2026-10-31

Primeira versão, construída pelo `/construir` a partir do pedido `DEC-DEM-20261022-0001-v1` (spec aprovada na
Parada 1 em `docs/superpowers/specs/2026-10-25-ws-orquestrador-demandas-design.md`). Ainda não foi publicada: o merge
na `main`, o deploy e a configuração no Easypanel são de Fabiano.

### O que entrou

- **Entrada de demanda** pelo painel (colando o texto recebido) e pela API, com id `DEM-AAAAMMDD-NNNN` de sequência
  global. O texto bruto fica em tabela própria, só uma pessoa o lê, e um job diário o expurga depois de 90 dias
  (configurável de 1 a 365).
- **ESP, RSK e DEC em versões imutáveis.** O papel da aplicação só tem `SELECT` e `INSERT` nessas tabelas. DEC sem
  ESP ou sem RSK é recusado com a lista do que falta. DEC com ESP ou RSK mais nova fica marcado como desatualizado e
  não pode ser aprovado.
- **Decisão só por pessoa com 2FA**: aprovar com a opção A ou B, devolver ou arquivar. No nível
  `cto_e_administradora`, a aprovação só vale com as duas aprovações na mesma opção, e a da administradora exige a
  referência ao documento assinado. Só o DEC mais novo da demanda pode ser decidido, e nunca dois aprovados.
- **Pedido de Construção** gerado de DEC aprovado e atualizado, validado pela cópia do `validarPedido` do
  `/construir`, idêntico byte a byte para o mesmo DEC, para baixar e copiar à mão. Tipo `estudo` não gera pedido.
  Pedido com e-mail, telefone ou CPF é recusado.
- **Status da demanda** em nove valores, com tabela fechada de transições; quatro automáticas e o resto manual. Dúvida
  em aberto leva a `aguardando_informacao`, sem mensagem ao solicitante.
- **Histórico** só de inclusão, com pessoa, agente ou sistema, sem texto livre de terceiro.
- **Quatro agentes de IA** (orquestrador, insumo técnico, risco, consolidação) como jobs do pg-boss, com saída
  validada pelo mesmo schema da API, execução única, 3 tentativas, uso e custo por chamada, teto mensal em US$ que
  suspende os agentes e minimização do que vai ao provedor. **Nascem desligados, com teto 0 e sem chave de API.** O
  DEC de agente nasce sempre com dupla aprovação.
- **Aviso por e-mail** (Resend) de DEC pronto, uma vez por DEC, só com ids e link. Sem chave, não envia.
- **Acesso**: login com senha e TOTP obrigatório, sem cadastro público, sessão de 8 h, limite de login por IP e
  bloqueio da verificação por conta; tokens de serviço por agente, só por Bearer, guardados como hash; matriz de
  acesso com teste de acesso negado em toda rota.
- **Painel em pt-BR** com 12 telas, axe sem violação em cada uma.
- **Operação**: `Dockerfile` multiestágio, CI (`lint`, `typecheck`, `test`, `test:e2e`, `pnpm audit --prod
  --audit-level high`, gitleaks, `docker build`), `deploy.yml` para o GHCR e os webhooks do Easypanel (só sem
  migration nova), homologação local por `docker-compose.hml.yml`, `GET /api/saude` que confere a última migration,
  rollback descrito em `docs/operacao/deploy.md`.
- **Documentação**: `README.md`, `docs/manual-tecnico/` (um capítulo por grupo de RF), `docs/operacao/deploy.md` e
  estas notas.

### Correções feitas na revisão (08) antes de fechar a versão

- S-01 (crítico): dependências com vulnerabilidade conhecida. `next` e `eslint-config-next` 16.3.8 → **16.4.1**,
  `better-auth` 1.7.6 → **1.7.7**, `zod` 4.6.5 → **4.6.6**, com `overrides: zod: 4.6.6` no `pnpm-workspace.yaml` para
  o `zod` que vem pelo better-auth. `pnpm audit --prod --audit-level high` termina com código 0.
- A-01 (alto): decidir um DEC que não é o mais novo da demanda dá 409.
- A-02 (alto): aprovar um DEC com outro já aprovado na demanda dá 409.
- A-03 (alto): o pedido de DEC desatualizado dá 409, e a tela esconde a seção.
- A-04 (alto): o nível de aprovação saiu da saída do agente de consolidação; DEC de agente nasce `cto_e_administradora`.
- A-05 (alto): CI criado na etapa 09 (falta só fixar as actions por SHA, abaixo).

### Verificações desta versão

- `pnpm test`: 192 arquivos, 3.697 de 3.697 (08-correcao).
- `pnpm lint` e `pnpm typecheck` limpos.
- Homologação (`construir.mjs homologar`): saúde 200 e e2e com 126 testes passando contra a imagem.
- Ensaio de rollback: primeira publicação, as 7 migrations não alteram dado existente.
- `docker build` local: imagem de 1,74 GB em disco (426 MB comprimidos).

### Pendências abertas para Fabiano

Segurança, nível médio (decidir na Parada 3 se entram numa correção antes do merge ou vão a `gestao-riscos` como
risco residual; o `seguranca-aplicacao` não aceita risco residual sozinho):

- **M-01**: a consolidação lê o RSK da chave da execução, mas o DEC cita o RSK mais novo; o resumo pode vir de outro
  parecer (`src/modules/agentes/entrada-agente.ts`). Fechada na 0.1.5.
- **M-02**: criar ESP, RSK ou DEC não confere o status da demanda; numa demanda `encerrada` ou `entregue`, dispara
  agente, aviso e possível pedido (`src/modules/pacotes-decisao/criar.ts`). Fechada na 0.1.5 para a criação; decidir e
  gerar o Pedido em demanda `encerrada` ficaram abertos na 0.1.5 e fecharam na 0.1.6 (M-08).
- **M-03**: erro inesperado no envio do aviso gasta as novas tentativas sem somar `aviso_email.tentativas`, e o aviso
  pode ficar `pendente` para sempre; a recusa definitiva do Resend (4xx) é tentada de novo
  (`src/jobs/aviso-dec-pronto.ts`). Fechada na 0.1.5.
- **M-04**: o `no-store` das páginas era conferido só no `next dev`. Resolvido no e2e local, que agora roda contra o
  build de produção, e conferido na homologação com `BASE_URL`; segue na lista para o registro da decisão.
- **M-05**: erro não tratado em página ou layout sai pelo `console` do Next, fora do log por lista de permissão
  (`src/modules/acesso/exigir-pessoa.ts`, `src/app/(painel)/layout.tsx`). Fechada na 0.1.6, com o risco da prova só
  de unidade registrado nas pendências dela.
- **M-06**: o token de agente lê `solicitanteNome`, anexos e o nome da conta autora pela API, contornando a
  minimização (`src/modules/demandas/consultas.ts`). Fechada na 0.1.6 para a leitura de demanda; o texto livre sem
  minimização (M-1) e a autoria nas leituras de ESP, RSK e DEC (M-2) seguem abertos (pendências da 0.1.6).
- **M-07**: o seed cria contas com senha e segredo TOTP que estão no git; a guarda é `SEED_FICTICIO=1` com banco vazio.
  Controle operacional: `SEED_FICTICIO` nunca no serviço de produção (`docs/operacao/deploy.md`, seção 7). Fechada na
  0.1.6: o seed também recusa `BETTER_AUTH_URL` fora do loopback.
- **Médio novo do reteste (08)**: a regra "nunca dois DEC aprovados" junto com a do desatualizado pode deixar a
  demanda sem saída. O v1 é aprovado, entra uma ESP ou um RSK novos, o pedido do v1 dá 409 e o v2 não pode ser
  aprovado. Saídas possíveis: recusar ESP, RSK e DEC novos numa demanda com DEC aprovado (trata também a M-02), ou
  deixar aprovar o mais novo quando o aprovado anterior estiver desatualizado. Decisão de Fabiano ou do `tech-lead`.
- **5 vulnerabilidades moderadas** no `pnpm audit --prod`; o portão é `--audit-level high`, e elas não bloqueiam.

Configuração e pipeline (fora do `/construir`; passo a passo em `docs/operacao/deploy.md`, seções 2 e 10):

- Fixar por SHA completo `actions/checkout@v5` e `actions/setup-node@v5` nos dois workflows, e por digest a imagem
  `ghcr.io/gitleaks/gitleaks:v8.28.0`. Sem isso, o C-39 (A-05) não fecha por inteiro. O gitleaks fechou em 31/10/2026
  e as actions na 0.1.6.
- Segredos do GitHub `EASYPANEL_WEBHOOK_APP` e `EASYPANEL_WEBHOOK_WORKER`.
- Credencial de leitura de pacotes (`read:packages`) do GHCR no Easypanel.
- Acesso **Admin** das Actions do repositório ao pacote no GHCR, para a limpeza das versões antigas.
- Variáveis dos serviços `app` e `worker` no Easypanel, só pelo nome, como na seção 3 do `deploy.md`; papel
  `orquestrador_app` criado no banco de produção com senha nova.
- Primeira execução do gitleaks: as senhas fictícias da homologação, do seed e do e2e podem ser acusadas; a triagem é
  do `seguranca-aplicacao`.

Aceite (UAT):

- Ler o QR da tela de 2FA com o Google Authenticator e com o Microsoft Authenticator (cenário U-01 do
  `07-qa-funcional.md`), com aparelho real.

Para outras áreas, antes de ligar qualquer agente em produção (`docs/manual-tecnico/06-agentes-de-ia.md`):

- `juridico-contratos`: confirmar os 90 dias do texto bruto, os 5 anos depois do status final, as bases legais e a
  transferência internacional (J-01).
- `compliance-governanca`: registro da operação de tratamento (J-02).
- `gestao-riscos`, com aceite de Fabiano: risco residual de nome em texto livre que chega ao provedor e de instrução
  injetada que passe pela revisão humana (J-03).
- Fabiano: chave da API no CNPJ (CA-E-03), teto mensal e preço do modelo.

Documentação fora do repositório do sistema ou do código, que esta etapa não edita:

- RNF-01 da spec e do `01-analista-requisitos.md`, a linha de stack do plano e o `padrao-tecnico.md` da
  estruturaAutonoma ainda citam Next 16.3.8, Zod 4.6.5 e Better Auth 1.7.6. O `padrao-tecnico.md` pede ADR para mudar
  de linha do Next (16.3 → 16.4), e a troca foi feita como correção de segurança, sem ADR.
- Comentários e nomes de teste ainda citam "Better Auth 1.7.6" (por exemplo, `src/modules/acesso/bloqueio-verificacao.ts:5`).

Backlog (baixo): B-01 a B-07 do `08-maestro.md`; `gerarPedido` sem a trava da demanda antes de ler `desatualizado`;
imagem de 1,74 GB por levar as dependências de desenvolvimento; textos QF-01 a QF-04 e D-01 a D-06 para a
`ux-ui-design`.

### Fora desta versão

Entrada automática por e-mail ou chat, envio automático do pedido ao `/construir` e retorno de andamento, upload de
anexo, mensagem ao solicitante, cadastro público e recuperação de senha por e-mail, mais de uma empresa na mesma base,
opções C e D na decisão, job de anonimização de 5 anos.

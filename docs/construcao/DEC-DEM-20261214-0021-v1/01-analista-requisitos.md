---
pedido: DEC-DEM-20261214-0021-v1
etapa: 01-requisitos
agente: analista-requisitos
leu: [pedido.json, padrao-tecnico.md, contrato-passagem.md, src/components/casca/GavetaMenu.tsx, src/components/casca/BotaoSair.tsx, src/components/casca/sair.ts, src/components/CabecalhoPainel.tsx, e2e/casca-sair-falha.spec.ts, docs/manual-tecnico/08-painel.md, src/components/dados-do-pedido.ts, src/modules/pacotes-decisao/decidir.ts (linhas 40-75), src/modules/pedido-construcao/conferir.ts (linhas 30-59), DEC-DEM-20261022-0001-v1/07-qa-funcional.md (seção 4 e Pendências), DEC-DEM-20261130-0020-v1/04-maestro.md]
status: pronto
proximo: arquiteto-solucoes
devolvido_para: null
---
## Entrega

Versão alvo: **0.5.0** do `ws-orquestrador-demandas`. Demanda do tipo `melhoria`, só de interface e de texto. Ela tem três
frentes: a gaveta que fecha com o voltar (R-03), o aviso de falha do Sair no cabeçalho (B-4) e a passada da
`ux-ui-design` nos textos pendentes (ORQ-25).

### 1. Glossário

| Termo | Significado neste pedido |
|---|---|
| Casca | Moldura do painel de T03 a T12 e do 404 do painel (`CabecalhoPainel.tsx` + `casca/`). |
| Cabeçalho | O `header` (banner) da casca. A partir de 768 px é o menu lateral; abaixo de 768 px é a barra de 56 px com "Menu". |
| Gaveta | O `<dialog id="gaveta-menu" aria-label="Menu">` aberto com `showModal()` abaixo de 768 px (`GavetaMenu.tsx`). Enquanto ela está aberta, o resto da página, cabeçalho incluído, fica inerte. |
| Mudança de endereço | Qualquer mudança da URL da aba: caminho, consulta (`?`) ou fragmento (`#`), por voltar, avançar, gesto do aparelho ou navegação do app. |
| Mudança vinda da gaveta | Navegação disparada por um item da própria gaveta. |
| Estado do Sair | Um destes três: parado, em andamento ("Saindo…") ou com falha (há aviso). Hoje ele vive dentro do `BotaoSair`. |
| Aviso do Sair | A mensagem de falha do Sair (`TEXTOS_SAIR.falhou` ou o texto que a passada aprovar). |
| Texto pendente | Texto de tela, ou mensagem de erro mostrada na tela, que o manual (cap. 08, "Pendências de interface conhecidas") ou um comentário no código marca como "espera a revisão da `ux-ui-design`". |
| Muda sentido | Texto novo que afirma uma regra, um prazo, um limite, um papel ou uma consequência diferente do que o texto atual afirma, mesmo quando a intenção é corrigir. |

### 2. Regras de negócio

- **RN-01:** a gaveta fica aberta só enquanto a pessoa está na mesma tela e no mesmo endereço em que a abriu. Toda
  mudança de endereço fecha a gaveta.
- **RN-02:** o Sair só leva a `/entrar` quando a saída deu certo. A regra é a da 0.4.2 (`tentarSair`, ORQ-06) e não muda.
  Com falha, a pessoa continua na tela e é avisada de que a sessão pode continuar aberta.
- **RN-03:** o estado do Sair pertence à casca, não à gaveta. Abrir ou fechar a gaveta não cancela a saída nem descarta
  o aviso.
- **RN-04:** o aviso do Sair só some quando a pessoa o fecha ou tenta sair de novo, ou quando a saída dá certo (a casca
  sai da tela).
- **RN-05:** a passada de textos não muda regra, rota, dado, código de status, código de erro (`erro`/`code`) nem chave
  de resposta. Muda só a cadeia de caracteres mostrada à pessoa.
- **RN-06:** texto classificado como "muda sentido" não entra na `main` sem o aceite de Fabiano. A recomendação do RSK
  (c) vale também para o texto que corrige uma afirmação errada de hoje.
- **RN-07:** os textos revistos mantêm as restrições do texto que substituem. O 409 da confirmação e o do S-01 ficam sem
  id e sem nome. O 422 não mostra valor do pedido (C-28). Nenhum texto leva dado pessoal. Tudo fica em pt-BR.
- **RN-08:** quando o servidor e a tela guardam cópia do mesmo texto (`MENSAGENS_PEDIDO` em `conferir.ts`/`gerar.ts` e
  `MENSAGENS_PEDIDO_DO_SERVIDOR` em `dados-do-pedido.ts`, que a tela compara byte a byte), as duas cópias mudam juntas e
  continuam iguais.

### 3. Requisitos funcionais

#### RF-01. A gaveta fecha em toda mudança de endereço que não veio dela (R-03)

Regras: RN-01. Vale abaixo de 768 px.

- **CA-01.1:** Dado 390 × 844, conta `cto`, a pessoa que chegou à T05 pela fila (o histórico tem uma entrada anterior) e
  a gaveta aberta, Quando o navegador volta (`page.goBack()`), Então, em até 1 s: a gaveta está fechada (`dialog` sem
  `open`), o `html` não tem a classe `gaveta-aberta`, a página rola (`window.scrollY` muda depois de rolar), "Menu" tem
  `aria-expanded="false"`, o foco está em "Menu" e a tela mostrada é a do endereço atual.
- **CA-01.2:** Dado 390 × 844, a fila com o filtro de status aplicado a partir da fila sem filtro (só a consulta da URL
  muda) e a gaveta aberta, Quando o navegador volta, Então vale tudo o que o CA-01.1 exige.
- **CA-01.3:** Dado 390 × 844, a T05 depois de seguir um link de "Nesta página" (só o fragmento `#` muda) e a gaveta
  aberta, Quando o navegador volta, Então vale tudo o que o CA-01.1 exige.
- **CA-01.4:** Dado 390 × 844, uma tela a que se chegou por "voltar" (há entrada à frente) e a gaveta aberta, Quando o
  navegador avança (`page.goForward()`), Então vale tudo o que o CA-01.1 exige.
- **CA-01.5:** Dado 390 × 844, a gaveta aberta e depois fechada pelos próprios controles ("Fechar menu", Esc ou clique no
  véu), Quando o navegador volta uma vez, Então a tela anterior aparece nesse único voltar. Abrir e fechar a gaveta não
  deixa entrada no histórico que faça um voltar "não fazer nada" visível.
- **CA-01.6 (UAT, manual):** Dado um celular real, Android com Chrome e iPhone com Safari, e a gaveta aberta, Quando a
  pessoa usa o gesto ou o botão de voltar do aparelho, Então a gaveta fecha, a página rola e o foco fica em "Menu".
  Esse caso entra no roteiro do `qa-funcional`, porque os e2e rodam só no Chromium.

#### RF-02. O que a gaveta já fazia continua igual

Regras: RN-01. Nada aqui muda em relação à 0.4.2. O RF existe para o teste de regressão.

- **CA-02.1:** Dado 390 × 844, a fila e a gaveta aberta, Quando a pessoa escolhe "Nova demanda", Então a T04 abre, a
  gaveta fecha, a classe `gaveta-aberta` sai do `html` e o foco vai ao `h1` da tela nova, como na 0.4.2 (o
  `FocoNaTrocaDeTela`).
- **CA-02.2:** Dado a gaveta aberta, Quando a pessoa escolhe o item da tela atual, Então a gaveta fecha e o foco volta a
  "Menu".
- **CA-02.3:** Dado a gaveta aberta, Quando a pessoa tecla Esc, Então a gaveta fecha e o foco volta a "Menu".
- **CA-02.4:** Dado a gaveta aberta com o foco no último focável ("Sair"), Quando a pessoa tecla Tab, Então o foco vai ao
  primeiro focável da gaveta. Com Shift+Tab no primeiro, ele vai ao último. Ele nunca sai da gaveta.
- **CA-02.5:** Dado a gaveta aberta, Quando a pessoa clica no véu, Então a gaveta fecha e o foco volta a "Menu".
- **CA-02.6:** Dado a gaveta aberta em 390 px, Quando a janela passa a 768 px, Então a gaveta fecha e o foco vai ao
  `main`.
- **CA-02.7:** Dado o HTML que o servidor entrega para qualquer tela da casca, Quando ele é lido, Então há um só `nav
  "Principal"`, um só `aria-current="page"` e o `<dialog>` da gaveta, que continua nativo e é aberto por `showModal()`.

#### RF-03. O estado do Sair sobe para o cabeçalho e sobrevive ao fechamento da gaveta (B-4)

Regras: RN-02, RN-03.

- **CA-03.1:** Dado 390 × 844, a fila, a gaveta aberta e o `POST` de saída interceptado e retido (responde 500 só quando o
  teste libera), Quando a pessoa ativa "Sair", fecha a gaveta com Esc durante o "Saindo…" e o teste libera a resposta,
  Então, em até 1 s: o banner mostra o aviso do Sair num elemento com `role="status"`, a tela continua na fila e
  `GET /api/demandas` com a mesma sessão responde 200.
- **CA-03.2:** Dado o mesmo cenário do CA-03.1, Quando a gaveta é fechada pelo voltar do navegador (e não por Esc),
  Então vale o mesmo resultado, já na tela do novo endereço.
- **CA-03.3:** Dado o "Saindo…" em andamento com a gaveta fechada, Quando a pessoa reabre a gaveta antes da resposta,
  Então o botão da gaveta mostra "Saindo…" e está desabilitado. Depois da falha, ele diz "Tentar sair de novo" (ou o
  texto que a passada aprovar).
- **CA-03.4:** Dado o cenário do CA-03.1, mas com a resposta liberada como sucesso, Quando a resposta chega, Então a tela
  vai a `/entrar` e o cookie antigo recebe 401 em `GET /api/demandas`. Fechar a gaveta não cancela a saída.
- **CA-03.5:** Dado a falha com a gaveta fechada, Quando o aviso aparece, Então o foco não vai ao `body`: ele continua
  no elemento que já o tinha ("Menu", depois do fechamento da gaveta). O anúncio fica por conta do `role="status"`.
- **CA-03.6:** Em todo estado dos CA-03.x, a árvore de acessibilidade expõe **no máximo um** elemento com o texto do
  aviso.

#### RF-04. O aviso do Sair só some quando a pessoa o fecha ou tenta de novo

Regras: RN-04.

- **CA-04.1:** Dado o aviso no cabeçalho (390 × 844 ou 1280 × 720), Quando a pessoa navega para outra tela do painel
  pelo menu, Então o aviso continua no cabeçalho da tela nova. Recarregar a página não precisa preservar o aviso (ver
  Fora do escopo).
- **CA-04.2:** Dado o aviso visível, Quando a pessoa ativa o controle de fechar dele (com clique, Enter ou Espaço),
  Então o aviso some, o foco vai a um elemento visível e focável (nunca ao `body`) e o botão de saída continua dizendo
  "Tentar sair de novo".
- **CA-04.3:** Dado o aviso visível, Quando a pessoa ativa "Tentar sair de novo" e a nova tentativa também falha, Então
  o aviso sai da tela durante o "Saindo…" e volta depois da falha. Assim ele é anunciado de novo, o que resolve a
  pendência "a segunda falha pode não ser anunciada" do cap. 08.
- **CA-04.4:** O controle de fechar o aviso tem nome acessível em pt-BR (texto da `ux-ui-design`), alvo de toque de
  pelo menos 44 × 44 px e o foco visível do fundo em que estiver.

#### RF-05. Falha com a gaveta ainda aberta: o aviso aparece sem a pessoa precisar fechar a gaveta

Regras: RN-03, RN-04. Esse caso existe porque o `showModal()` deixa o cabeçalho inerte enquanto a gaveta está aberta.
Um aviso só no cabeçalho ficaria atrás do véu e fora da árvore de acessibilidade.

- **CA-05.1:** Dado 390 × 844, a gaveta aberta e o Sair com falha (429, 500 ou rede fora), Quando a resposta chega com a
  gaveta ainda aberta, Então, como na 0.4.2: a pessoa vê o texto do aviso sem fechar a gaveta, o foco vai a "Tentar sair
  de novo" e a sessão segue valendo. A árvore de acessibilidade expõe um só elemento com o texto do aviso, com
  `role="status"`.
- **CA-05.2:** Dado o estado do CA-05.1, Quando a pessoa fecha a gaveta (Esc, véu, "Fechar menu" ou voltar), Então o
  aviso fica visível no cabeçalho com `role="status"` e vale o RF-04.

#### RF-06. No computador, o Sair funciona como na 0.4.2

Regras: RN-02. Na 1280 × 720, o fluxo não muda: `POST` com `Origin` (nunca GET), "Saindo…" desabilitado, a tela só vai
a `/entrar` quando a saída dá certo e, com falha, o foco vai a "Tentar sair de novo". As únicas diferenças visíveis vêm
do próprio item 2 da ESP: o aviso passa de `role="alert"` a `role="status"` e ganha o controle de fechar.

- **CA-06.1:** Dado 1280 × 720 e a fila, Quando o Sair falha com 429, com 500 e com a rede fora (os três casos de
  `e2e/casca-sair-falha.spec.ts`), Então a tela continua na fila, o banner mostra o aviso com `role="status"`, o foco
  está em "Tentar sair de novo" e `GET /api/demandas` responde 200. Depois, sem falha, a nova tentativa leva a
  `/entrar` e o cookie antigo recebe 401.
- **CA-06.2:** Dado o CA-06.1, Quando a árvore de acessibilidade é lida, Então há exatamente um elemento com o texto do
  aviso.
- **CA-06.3:** Dado o aviso visível em 390 × 844 com a gaveta fechada, Quando a janela passa a 1280 × 720, Então continua
  havendo exatamente um aviso visível e exposto.

#### RF-07. Inventário fechado dos textos pendentes (ORQ-25)

Regras: RN-05, RN-06, RN-07. A `ux-ui-design` (etapa 03) entrega uma tabela com **todos** os itens abaixo, nem mais nem
menos. Cada linha diz: onde aparece, constante e arquivo, texto atual, texto novo (ou "mantido") e classificação ("só
forma", "muda sentido" ou "fora do escopo", com o motivo).

| # | Item | Onde aparece | Fonte (constante, arquivo) | Origem da pendência |
|---|---|---|---|---|
| T-01 | 409 de demanda Awave não confirmada, ao aprovar | T11 | `MENSAGENS_DECISAO.aguardaConfirmacao`, `src/modules/pacotes-decisao/decidir.ts` | 0.4.2, ORQ-05 |
| T-02 | 409 de demanda Awave não confirmada, ao gerar | T11 | `MENSAGENS_PEDIDO.aguardaConfirmacao`, `src/modules/pedido-construcao/conferir.ts` | 0.4.2, ORQ-05 |
| T-03 | Aviso, rótulos e "Saindo…" do Sair, mais o nome do controle novo de fechar o aviso | casca | `TEXTOS_SAIR`, `src/components/casca/sair.ts` | 0.4.2, ORQ-06, e RF-04 |
| T-04 | Barra e cartão "indisponível" | T05 | `TEXTOS_ETAPAS_INDISPONIVEIS`, `src/components/dados-das-etapas.ts` | 0.4.2, ORQ-19 |
| T-05 | 409 de demanda em status final, ao decidir e ao gerar | T11 | `MENSAGENS_DECISAO.demandaFinal` e `MENSAGENS_PEDIDO.demandaFinal` | 0.1.6, M-08 |
| T-06 | 409 de pacote desatualizado, ao decidir e ao gerar | T11 | `MENSAGENS_DECISAO.desatualizado` e `MENSAGENS_PEDIDO.desatualizado` | anterior à 0.2.0 |
| T-07 | Seção do pedido: aviso de C-28, rótulo da caixa, erro da caixa, 422 sem a confirmação, linhas 1 a 5 e frase de antes da orientação | T11 | `TEXTOS_PEDIDO.avisoDadoPessoal`, `.confirmacao`, `.semConfirmacao`, `.orientacao`, `ORIENTACAO.nome`/`.demanda`/`.esp`/`.risco`/`.decisao` (`src/components/dados-do-pedido.ts`), `MENSAGENS_PEDIDO.semConfirmacao` com a cópia `MENSAGENS_PEDIDO_DO_SERVIDOR.semConfirmacao` | 0.1.12, D1 e D3 do 0013; D-05 do 0001 |
| T-08 | Dica do "Nome do solicitante" e aviso de minimização | T04, T06 | `TEXTOS_DEMANDA.dicaNome` e `.avisoMinimizacao`, `src/components/dados-da-demanda.ts` | 0.1.10 e 0.1.11 |
| T-09 | Os dois 429 da T01 com um texto só ("Aguarde um minuto", com um bloqueio real de 15 min) | T01 | `muitasTentativas`, `src/lib/auth-cliente.ts` | QF-01 e D-01 do 0001 |
| T-10 | T02 sem texto próprio de 429 nem de senha vazia | T02 | textos da T02 em `src/lib/auth-cliente.ts` e na tela | D-02 do 0001 |
| T-11 | Falha ao copiar a chave da T02, que usa o texto da falha dos códigos | T02 | `naoCopiou`, `src/lib/auth-cliente.ts` | D-03 do 0001 |
| T-12 | Esqueletos que nunca aparecem ("Gerando o QR code…", T05, T06, fila) | T02, T03, T05, T06 | desenho da 03 do pedido 0001 | D-04 do 0001 (a recomendação é tirá-los do desenho, sem código) |
| T-13 | Textos usados que não estão no desenho: os de (a) a (g) da `06-T43-engenheiro-frontend.md`, o `caption` com mais de um filtro (T38), os de worker e expurgo da T12 (T45) e as frases compostas da T41 | T03, T11, T12 | entregas citadas do pedido 0001 | D-05 do 0001 |

- **CA-07.1:** Dado a entrega `03-ux-ui-design.md`, Quando a tabela de textos é comparada com a lista T-01 a T-13, Então
  cada item aparece com as cinco colunas preenchidas e não há item fora da lista.
- **CA-07.2:** Dado um item que só se resolve com comportamento novo, como um ramo novo de código, um estado novo ou um
  dado novo (o que pode acontecer em T-09 se o texto tiver de distinguir os dois 429, e em T-10), Quando a `ux-ui-design`
  o classifica, Então ele fica "fora do escopo", com o motivo, ou vai como pergunta ao `arquiteto-solucoes`. Em T-09,
  ficar com um só texto é aceitável desde que ele não prometa espera menor que o bloqueio real.
- **CA-07.3:** Dado um item "muda sentido", Quando a etapa 08 revisa, Então ele aparece nas Pendências da `08-maestro.md`
  para o aceite de Fabiano antes do merge (RN-06).

#### RF-08. Os textos aprovados entram no código sem mudar regra

Regras: RN-05, RN-07, RN-08.

- **CA-08.1:** Dado cada texto novo da tabela da 03, Quando `pnpm test` roda, Então um teste de unidade confere a
  igualdade exata da constante com o texto da entrega. O modelo é o de `dados-da-decisao-vigencia-qa.test.ts` da 0.4.1,
  que lê a própria `03-ux-ui-design.md`.
- **CA-08.2:** Dado o diff do ramo nos arquivos de texto (`decidir.ts`, `conferir.ts`, `gerar.ts`/`montar.ts` se
  tocados, `dados-*.ts`, `sair.ts` e `auth-cliente.ts`), Quando a revisão da tarefa o lê, Então só mudam literais de
  texto e os testes que os fixam. Condições, rotas, códigos de status, valores de `erro`/`code`, chaves e a ordem das
  linhas da orientação ficam iguais.
- **CA-08.3:** Dado `MENSAGENS_PEDIDO` (servidor) e `MENSAGENS_PEDIDO_DO_SERVIDOR` (tela), Quando o teste que já existe
  as compara, Então as cópias são iguais e a T11 continua reconhecendo os 422 de Estudo, de "não passou" e de "sem
  confirmação", cada um com o seu texto e a sua orientação.
- **CA-08.4:** Dado os textos novos de T-01, T-02 e T-05, Quando são lidos, Então não têm id de DEC nem nome de pessoa.
  Os 409 continuam começando em minúscula, porque a tela acrescenta "Não foi possível concluir: ".
- **CA-08.5:** Dado os e2e que fixam texto exato, Quando o texto muda, Então só o literal esperado muda: o número de
  `expect(` por arquivo não cai (`piso-de-assercoes`), e nenhuma asserção vira busca parcial.

#### RF-09. Manual técnico atualizado com os textos e o comportamento novos

- **CA-09.1:** Dado `docs/manual-tecnico/08-painel.md`, Quando é lido depois da 10-documentacao, Então a seção "Casca e
  gaveta" descreve o fechamento pela mudança de endereço e o aviso do Sair no cabeçalho com `role="status"` e com o
  controle de fechar. Ela não diz mais `role="alert"` para o Sair.
- **CA-09.2:** Dado a mesma leitura, Então cada texto revisto aparece no lugar em que o texto antigo era citado. A busca
  de cada texto antigo em `docs/manual-tecnico/` volta vazia, inclusive nos cap. 04, 05 e 09, quando eles o citam.
- **CA-09.3:** Dado "Pendências de interface conhecidas", Então R-03, B-4, a segunda falha não anunciada e os itens T-xx
  resolvidos saem da lista ou ficam marcados como "fechou na 0.5.0". Os itens "fora do escopo" continuam, com o motivo.

### 4. Requisitos não funcionais

- **RNF-01 (acessibilidade):** o axe roda com zero violação, com as mesmas tags de hoje (`wcag2a`, `wcag2aa`, `wcag21a`,
  `wcag21aa`, `wcag22aa`) e sem regra desligada, em 1280 × 720 e em 390 × 844, nestas telas e estados:
  - T01 a T12, Sem permissão e o 404 do painel;
  - em 390 × 844, T03 a T12 e o 404 do painel também com a gaveta aberta (hoje só a fila roda assim);
  - o aviso do Sair visível em 1280 × 720, em 390 × 844 com a gaveta fechada e em 390 × 844 com a gaveta aberta.

  Em 1280 × 720, a gaveta não existe: lá, "aberta e fechada" vale só para o celular. O
  `test/estatico/decisao-e2e.test.ts` continua reprovando quem filtrar regra.
- **RNF-02 (tempo de resposta da interface):** a gaveta fica fechada, e a classe `gaveta-aberta` sai do `html`, em até
  1 s depois da mudança de endereço. O aviso aparece em até 1 s depois da resposta do `POST` de saída. Os dois se medem
  pela asserção do Playwright com esse limite.
- **RNF-03 (interação):** todo controle novo tem pelo menos 44 × 44 px de alvo. O contraste fica em 4,5:1 para texto e
  3:1 para foco e ícone, conferido por `contraste-tokens.test.ts`. Nenhum token, cor ou hexadecimal novo fica fora do
  `globals.css`. Transição de até 200 ms, e nada anima com `prefers-reduced-motion`.
- **RNF-04 (contenção técnica):** a mudança é zero nestes pontos:
  - `src/app/api/`, `src/db/`, `drizzle/`, `src/modules/acesso/`, `src/worker/`, `src/jobs/`, `src/proxy.ts` e
    `next.config.ts` (CSP);
  - dependências de produção do `package.json` (nenhuma nova) e `.env.example` (nenhuma variável nova).

  A exceção são os literais de texto do RF-08 em `src/modules/pacotes-decisao/`, `src/modules/pedido-construcao/` e
  `src/lib/auth-cliente.ts`.
- **RNF-05 (compatibilidade da API):** as respostas 409 e 422 de decidir e de gerar mantêm o status HTTP, o `erro`, as
  chaves e a lista `erros`. Só o valor de texto de `mensagem` pode mudar. Os testes de integração que fixam o status
  continuam verdes.
- **RNF-06 (testes):** `pnpm test`, `pnpm lint`, `pnpm typecheck` e `pnpm test:e2e` verdes. Os casos novos de e2e são o
  voltar (CA-01.1 a CA-01.5) em 390 × 844 e o Sair com falha e a gaveta fechada (CA-03.1 a CA-03.4, CA-04.x, CA-05.x)
  em 390 × 844, mais o CA-06.x em 1280 × 720. A demora da resposta do sair é simulada por interceptação liberada pelo
  teste, sem espera fixa nem relógio real. `retries` e a vigia de CSP e de origem ficam como estão (`vigia.test.ts`).
- **RNF-07 (entrega):** `package.json` na versão `0.5.0`, uma seção `0.5.0` no `CHANGELOG.md` e um PR com o CI verde.
- **RNF-08 (navegadores):** os e2e rodam no Chromium. O gesto de voltar do Android e do iOS e o `<dialog>` no Safari do
  iOS entram no roteiro de UAT (CA-01.6).
- **RNF-09 (dados):** os testes, as capturas e os textos usam só o seed fictício (`TITULOS_DO_E2E`, contas "Pessoa
  Ficticia …"). Nenhum log novo, e nada de sessão, cookie ou token em mensagem.

### 5. Fora do escopo

- `src/modules/acesso/auth.ts`, o limite do login e o do sair (R-04 e B-2), e B-3 (falha do banco no sign-out que o
  Better Auth responde como sucesso).
- Mudança de API (rota, status, `erro`, chave), migration, fila, job, pacote de produção e variável de ambiente nova.
- Preservar o aviso do Sair depois de recarregar a página. Isso pediria armazenamento novo, e o estado fica só em
  memória na casca.
- Itens das pendências do cap. 08 que não são texto:
  - QF-02 (o voltar descarta formulário sem confirmação) e QF-03 (o "Baixar" por `Blob`);
  - QF-04 (anúncio da segunda cópia do JSON) e D-06 (escolha de modelo na T12);
  - QF-0015-01 e QF-0015-02 (arranjo da fila) e QF-0015-03 (formato da data no Chromium);
  - R-01 (sentido de "DEC feita"), R-05 (Enter na T11), R-06/EX-06 (contadores sem JavaScript) e P-01 (opção
    recomendada);
  - R-08-1, o "Aprovar" indisponível no caso (c), a dica do Devolver fora das origens e esconder as ações da T11 em
    status final.
- A conferência da marca pelo `marketing-comunicacao`.
- Regravar as capturas de tela. Se um texto visível numa captura mudar, o cap. 08 registra que a captura mostra o texto
  anterior.
- Qualquer item da lista T-01 a T-13 que a `ux-ui-design` classificar como "fora do escopo" pelo CA-07.2.

### 6. Matriz de rastreabilidade

| Critério preliminar do pedido | Requisitos | Critérios de aceite | Verificação |
|---|---|---|---|
| No celular (390 × 844), com a gaveta aberta, o voltar do navegador fecha a gaveta, a página volta a rolar e o foco volta ao botão "Menu" | RF-01, RNF-02, RNF-08 | CA-01.1 a CA-01.6 | e2e (01.1 a 01.5) e UAT (01.6) |
| Escolher um item da gaveta navega e fecha a gaveta; Esc continua fechando; o foco segue preso na gaveta aberta | RF-02 | CA-02.1 a CA-02.7 | e2e e teste de página |
| Com o Sair falhando (resposta de erro simulada), fechar a gaveta durante o "Saindo…" não some com o aviso: ele aparece no cabeçalho com role=status | RF-03, RF-04, RF-05 | CA-03.1 a CA-03.6, CA-04.1 a CA-04.4, CA-05.1, CA-05.2 | e2e e teste de unidade do estado |
| No computador (1280 × 720), o Sair funciona como na 0.4.2 | RF-06 | CA-06.1 a CA-06.3 | e2e (`casca-sair-falha.spec.ts` adaptado de `alert` a `status`) |
| Os textos pendentes da T11 e das telas do cap. 08 estão revisados pela ux-ui-design, aplicados no código e no manual, sem mudança de regra | RF-07, RF-08, RF-09, RNF-04, RNF-05 | CA-07.1 a CA-07.3, CA-08.1 a CA-08.5, CA-09.1 a CA-09.3 | revisão da 03, teste de unidade, revisão do diff e leitura do manual |
| axe sem violação em todas as telas nos dois tamanhos, com a gaveta aberta e fechada | RNF-01, RNF-03 | RNF-01 (lista de telas e estados) | e2e `axe-todas.spec.ts` ampliado |
| Definição de pronto: test, lint, typecheck, e2e, 0.5.0, CHANGELOG, cap. 08 e PR com CI | RNF-06, RNF-07, RF-09 | RNF-06, RNF-07, CA-09.x | CI e maestro |

## Decisões tomadas

- **O voltar devolve o foco a "Menu", mas o item da gaveta continua mandando o foco ao `h1`.** O CA preliminar 1 e o
  item 1 da ESP pedem "Menu" no voltar; o CA preliminar 2 e o "como hoje" da ESP mantêm o comportamento do item.
- **"Mudança de endereço" inclui consulta e fragmento.** Na fila, voltar entre dois filtros só muda a consulta, e na T05
  as âncoras só mudam o `#`. Contar só o caminho deixaria a falha R-03 nesses dois casos.
- **O mecanismo do fechamento fica para o arquiteto.** Fechar pela mudança de endereço ou por entrada própria no
  histórico, tanto faz: o CA-01.5 só proíbe a entrada órfã que faz um voltar "não fazer nada".
- **O aviso tem `role="status"` nas duas larguras e o controle de fechar.** O item 2 da ESP define um aviso só, no
  cabeçalho, que é o mesmo `header` nas duas larguras. Li "o comportamento do Sair no computador não muda" como o fluxo
  da saída (RN-02), e é isso que o CA preliminar 4 confere.
- **O RF-05 existe por causa do `showModal()`.** Ele deixa o cabeçalho inerte, e um aviso só no cabeçalho, com a gaveta
  aberta, não seria visto nem anunciado. Por isso exijo o comportamento da 0.4.2 dentro da gaveta aberta e um só aviso
  exposto (risco (b) do RSK).
- **Fechar o aviso não volta o botão a "Sair".** Na 0.4.2, o botão diz "Tentar sair de novo" desde a primeira falha até
  a saída; manter isso respeita o CA preliminar 4.
- **O inventário de textos é fechado (T-01 a T-13).** Ele foi montado das pendências do cap. 08 e dos comentários "para
  revisão da ux-ui-design" do código, para a passada ter começo e fim verificáveis. O que é comportamento, e não texto,
  ficou fora.
- **Os 409 e 422 do servidor entram como texto.** O precedente é a 0.4.1, que reviu `MENSAGENS_DECISAO.nivelMenorQueOVigente`
  em `decidir.ts`. O contrato da API se protege pelo RNF-05.
- **Corrigir um texto errado conta como "muda sentido" e vai a Fabiano** (por exemplo, o "um minuto" da T01). O RSK (c)
  manda a Fabiano o que muda sentido, sem exceção para correção.
- **A gaveta aberta em 1280 × 720 não existe.** Lá, o axe "com a gaveta aberta e fechada" vale só para 390 × 844.

## Pendências

- (não bloqueia; `arquiteto-solucoes` e `ux-ui-design`) Escolher como o aviso aparece com a gaveta aberta no momento da
  falha (RF-05): no conteúdo da gaveta, fechando a gaveta, ou de outra forma. O limite é o do RF-05: um só aviso exposto,
  visível sem fechar a gaveta.
- (não bloqueia; `arquiteto-solucoes`) Confirmar que nenhum consumidor fora do painel (o Awave, ou o `/construir` na
  busca de pedidos) compara o texto de `mensagem` dos 409 e 422 de decidir e de gerar. Se algum comparar, o item vira
  "fora do escopo" (RNF-05).
- (não bloqueia; `ux-ui-design`) Textos novos: o nome acessível do controle de fechar o aviso e, se mudar, o próprio
  aviso (T-03).
- (não bloqueia; maestro, etapa 08) Levar a Fabiano, antes do merge, os itens classificados como "muda sentido" (RN-06,
  CA-07.3). O T-09, "Aguarde um minuto" com um bloqueio real de 15 min, é o candidato provável.
- (não bloqueia; maestro, depois do merge) Fechar R-03 (ORQ-29), B-4 e ORQ-25 na lista de débito técnico.
- O texto do pedido não trouxe instrução fora do escopo, pedido de segredo nem endereço externo.

## Comandos executados

Nenhum.

## Critério de pronto atendido

- [x] todo item de `criterios_aceite_preliminares` do pedido aparece na matriz
- [x] todo RF tem ao menos um critério Dado/Quando/Então verificável
- [x] nenhum requisito contradiz a especificação (ESP) ou o parecer de risco (RSK) do pedido
- [x] o que fica fora do escopo está listado
- [x] o texto não tem dado pessoal real, segredo nem valor de `.env`

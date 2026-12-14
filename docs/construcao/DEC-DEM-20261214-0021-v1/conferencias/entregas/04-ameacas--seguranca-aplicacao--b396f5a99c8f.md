---
pedido: DEC-DEM-20261214-0021-v1
etapa: 04-ameacas
agente: seguranca-aplicacao
leu: [pedido.json, 01-analista-requisitos.md, 02-arquiteto-solucoes.md, 03-ux-ui-design.md, padrao-tecnico.md, contrato-passagem.md, src/components/casca/sair.ts, src/components/casca/BotaoSair.tsx, src/components/casca/GavetaMenu.tsx, src/components/CabecalhoPainel.tsx, src/lib/auth-cliente.ts, src/modules/dados-pessoais/minimizar.ts (linhas 1-140), src/components/dados-da-demanda.test.ts (linhas 50-89), test/estatico/casca.test.ts, docs/manual-tecnico/02-acesso-e-seguranca.md (linhas 1-60), docs/manual-tecnico/07-worker-avisos-retencao.md (linhas 68-87), DEC-DEM-20261022-0001-v1/04-seguranca-aplicacao.md (linhas 268-307), buscas por git grep em src/modules/pedido-construcao, src/modules/demandas, docs/manual-tecnico e next.config.ts, saída do pnpm audit --prod]
status: pronto
proximo: tech-lead
devolvido_para: null
---
## Entrega

Modelo de ameaças da **0.5.0** do `ws-orquestrador-demandas`. O pedido é só de cliente e de texto (02, seção 1), e não
traz rota, banco, fila, dependência nem variável nova. Mesmo assim, ele mexe no **único caminho que encerra a sessão**
(o Sair) e muda a **guarda estática CV-16** (`test/estatico/casca.test.ts`). Os dois pontos que importam para segurança
estão aqui: a tela não pode dizer que saiu quando a sessão continua valendo, e a guarda não pode ficar mais fraca quando
a chamada `signOut` sai do `BotaoSair` e vai para o `useSair`.

Escala: **crítica** (sessão ou dado de terceiro exposto sem ação da pessoa), **alta** (a pessoa é enganada sobre o
estado da sessão, ou um controle de segurança existente é afrouxado), **média** (vazamento de informação técnica,
injeção barrada por padrão do framework, texto que engana sobre tratamento de dado pessoal), **baixa** (incômodo sem
efeito em sessão nem em dado). A nota é a do risco inerente da mudança, antes do controle.

### 1. STRIDE por componente da 02

| Comp. | S (falsificação) | T (adulteração) | R (repúdio) | I (vazamento) | D (negação) | E (elevação) |
|---|---|---|---|---|---|---|
| C1 `CabecalhoPainel` | n/a: nome e papel continuam vindo do servidor por prop (CV-16), sem leitura de sessão no cliente | **média**: o estado do Sair ou a reserva de foco lidos de fora (URL, armazenamento, `history.state`) permitiriam um aviso falso ou esconder um aviso → GS-06 | n/a | **baixa**: o nome da conta já aparece na casca hoje; nada novo é mostrado | n/a | n/a: a casca não decide acesso (CV-16) → GS-03 |
| C2 `GavetaMenu` (`popstate`) | n/a | **média**: `location.pathname` do `popstate` usado como destino de navegação, `href` ou HTML viraria redirecionamento ou injeção → GS-07 | n/a | n/a | **baixa**: ouvinte que não sai ao fechar acumula a cada abertura → GS-09 | n/a |
| C3 `FocoNaTrocaDeTela` | n/a | **baixa**: só compara a reserva com o caminho atual → GS-07 | n/a | n/a | n/a | n/a |
| C4 `sair.ts` (redutor, `tentarSair`) | **alta**: a tela vai a `/entrar` ou volta o botão a "Sair" sem a saída ter dado certo; a pessoa larga o aparelho achando que saiu, e a sessão do CTO ou da administradora vale até 8 h → GS-01, GS-11 | **baixa**: o redutor é puro e só recebe três eventos fixos | n/a | n/a | n/a | n/a |
| C5 `useSair` (novo) | **alta**: o resultado da saída é perdido quando a gaveta fecha ou o botão desmonta, que é o defeito B-4 → GS-02 | **média**: saída por GET, `fetch` próprio ou link abriria logout por CSRF e um caminho fora do Better Auth → GS-04 | n/a | **média**: registrar o erro do Better Auth em `console`, log ou tela vazaria detalhe interno → GS-05 | **baixa**: POST duplo bate no limite de 60/min do `/sign-out` e vira 429 → GS-10 | **alta**: a guarda CV-16 (`casca.test.ts`) hoje exige `signOut` só no `BotaoSair.tsx` e quebra com a mudança; se for "consertada" tirando a regra, a casca perde a proteção contra leitura de sessão e saída por endereço → GS-03 |
| C6 `BotaoSair` | **média**: o rótulo volta a "Sair" depois de uma falha → GS-11 | n/a | n/a | n/a | n/a | n/a |
| C7 `AvisoDoSair` (novo) | **média**: fechar o aviso apaga o único sinal de que a sessão continua aberta → GS-11 | **média**: conteúdo vindo de fora renderizado como HTML → GS-08 | n/a | **média**: o aviso mostra status, `code` ou a mensagem do servidor → GS-05 | n/a | n/a |
| C8 Constantes de texto | n/a | **média**: a troca de texto em `decidir.ts`, `conferir.ts` e `auth-cliente.ts` leva junto uma condição, um status ou uma chave → GS-12 | n/a | **média**: um 409 ou 422 novo com id, nome ou valor do pedido (C-28); o 429 da T01 passa a separar o limite por IP do bloqueio por conta e permite enumerar conta → GS-12, GS-13 | n/a | n/a |
| C8 (privacidade) | n/a | n/a | n/a | **média**: o aviso de minimização (T-08) ou a confirmação do C-28 (T-07) promete mais proteção do que o código dá, e a pessoa cola dado pessoal que vai ao provedor de IA ou ao git → GS-14, GS-15 | n/a | n/a |
| C9 Testes | n/a | **baixa**: a interceptação de rota fica só no e2e | n/a | **baixa**: dado real em teste ou captura → GS-17 | n/a | n/a |
| C10 Docs e versão | n/a | n/a | n/a | **baixa**: segredo ou dado pessoal no manual ou no CHANGELOG → GS-17 | n/a | n/a |

Não há ameaça **crítica**. As **altas** são três, todas no Sair e na guarda CV-16: S em C4 (GS-01), S em C5 (GS-02) e
E em C5 (GS-03). Todas têm controle verificável abaixo.

Fora deste modelo, porque o pedido não toca o servidor: B-3 (o Better Auth responde sucesso quando o banco falha ao
apagar a sessão), R-04 e B-2 (limites do `auth.ts`). Esse risco já é conhecido (cap. 02, RF-01) e não muda.

### 2. Controles exigidos

Cada controle é um critério de aceite. A coluna "Verificação" diz o teste ou a busca que o prova.

| Id | Controle | Ameaça | Verificação |
|---|---|---|---|
| **GS-01** | A tela só vai a `/entrar` quando `tentarSair` devolve `'saiu'`. O corpo de `tentarSair` não muda. O redutor não tem evento de sucesso. Nenhum outro caminho leva a `/entrar` ou devolve o rótulo "Sair" enquanto `falhas > 0`: nem fechar a gaveta, nem desmontar um `BotaoSair`, nem trocar de tela, nem fechar o aviso. | C4-S (alta) | `sair.test.ts` mantém os casos de `tentarSair` (objeto sem erro → `saiu`; `{ error }`, `null`, valor que não é objeto e exceção → `falhou`) e ganha a tabela inteira do redutor da 02, seção 3. Nos e2e CA-03.1, CA-03.2, CA-05.1 e CA-06.1 (429, 500 e rede fora), depois da falha a URL não é `/entrar`, o aviso está exposto e `GET /api/demandas` com o mesmo cookie responde 200. Nos e2e CA-03.4 e CA-06.1, depois do sucesso a tela está em `/entrar` e o cookie antigo recebe 401. |
| **GS-02** | O resultado da saída não depende do ciclo de vida da gaveta nem do botão. A promessa de `signOut` é criada e consumida no `useSair`, chamado só pelo `CabecalhoPainel`. `GavetaMenu` e `BotaoSair` não guardam o estado do Sair. | C5-S (alta, B-4) | e2e CA-03.1 e CA-03.2: com o POST retido e a gaveta fechada por Esc e pelo voltar, quando o teste libera o 500, o aviso aparece com `role="status"` dentro do `banner`. `git grep -n -e "tentarSair" -e "signOut" -- src/components` mostra só `useSair.ts`, `sair.ts`, `sair.test.ts` e o teste do hook. |
| **GS-03** | A guarda CV-16 muda de dono sem ficar mais fraca. Em `test/estatico/casca.test.ts`: (a) `REGRAS` fica com as oito regras de hoje, sem tirar nem afrouxar padrão; (b) a asserção do Sair passa a exigir `comSignOut` igual a `['src/components/casca/useSair.ts']`, e nele `await authClient().signOut();` e `router.replace('/entrar');`; (c) `BotaoSair.tsx`, `AvisoDoSair.tsx`, `GavetaMenu.tsx` e `CabecalhoPainel.tsx` seguem sem `<a`, `<Link` e `href`; (d) a lista do `arrayContaining` ganha `useSair.ts` e `AvisoDoSair.tsx`; (e) a varredura continua sobre `src/components/casca/**` mais `CabecalhoPainel.tsx`, e por isso pega os arquivos novos. | C5-E (alta), C1-E | O diff de `casca.test.ts` só troca o nome do arquivo dono e acrescenta; nenhuma linha de `REGRAS` sai. O número de `expect(` do arquivo não cai (`piso-de-assercoes`). Teste verde no ramo. |
| **GS-04** | A saída continua só por `authClient().signOut()`, que é POST com `Origin` pelo Better Auth. Não entra `fetch`, link, formulário GET nem rota nova. Diff zero em `src/app/api/`, `src/modules/acesso/`, `src/proxy.ts`, `next.config.ts`, `src/db/`, `drizzle/`, `src/worker/` e `src/jobs/` (RNF-04). | C5-T (média) | `git diff --stat main...HEAD -- src/app/api src/modules/acesso src/proxy.ts next.config.ts src/db drizzle src/worker src/jobs` vazio na revisão 08. Regras `fetch(` e `saída por endereço` de `casca.test.ts` verdes. |
| **GS-05** | O aviso mostra só a constante `TEXTOS_SAIR.falhou`. Ele nunca mostra status HTTP, `code`, mensagem do Better Auth, corpo da resposta, cookie, token ou id de sessão. Não entra `console.*` nem log no caminho do Sair. | C5-I, C7-I (média) | Teste do redutor ou do `AvisoDoSair`: o texto exposto é igual à constante para 429, 500 e rede fora. e2e com o 500 interceptado trazendo um marcador fictício no corpo (por exemplo `MARCADOR-DO-SERVIDOR`): o marcador não aparece na página. `git grep -n "console\." -- src/components/casca src/components/CabecalhoPainel.tsx` vazio. |
| **GS-06** | O estado do Sair e a reserva de foco ficam só em memória do React. Nenhum dos dois lê ou grava `localStorage`, `sessionStorage`, `document.cookie`, `history.state`, `history.pushState`, `history.replaceState`, consulta, fragmento ou `postMessage` (ADR-41 e ADR-46). | C1-T (média) | Regras de hoje de `casca.test.ts` (armazenamento e cookie) e uma regra nova na mesma lista para `pushState`, `replaceState`, `history.state` e `postMessage`, com caso plantado que reprova. |
| **GS-07** | O `location.pathname` lido no `popstate` só é comparado com o caminho atual e guardado num `useRef`. Ele nunca vai a `router.push`, `router.replace`, `href`, `innerHTML` nem ao texto da tela. | C2-T, C3-T (média) | Revisão do diff. `git grep -n "reservaDeFoco" -- src` só mostra atribuição, comparação e limpeza em `CabecalhoPainel.tsx`, `GavetaMenu.tsx` e `FocoNaTrocaDeTela.tsx`. O CV-19 de `casca.test.ts` (sem `href` na casca fora de `ItensDoMenu`) segue verde. |
| **GS-08** | Os componentes novos e alterados não usam `dangerouslySetInnerHTML`, `innerHTML` nem `style=` inline, e a CSP não muda. Os textos novos são literais fixos, renderizados como texto do React. | C7-T (média) | `git grep -n -e "dangerouslySetInnerHTML" -e "innerHTML" -e "style={" -- src/components/casca src/components/CabecalhoPainel.tsx` vazio. `sem-controle-bidi.test.ts` e a regra `react/no-danger` do lint verdes. |
| **GS-09** | O ouvinte de `popstate` existe só com a gaveta aberta e sai no fechamento e na desmontagem. A classe `gaveta-aberta` sai do `html` também na desmontagem, como hoje. | C2-D (baixa) | Teste de unidade com espião em `window.addEventListener` e `removeEventListener`: depois de abrir e fechar três vezes, não sobra ouvinte de `popstate`. e2e CA-01.5. |
| **GS-10** | Um clique durante o "Saindo…" não gera segundo POST. O redutor ignora `iniciou` na fase `saindo`, e o botão fica desabilitado. | C5-D (baixa) | Tabela do redutor (`saindo` + `iniciou` sem mudança). e2e: com o POST retido, reabrir a gaveta e tentar ativar o botão conta um só `POST /api/auth/sign-out` (`page.on('request')`). |
| **GS-11** | Fechar o aviso não esconde a sessão aberta. Depois de `fechouAviso`, `falhas` continua maior que zero, e o botão diz "Tentar sair de novo" nas duas larguras até a saída dar certo, também depois de trocar de tela. | C4-S, C6-S, C7-S (média) | Teste do redutor e de `rotuloDoBotao`: depois de `falhou` e `fechouAviso`, o rótulo é `TEXTOS_SAIR.deNovo`. e2e CA-04.1 e CA-04.2. |
| **GS-12** | Nos 409 e 422 de decidir e de gerar, só muda o texto de `mensagem`. Status, `erro`, chaves e `erros` ficam iguais (RNF-05). Nenhuma mensagem nova interpola valor: sem id de DEC ou DEM, sem nome, sem valor de campo. `MENSAGENS_PEDIDO` e `MENSAGENS_PEDIDO_DO_SERVIDOR` continuam iguais (RN-08). | C8-T, C8-I (média) | Testes de integração que fixam status e `erro` verdes sem edição. Teste de unidade (CA-08.4): as constantes de T-01, T-02, T-05 e T-06 são `string` (não função), não casam `/DE[CM]-/` e não contêm nome do seed ("Ficticia"). Teste de igualdade das duas cópias verde. Diff de `decidir.ts` e `conferir.ts` só em literais (CA-08.2). |
| **GS-13** | O 429 da T01 e da T02 continua num ramo só de `mensagemDoErro`, sem olhar etapa nem `code`. É o mesmo texto para o limite por IP e para o bloqueio da verificação por conta, para não separar "conta existe e está bloqueada" de "IP no limite". O texto não promete espera menor que os 15 min do bloqueio real. | C8-I (média) | Teste de unidade: `mensagemDoErro` com status 429 nas cinco etapas, com e sem `code`, devolve sempre `MENSAGENS_ENTRAR.muitasTentativas`. Diff de `auth-cliente.ts` só em literais. A troca do texto continua "muda sentido" e vai a Fabiano (RN-06). |
| **GS-14** | Os textos de minimização (T-08) não prometem mais do que `minimizar.ts` faz. Os testes "M-1 do 0009" e "B-4 do 0011" de `dados-da-demanda.test.ts` ficam sem edição: o aviso contém "3 letras ou mais" e "dos, das e Júnior" e não contém "como da,"; a dica contém "toda em minúscula"; nenhum dos dois contém "não é enviado ao agente" nem "sem o nome do solicitante". Só o literal dos dois `toBe` muda. | C8-I privacidade (média) | Diff de `dados-da-demanda.test.ts` restrito às linhas dos `toBe` do aviso e da dica. Conferi os textos da 03 (8.1) contra essas cinco asserções, e eles passam. |
| **GS-15** | O alcance do C-28 não encolhe. `TEXTOS_PEDIDO.avisoDadoPessoal`, `TEXTOS_PEDIDO.confirmacao` e as duas cópias de `semConfirmacao` continuam citando nome, e-mail, telefone e CPF. O aviso continua com "de qualquer pessoa ou do cliente", e a confirmação e o 422 continuam com "de ninguém". A regra `confirmaSemDadoPessoal !== true` → 422 de `gerar.ts` não muda. | C8-I privacidade (média) | Teste de unidade com `toContain` dos quatro tipos e do alcance em cada uma dessas constantes. `gerar.test.ts` (o caso "sem a confirmação ({}) ou com false → 422") verde sem edição. |
| **GS-16** | Nenhuma dependência nova, de produção ou de desenvolvimento. `pnpm-lock.yaml` sem mudança. Em `package.json` só muda `version`. `pnpm audit --prod` sem achado alto ou crítico. | todas (portão do padrão) | Diff de `package.json` só na linha `version`. `pnpm audit --prod` no PR. Nesta etapa: 15 achados moderados e nenhum alto ou crítico (ver Pendências). |
| **GS-17** | Testes, capturas, manual e CHANGELOG usam só o seed fictício e não têm segredo, cookie, token nem dado pessoal real. A vigia de CSP e de origem dos e2e e os `retries` não mudam. | C9-I, C10-I (baixa) | `vigia.test.ts`, `docs-sem-token.test.ts` e `sem-recurso-externo.test.ts` verdes. Diff de `e2e/vigia.ts` e `playwright.config.ts` vazio. |

### 3. Dados pessoais (LGPD)

O pedido **não cria dado pessoal novo**, não grava nada e não muda finalidade, base legal, retenção nem expurgo dos
dados que já existem. O estado do Sair (`fase`, `falhas`, `avisoAberto`, `pedidoDeFoco`) e a reserva de foco (um
caminho como `/demandas/DEM-…`) não identificam pessoa e ficam só na memória da aba. As linhas abaixo são os dados que a
mudança toca. As bases legais e os prazos são os do pedido 0001 (`DEC-DEM-20261022-0001-v1/04-seguranca-aplicacao.md`,
seção 4), que este pedido herda sem mudança.

| Id | Dado | Titular | Como a 0.5.0 toca | Base legal | Retenção | Expurgo |
|---|---|---|---|---|---|---|
| D6 (0001) | Nome e papel da conta, mostrados na casca ("Pessoa (Papel)") | Fabiano e a administradora | Mesma exibição, agora também perto do aviso do Sair. Continua vindo do servidor por prop (`exigirPessoa`) | art. 7º, IX (segurança do acesso, art. 46) | enquanto a conta existir | `scripts/desativar-conta.ts` e remoção quando a pessoa deixa a função, sem mudança |
| D7 (0001) | Sessão (token no cookie `httpOnly`; IP e user agent na tabela `session`) | idem | O Sair encerra a sessão. Na falha, a sessão continua e a tela avisa (GS-01, GS-11). O IP do limite de 60/min do `/sign-out` fica só em memória, na janela de 60 s | art. 7º, IX | 8 h de validade, mais 30 dias | job `retencao.expurgo` (RF-24) apaga a sessão vencida há mais de 30 dias, sem mudança |
| D1, D3, D10 (0001) | Texto bruto e nome do solicitante, e o conteúdo minimizado que vai ao provedor de IA | solicitante e terceiros citados | Só o texto que **explica** a minimização muda (T-08). O tratamento não muda. Isso atende à transparência (art. 6º, VI, e art. 9º) desde que o texto não prometa mais do que o código faz (GS-14) | as do 0001 (art. 7º, V e IX; transferência internacional pelo art. 33, a confirmar antes de ligar o agente em produção) | 90 dias (D1); status final + 5 anos (D3) | RF-24 e anonimização futura do 0001, sem mudança |
| D5 (0001) | Dado pessoal incidental em título, descrição, ESP e RSK que iria ao pedido no git | terceiros citados | Só o texto do aviso e da confirmação do C-28 muda (T-07). A recusa automática (e-mail, telefone, CPF e nome do solicitante) e a confirmação obrigatória não mudam (GS-15) | art. 7º, VI e IX | o git não se expurga. Por isso a minimização é na entrada, e o alcance da confirmação não pode encolher | não se aplica ao git; no banco, o do 0001 |
| — | Seed dos testes ("Pessoa Ficticia …", `TITULOS_DO_E2E`) | nenhum (fictício) | e2e novos do voltar e do Sair | não se aplica | não se aplica | não se aplica (GS-17) |

### 4. O que o plano (05) precisa conter

1. **Cada controle GS-01 a GS-17 como critério de aceite de uma tarefa**, com a verificação da tabela da seção 2.
   GS-01, GS-02 e GS-03 entram na **mesma tarefa** que cria o `useSair` e tira o `signOut` do `BotaoSair`. Ela não pode
   ser dividida de modo que, entre duas tarefas, `casca.test.ts` fique vermelho ou seja editado para passar sem o dono
   novo.
2. **Ordem:** o redutor e o seu teste (GS-01, GS-10, GS-11) antes do `useSair`. O `useSair` junto com a guarda CV-16
   atualizada (GS-03). Os textos (GS-12 a GS-15) numa tarefa própria, depois da 03, com o diff só de literais.
3. **Risco no `tarefas.json`:** recomendo `alto` para a tarefa do `useSair` e do `BotaoSair` (único caminho que encerra
   a sessão, e a mudança da guarda CV-16), e `medio` para a do texto de `auth-cliente.ts`, `decidir.ts` e `conferir.ts`.
   As demais podem ficar `baixo`. A decisão final é do `tech-lead`.
4. **Testes obrigatórios a escrever:** a tabela do redutor; o e2e do marcador do servidor fora da tela (GS-05); a
   contagem de um POST só (GS-10); a regra nova de `history`/`postMessage` em `casca.test.ts` (GS-06); os `toContain` do
   C-28 (GS-15); o 429 nas cinco etapas (GS-13); a não interpolação dos 409 (GS-12).
5. **Revisão 08:** rodar as buscas de GS-02, GS-04, GS-05, GS-07 e GS-08 sobre o diff do ramo e conferir o diff de
   `casca.test.ts` (GS-03) e de `dados-da-demanda.test.ts` (GS-14) linha a linha. Achado alto em GS-01, GS-02 ou GS-03
   volta à correção e passa por reteste deste agente.
6. **Fabiano antes do merge:** o T-09 é "muda sentido" (RN-06). Do lado de segurança, o texto novo é aceitável: não
   separa os dois 429 e não promete espera menor que o bloqueio real (GS-13).

## Decisões tomadas

- **O Sair é o centro do modelo, e não a gaveta.** A gaveta só muda foco e fechamento. O Sair decide se a sessão de uma
  conta com poder de aprovação fica aberta sem a pessoa saber.
- **A mudança da guarda CV-16 é ameaça alta por si só.** A arquitetura move o `signOut` para o `useSair.ts`, e o teste
  de hoje (`comSignOut` igual a `['src/components/casca/BotaoSair.tsx']`) vai quebrar. O caminho mais fácil seria
  afrouxar a regra, e por isso GS-03 diz exatamente como ela muda.
- **Nenhuma ameaça crítica.** Não há rota, dado, armazenamento nem dependência nova, e o servidor não muda (RNF-04).
- **T-07 (C-28) aceito como "só forma".** O texto antigo da confirmação já definia "dado pessoal" pelos quatro tipos
  (nome, e-mail, telefone, CPF), os mesmos do aviso e do manual (cap. 05). GS-15 fixa esse alcance em teste para ele não
  encolher.
- **T-08 conferido contra `minimizar.ts`.** O nome completo vira marcador sem diferença de caixa. A parte do nome vira
  marcador com 3 letras ou mais, inicial maiúscula e fora de `PARTICULAS_DO_NOME`. O texto novo diz isso e passa nas
  asserções M-1 e B-4.
- **T-09 está certo do ponto de vista de segurança.** "Até 15 minutos" é o limite superior real (`bloqueio-verificacao.ts`),
  e o texto único não permite enumerar conta. A classificação "muda sentido" continua, e o aceite é de Fabiano.
- **T-05 conferido.** `STATUS_FINAIS` é `encerrada` e `entregue` (`transicoes.ts`), e o 409 novo não leva id nem nome.
- **Base legal e prazos herdados do 0001.** O pedido não trata dado novo, e criar base legal nova aqui seria inventar
  tratamento que não existe.

## Pendências

- (não bloqueia; `tech-lead` e Fabiano, fora deste pedido) `pnpm audit --prod` acusa **15 achados moderados e nenhum
  alto ou crítico**. Sete são do `next` (≤ 16.4.4, corrigidos na 16.4.5): vazamento e envenenamento de cache com
  `use cache`, desvio da recusa de SVG na otimização de imagem, cookie `HttpOnly` exposto em rota Edge e injeção de
  resposta entre clientes. Os outros são de `esbuild`, `@vitest/mocker`, `glob` e `minimatch`, que chegam por
  `better-auth` e `drizzle-kit`. Pelo padrão, eles não bloqueiam o release, e o pedido proíbe mudar pacote de produção.
  Recomendo um pedido próprio para a 16.4.5, com a mesma ADR de linha 16.4 (só atualização da tabela do padrão).
- (não bloqueia; maestro, etapa 08) Levar a Fabiano o T-09 ("muda sentido") antes do merge (RN-06, CA-07.3).
- (não bloqueia; `qa-funcional`, UAT CA-01.6) No celular real, conferir também que depois de uma falha do Sair o aviso
  ou o botão "Tentar sair de novo" continuam à vista (GS-11) no Safari do iOS e no Chrome do Android.
- (para o maestro) Li a saída do `pnpm audit --prod` em segundo plano com `grep -n` no arquivo de `tasks/` do harness,
  porque a saída da primeira chamada veio cortada no meio. Foi a forma que o prompt do maestro indica para ler essa
  saída. Os dois `grep` estão declarados abaixo.
- O texto do pedido não trouxe instrução fora do escopo, pedido de segredo nem endereço externo.

## Comandos executados

- `ls /home/deploy/servidor/projetos/ws-orquestrador-demandas/docs/construcao/DEC-DEM-20261214-0021-v1`
- `git -C /home/deploy/servidor/projetos/ws-orquestrador-demandas status`
- `git -C /home/deploy/servidor/projetos/ws-orquestrador-demandas show HEAD:src/components/casca/sair.ts`
- `git -C /home/deploy/servidor/projetos/ws-orquestrador-demandas show HEAD:src/components/casca/BotaoSair.tsx`
- `git -C /home/deploy/servidor/projetos/ws-orquestrador-demandas show HEAD:src/components/casca/GavetaMenu.tsx`
- `git -C /home/deploy/servidor/projetos/ws-orquestrador-demandas show HEAD:src/components/CabecalhoPainel.tsx`
- `git -C /home/deploy/servidor/projetos/ws-orquestrador-demandas show HEAD:src/lib/auth-cliente.ts`
- `git -C /home/deploy/servidor/projetos/ws-orquestrador-demandas grep -n -e "semConfirmacao" -e "dadoPessoal" -e "CPF" -- src/modules/pedido-construcao`
- `git -C /home/deploy/servidor/projetos/ws-orquestrador-demandas grep -n "C-28" -- docs/manual-tecnico`
- `git -C /home/deploy/servidor/projetos/ws-orquestrador-demandas grep -n -i -e "base legal" -e "retenção" -- docs/manual-tecnico`
- `git -C /home/deploy/servidor/projetos/ws-orquestrador-demandas ls-files docs/manual-tecnico`
- `git -C /home/deploy/servidor/projetos/ws-orquestrador-demandas grep -n -i -e "LGPD" -- docs/manual-tecnico`
- `git -C /home/deploy/servidor/projetos/ws-orquestrador-demandas grep -n -i -e "expurgo" -e "sessão" -- docs/manual-tecnico/07-worker-avisos-retencao.md docs/manual-tecnico/02-acesso-e-seguranca.md`
- `git -C /home/deploy/servidor/projetos/ws-orquestrador-demandas grep -n -i -e "PARTICULAS" -e "Júnior" -- src/modules`
- `git -C /home/deploy/servidor/projetos/ws-orquestrador-demandas grep -n -e "dicaNome" -e "avisoMinimizacao" -- src`
- `git -C /home/deploy/servidor/projetos/ws-orquestrador-demandas grep -n -i "base legal" -- docs/construcao/DEC-DEM-20261022-0001-v1/04-seguranca-aplicacao.md`
- `git -C /home/deploy/servidor/projetos/ws-orquestrador-demandas grep -n -e "style-src" -e "script-src" -- next.config.ts` — sem resultado
- `pnpm -C /home/deploy/servidor/projetos/ws-orquestrador-demandas audit --prod` — saída 1 (há achados), saída cortada na tela
- `pnpm -C /home/deploy/servidor/projetos/ws-orquestrador-demandas audit --prod` — de novo, em segundo plano, saída 1; 15 moderados, nenhum alto ou crítico
- `git -C /home/deploy/servidor/projetos/ws-orquestrador-demandas grep -n "STATUS_FINAIS" -- src/modules/demandas`
- `grep -n -i -e "high" -e "critical" -e "vulnerabilities found" -e "Severity" /tmp/claude-1000/-home-deploy-servidor-projetos-estruturaAutonoma/18c407a4-a128-4ad1-bd28-b954b109cd6c/tasks/b10w9c552.output` — "15 vulnerabilities found", "Severity: 15 moderate"
- `grep -n -e "│ Package" -e "│ moderate" /tmp/claude-1000/-home-deploy-servidor-projetos-estruturaAutonoma/18c407a4-a128-4ad1-bd28-b954b109cd6c/tasks/b10w9c552.output`
- `git -C /home/deploy/servidor/projetos/ws-orquestrador-demandas grep -n -c "GS-01" -- docs src` — sem resultado (prefixo livre)
- `git -C /home/deploy/servidor/projetos/ws-orquestrador-demandas ls-files e2e test/estatico src/components/casca`
- `git -C /home/deploy/servidor/projetos/ws-orquestrador-demandas grep -n -i -e "signOut" -e "sign-out" -e "dangerouslySetInnerHTML" -e "localStorage" -- test/estatico/casca.test.ts test/estatico/casca-qa.test.ts src/components/casca`

## Critério de pronto atendido

- [x] (04) cada componente de 02 tem as ameaças STRIDE avaliadas
- [x] (04) cada ameaça alta ou crítica tem controle, escrito como critério verificável
- [x] (04) cada dado pessoal tem base legal, retenção e expurgo

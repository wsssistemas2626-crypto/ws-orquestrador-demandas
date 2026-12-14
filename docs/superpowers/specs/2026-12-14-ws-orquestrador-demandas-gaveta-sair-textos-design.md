# ws-orquestrador-demandas 0.5.0: gaveta que fecha com o voltar, aviso do Sair no cabeçalho e passada de textos

Pedido `DEC-DEM-20261214-0021-v1`, tipo `melhoria`, risco baixo. Spec consolidada pelo maestro na Parada 1, a partir de
`01-analista-requisitos.md`, `02-arquiteto-solucoes.md`, `03-ux-ui-design.md` e `04-seguranca-aplicacao.md` (pasta
`docs/construcao/DEC-DEM-20261214-0021-v1/`). Esta spec resume e decide. O texto completo de cada RF, ADR, tela e
controle está na entrega citada, que vale como anexo.

## 1. Objetivo

Fechar três débitos do painel, só no cliente e no texto, sem rota, migration, dado, dependência nem variável nova:

1. **R-03 (ORQ-29):** no celular, a gaveta do menu fecha em toda mudança de endereço que não veio dela (voltar,
   avançar, gesto ou botão do aparelho), a página volta a rolar e o foco volta a "Menu".
2. **B-4:** o estado do Sair (parado, saindo, falhou) sai da gaveta e passa à casca. Fechar a gaveta durante o
   "Saindo…" não descarta mais o aviso de falha, que aparece no cabeçalho com `role="status"` e só some quando a pessoa
   o fecha ou tenta de novo.
3. **ORQ-25:** uma passada única da `ux-ui-design` pelos textos pendentes T-01 a T-13, aplicada por literal no código e
   no manual (cap. 08), sem mudar regra.

Versão alvo **0.5.0**. É também o 2º pedido de medição do gancho do /construir (CA-P6-13), o que não muda o escopo.

## 2. Requisitos e critérios de aceite

Fonte: `01-analista-requisitos.md`. Regras de negócio RN-01 a RN-08, glossário e matriz de rastreabilidade estão lá.

| RF | O que pede | Critérios |
|---|---|---|
| RF-01 | A gaveta fecha em toda mudança de endereço que não veio dela (caminho, consulta ou fragmento), em até 1 s, com o `html` sem `gaveta-aberta`, a página rolando, "Menu" com `aria-expanded="false"` e o foco; nenhuma entrada órfã no histórico | CA-01.1 a CA-01.5 (e2e em 390 × 844), CA-01.6 (UAT em Android/Chrome e iPhone/Safari) |
| RF-02 | O que a gaveta já fazia continua igual: item navega e fecha com foco no `h1`, Esc, véu, Tab circular, 768 px, `<dialog>` nativo com `showModal()`, um só `nav "Principal"` | CA-02.1 a CA-02.7 |
| RF-03 | O estado do Sair sobe para a casca e sobrevive ao fechamento da gaveta (Esc ou voltar); reabrir mostra "Saindo…" desabilitado; o sucesso leva a `/entrar`; a falha com a gaveta fechada não move o foco; no máximo um elemento com o texto do aviso | CA-03.1 a CA-03.6 |
| RF-04 | O aviso persiste na troca de tela, some só por "Fechar aviso" (foco nunca no `body`, botão segue "Tentar sair de novo") ou nova tentativa; a segunda falha é anunciada de novo | CA-04.1 a CA-04.4 |
| RF-05 | Falha com a gaveta aberta: o aviso é visto e anunciado dentro da gaveta, sem fechá-la, com o foco em "Tentar sair de novo", como na 0.4.2; ao fechar, passa ao cabeçalho | CA-05.1, CA-05.2 |
| RF-06 | No computador (1280 × 720), o fluxo do Sair é o da 0.4.2 (POST com `Origin`, "Saindo…", `/entrar` só no sucesso); mudam só `alert` → `status` e o controle de fechar | CA-06.1 a CA-06.3 |
| RF-07 | Inventário fechado T-01 a T-13, cada item com onde, fonte, texto atual, texto novo e classificação | CA-07.1 a CA-07.3 |
| RF-08 | Textos aprovados entram por literal, com teste de igualdade exata contra a 03; cópias servidor/tela iguais; 409 sem id nem nome; e2e trocam só o literal | CA-08.1 a CA-08.5 |
| RF-09 | Cap. 08 do manual descreve o comportamento novo; busca de cada texto antigo em `docs/manual-tecnico/` volta vazia; pendências de interface atualizadas | CA-09.1 a CA-09.3 |

Não funcionais: RNF-01 (axe sem violação e sem regra desligada em T01 a T12, Sem permissão e 404, nas duas larguras;
em 390 × 844 também com a gaveta aberta de T03 a T12 e no 404; e com o aviso visível nos três estados), RNF-02 (1 s),
RNF-03 (alvo 44 × 44 px, contraste 4,5:1 e 3:1, nada fora de `globals.css`, nada anima com movimento reduzido),
RNF-04 (diff zero em `src/app/api/`, `src/db/`, `drizzle/`, `src/modules/acesso/`, `src/worker/`, `src/jobs/`,
`src/proxy.ts`, `next.config.ts`, dependências e `.env.example`, salvo os literais do RF-08), RNF-05 (status, `erro`,
chaves e `erros` dos 409/422 iguais), RNF-06 (`pnpm test`, `lint`, `typecheck` e `test:e2e` verdes, com os e2e novos
do voltar e do Sair, sem espera fixa), RNF-07 (0.5.0, CHANGELOG, PR com CI verde), RNF-08 (e2e no Chromium; celular
na UAT), RNF-09 (só seed fictício).

## 3. Arquitetura e ADRs

Fonte: `02-arquiteto-solucoes.md`. O `CabecalhoPainel` passa a ser o único dono de três estados da casca: a gaveta
aberta, o estado do Sair e a reserva de foco do voltar.

Componentes: C1 `CabecalhoPainel` (altera), C2 `GavetaMenu` (altera: ouve `popstate` só aberta), C3
`FocoNaTrocaDeTela` (altera: consome a reserva), C4 `sair.ts` (altera: redutor puro `proximoEstadoDoSair` e derivados;
`tentarSair` sem mudança), C5 `useSair.ts` (novo: único lugar que chama `signOut` e `router.replace('/entrar')`), C6
`BotaoSair` (só apresentação; atende o `pedidoDeFoco` só se visível e já montado), C7 `AvisoDoSair.tsx` (novo), C8
constantes de texto, C9 testes, C10 docs e versão.

Modelo em memória (sem armazenamento): `EstadoDoSair = { fase: 'parado' | 'saindo' | 'falhou', falhas, avisoAberto,
pedidoDeFoco }`, eventos `iniciou`, `falhou` e `fechouAviso`, com a tabela de transição da 02, seção 3. O sucesso não é
evento: a tela vai a `/entrar`.

| ADR | Decisão |
|---|---|
| ADR-41 | A gaveta fecha pelo `popstate`, ouvido só enquanto aberta, pelo mesmo `fechar('menu')` de Esc e véu. Sem `pushState` e sem entrada própria no histórico |
| ADR-42 | Reserva de foco única (`useRef`) gravada pela gaveta quando o caminho muda no `popstate` e consumida pelo `FocoNaTrocaDeTela`, que então foca "Menu" e não o `h1`. Sem relógio |
| ADR-43 | Estado do Sair num redutor puro em `sair.ts`, com `useReducer` no `CabecalhoPainel` e repasse por prop; `BotaoSair` só apresentação |
| ADR-44 | Duas regiões `role="status"` (cabeçalho e gaveta), com o texto só na do local ativo (`gavetaAberta ? 'gaveta' : 'cabecalho'`); "Fechar aviso" fora da região |
| ADR-45 | Passada de textos só por literal, nas constantes existentes; chave nova só sem condição nova (`TEXTOS_SAIR.fecharAviso`); `MENSAGENS_PEDIDO` e `MENSAGENS_PEDIDO_DO_SERVIDOR` no mesmo commit |
| ADR-46 | Sem tempo limite novo no sign-out e sem persistir o aviso entre recargas |

**Decisão do maestro sobre a divergência entre a 02 e a 03 (quando a região `status` passa a existir).** A 03 pediu a
região montada desde a primeira renderização, para o anúncio ser confiável. A 02 (ADR-44) a cria na primeira tentativa
de sair, porque uma região `status` sempre presente quebra o `page.getByRole('status')` de página inteira dos e2e de
hoje (`pedido-construcao.spec.ts`). **Vale a ADR-44:** a região do cabeçalho nasce no clique em "Sair", antes da
resposta, e por isso já está no DOM quando o texto entra, o que atende ao motivo da 03. A região da gaveta existe com
a gaveta aberta e a fase diferente de `parado`. Também vale a ADR-44 no ponto em que a 03 punha o texto na região
inerte do cabeçalho com a gaveta aberta: o texto fica só na região ativa, para haver um só elemento com o texto no DOM
(CA-03.6). A linha "Saindo…" da barra do celular (03, 3.1) entra na região do cabeçalho, com a gaveta fechada.

Integrações: nenhuma nova. O `/construir` decide pelo status HTTP da entrega e não lê `mensagem`. O Awave não chega a
decidir nem a gerar. Nenhum consumidor externo compara os textos dos 409 e 422.

Stack sem desvio (Next 16.4.1, React 19.2.8, Better Auth 1.7.7, Playwright 1.63.0). Porta de desenvolvimento 3101.
Dívidas registradas: D-01 (sign-out sem tempo limite no cliente), D-02 (aviso não sobrevive à recarga) e D-03 (dois
padrões de anúncio na casca).

## 4. Interface

Fonte: `03-ux-ui-design.md`. Telas C1 (barra do celular), C2 (gaveta), C3 (menu lateral) e C4 (o aviso), com
wireframes, os quatro estados, a tabela de evento → botão, região e foco (seção 2.2) e o comportamento esperado por
cenário (seção 9).

- O aviso usa o visual do `Alerta` de erro, com "Fechar aviso" só de ícone (44 × 44 px, nome acessível "Fechar aviso").
  Sem token, cor ou variação nova. Em `globals.css` entram só duas regras: o anel de foco em `acao-escura` dentro da
  caixa (`superficie-clara`) e a folga do topo de `12rem` com o aviso no celular (WCAG 2.4.11).
- Foco depois de "Fechar aviso": "Menu" na barra do celular; "Tentar sair de novo" no menu lateral e na gaveta.
- Textos da casca: "Sair", "Saindo…", "Tentar sair de novo" mantidos; aviso "Não foi possível sair. Sua sessão pode
  continuar aberta. Tente de novo pelo menu."; novo "Fechar aviso".
- **Inventário T-01 a T-13 (seção 7) e textos finais um por constante (seção 8)**, que o teste de unidade lê. Resumo:
  T-01, T-02, T-03, T-04, T-05, T-06, T-07, T-08 e T-11 "só forma"; T-12 só documentação; T-13 todos mantidos; **T-09
  "muda sentido"**; **T-10 "fora do escopo"** (senha vazia na T02 pediria validação nova; o 429 dela sai pelo T-09).

## 5. Ameaças e controles

Fonte: `04-seguranca-aplicacao.md`. Nenhuma ameaça crítica. Três altas, todas no Sair e na guarda CV-16: o aviso
falso de saída (GS-01), o resultado perdido com a gaveta (GS-02) e o afrouxamento da guarda estática
`test/estatico/casca.test.ts` ao mover o `signOut` para o `useSair` (GS-03).

Os controles GS-01 a GS-17 são critérios de aceite, cada um com a verificação da tabela da seção 2 da 04. Os que o
plano tem de amarrar:

- GS-01, GS-02 e GS-03 na **mesma tarefa** que cria o `useSair` e tira o `signOut` do `BotaoSair`, sem
  `casca.test.ts` vermelho ou afrouxado entre tarefas; `REGRAS` com as oito regras de hoje e o dono novo
  `src/components/casca/useSair.ts`.
- GS-06: regra nova em `casca.test.ts` contra `pushState`, `replaceState`, `history.state` e `postMessage`.
- GS-05: o aviso mostra só a constante; e2e com marcador fictício no corpo do 500 que não aparece na tela.
- GS-10: um só `POST /api/auth/sign-out` com cliques repetidos durante o "Saindo…".
- GS-12 a GS-15: textos sem interpolação, 429 num ramo só (sem permitir enumerar conta), minimização sem prometer
  mais do que `minimizar.ts` faz, alcance do C-28 fixado em teste.
- GS-16: nenhuma dependência nova; `package.json` só muda `version`.
- Risco sugerido: `alto` para a tarefa do `useSair` e do `BotaoSair`; `medio` para os textos de `auth-cliente.ts`,
  `decidir.ts` e `conferir.ts`; os demais `baixo`. A decisão é do `tech-lead`.

LGPD: nenhum dado pessoal novo, nenhuma mudança de finalidade, base legal, retenção ou expurgo (herdados do pedido
0001).

## 6. Fora do escopo

- `src/modules/acesso/auth.ts` e os limites do login e do sair (R-04, B-2), e B-3.
- Mudança de API, migration, fila, job, pacote de produção e variável de ambiente.
- Preservar o aviso do Sair depois de recarregar a página.
- As pendências do cap. 08 que não são texto (QF-02, QF-03, QF-04, D-06, QF-0015-01 a 03, R-01, R-05, R-06/EX-06,
  P-01, R-08-1 e as ações da T11 em status final).
- T-10 (senha vazia na T02).
- A conferência da marca pelo `marketing-comunicacao` e a regravação das capturas de tela.
- A atualização do `next` para 16.4.5 (ver Pendências).

## 7. Pendências

- **ACEITO por Fabiano na P1, em 14/12/2026:** o T-09 entra com o texto novo. Registro original: o T-09 muda o 429 da T01 e da T02 de "Muitas tentativas. Aguarde um
  minuto e tente de novo." para "Muitas tentativas. Por segurança, o acesso fica bloqueado por até 15 minutos. Espere e
  tente de novo." Motivo: o bloqueio da verificação por conta dura 15 min, e o texto de hoje promete um minuto. A
  `seguranca-aplicacao` aprova o texto (não separa os dois 429). Se Fabiano não aceitar, o T-09 fica como está e entra
  em "fora do escopo".
- **Para Fabiano, fora deste pedido:** `pnpm audit --prod` acusa 15 achados moderados e nenhum alto ou crítico. Sete
  são do `next` ≤ 16.4.4, corrigidos na 16.4.5. Recomendação da `seguranca-aplicacao`: um pedido próprio para a
  16.4.5. Não bloqueia este release pelo padrão.
- (`qa-funcional`, UAT CA-01.6) No Android/Chrome o voltar do aparelho fecha só o diálogo; no iPhone/Safari o gesto
  fecha e navega. Os dois atendem. Conferir também a barra com o aviso, a folga de `12rem` e o anúncio do `status` no
  Safari do iOS.
- (`engenheiro-frontend`) Os pares de contraste novos (`acao-escura` e `erro` sobre `erro-fundo`) entram em
  `contraste-tokens.test.ts`, e um teste confere que a barra com o aviso cabe em `12rem` menos `0,5rem` em 320 e 390 px.
- (`documentacao-tecnica`, etapa 10) ADR-41 a ADR-46 na tabela de `docs/manual-tecnico/01-arquitetura.md`.
- (maestro, depois do merge) Fechar R-03 (ORQ-29), B-4 e ORQ-25 na lista de débito técnico.
- O manual de marca e a linha editorial não estão em arquivo rastreado: a 03 seguiu as regras de redação do painel.

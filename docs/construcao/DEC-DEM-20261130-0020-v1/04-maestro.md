---
pedido: DEC-DEM-20261130-0020-v1
etapa: 04-revisao
agente: maestro
leu: [construir.md seção 3, pedido.json, 03-engenheiro-backend.md (Pendências), 04-qa-automacao.md (Pendências), DEC-DEM-20261112-0019-v1/04-maestro.md (formato), git diff main...HEAD --stat, relatórios das duas revisões]
status: pronto
proximo: devops-sre
devolvido_para: null
---
## Entrega

Revisão do ramo `construcao/DEC-DEM-20261130-0020-v1` contra a `main` (`a06e5be`, 0.4.1): fora de `docs/construcao`, 33
arquivos, 1.577 linhas acrescentadas e 139 removidas.

**Resultado: segue para a entrega. Nenhum achado crítico, alto ou médio; quatro baixos.**

### Revisões usadas

1. **Código:** agente `feature-dev:code-reviewer` (modelo Sonnet, esforço médio), sobre a árvore do ramo, só leitura. A
   skill `code-review:code-review` não lê o repositório do pedido. Não revisou os testes novos além do bloco G3.6,
   o `ci.yml` nem a documentação.
2. **Segurança:** agente `seguranca-aplicacao` (modelo Opus, esforço médio), com o diff do ramo e as entregas 01 a 03.
   A skill `security-review` revisa o ramo da sessão, que é a estruturaAutonoma. Veredito: libera.

Modelo e esforço foram reduzidos a pedido de Fabiano em 30/11, para poupar o limite da assinatura.

## Decisões tomadas

- **ORQ-05:** a conferência da confirmação roda sob a trava da demanda, a mesma da confirmação, antes de gravar, na
  aprovação e na geração; rota e ação do painel passam pelo mesmo serviço; agente e sistema não aprovam nem geram.
- **ORQ-06:** o limite do login não mudou; o do sair é separado (60 por minuto por IP).
- **ORQ-11 e G3.6:** o teste estático reescrito não afrouxa o controle; o valor em vigor no banco segue provado em
  `prazo-total-0019.test.ts`.
- Nenhum teste de segurança apagado ou afrouxado, no que as duas revisões leram.

## Pendências

**Baixos, para pedido futuro**

- **B-1 (segurança; `src/modules/pedido-construcao/entregar.ts:42`):** pedido gerado antes da 0.4.2 em demanda do
  Awave nunca confirmada continua sendo entregue ao `/construir`. Decisão registrada na triagem. Antes de publicar,
  consulta em produção, só leitura; se existir, confirmar a demanda ou invalidar o pedido, ou levar o risco à
  `gestao-riscos`.
- **B-2 (segurança; `src/modules/acesso/auth.ts:120`):** o limite próprio do sair permite mais carga por IP; a rota
  exige sessão e Origin. Acompanhar os 429 no log.
- **B-3 (código; biblioteca Better Auth 1.7.7, `sign-out`):** se o banco falhar ao apagar a sessão, a biblioteca
  responde sucesso, e o aviso de falha não aparece; a sessão vale até expirar para quem tiver o token. Já era assim.
  O CHANGELOG e o manual não podem afirmar que falha de banco no sair é avisada.
- **B-4 (código; `src/components/casca/GavetaMenu.tsx`):** na gaveta do celular, fechar durante o "Saindo…" descarta o
  aviso de falha. Correção sugerida: subir o estado para o cabeçalho do painel.
- Observação: o título do caso G3.6 diz "a única do projeto", mas o bloco inspeciona dois arquivos; a varredura de
  `src/` pega interpolação em template, não um `set_config` novo em outro arquivo.

## Comandos executados

- `git -C /home/deploy/servidor/projetos/ws-orquestrador-demandas diff main...HEAD --stat -- . ':!docs/construcao' | cat`
- `cd /home/deploy/servidor/projetos/ws-orquestrador-demandas/docs/construcao`
- `cat DEC-DEM-20261112-0019-v1/04-maestro.md 2>/dev/null | head -80`

## Critério de pronto atendido

- [x] Revisão de código e de segurança feitas sobre o ramo, com a revisão usada registrada.
- [x] Nenhum crítico ou alto: `status: pronto`, `proximo: devops-sre`.
- [x] Médios e baixos classificados: nenhum médio; os baixos em Pendências.

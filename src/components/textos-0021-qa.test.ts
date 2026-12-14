// DEC-DEM-20261214-0021-v1, 06-T05-testes (qa-automacao): as bordas da passada de textos (T05) que o
// textos-0021.test.ts não fixa.
// - CA-08.2: só o valor mudou. As chaves das constantes tocadas são as da 0.4.2, na mesma ordem; os textos revistos
//   continuam texto fixo (string), e o único texto com valor de MENSAGENS_PEDIDO (`substituido`) continua função.
// - CA-08.4 na tela: cada 409 revisto chega à pessoa como "Não foi possível concluir: " seguido do texto, que começa em
//   minúscula, na decisão (errosDaApiDecisao) e no pedido (erroDoPedido), sem campo, lista nem orientação.
// - GS-12 em todos os textos revistos (409, 422, orientação, avisos): sem id de DEC ou DEM, sem nome do seed, sem e-mail.
// - GS-13: as etapas cobrem todo o tipo EtapaDoAuth (o typecheck falha se nascer etapa nova e ela ficar de fora); nenhum
//   status fora do 429 mostra o texto do bloqueio; e o prazo do texto é o do bloqueio real (DURACAO_BLOQUEIO_MS).
import { describe, expect, it } from 'vitest';
import type { ResultadoAcao } from '../lib/acao-painel';
import { MENSAGENS_2FA, MENSAGENS_ENTRAR, mensagemDoErro, type ErroDoAuth, type EtapaDoAuth } from '../lib/auth-cliente';
import { DURACAO_BLOQUEIO_MS } from '../modules/acesso/bloqueio-verificacao';
import { MENSAGENS_DECISAO } from '../modules/pacotes-decisao/decidir';
import { MENSAGENS_PEDIDO } from '../modules/pedido-construcao/gerar';
import { errosDaApiDecisao, type ContextoDoFormulario } from './dados-da-decisao';
import { TEXTOS_DEMANDA } from './dados-da-demanda';
import { TEXTOS_ETAPAS_INDISPONIVEIS } from './dados-das-etapas';
import { erroDoPedido, MENSAGENS_PEDIDO_DO_SERVIDOR, orientacaoDoPedido, TEXTOS_PEDIDO } from './dados-do-pedido';
import { PREFIXO_CONFLITO } from './formulario';

type Falha = Extract<ResultadoAcao<unknown>, { ok: false }>;
const conflito = (mensagem: string): Falha => ({ ok: false, erro: 'conflito', mensagem });
const CTX: ContextoDoFormulario = { opcaoFixada: null, pedeDocumento: false, exigeRevisao: false, aprovarIndisponivel: false };

// Os 18 textos que a T05 trocou (03, 8.1 e 8.2: T-01, T-02, T-04 a T-09 e T-11). ORIENTACAO não é exportada: sai pela
// orientacaoDoPedido, com um erro só no campo da linha.
const REVISTOS: Readonly<Record<string, string | undefined>> = {
  'MENSAGENS_DECISAO.aguardaConfirmacao': MENSAGENS_DECISAO.aguardaConfirmacao,
  'MENSAGENS_PEDIDO.aguardaConfirmacao': MENSAGENS_PEDIDO.aguardaConfirmacao,
  'TEXTOS_ETAPAS_INDISPONIVEIS.barra': TEXTOS_ETAPAS_INDISPONIVEIS.barra,
  'TEXTOS_ETAPAS_INDISPONIVEIS.detalhe': TEXTOS_ETAPAS_INDISPONIVEIS.detalhe,
  'MENSAGENS_DECISAO.demandaFinal': MENSAGENS_DECISAO.demandaFinal,
  'MENSAGENS_PEDIDO.demandaFinal': MENSAGENS_PEDIDO.demandaFinal,
  'MENSAGENS_DECISAO.desatualizado': MENSAGENS_DECISAO.desatualizado,
  'MENSAGENS_PEDIDO.desatualizado': MENSAGENS_PEDIDO.desatualizado,
  'TEXTOS_PEDIDO.avisoDadoPessoal': TEXTOS_PEDIDO.avisoDadoPessoal,
  'TEXTOS_PEDIDO.confirmacao': TEXTOS_PEDIDO.confirmacao,
  'MENSAGENS_PEDIDO.semConfirmacao': MENSAGENS_PEDIDO.semConfirmacao,
  'MENSAGENS_PEDIDO_DO_SERVIDOR.semConfirmacao': MENSAGENS_PEDIDO_DO_SERVIDOR.semConfirmacao,
  'ORIENTACAO.nome': orientacaoDoPedido(['demanda.titulo: nome'])[0],
  'ORIENTACAO.demanda': orientacaoDoPedido(['demanda.titulo: e-mail'])[0],
  'TEXTOS_DEMANDA.avisoMinimizacao': TEXTOS_DEMANDA.avisoMinimizacao,
  'TEXTOS_DEMANDA.dicaNome': TEXTOS_DEMANDA.dicaNome,
  'MENSAGENS_ENTRAR.muitasTentativas': MENSAGENS_ENTRAR.muitasTentativas,
  'MENSAGENS_2FA.naoCopiou': MENSAGENS_2FA.naoCopiou,
};

describe('CA-08.2: a passada de textos só trocou valores', () => {
  it('as chaves de cada constante tocada são as da 0.4.2, na mesma ordem', () => {
    expect(Object.keys(MENSAGENS_DECISAO)).toEqual([
      'jaDecidido',
      'desatualizado',
      'naoEhOMaisNovo',
      'demandaFinal',
      'aguardaConfirmacao',
      'nivelMenorQueOVigente',
      'revisarRascunhos',
      'semReferencia',
      'semDataDocumento',
      'opcaoDiferente',
      'aprovacaoJaRegistrada',
    ]);
    expect(Object.keys(MENSAGENS_PEDIDO)).toEqual([
      'naoAprovado',
      'desatualizado',
      'demandaFinal',
      'aguardaConfirmacao',
      'estudo',
      'naoPassou',
      'semConfirmacao',
      'substituido',
    ]);
    expect(Object.keys(MENSAGENS_PEDIDO_DO_SERVIDOR)).toEqual(['estudo', 'naoPassou', 'semConfirmacao']);
    expect(Object.keys(TEXTOS_PEDIDO)).toEqual([
      'titulo',
      'texto',
      'avisoDadoPessoal',
      'confirmacao',
      'semConfirmacao',
      'gerar',
      'gerando',
      'baixar',
      'copiar',
      'rotuloBloco',
      'nota',
      'estudo',
      'gerado',
      'copiado',
      'naoCopiou',
      'naoPassou',
      'orientacao',
    ]);
    expect(Object.keys(TEXTOS_ETAPAS_INDISPONIVEIS)).toEqual(['barra', 'acao', 'detalhe']);
    expect(Object.keys(TEXTOS_DEMANDA)).toEqual([
      'tituloNova',
      'tituloEditar',
      'desligado',
      'suspenso',
      'comoCriar',
      'pedirAoAgente',
      'preencherEuMesmo',
      'avisoMinimizacao',
      'dicaTexto',
      'dicaReferenciaOrigem',
      'dicaNome',
      'dicaAnexos',
      'avisoEdicao',
      'sairTitulo',
      'sairTexto',
      'sairConfirmar',
      'sairCancelar',
      'erroTitulo',
      'erroNome',
      'erroTipo',
      'erroTextoAgente',
      'erroLimiteAnexos',
      'erroTextoLongo',
      'erroCampoLongo',
      'sucessoCriada',
      'sucessoEnviada',
      'sucessoAlteracoes',
    ]);
    expect(Object.keys(MENSAGENS_ENTRAR)).toEqual([
      'preencha',
      'incorretos',
      'seisDigitos',
      'codigoInvalido',
      'recuperacaoInvalida',
      'muitasTentativas',
      'tempoAcabou',
    ]);
    expect(Object.keys(MENSAGENS_2FA)).toEqual([
      'senhaIncorreta',
      'codigoInvalido',
      'marqueQueGuardou',
      'naoCopiou',
      'chaveCopiada',
      'codigosCopiados',
      'ativada',
    ]);
  });

  it('os 18 textos revistos continuam texto fixo, não vazio; substituido continua a única função de MENSAGENS_PEDIDO', () => {
    expect(Object.keys(REVISTOS)).toHaveLength(18);
    for (const [nome, texto] of Object.entries(REVISTOS)) {
      expect(typeof texto, nome).toBe('string');
      expect(texto?.trim().length, nome).toBeGreaterThan(0);
    }
    expect(Object.entries(MENSAGENS_PEDIDO).filter(([, v]) => typeof v === 'function').map(([k]) => k)).toEqual(['substituido']);
  });
});

describe('GS-12: nenhum texto revisto traz id, nome ou e-mail', () => {
  it.each(Object.entries(REVISTOS))('%s', (_nome, texto) => {
    expect(texto).not.toMatch(/DE[CMP]-|ESP-|RSK-/);
    expect(texto).not.toMatch(/Ficticia|Fictícia|fictício|fictícia/);
    expect(texto).not.toContain('@');
    expect(texto).not.toContain('${');
  });
});

describe('CA-08.4 na tela: os 409 revistos chegam com o prefixo e em minúscula', () => {
  const DA_DECISAO: Readonly<Record<string, string>> = {
    aguardaConfirmacao: MENSAGENS_DECISAO.aguardaConfirmacao,
    demandaFinal: MENSAGENS_DECISAO.demandaFinal,
    desatualizado: MENSAGENS_DECISAO.desatualizado,
  };
  const DO_PEDIDO: Readonly<Record<string, string>> = {
    aguardaConfirmacao: MENSAGENS_PEDIDO.aguardaConfirmacao,
    demandaFinal: MENSAGENS_PEDIDO.demandaFinal,
    desatualizado: MENSAGENS_PEDIDO.desatualizado,
  };

  it.each(Object.entries(DA_DECISAO))('decisão, %s: só o alerta "Não foi possível concluir: …", sem campo', (_nome, mensagem) => {
    const erros = errosDaApiDecisao(conflito(mensagem), CTX);
    expect(erros).toEqual({ campos: [], porCampo: {}, alerta: `${PREFIXO_CONFLITO}${mensagem}`, detalhes: [] });
    expect(erros.alerta).toMatch(/^Não foi possível concluir: [a-zà-ú]/);
  });

  it.each(Object.entries(DO_PEDIDO))('pedido, %s: só o texto "Não foi possível concluir: …", sem lista nem orientação', (_nome, mensagem) => {
    const erro = erroDoPedido(conflito(mensagem));
    expect(erro).toEqual({ texto: `${PREFIXO_CONFLITO}${mensagem}`, erros: [], orientacao: [] });
    expect(erro.texto).toMatch(/^Não foi possível concluir: [a-zà-ú]/);
    // Nos dois níveis de aprovação, o 409 não ganha a linha 6 da orientação.
    expect(erroDoPedido(conflito(mensagem), 'cto_e_administradora')).toEqual(erro);
  });

  it('o mesmo 409 como 422 não vira o texto do "sem confirmação": a tela reconhece o 422 só pela cópia exata', () => {
    for (const mensagem of [...Object.values(DA_DECISAO), ...Object.values(DO_PEDIDO)])
      expect(erroDoPedido({ ok: false, erro: 'nao_processavel', mensagem }).texto, mensagem).not.toBe(MENSAGENS_PEDIDO_DO_SERVIDOR.semConfirmacao);
  });
});

describe('GS-13: o texto do 429 é só do 429 e diz o prazo do bloqueio real', () => {
  // Record com todas as chaves do tipo: se EtapaDoAuth ganhar etapa e ela não entrar aqui, o typecheck falha.
  const TODAS: Readonly<Record<EtapaDoAuth, true>> = { senha: true, codigo: true, recuperacao: true, ativar: true, verificarAtivacao: true };
  const ETAPAS = Object.keys(TODAS) as EtapaDoAuth[];

  it('em toda etapa do tipo, o 429 com ou sem code dá o mesmo texto', () => {
    expect(ETAPAS).toHaveLength(5);
    for (const etapa of ETAPAS)
      for (const erro of [{ status: 429 }, { status: 429, code: 'VERIFICACAO_BLOQUEADA' }, { status: 429, code: 'TWO_FACTOR_COOKIE_EXPIRED' }])
        expect(mensagemDoErro(etapa, erro), `${etapa} ${erro.code ?? '-'}`).toEqual({ mensagem: MENSAGENS_ENTRAR.muitasTentativas, expirou: false });
  });

  it('nenhum outro status, nem a falta de resposta, mostra o texto do bloqueio', () => {
    const OUTROS: readonly ErroDoAuth[] = [
      null,
      undefined,
      {},
      { status: 400 },
      { status: 401 },
      { status: 401, code: 'VERIFICACAO_BLOQUEADA' },
      { status: 403 },
      { status: 404 },
      { status: 428 },
      { status: 430 },
      { status: 500 },
      { status: 503 },
    ];
    for (const etapa of ETAPAS)
      for (const erro of OUTROS) expect(mensagemDoErro(etapa, erro).mensagem, `${etapa} ${JSON.stringify(erro)}`).not.toBe(MENSAGENS_ENTRAR.muitasTentativas);
  });

  it('o "até N minutos" do texto é a duração do bloqueio por conta (o texto não promete menos nem mais)', () => {
    const minutos = /até (\d+) minutos/.exec(MENSAGENS_ENTRAR.muitasTentativas)?.[1];
    expect(minutos).toBeDefined();
    expect(Number(minutos) * 60_000).toBe(DURACAO_BLOQUEIO_MS);
  });
});

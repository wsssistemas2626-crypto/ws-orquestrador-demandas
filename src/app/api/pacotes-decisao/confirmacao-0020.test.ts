// DEC-DEM-20261130-0020-v1, 03-correcao, ORQ-05: a demanda que veio de integração e ainda aguarda a confirmação de uma
// pessoa não tem decisão aprovada nem Pedido de Construção, para ator nenhum, inclusive pessoa com 2FA. A aprovação (a
// única ou a primeira de duas) e a geração respondem 409 com mensagem fixa e não gravam nada. Devolver e arquivar seguem
// como na 0.4.1; criar ESP, RSK e DEC antes da confirmação também (visibilidade-agente-0019). A entrega ao /construir do
// pedido já gerado não muda. Depois da confirmação por pessoa, e na demanda criada por pessoa, tudo como na 0.4.1.
// Rotas, Server Action, tokens e Postgres reais; tokens só gerados em tempo de teste. Dados fictícios.
import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';
import { registrarDecisaoNoPainel } from '../../(painel)/pacotes-decisao/[decId]/acoes';
import { gerarPedidoNoPainel } from '../../(painel)/pacotes-decisao/[decId]/acoes-pedido';
import * as rotaDecDaDemanda from '../demandas/[id]/pacotes-decisao/route';
import * as rotaEspDaDemanda from '../demandas/[id]/especificacoes/route';
import * as rotaRskDaDemanda from '../demandas/[id]/pareceres-risco/route';
import * as rotaDemandas from '../demandas/route';
import * as rotaDecisao from './[decId]/decisao/route';
import * as rotaPedido from './[decId]/pedido-construcao/route';
import { erroDoPedido } from '../../../components/dados-do-pedido';
import { definirDepsParaTeste, type Deps } from '../../../lib/deps';
import { substituirDestinoDoLog } from '../../../lib/log';
import { relogioFixo, type RelogioFixo } from '../../../lib/relogio';
import type { AtorPessoa } from '../../../modules/acesso/ator';
import { confirmarDemanda } from '../../../modules/demandas/confirmar';
import { MENSAGENS_DECISAO } from '../../../modules/pacotes-decisao/decidir';
import { MENSAGENS_PEDIDO } from '../../../modules/pedido-construcao/conferir';
import { novoBanco, type BancoDeTeste } from '../../../../test/banco';
import { criarDepsDeTeste } from '../../../../test/deps';
import { CORPO_DO_AWAVE, tokenDeIntegracao } from '../../../../test/integracoes';
import { CONFIRMADO, DEC_DO_PEDIDO, DEMANDA_DO_PEDIDO, ESP_DO_PEDIDO, RSK_DO_PEDIDO, chamadasDoConstruir, inserirEventoDoPedido } from '../../../../test/pedidos-construcao';
import { chamarRota } from '../../../../test/requisicao';
import { criarPessoa } from '../../../../test/sessao';

const pedido = vi.hoisted(() => ({ cabecalhos: new Headers() }));
vi.mock('next/headers', () => ({ headers: async () => pedido.cabecalhos }));
vi.mock('../../../lib/sentry', () => ({ capturarErro: () => undefined }));

const DUAS_HORAS = 2 * 60 * 60_000;

// Os textos fixos da 02-triagem, escritos aqui por extenso: o teste falha se o texto mudar sem querer.
const TEXTO_DECISAO =
  'a demanda veio de uma integração e ainda não foi confirmada por uma pessoa. Confirme a demanda no detalhe dela e depois aprove o pacote.';
const TEXTO_PEDIDO =
  'a demanda veio de uma integração e ainda não foi confirmada por uma pessoa. Confirme a demanda no detalhe dela e depois gere o Pedido de Construção.';

// O corpo do Awave sem o nome do solicitante ("Awave") no texto: o pedido do controle positivo passa pelo D1 do 0013.
const CORPO_SEM_NOME = { ...CORPO_DO_AWAVE, contexto: 'Contexto fictício.' };

let b: BancoDeTeste;
let deps: Deps;
let relogio: RelogioFixo;
let awave: string;
let construir: string;
let cookieCto: string;
let cookieAdm: string;
let cto: AtorPessoa;

beforeAll(async () => {
  substituirDestinoDoLog({ write: () => undefined });
  b = await novoBanco();
  relogio = relogioFixo('2026-11-30T12:00:00Z');
  deps = await criarDepsDeTeste(b, { relogio });
  definirDepsParaTeste(deps);
  awave = await tokenDeIntegracao(deps, 'awave');
  construir = await tokenDeIntegracao(deps, 'construir');
  const pc = await criarPessoa(deps, { papel: 'cto' });
  const pa = await criarPessoa(deps, { papel: 'administradora' });
  cookieCto = pc.cookie;
  cookieAdm = pa.cookie;
  cto = { tipo: 'pessoa', usuarioId: pc.usuarioId, nome: 'Pessoa Ficticia', papel: 'cto' };
});

afterAll(async () => {
  definirDepsParaTeste(null);
  substituirDestinoDoLog(null);
  await deps.fila.parar();
  await b.fechar();
});

// Cada caso na própria janela de hora: o limite de 10 demandas por hora do Awave e o de versões por autora não ligam um
// caso ao outro.
beforeEach(() => {
  relogio.avancar(DUAS_HORAS);
  pedido.cabecalhos = new Headers({ cookie: cookieCto });
});

const idDe = async (r: Response): Promise<string> => {
  expect(r.status).toBe(201);
  return ((await r.json()) as { id: string }).id;
};

const postar = (rota: typeof rotaEspDaDemanda.POST, sufixo: string, id: string, corpo: unknown) =>
  chamarRota(rota, { metodo: 'POST', caminho: `/api/demandas/${id}/${sufixo}`, params: { id }, corpo, cookie: cookieCto });

type Nivel = 'cto' | 'cto_e_administradora';

// ESP, RSK e DEC gravados pela pessoa, pelas rotas, como a 0.4.1 já deixa antes da confirmação.
async function pacoteNa(demandaId: string, nivel: Nivel = 'cto'): Promise<string> {
  await idDe(await postar(rotaEspDaDemanda.POST, 'especificacoes', demandaId, ESP_DO_PEDIDO));
  await idDe(await postar(rotaRskDaDemanda.POST, 'pareceres-risco', demandaId, RSK_DO_PEDIDO));
  return idDe(await postar(rotaDecDaDemanda.POST, 'pacotes-decisao', demandaId, { ...DEC_DO_PEDIDO, nivelAprovacaoRequerido: nivel }));
}

async function doAwave(nivel: Nivel = 'cto'): Promise<{ demandaId: string; decId: string }> {
  const demandaId = await idDe(await chamarRota(rotaDemandas.POST, { metodo: 'POST', caminho: '/api/demandas', bearer: awave, corpo: CORPO_SEM_NOME, semOrigin: true }));
  return { demandaId, decId: await pacoteNa(demandaId, nivel) };
}

async function dePessoa(): Promise<{ demandaId: string; decId: string }> {
  const demandaId = await idDe(await chamarRota(rotaDemandas.POST, { metodo: 'POST', caminho: '/api/demandas', cookie: cookieCto, corpo: DEMANDA_DO_PEDIDO }));
  return { demandaId, decId: await pacoteNa(demandaId) };
}

const decidir = (decId: string, corpo: unknown, cookie = cookieCto) =>
  chamarRota(rotaDecisao.PATCH, { metodo: 'PATCH', caminho: `/api/pacotes-decisao/${decId}/decisao`, params: { decId }, corpo, cookie });
const aprovar = (decId: string, cookie = cookieCto) => decidir(decId, { statusDecisao: 'aprovada', opcaoEscolhida: 'A' }, cookie);
const gerar = (decId: string) =>
  chamarRota(rotaPedido.POST, { metodo: 'POST', caminho: `/api/pacotes-decisao/${decId}/pedido-construcao`, params: { decId }, corpo: CONFIRMADO, cookie: cookieCto });

const contar = async (consulta: string, params: unknown[]) => Number((await b.poolMigrator.query(consulta, params)).rows[0].n);

// O que a recusa não pode gravar: aprovação, decisão e os eventos da demanda (inclusive `aprovacao_registrada`,
// `decisao_registrada` e `pedido_gerado`).
async function gravadoNa(demandaId: string) {
  const doDec = (tabela: 'aprovacao' | 'decisao') =>
    contar(`select count(*) as n from ${tabela} x join pacote_decisao p on p.id = x.pacote_decisao_id where p.demanda_id = $1`, [demandaId]);
  const eventos = (acao: string) => contar('select count(*) as n from evento where demanda_id = $1 and acao = $2', [demandaId, acao]);
  return {
    aprovacoes: await doDec('aprovacao'),
    decisoes: await doDec('decisao'),
    aprovacaoRegistrada: await eventos('aprovacao_registrada'),
    decisaoRegistrada: await eventos('decisao_registrada'),
    pedidoGerado: await eventos('pedido_gerado'),
    eventos: await contar('select count(*) as n from evento where demanda_id = $1', [demandaId]),
    status: (await b.poolMigrator.query('select status from demanda where id = $1', [demandaId])).rows[0].status as string,
  };
}

const SEM_DECISAO = { aprovacoes: 0, decisoes: 0, aprovacaoRegistrada: 0, decisaoRegistrada: 0, pedidoGerado: 0 };

// O caso herdado de antes da 0.4.2: DEC aprovado em demanda de integração nunca confirmada, gravado direto no banco.
async function aprovarDireto(decId: string): Promise<void> {
  const agora = relogio.agora().toISOString();
  await b.poolMigrator.query(
    `insert into aprovacao (pacote_decisao_id, papel_aprovacao, nome_aprovador, registrada_por, opcao, registrada_em) values ($1, 'cto', 'Pessoa Ficticia', $2, 'A', $3)`,
    [decId, cto.usuarioId, agora],
  );
  await b.poolMigrator.query(`insert into decisao (pacote_decisao_id, status_decisao, opcao_escolhida, decidida_por, decidida_em) values ($1, 'aprovada', 'A', $2, $3)`, [
    decId,
    cto.usuarioId,
    agora,
  ]);
}

describe('ORQ-05: os textos fixos do 409', () => {
  it('são os da 02-triagem, em minúscula e sem id nem nome', () => {
    expect(MENSAGENS_DECISAO).toMatchObject({ aguardaConfirmacao: TEXTO_DECISAO });
    expect(MENSAGENS_PEDIDO).toMatchObject({ aguardaConfirmacao: TEXTO_PEDIDO });
    for (const t of [TEXTO_DECISAO, TEXTO_PEDIDO]) expect(t).not.toMatch(/DEM-|DEC-|Awave/);
  });
});

describe('ORQ-05: demanda do Awave que aguarda confirmação não tem decisão aprovada', () => {
  it('PATCH decisao `aprovada` pela pessoa cto com 2FA: 409 com a mensagem fixa, e nada gravado', async () => {
    const { demandaId, decId } = await doAwave();
    const antes = await gravadoNa(demandaId);
    const r = await aprovar(decId);
    expect(r.status).toBe(409);
    expect(await r.json()).toEqual({ erro: 'conflito', mensagem: TEXTO_DECISAO });
    const depois = await gravadoNa(demandaId);
    expect(depois).toEqual(antes);
    expect(depois).toMatchObject(SEM_DECISAO);
  });

  it('DEC cto_e_administradora: a primeira das duas aprovações, do CTO ou da administradora, também é 409 e não grava', async () => {
    const { demandaId, decId } = await doAwave('cto_e_administradora');
    const antes = await gravadoNa(demandaId);
    const doCto = await aprovar(decId);
    expect(doCto.status).toBe(409);
    expect(await doCto.json()).toEqual({ erro: 'conflito', mensagem: TEXTO_DECISAO });
    const daAdm = await decidir(
      decId,
      { statusDecisao: 'aprovada', opcaoEscolhida: 'A', referenciaDocumento: 'DOC-FICTICIO-0020', dataDocumento: '2026-11-30' },
      cookieAdm,
    );
    expect(daAdm.status).toBe(409);
    expect(await daAdm.json()).toEqual({ erro: 'conflito', mensagem: TEXTO_DECISAO });
    const depois = await gravadoNa(demandaId);
    expect(depois).toEqual(antes);
    expect(depois).toMatchObject(SEM_DECISAO);
  });

  it('a Server Action do painel (T11) recusa a aprovação com o mesmo 409 e a mesma mensagem, e não grava', async () => {
    const { demandaId, decId } = await doAwave();
    const antes = await gravadoNa(demandaId);
    const acao = await registrarDecisaoNoPainel({ decId, decisao: { statusDecisao: 'aprovada', opcaoEscolhida: 'A' } });
    expect(acao).toEqual({ ok: false, erro: 'conflito', mensagem: TEXTO_DECISAO });
    const depois = await gravadoNa(demandaId);
    expect(depois).toEqual(antes);
    expect(depois).toMatchObject(SEM_DECISAO);
  });

  it('`devolvida` e `arquivada` na demanda que aguarda confirmação: como na 0.4.1 (200 e a decisão gravada)', async () => {
    for (const statusDecisao of ['devolvida', 'arquivada'] as const) {
      const { demandaId, decId } = await doAwave();
      const r = await decidir(decId, { statusDecisao });
      expect(r.status, statusDecisao).toBe(200);
      expect(((await r.json()) as { resultado: string }).resultado).toBe(statusDecisao);
      expect(await gravadoNa(demandaId), statusDecisao).toMatchObject({ aprovacoes: 0, decisoes: 1, decisaoRegistrada: 1 });
    }
  });
});

describe('ORQ-05: demanda do Awave que aguarda confirmação não gera Pedido de Construção', () => {
  it('DEC já aprovado (herdado): POST pedido-construcao e a Server Action do painel dão 409 com a mensagem fixa, sem `pedido_gerado`', async () => {
    const { demandaId, decId } = await doAwave();
    await aprovarDireto(decId);
    const antes = await gravadoNa(demandaId);
    expect(antes).toMatchObject({ aprovacoes: 1, decisoes: 1, pedidoGerado: 0 });

    const r = await gerar(decId);
    expect(r.status).toBe(409);
    expect(await r.json()).toEqual({ erro: 'conflito', mensagem: TEXTO_PEDIDO });

    const acao = await gerarPedidoNoPainel({ decId, ...CONFIRMADO });
    expect(acao).toEqual({ ok: false, erro: 'conflito', mensagem: TEXTO_PEDIDO });
    // A tela mostra o 409 pelo caminho de erro que já existe (erroDoPedido), sem lista nem orientação.
    if (!acao.ok) expect(erroDoPedido(acao)).toMatchObject({ texto: `Não foi possível concluir: ${TEXTO_PEDIDO}`, erros: [] });

    expect(await gravadoNa(demandaId)).toEqual(antes);
  });

  it('pedido já gerado por pessoa antes da 0.4.2: a entrega ao /construir responde como na 0.4.1 (a integração não mudou)', async () => {
    const { demandaId, decId } = await doAwave();
    await aprovarDireto(decId);
    await inserirEventoDoPedido(b, deps, { acao: 'pedido_gerado', decId, demandaId, atorTipo: 'pessoa', atorId: cto.usuarioId, prefixo: null, depois: { confirmaSemDadoPessoal: true } });
    const doConstruir = chamadasDoConstruir(() => construir);

    const lista = await doConstruir.listar();
    expect(lista.status).toBe(200);
    expect(JSON.stringify(await lista.json())).toContain(decId);

    const r = await doConstruir.entregar(decId);
    expect(r.status).toBe(200);
    const texto = await r.text();
    expect((JSON.parse(texto) as { pedido: string }).pedido).toBe(decId);
    // A geração nova segue recusada: o que não mudou foi só a entrega do que já existia.
    expect((await gerar(decId)).status).toBe(409);
  });
});

describe('ORQ-05: depois da confirmação, e na demanda de pessoa, nada muda', () => {
  it('confirmada por pessoa: aprovar e gerar respondem 200, e a entrega sai', async () => {
    const { demandaId, decId } = await doAwave();
    expect((await aprovar(decId)).status).toBe(409);
    await confirmarDemanda(deps, cto, demandaId);

    const aprovada = await aprovar(decId);
    expect(aprovada.status).toBe(200);
    expect(((await aprovada.json()) as { resultado: string }).resultado).toBe('aprovada');
    const gerado = await gerar(decId);
    expect(gerado.status).toBe(200);
    expect((JSON.parse(await gerado.text()) as { pedido: string }).pedido).toBe(decId);
    expect(await gravadoNa(demandaId)).toMatchObject({ aprovacoes: 1, decisoes: 1, aprovacaoRegistrada: 1, decisaoRegistrada: 1, pedidoGerado: 1 });
    expect((await chamadasDoConstruir(() => construir).entregar(decId)).status).toBe(200);
  });

  it('confirmada por pessoa: o DEC de dois níveis recebe a primeira aprovação (aprovacao_parcial) e a Server Action gera depois das duas', async () => {
    const { demandaId, decId } = await doAwave('cto_e_administradora');
    await confirmarDemanda(deps, cto, demandaId);
    const primeira = await aprovar(decId);
    expect(primeira.status).toBe(200);
    expect(((await primeira.json()) as { resultado: string }).resultado).toBe('aprovacao_parcial');
    const segunda = await decidir(
      decId,
      { statusDecisao: 'aprovada', opcaoEscolhida: 'A', referenciaDocumento: 'DOC-FICTICIO-0020', dataDocumento: '2026-11-30' },
      cookieAdm,
    );
    expect(segunda.status).toBe(200);
    expect(await gerarPedidoNoPainel({ decId, ...CONFIRMADO })).toMatchObject({ ok: true, dados: { nomeArquivo: `${decId}.json` } });
  });

  it('demanda criada por pessoa: aprovar e gerar respondem 200, sem confirmação nenhuma', async () => {
    const { demandaId, decId } = await dePessoa();
    expect((await aprovar(decId)).status).toBe(200);
    expect((await gerar(decId)).status).toBe(200);
    expect(await gravadoNa(demandaId)).toMatchObject({ aprovacoes: 1, decisoes: 1, pedidoGerado: 1 });
  });
});

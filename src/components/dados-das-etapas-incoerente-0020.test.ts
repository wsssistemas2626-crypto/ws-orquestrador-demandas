// DEC-DEM-20261130-0020-v1, 03-correcao, ORQ-19: dado incoerente nas etapas deixa de derrubar a T05. As duas regras de
// exibição continuam lançando (os testes de hoje ficam como estão), agora com uma classe própria e a mesma mensagem; o
// recuo é uma função por cima delas, que captura só essa classe e devolve "indisponível" com o motivo, de lista fechada.
// Erro de programa (status ou decisão fora da lista) não vira "indisponível". Nenhum estado errado sai no lugar. Funções
// puras, sem banco. Dados fictícios.
import { describe, expect, it } from 'vitest';
import type { PacoteResumo, VersaoResumo } from '../modules/demandas/consultas';
import {
  DadoIncoerenteNasEtapas,
  etapasDaDemanda,
  etapasOuIndisponivel,
  MOTIVOS_DA_INCOERENCIA,
  proximaAcao,
  TEXTOS_ETAPAS_INDISPONIVEIS,
  type DadosDasEtapas,
} from './dados-das-etapas';

const ID = 'DEM-20261130-9001';
const CRIADA = new Date('2026-11-30T12:00:00Z');
const idDec = (v: number) => `DEC-${ID}-v${v}`;

const versao = (prefixo: 'ESP' | 'RSK', v = 1): VersaoResumo => ({ id: `${prefixo}-${ID}-v${v}`, versao: v, criadaEm: CRIADA, autor: { tipo: 'pessoa', nome: 'Pessoa Ficticia' }, rascunhoAgente: false });
const pacote = (v: number, statusDecisao: PacoteResumo['statusDecisao']): PacoteResumo => ({
  id: idDec(v),
  versao: v,
  criadaEm: CRIADA,
  autor: { tipo: 'pessoa', nome: 'Pessoa Ficticia' },
  rascunhoAgente: false,
  statusDecisao,
  desatualizado: false,
  substituido: false,
  substituidoPor: null,
});
const decidida = (opcaoEscolhida: 'A' | 'B') => ({ opcaoEscolhida, comentarios: null, decididaPor: 'usuario-ficticio', decididaEm: CRIADA });

// Coerente: ESP v1, RSK v1 e DEC v1 aprovado na opção A, com a demanda em Aprovada.
const coerente = (): DadosDasEtapas => ({
  demanda: { id: ID, status: 'aprovada', especificacoes: [versao('ESP')], pareceresRisco: [versao('RSK')], pacotesDecisao: [pacote(1, 'aprovada')], agentesEmAndamento: [] },
  espMaisNova: { id: `ESP-${ID}-v1`, duvidasEmAberto: [] },
  decMaisNovo: { id: idDec(1), statusDecisao: 'aprovada', desatualizado: false, nivelAprovacaoRequerido: 'cto', aprovadores: [], decisao: decidida('A') },
  historico: [],
  temSecaoDeDuvidas: false,
});

// Os quatro casos da 01-reproducao.
const INCOERENTES: ReadonlyArray<readonly [string, (typeof MOTIVOS_DA_INCOERENCIA)[number], string, () => DadosDasEtapas]> = [
  ['(a) ESP mais nova de outro id', 'esp_mais_nova', 'etapas: ESP mais nova incoerente', () => ({ ...coerente(), espMaisNova: { id: `ESP-${ID}-v7`, duvidasEmAberto: [] } })],
  ['(b) DEC mais novo de outro id', 'dec_mais_novo', 'etapas: DEC mais novo incoerente', () => ({ ...coerente(), decMaisNovo: { ...coerente().decMaisNovo!, id: idDec(7) } })],
  [
    '(c) DEC vigente de outro id',
    'dec_vigente',
    'etapas: DEC vigente incoerente',
    () => {
      const x = coerente();
      return {
        ...x,
        demanda: { ...x.demanda, pacotesDecisao: [pacote(2, 'arquivada'), pacote(1, 'aprovada')] },
        decMaisNovo: { ...x.decMaisNovo!, id: idDec(2), statusDecisao: 'arquivada', decisao: null },
        decVigente: { id: idDec(7), decisao: decidida('A'), aprovadores: [] },
      };
    },
  ],
  ['(d) DEC aprovado sem opção', 'dec_sem_opcao', 'etapas: DEC aprovado sem opção', () => ({ ...coerente(), decMaisNovo: { ...coerente().decMaisNovo!, decisao: null, aprovadores: [] } })],
];

const calcular = (x: DadosDasEtapas) => () => ({ etapas: etapasDaDemanda(x), acao: proximaAcao(x) });

describe('ORQ-19: DadoIncoerenteNasEtapas', () => {
  it('os motivos são uma lista fechada de quatro', () => {
    expect(MOTIVOS_DA_INCOERENCIA).toEqual(['esp_mais_nova', 'dec_mais_novo', 'dec_vigente', 'dec_sem_opcao']);
  });

  it.each(INCOERENTES)('%s: as regras continuam lançando, com a classe própria, o motivo e a mensagem de hoje', (_nome, motivo, mensagem, montar) => {
    const erro = (() => {
      try {
        etapasDaDemanda(montar());
        return null;
      } catch (e) {
        return e;
      }
    })();
    expect(erro).toBeInstanceOf(DadoIncoerenteNasEtapas);
    expect(erro).toBeInstanceOf(Error);
    expect(erro).toMatchObject({ motivo, message: mensagem });
    expect(() => etapasDaDemanda(montar())).toThrow(mensagem);
  });

  it('o erro não carrega nada da demanda: só o motivo e a mensagem fixa', () => {
    const e = new DadoIncoerenteNasEtapas('dec_sem_opcao');
    expect(Object.keys(e)).toEqual(['motivo']);
    expect(e.message).not.toMatch(/DEM-|DEC-|ESP-/);
    // Sem nome próprio: a lista fechada de classes do log (reduzir-erro.ts) não cresce.
    expect(e.name).toBe('Error');
  });
});

describe('ORQ-19: etapasOuIndisponivel', () => {
  it.each(INCOERENTES)('%s → { tipo: indisponivel, motivo }, sem etapa, estado nem ação', (_nome, motivo, _mensagem, montar) => {
    const r = etapasOuIndisponivel(calcular(montar()));
    expect(r).toEqual({ tipo: 'indisponivel', motivo });
    expect(Object.keys(r).sort()).toEqual(['motivo', 'tipo']);
  });

  it('dado coerente → { tipo: ok } com o mesmo resultado de etapasDaDemanda e de proximaAcao', () => {
    const x = coerente();
    const r = etapasOuIndisponivel(calcular(x));
    expect(r).toEqual({ tipo: 'ok', etapas: etapasDaDemanda(x), acao: proximaAcao(x) });
    if (r.tipo !== 'ok') return;
    expect(r.etapas[3]).toMatchObject({ estado: 'Aprovada, opção A', feita: true });
    expect(r.acao.linha).toBe(10);
  });

  it('erro que não é DadoIncoerenteNasEtapas sobe: status fora da lista, erro comum com a mesma mensagem e valor que não é erro', () => {
    const statusFora = { ...coerente(), demanda: { ...coerente().demanda, status: 'inventado' } } as unknown as DadosDasEtapas;
    expect(() => etapasOuIndisponivel(calcular(statusFora))).toThrow('etapas: status desconhecido inventado');
    const comum = new Error('etapas: DEC aprovado sem opção');
    expect(() =>
      etapasOuIndisponivel(() => {
        throw comum;
      }),
    ).toThrow(comum);
    expect(() =>
      etapasOuIndisponivel(() => {
        throw { motivo: 'dec_sem_opcao' };
      }),
    ).toThrow();
  });
});

describe('ORQ-19: os textos de indisponível', () => {
  it('são os textos fixos da 02-triagem, sem id nem estado', () => {
    expect(TEXTOS_ETAPAS_INDISPONIVEIS).toEqual({
      barra: 'Etapas indisponíveis: os dados desta demanda estão incoerentes.',
      acao: 'Próxima ação indisponível.',
      detalhe: 'Os dados desta demanda estão incoerentes. O restante da página continua valendo. Avise o responsável técnico.',
    });
  });
});

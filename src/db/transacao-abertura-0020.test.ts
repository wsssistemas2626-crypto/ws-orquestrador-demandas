// DEC-DEM-20261130-0020-v1, 03-correcao, ORQ-11: a `abertura` de comTransacao deixa de aceitar função livre e passa a um
// tipo fechado, o piso de tempo (dois números). Quem o aplica é o próprio comTransacao, logo depois do BEGIN, numa
// instrução só e já sob o prazo: prazo vencido não deixa nada rodar, e o piso entra no mínimo entre ele e o restante.
// Postgres real, papel do app. O relógio monotônico é sempre o injetado (`agora`), nunca o da máquina. Dados fictícios.
import { count, sql } from 'drizzle-orm';
import type pg from 'pg';
import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';
import { novoBanco, type BancoDeTeste } from '../../test/banco';
import { criarPool, type Db } from './index';
import { evento } from './schema';
import { comTransacao, PrazoDaTransacaoEsgotado, type OpcoesDaTransacao, type Transacao } from './transacao';

let b: BancoDeTeste;
beforeAll(async () => {
  b = await novoBanco();
});
afterAll(async () => {
  await b.fechar();
});
beforeEach(async () => {
  await b.poolMigrator.query('truncate evento');
});

const linha = { ocorridoEm: new Date('2026-11-30T12:00:00Z'), atorTipo: 'sistema', atorId: 'sistema', entidade: 't', entidadeId: 'abertura-0020', acao: 't' } as const;
const total = async () => (await b.db.select({ total: count() }).from(evento))[0]?.total;

type Ajustes = { stmt: string; lock: string };
const ajustes = async (tx: Db): Promise<Ajustes> =>
  (await tx.execute<Ajustes>(sql`select current_setting('statement_timeout') as stmt, current_setting('lock_timeout') as lock`)).rows[0]!;

const erroDe = (p: Promise<unknown>): Promise<unknown> =>
  p.then(
    () => undefined,
    (e: unknown) => e,
  );

const PISO = { statementMs: 5_000, lockMs: 2_000 } as const;
const SET_CONFIG = "select set_config('statement_timeout', $1, true), set_config('lock_timeout', $2, true)";

// Um pool de uma conexão que anota o texto de cada instrução que chega a ela e avisa quando a conexão é entregue (para o
// teste adiantar o relógio injetado como se a espera pela conexão tivesse gasto o prazo).
async function comPoolObservado<T>(f: (pool: pg.Pool, textos: string[], aoConectar: (g: () => void) => void) => Promise<T>): Promise<T> {
  const real = criarPool(b.urlApp, { max: 1 });
  const textos: string[] = [];
  let avisar: () => void = () => undefined;
  const observado = {
    connect: async () => {
      const c = await real.connect();
      const original = c.query.bind(c) as (...a: unknown[]) => unknown;
      (c as unknown as { query: (...a: unknown[]) => unknown }).query = (...a: unknown[]) => {
        const primeiro = a[0];
        textos.push(typeof primeiro === 'string' ? primeiro : String((primeiro as { text?: unknown }).text));
        return original(...a);
      };
      avisar();
      return c;
    },
  } as unknown as pg.Pool;
  try {
    return await f(observado, textos, (g) => (avisar = g));
  } finally {
    await real.end();
  }
}

describe('ORQ-11: a abertura é um tipo fechado', () => {
  it('função livre não passa no tipo (pnpm typecheck) e, forçada, é recusada antes do BEGIN, sem rodar', async () => {
    const livre = vi.fn(async () => undefined);
    const corpo = vi.fn(async () => 'passou');
    // @ts-expect-error ORQ-11: `abertura` não aceita mais função; só o piso de tempo { statementMs, lockMs }.
    const op: OpcoesDaTransacao = { abertura: livre };
    await comPoolObservado(async (pool, textos) => {
      await expect(comTransacao(pool, corpo, op)).rejects.toThrow('abertura da transação fora do formato');
      expect(textos).toEqual([]);
    });
    expect(livre).not.toHaveBeenCalled();
    expect(corpo).not.toHaveBeenCalled();
  });

  it.each([
    ['zero', { statementMs: 0, lockMs: 2_000 }],
    ['negativo', { statementMs: 5_000, lockMs: -1 }],
    ['fração', { statementMs: 5_000.5, lockMs: 2_000 }],
    ['infinito', { statementMs: Number.POSITIVE_INFINITY, lockMs: 2_000 }],
    ['NaN', { statementMs: Number.NaN, lockMs: 2_000 }],
    ['texto', { statementMs: '5s', lockMs: 2_000 }],
  ])('piso com valor fora do formato (%s) é recusado antes do BEGIN', async (_nome, abertura) => {
    const corpo = vi.fn(async () => 'passou');
    await expect(comTransacao(b.poolApp, corpo, { abertura } as unknown as OpcoesDaTransacao)).rejects.toThrow('abertura da transação fora do formato');
    expect(corpo).not.toHaveBeenCalled();
  });
});

describe('ORQ-11: a abertura é aplicada pelo comTransacao, numa instrução só', () => {
  it('sem prazo: BEGIN, um set_config com o piso por parâmetro, as instruções de quem chama e COMMIT; o piso vale e termina com a transação', async () => {
    await comPoolObservado(async (pool, textos) => {
      const r = await comTransacao(pool, async ({ tx }) => ajustes(tx), { abertura: PISO });
      expect(r).toEqual({ stmt: '5s', lock: '2s' });
      expect(textos).toHaveLength(4);
      expect(textos[0]).toBe('begin');
      expect(textos[1]).toBe(SET_CONFIG);
      expect(textos[3]).toBe('commit');
      const depois = await pool.connect();
      try {
        expect((await depois.query<Ajustes>("select current_setting('statement_timeout') as stmt, current_setting('lock_timeout') as lock")).rows[0]).toEqual({ stmt: '10s', lock: '0' });
      } finally {
        depois.release();
      }
    });
  });

  it('com prazo e longe do fim: o mesmo set_config único (nenhuma ida a mais por instrução), e o piso vale do começo ao fim', async () => {
    await comPoolObservado(async (pool, textos) => {
      const r = await comTransacao(
        pool,
        async ({ tx }) => {
          const primeira = await ajustes(tx);
          await tx.execute(sql`select 1`);
          return { primeira, segunda: await ajustes(tx) };
        },
        { prazoMs: 8_000, abertura: PISO, agora: () => 0 },
      );
      expect(r).toEqual({ primeira: { stmt: '5s', lock: '2s' }, segunda: { stmt: '5s', lock: '2s' } });
      expect(textos.filter((t) => t === SET_CONFIG)).toHaveLength(1);
      expect(textos).toHaveLength(6);
      expect([textos[0], textos[1], textos[5]]).toEqual(['begin', SET_CONFIG, 'commit']);
    });
  });
});

describe('ORQ-11: a abertura fica sob o prazo (relógio injetado)', () => {
  it('prazo já vencido na abertura: PrazoDaTransacaoEsgotado, nem o piso nem instrução nenhuma de quem chama, e nada gravado', async () => {
    let agora = 0;
    const corpo = vi.fn(async ({ tx }: Transacao) => tx.insert(evento).values(linha));
    await comPoolObservado(async (pool, textos, aoConectar) => {
      // A espera pela conexão gastou o prazo inteiro: ele vence entre a conexão chegar e a abertura.
      aoConectar(() => (agora = 8_000));
      const e = await erroDe(comTransacao(pool, corpo, { prazoMs: 8_000, abertura: PISO, agora: () => agora }));
      expect(e).toBeInstanceOf(PrazoDaTransacaoEsgotado);
      expect(textos).toEqual(['begin', 'rollback']);
    });
    expect(corpo).not.toHaveBeenCalled();
    expect(await total()).toBe(0);
  });

  it('restante abaixo do piso na abertura: o tempo-limite em vigor é o restante, e não o piso', async () => {
    let agora = 0;
    await comPoolObservado(async (pool, textos, aoConectar) => {
      aoConectar(() => (agora = 7_000));
      const r = await comTransacao(pool, async ({ tx }) => ajustes(tx), { prazoMs: 8_000, abertura: PISO, agora: () => agora });
      expect(r).toEqual({ stmt: '1s', lock: '1s' });
      expect(textos.filter((t) => t === SET_CONFIG)).toHaveLength(1);
    });
  });

  it('restante entre os dois pisos: só o statement_timeout desce; o lock_timeout fica no piso (o piso não sobe)', async () => {
    let agora = 0;
    await comPoolObservado(async (pool, _textos, aoConectar) => {
      aoConectar(() => (agora = 5_000));
      const r = await comTransacao(pool, async ({ tx }) => ajustes(tx), { prazoMs: 8_000, abertura: PISO, agora: () => agora });
      expect(r).toEqual({ stmt: '3s', lock: '2s' });
    });
  });

  it('depois da abertura, o prazo segue baixando o que ela pôs: 1 s e depois 500 ms, como com o piso informado', async () => {
    let agora = 0;
    const r = await comTransacao(
      b.poolApp,
      async ({ tx }) => {
        const longe = await ajustes(tx);
        agora = 7_000;
        const perto = await ajustes(tx);
        agora = 7_500;
        return { longe, perto, mais: await ajustes(tx) };
      },
      { prazoMs: 8_000, abertura: PISO, agora: () => agora },
    );
    expect(r).toEqual({ longe: { stmt: '5s', lock: '2s' }, perto: { stmt: '1s', lock: '1s' }, mais: { stmt: '500ms', lock: '500ms' } });
  });

  it('o tempo-limite cortado pela abertura encurtada conta como prazo esgotado, e nada fica gravado', async () => {
    let agora = 0;
    await comPoolObservado(async (pool, _textos, aoConectar) => {
      // Sobram 50 ms: a abertura grava 50 ms, e a instrução lenta é cortada pelo Postgres (57014).
      aoConectar(() => (agora = 7_950));
      const e = await erroDe(
        comTransacao(
          pool,
          async ({ tx }) => {
            await tx.insert(evento).values(linha);
            await tx.execute(sql`select pg_sleep(5)`);
          },
          { prazoMs: 8_000, abertura: PISO, agora: () => agora },
        ),
      );
      expect(e).toBeInstanceOf(PrazoDaTransacaoEsgotado);
    });
    expect(await total()).toBe(0);
  });
});

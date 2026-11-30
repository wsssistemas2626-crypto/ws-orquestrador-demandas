import type pg from 'pg';
import { lerCode } from '../lib/reduzir-erro';
import { criarDb, type Db } from './index';

// O executor usa a mesma conexão da transação: o que o pg-boss enfileira por ele desfaz junto (ADR-06).
export type Executor = { executeSql(texto: string, valores?: unknown[]): Promise<{ rows: unknown[] }> };
export type Transacao = { tx: Db; executor: Executor };

// M-3 da 0019: o prazo total da transação venceu (na espera pela conexão, antes de uma instrução, numa instrução
// cortada pelo tempo-limite que o prazo encurtou, ou antes do COMMIT). Sem texto interno: quem traduz para o 503 é
// traduzirTempoEsgotado (tempo-limite.ts).
export class PrazoDaTransacaoEsgotado extends Error {
  constructor() {
    super('prazo_da_transacao_esgotado');
    this.name = 'PrazoDaTransacaoEsgotado';
  }
}

// O piso: os tempos-limite da transação, em milissegundos inteiros. O prazo só os baixa.
export type PisoDeTempo = { statementMs: number; lockMs: number };
// `prazoMs` (M-3 da 0019): só a integração usa (executarComOrcamento). Sem ele, nada muda. `agora` é o relógio
// monotônico, injetável para o teste. `piso`: os tempos-limite que quem chama diz já estarem em vigor (nada é gravado
// por ele).
// `abertura` (A-2 da 04-revisao; 0.4.2, ORQ-11 do DEC-DEM-20261130-0020-v1): tipo fechado, o piso que o próprio
// comTransacao grava logo depois do BEGIN, direto na conexão, numa instrução só (aplicarAbertura). Não é mais função:
// nenhuma instrução de quem chama roda fora do controle do prazo. Com prazo, o que entra é o mínimo entre o piso e o
// restante, e prazo vencido não deixa nem a abertura rodar.
export type OpcoesDaTransacao = { prazoMs?: number; piso?: PisoDeTempo; agora?: () => number; abertura?: PisoDeTempo };

type Prazo = { fim: number; agora: () => number; aplicado: PisoDeTempo; encurtado: boolean };

// 57014: statement_timeout; 55P03: lock_timeout.
const TEMPO_ESGOTADO: ReadonlySet<string> = new Set(['57014', '55P03']);

const restante = (p: Prazo): number => p.fim - p.agora();

// O prazo causou o erro: ele mesmo, em qualquer elo da cadeia de causas (o Drizzle embrulha o erro da consulta), ou um
// tempo-limite que o prazo encurtou.
function causadoPeloPrazo(e: unknown, p: Prazo): boolean {
  let atual: unknown = e;
  for (let i = 0; i < 5 && atual !== null && typeof atual === 'object'; i++) {
    if (atual instanceof PrazoDaTransacaoEsgotado) return true;
    const code = lerCode(atual);
    if (p.encurtado && code !== undefined && TEMPO_ESGOTADO.has(code)) return true;
    atual = (atual as { cause?: unknown }).cause;
  }
  return false;
}

// A espera pela conexão conta no prazo. Se o prazo vence antes, a conexão que chegar depois volta ao pool.
async function conectarNoPrazo(pool: pg.Pool, p: Prazo): Promise<pg.PoolClient> {
  const ms = restante(p);
  if (ms <= 0) throw new PrazoDaTransacaoEsgotado();
  const pedido = pool.connect();
  let venceu = false;
  let temporizador: ReturnType<typeof setTimeout> | undefined;
  const prazo = new Promise<never>((_, rejeitar) => {
    temporizador = setTimeout(() => {
      venceu = true;
      rejeitar(new PrazoDaTransacaoEsgotado());
    }, ms);
  });
  try {
    return await Promise.race([pedido, prazo]);
  } catch (e) {
    if (venceu)
      pedido.then(
        (c) => c.release(),
        () => undefined,
      );
    throw e;
  } finally {
    clearTimeout(temporizador);
  }
}

// A única instrução de tempo-limite do projeto: só nesta transação (set_config local), com os valores por parâmetro,
// nunca interpolados (G3.6). Direto na conexão, fora do Proxy.
const GRAVAR_TEMPOS_LIMITE = "select set_config('statement_timeout', $1, true), set_config('lock_timeout', $2, true)";

async function gravarTemposLimite(cliente: pg.PoolClient, t: PisoDeTempo): Promise<void> {
  await cliente.query(GRAVAR_TEMPOS_LIMITE, [String(t.statementMs), String(t.lockMs)]);
}

// Prazo vencido lança; restante abaixo do que está em vigor baixa statement_timeout e lock_timeout para ele.
async function baixarAteORestante(cliente: pg.PoolClient, p: Prazo): Promise<void> {
  const ms = Math.floor(restante(p));
  if (ms <= 0) throw new PrazoDaTransacaoEsgotado();
  if (ms < p.aplicado.statementMs || ms < p.aplicado.lockMs) {
    const novo = { statementMs: Math.min(ms, p.aplicado.statementMs), lockMs: Math.min(ms, p.aplicado.lockMs) };
    await gravarTemposLimite(cliente, novo);
    p.aplicado = novo;
    p.encurtado = true;
  }
}

// 0.4.2 (ORQ-11): o piso da abertura é dado de quem chama, conferido antes de abrir a transação. Milissegundos inteiros
// e positivos; função, texto, zero (que no Postgres desliga o tempo-limite), fração, NaN e infinito são erro de programa.
const ehMs = (v: unknown): v is number => typeof v === 'number' && Number.isInteger(v) && v > 0;

function conferirAbertura(abertura: unknown): PisoDeTempo | null {
  if (abertura === undefined) return null;
  const a = abertura as Partial<PisoDeTempo> | null;
  if (a === null || typeof a !== 'object' || !ehMs(a.statementMs) || !ehMs(a.lockMs)) throw new Error('abertura da transação fora do formato');
  return { statementMs: a.statementMs, lockMs: a.lockMs };
}

// 0.4.2 (ORQ-11): a abertura, sob o controle do prazo e numa ida só ao banco. Sem prazo, grava o piso. Com prazo: vencido,
// lança antes de gravar; senão grava o mínimo entre o piso e o restante (o piso nunca passa por cima do prazo, A-2 da
// 04-revisao) e deixa o prazo sabendo o que está em vigor, para as instruções seguintes só baixarem dali.
async function aplicarAbertura(cliente: pg.PoolClient, piso: PisoDeTempo, p: Prazo | null): Promise<void> {
  if (!p) return gravarTemposLimite(cliente, piso);
  const ms = Math.floor(restante(p));
  if (ms <= 0) throw new PrazoDaTransacaoEsgotado();
  const novo = { statementMs: Math.min(ms, piso.statementMs), lockMs: Math.min(ms, piso.lockMs) };
  await gravarTemposLimite(cliente, novo);
  p.aplicado = novo;
  if (novo.statementMs < piso.statementMs || novo.lockMs < piso.lockMs) p.encurtado = true;
}

// Antes de cada instrução de quem chama: baixarAteORestante, e só então a instrução.
function comPrazo(cliente: pg.PoolClient, p: Prazo): pg.PoolClient {
  const consultar = async (...args: unknown[]): Promise<unknown> => {
    await baixarAteORestante(cliente, p);
    return (cliente.query as (...a: unknown[]) => Promise<unknown>).apply(cliente, args);
  };
  return new Proxy(cliente, {
    get(alvo, prop) {
      if (prop === 'query') return consultar;
      const v: unknown = Reflect.get(alvo, prop, alvo);
      return typeof v === 'function' ? (v as (...a: unknown[]) => unknown).bind(alvo) : v;
    },
  });
}

export async function comTransacao<T>(pool: pg.Pool, fn: (t: Transacao) => Promise<T>, op: OpcoesDaTransacao = {}): Promise<T> {
  // Antes de pedir a conexão: abertura fora do formato não abre transação nenhuma.
  const abertura = conferirAbertura(op.abertura);
  if (op.prazoMs === undefined) return naConexao(await pool.connect(), fn, null, abertura);
  const agora = op.agora ?? (() => performance.now());
  const p: Prazo = {
    fim: agora() + op.prazoMs,
    agora,
    aplicado: op.piso ?? { statementMs: Number.POSITIVE_INFINITY, lockMs: Number.POSITIVE_INFINITY },
    encurtado: false,
  };
  return naConexao(await conectarNoPrazo(pool, p), fn, p, abertura);
}

async function naConexao<T>(cliente: pg.PoolClient, fn: (t: Transacao) => Promise<T>, p: Prazo | null, abertura: PisoDeTempo | null): Promise<T> {
  // Emprestada, a conexão fica sem o ouvinte de erro do pool. Se o banco a derrubar no meio da transação, o 'error'
  // do cliente sem ouvinte derrubaria o processo; aqui ele só marca a conexão para descarte.
  let conexaoPerdida: Error | undefined;
  const aoPerderConexao = (e: Error) => {
    conexaoPerdida = e;
  };
  cliente.on('error', aoPerderConexao);
  let falhaNoRollback: Error | undefined;
  // BEGIN, COMMIT e ROLLBACK vão direto na conexão; só as instruções de quem chama passam pelo prazo.
  const daTransacao = p ? comPrazo(cliente, p) : cliente;
  try {
    await cliente.query('begin');
    // A-2 da 04-revisao e ORQ-11 da 0.4.2: com abertura, o piso e o restante entram juntos, numa instrução só (a espera
    // pela conexão já pode ter gasto quase todo o prazo). Sem abertura, só o restante, quando há prazo.
    if (abertura) await aplicarAbertura(cliente, abertura, p);
    else if (p) await baixarAteORestante(cliente, p);
    const r = await fn({
      tx: criarDb(daTransacao),
      executor: { executeSql: (texto, valores) => daTransacao.query(texto, valores) },
    });
    if (p && restante(p) <= 0) throw new PrazoDaTransacaoEsgotado();
    await cliente.query('commit');
    return r;
  } catch (e) {
    try {
      await cliente.query('rollback');
    } catch (f) {
      falhaNoRollback = f instanceof Error ? f : new Error('rollback falhou');
    }
    throw p && causadoPeloPrazo(e, p) ? new PrazoDaTransacaoEsgotado() : e;
  } finally {
    cliente.off('error', aoPerderConexao);
    // Com erro, o pool descarta a conexão em vez de devolvê-la a quem pedir a próxima.
    cliente.release(falhaNoRollback ?? conexaoPerdida);
  }
}

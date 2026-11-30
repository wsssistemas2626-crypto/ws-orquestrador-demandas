// ADR-28 e IN-14: o servidor desiste antes do cliente (Awave 10 s, /construir 15 s) e nada fica gravado. Só para
// integração e só na transação que o serviço abre: pessoa, agente e sistema seguem com o statement_timeout do pool
// (criarPool) e sem lock_timeout, como hoje. O tempo esgotado vira 503 com mensagem fixa, sem texto do Postgres; o
// ROLLBACK de comTransacao desfaz tudo o que a transação gravou antes. M-3 da 0019: além do tempo-limite por instrução (o
// piso), a transação inteira tem prazo total, que conta também a espera pela conexão do pool.
// 0.4.2 (ORQ-11 do DEC-DEM-20261130-0020-v1): este módulo não manda mais instrução nenhuma ao banco. Ele só escolhe o
// piso e o prazo do orçamento; quem grava o piso é comTransacao, na abertura (tipo fechado), sob o controle do prazo e
// com os valores por parâmetro. Os valores em vigor são os de sempre: 2 s de lock_timeout e 5 s ou 10 s de
// statement_timeout.
import type pg from 'pg';
import { comTransacao, PrazoDaTransacaoEsgotado, type OpcoesDaTransacao, type PisoDeTempo, type Transacao } from '../../db/transacao';
import { ErroDominio } from '../../lib/erros';
import { lerCode, reduzirErro } from '../../lib/reduzir-erro';
import { atorDesconhecido, type Ator } from '../acesso/ator';

// 'padrao': criar e ler demanda, listar pendentes, confirmar recebimento. 'entrega': a entrega do pedido, que refaz as
// conferências da geração.
export type Orcamento = 'padrao' | 'entrega';

// D-03.
export const MENSAGEM_INDISPONIVEL = 'O Orquestrador não concluiu o pedido a tempo e nada foi gravado. Tente de novo em alguns minutos.';

// M-3 da 0019: o prazo total da transação da integração, abaixo do tempo-limite do cliente (Awave 10 s, /construir 15 s).
export const PRAZO_TOTAL_MS: Readonly<Record<Orcamento, number>> = Object.freeze({ padrao: 8_000, entrega: 12_000 });

// O piso de cada orçamento, constante e congelado: o que a abertura da transação da integração grava. O teste
// prazo-total-0019 confere que é o que fica em vigor na transação.
export const PISO_MS: Readonly<Record<Orcamento, PisoDeTempo>> = Object.freeze({
  padrao: Object.freeze({ statementMs: 5_000, lockMs: 2_000 }),
  entrega: Object.freeze({ statementMs: 10_000, lockMs: 2_000 }),
});

// 57014: statement_timeout (query_canceled); 55P03: lock_timeout (lock_not_available).
const TEMPO_ESGOTADO: ReadonlySet<string> = new Set(['57014', '55P03']);

// Só a integração tem piso; pessoa, agente e sistema não (null: seguem com o statement_timeout do pool e sem
// lock_timeout). Tipo de ator fora da lista lança, antes de qualquer transação (G3.6: nenhum valor daqui é interpolado em
// SQL; o piso vai por parâmetro em comTransacao).
export function pisoDe(ator: Ator, orcamento: Orcamento): PisoDeTempo | null {
  switch (ator.tipo) {
    case 'integracao':
      return PISO_MS[orcamento];
    case 'pessoa':
    case 'agente':
    case 'sistema':
      return null;
    default:
      return atorDesconhecido(ator);
  }
}

// M-3 da 0019: só a integração tem prazo total; pessoa, agente e sistema não (null).
export function prazoTotalDe(ator: Ator, orcamento: Orcamento): number | null {
  switch (ator.tipo) {
    case 'integracao':
      return PRAZO_TOTAL_MS[orcamento];
    case 'pessoa':
    case 'agente':
    case 'sistema':
      return null;
    default:
      return atorDesconhecido(ator);
  }
}

// O código vem do erro, da causa (o Drizzle embrulha o erro do pg) ou de objeto simples com `code`; nunca a mensagem. O
// prazo total esgotado (M-3 da 0019) vira o mesmo 503.
export function traduzirTempoEsgotado(e: unknown): unknown {
  if (e instanceof ErroDominio) return e;
  if (e instanceof PrazoDaTransacaoEsgotado) return new ErroDominio('indisponivel', MENSAGEM_INDISPONIVEL);
  const codigo = reduzirErro(e).code ?? lerCode(e);
  return codigo !== undefined && TEMPO_ESGOTADO.has(codigo) ? new ErroDominio('indisponivel', MENSAGEM_INDISPONIVEL) : e;
}

// Com a transação de quem chama, usa a mesma, sem piso nem prazo (quem abriu a transação decide o tempo dela). Sem ela,
// abre a própria, aplica o orçamento do ator (para a integração, o piso e o prazo total) e traduz o tempo esgotado.
export async function executarComOrcamento<T>(
  pool: pg.Pool,
  ator: Ator,
  orcamento: Orcamento,
  t: Transacao | undefined,
  corpo: (t: Transacao) => Promise<T>,
): Promise<T> {
  if (t) return corpo(t);
  // Os dois lançam para tipo de ator fora da lista, antes de pedir a conexão.
  const prazoMs = prazoTotalDe(ator, orcamento);
  const piso = pisoDe(ator, orcamento);
  // A-2 da 04-revisao e ORQ-11 da 0.4.2: o piso vai como `abertura` (tipo fechado), e comTransacao o grava logo depois do
  // BEGIN, já limitado ao prazo restante. No corpo, ele passaria por cima do restante quando a espera pela conexão já
  // gastou quase todo o prazo. Cada um entra por si: se um dia só um deles existir, o outro não some calado.
  const op: OpcoesDaTransacao = { ...(prazoMs === null ? {} : { prazoMs }), ...(piso === null ? {} : { abertura: piso }) };
  try {
    return await comTransacao(pool, corpo, op);
  } catch (e) {
    throw traduzirTempoEsgotado(e);
  }
}

// test/estatico/sem-paralelo-na-transacao.test.ts — DEC-DEM-20261130-0020-v1, 03-correcao, ORQ-11. O prazo total da
// transação (M-3 da 0019) calcula o tempo restante antes de cada instrução. Instruções disparadas em paralelo calculam o
// mesmo restante no mesmo instante e rodam em fila na conexão: cada uma recebe o restante inteiro, e a transação passa
// do prazo. Por isso `Promise.all`, `Promise.allSettled`, `Promise.race` e `Promise.any` não entram em `src/modules/**`
// nem em `src/db/**` (regra mais larga que "dentro de transação com prazo": não depende de achar a transação). A única
// exceção, por arquivo e contagem exatos, é a espera pela conexão de `src/db/transacao.ts` (conectarNoPrazo), que corre
// contra o temporizador do prazo e não é instrução de banco. Varre o código sem comentários; casos plantados provam
// que a regra reprova.
import { globSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';

const raiz = fileURLToPath(new URL('../../', import.meta.url));
const ler = (a: string) => readFileSync(`${raiz}${a}`, 'utf8');
// O código sem os comentários de bloco e de linha: o comentário pode citar o que o código não faz.
const semComentario = (fonte: string) => fonte.replace(/\/\*[\s\S]*?\*\//g, '').replace(/(^|[^:'"`\\])\/\/.*$/gm, '$1');

const COMBINADORES = ['all', 'allSettled', 'race', 'any'] as const;
// `Promise.all(`, `Promise . race (`, `Promise['all']`, `Promise?.all`, e o combinador tirado de `Promise` por nome.
const USO = new RegExp(`\\bPromise\\s*(?:\\?\\.|\\.)\\s*(${COMBINADORES.join('|')})\\b|\\bPromise\\s*\\[\\s*['"\`](${COMBINADORES.join('|')})['"\`]\\s*\\]`, 'g');
const DESESTRUTURADO = /\{[^}]*\}\s*=\s*Promise\b/;

// Os combinadores usados na fonte, na ordem em que aparecem, como `Promise.<nome>`.
export function combinadoresEm(fonte: string): string[] {
  const c = semComentario(fonte);
  const achados = [...c.matchAll(USO)].map((m) => `Promise.${m[1] ?? m[2]}`);
  return DESESTRUTURADO.test(c) ? [...achados, 'Promise desestruturado'] : achados;
}

// A lista de permissão: arquivo → exatamente estes usos.
const PERMITIDOS: Readonly<Record<string, readonly string[]>> = { 'src/db/transacao.ts': ['Promise.race'] };

export function achadosDeParalelismo(arquivos: ReadonlyArray<readonly [string, string]>): string[] {
  return arquivos.flatMap(([arquivo, fonte]) => {
    const usos = combinadoresEm(fonte);
    const permitidos = PERMITIDOS[arquivo] ?? [];
    return JSON.stringify(usos) === JSON.stringify(permitidos) ? [] : [`${arquivo}: ${usos.join(', ') || 'nenhum'} (permitido: ${permitidos.join(', ') || 'nenhum'})`];
  });
}

const arquivos = globSync('src/{modules,db}/**/*.{ts,tsx}', { cwd: raiz })
  .filter((a) => !/\.test\.tsx?$/.test(a))
  .sort();

describe('ORQ-11: nenhum combinador de Promise em src/modules e src/db', () => {
  it('a varredura enxerga os módulos de integração e o banco (falha se o glob quebrar)', () => {
    expect(arquivos).toEqual(
      expect.arrayContaining([
        'src/db/transacao.ts',
        'src/db/index.ts',
        'src/modules/integracoes/tempo-limite.ts',
        'src/modules/pedido-construcao/entregar.ts',
        'src/modules/pedido-construcao/conferir.ts',
        'src/modules/pedido-construcao/receber.ts',
        'src/modules/demandas/servico.ts',
      ]),
    );
    expect(arquivos.filter((a) => a.includes('.test.'))).toEqual([]);
    expect(arquivos.length).toBeGreaterThan(50);
  });

  it('o código de hoje: nenhum uso, fora o Promise.race da espera pela conexão em src/db/transacao.ts, uma vez', () => {
    expect(achadosDeParalelismo(arquivos.map((a) => [a, ler(a)] as const))).toEqual([]);
    expect(combinadoresEm(ler('src/db/transacao.ts'))).toEqual(['Promise.race']);
  });

  it('reprova cada forma plantada, pela mesma função de varredura', () => {
    const x = 'src/modules/integracoes/x.ts';
    const reprova = (fonte: string, usos: string) => expect(achadosDeParalelismo([[x, fonte]])).toEqual([`${x}: ${usos} (permitido: nenhum)`]);
    reprova('await comTransacao(pool, async ({ tx }) => { await Promise.all([tx.execute(a), tx.execute(b)]); }, { prazoMs: 400 });', 'Promise.all');
    reprova('const r = await Promise.allSettled(itens.map((i) => gravar(tx, i)));', 'Promise.allSettled');
    reprova('return Promise.race([consulta, tempo]);', 'Promise.race');
    reprova('return Promise.any([a, b]);', 'Promise.any');
    reprova('await Promise\n  .all(lista);', 'Promise.all');
    reprova("await Promise['all'](lista);", 'Promise.all');
    reprova('await Promise?.all(lista);', 'Promise.all');
    reprova('const { all } = Promise;\nawait all.call(Promise, lista);', 'Promise desestruturado');
    reprova('await Promise.all(a);\nawait Promise.race(b);', 'Promise.all, Promise.race');
  });

  it('a exceção é por arquivo e contagem exatos: o segundo uso em transacao.ts, ou a troca do combinador, reprova', () => {
    const t = 'src/db/transacao.ts';
    expect(achadosDeParalelismo([[t, 'return await Promise.race([pedido, prazo]);']])).toEqual([]);
    expect(achadosDeParalelismo([[t, 'await Promise.race([pedido, prazo]);\nawait Promise.race([a, b]);']])).toEqual([`${t}: Promise.race, Promise.race (permitido: Promise.race)`]);
    expect(achadosDeParalelismo([[t, 'await Promise.all([a, b]);']])).toEqual([`${t}: Promise.all (permitido: Promise.race)`]);
    // Sem o uso permitido, a lista de permissão sobrou: também avisa, para a exceção não ficar esquecida.
    expect(achadosDeParalelismo([[t, 'const x = 1;']])).toEqual([`${t}: nenhum (permitido: Promise.race)`]);
    expect(achadosDeParalelismo([['src/db/outro.ts', 'await Promise.race([a, b]);']])).toEqual(['src/db/outro.ts: Promise.race (permitido: nenhum)']);
  });

  it('deixa passar o que não é combinador: comentário, Promise.resolve, Promise.reject, new Promise e tipo Promise<T>', () => {
    const certo = [
      '// nunca Promise.all dentro de transação',
      '/* nem Promise.race */',
      'const a: Promise<void> = Promise.resolve();',
      'const b = Promise.reject(new Error("x")); // Promise.all não',
      'const c = new Promise<never>((_, rejeitar) => rejeitar(e));',
      "const url = 'https://exemplo.test/promise'; const d = MinhaPromise.all(x);",
    ].join('\n');
    expect(combinadoresEm(certo)).toEqual([]);
  });
});

// 06-T04-testes do DEC-DEM-20261214-0021-v1 (qa-automacao; R-03; ADR-41, ADR-42; GS-07, GS-09): o que o voltar.test.ts
// da T04 não fixa. O ouvinte só reage a popstate e não repassa o evento (nem o state do histórico) adiante; duas escutas
// não se atrapalham; a reserva e o alvo do foco conferidos em toda combinação de caminhos (a reserva só vale para o
// caminho reservado); na gaveta, o ouvinte só reserva com o <dialog> ainda aberto e religa a cada abertura; no
// FocoNaTrocaDeTela, a reserva só é consumida numa troca de caminho e o ramo de "Menu" não cai no h1; o CabecalhoPainel
// passa o mesmo ref aos dois; e popstate só aparece em voltar.ts. Funções puras e varredura da fonte, sem DOM (D-05).
import { readdirSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import { alvoDoFocoNaTroca, ouvirVoltar, reservaDoVoltar, type AlvoDoVoltar } from './voltar';

const semComentario = (fonte: string) => fonte.replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, '');
const fonteDe = (a: string) => semComentario(readFileSync(fileURLToPath(new URL(a, import.meta.url)), 'utf8'));

// Um alvo de eventos de verdade (EventTarget do Node), aceitando qualquer tipo para o teste disparar os vizinhos.
function alvoReal(): { alvo: AlvoDoVoltar; real: EventTarget } {
  const real = new EventTarget();
  const alvo: AlvoDoVoltar = {
    addEventListener: (tipo, ouvinte) => real.addEventListener(tipo, ouvinte),
    removeEventListener: (tipo, ouvinte) => real.removeEventListener(tipo, ouvinte),
  };
  return { alvo, real };
}

describe('ouvirVoltar: só popstate, sem repassar o evento (ADR-41; GS-07, GS-09)', () => {
  it('eventos vizinhos (hashchange, close, pageshow, change) não chamam; popstate chama sem argumento nenhum', () => {
    const { alvo, real } = alvoReal();
    const chamadas: unknown[][] = [];
    const parar = ouvirVoltar(alvo, (...args: unknown[]) => void chamadas.push(args));
    for (const tipo of ['hashchange', 'close', 'pageshow', 'change', 'click']) real.dispatchEvent(new Event(tipo));
    expect(chamadas).toEqual([]);
    real.dispatchEvent(new Event('popstate'));
    expect(chamadas).toEqual([[]]);
    parar();
  });

  it('duas escutas são independentes: parar uma (até duas vezes) mantém a outra; parar a outra deixa o alvo sem ouvinte', () => {
    const { alvo, real } = alvoReal();
    let a = 0;
    let b = 0;
    const pararA = ouvirVoltar(alvo, () => a++);
    const pararB = ouvirVoltar(alvo, () => b++);
    real.dispatchEvent(new Event('popstate'));
    expect([a, b]).toEqual([1, 1]);
    pararA();
    expect(() => pararA()).not.toThrow();
    real.dispatchEvent(new Event('popstate'));
    expect([a, b]).toEqual([1, 2]);
    pararB();
    real.dispatchEvent(new Event('popstate'));
    expect([a, b]).toEqual([1, 2]);
  });
});

describe('reservaDoVoltar e alvoDoFocoNaTroca em toda combinação (ADR-42)', () => {
  const TELAS = [null, '/demandas', '/demandas/nova', '/demandas/DEM-20261022-0001', '/agentes', '/'] as const;
  const ENDERECOS = TELAS.filter((c): c is Exclude<(typeof TELAS)[number], null> => c !== null);

  it('a reserva é null quando o caminho não mudou e, quando mudou, é exatamente o caminho do endereço', () => {
    for (const tela of TELAS)
      for (const endereco of ENDERECOS) {
        const r = reservaDoVoltar(tela, endereco);
        expect(r, `${tela} → ${endereco}`).toBe(tela === endereco ? null : endereco);
      }
  });

  it('"Menu" só na troca para o caminho reservado; qualquer outro caminho, ou sem reserva, vai ao h1', () => {
    for (const tela of TELAS)
      for (const endereco of ENDERECOS)
        for (const troca of TELAS) {
          const esperado = tela !== endereco && troca === endereco ? 'menu' : 'h1';
          expect(alvoDoFocoNaTroca(reservaDoVoltar(tela, endereco), troca), `${tela} → ${endereco}, troca para ${troca}`).toBe(esperado);
        }
    for (const troca of TELAS) expect(alvoDoFocoNaTroca(null, troca), `sem reserva, troca para ${troca}`).toBe('h1');
  });
});

describe('fontes: a ligação entre gaveta, foco e cabeçalho (ADR-41, ADR-42; GS-07, GS-09)', () => {
  const gaveta = fonteDe('./GavetaMenu.tsx');
  const foco = fonteDe('./FocoNaTrocaDeTela.tsx');
  const cabecalho = fonteDe('../CabecalhoPainel.tsx');

  it('a gaveta só reserva com o <dialog> ainda aberto, e o ouvinte religa a cada abertura (dependência de aberta)', () => {
    expect(gaveta).toMatch(/return ouvirVoltar\(window, \(\) => \{\s*if \(!dialogo\.open\) return;\s*reservaDeFoco\.current = /);
    expect(gaveta).toMatch(/dialogo\.close\(\);\s*\}\);\s*\}, \[aberta, reservaDeFoco\]\);/);
    expect(gaveta).toMatch(/const caminhoAtual = useRef\(caminho\);\s*useEffect\(\(\) => \{\s*caminhoAtual\.current = caminho;\s*\}, \[caminho\]\);/);
  });

  it('o FocoNaTrocaDeTela só consome a reserva numa troca de caminho, e o ramo de "Menu" termina antes do h1', () => {
    expect(foco).toMatch(/if \(caminhoAnterior\.current === caminho\) return;\s*caminhoAnterior\.current = caminho;\s*const reservado = reservaDeFoco\.current;/);
    expect(foco).toMatch(/botaoMenu\.current\?\.focus\(\);\s*return;\s*\}\s*const h1 = /);
    expect(foco).toMatch(/\}, \[caminho, reservaDeFoco, botaoMenu\]\);/);
  });

  it('o CabecalhoPainel cria um ref só para a reserva e passa o mesmo aos dois, com o "Menu" que a gaveta usa', () => {
    expect(cabecalho.match(/useRef<string \| null>\(null\)/g)).toHaveLength(1);
    expect(cabecalho).toMatch(/const reservaDeFoco = useRef<string \| null>\(null\);/);
    expect(cabecalho).toContain('<FocoNaTrocaDeTela reservaDeFoco={reservaDeFoco} botaoMenu={botaoMenu} />');
    expect(cabecalho.match(/reservaDeFoco=\{reservaDeFoco\}/g)).toHaveLength(2);
    // A gaveta está numa linha só (o aoFechar tem "=>", por isso o padrão é por linha, e não por "[^>]").
    expect(cabecalho).toMatch(/^\s*<GavetaMenu .*botaoMenu=\{botaoMenu\}.*reservaDeFoco=\{reservaDeFoco\} \/>$/m);
  });

  it('popstate só aparece no código de voltar.ts, em todo o src (fora de teste e de comentário)', () => {
    const raiz = new URL('../../', import.meta.url);
    const comPopstate = readdirSync(raiz, { recursive: true, encoding: 'utf8' })
      .filter((a) => /\.(?:ts|tsx)$/.test(a) && !/\.test\.tsx?$/.test(a))
      .filter((a) => /popstate/.test(semComentario(readFileSync(fileURLToPath(new URL(a, raiz)), 'utf8'))))
      .map((a) => a.split('\\').join('/'));
    expect(comPopstate).toEqual(['components/casca/voltar.ts']);
  });
});

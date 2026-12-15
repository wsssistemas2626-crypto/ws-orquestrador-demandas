// T04 do DEC-DEM-20261214-0021-v1 (R-03; ADR-41, ADR-42; GS-07, GS-09): a gaveta ouve popstate só enquanto aberta e
// fecha pelo caminho de Esc e véu; quando o caminho muda, reserva o foco para "Menu", e o FocoNaTrocaDeTela o consome.
// Funções puras e varredura da fonte, sem DOM.
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import { alvoDoFocoNaTroca, ouvirVoltar, reservaDoVoltar, type AlvoDoVoltar } from './voltar';

const semComentario = (fonte: string) => fonte.replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, '');
const fonteDe = (a: string) => semComentario(readFileSync(fileURLToPath(new URL(a, import.meta.url)), 'utf8'));

// Um alvo de eventos de verdade (EventTarget do Node), com a lista dos ouvintes ligados por tipo.
function alvoQueConta() {
  const real = new EventTarget();
  const ligados = new Map<string, Set<() => void>>();
  const alvo: AlvoDoVoltar = {
    addEventListener: (tipo, ouvinte) => {
      ligados.set(tipo, (ligados.get(tipo) ?? new Set()).add(ouvinte));
      real.addEventListener(tipo, ouvinte);
    },
    removeEventListener: (tipo, ouvinte) => {
      ligados.get(tipo)?.delete(ouvinte);
      real.removeEventListener(tipo, ouvinte);
    },
  };
  const total = () => [...ligados.values()].reduce((n, s) => n + s.size, 0);
  return { alvo, real, ligados, total };
}

describe('ouvirVoltar (ADR-41; GS-09)', () => {
  it('ouve popstate só enquanto ligado; três aberturas e fechamentos não deixam ouvinte', () => {
    const { alvo, real, ligados, total } = alvoQueConta();
    let voltas = 0;
    for (let i = 0; i < 3; i++) {
      const parar = ouvirVoltar(alvo, () => voltas++);
      expect([...ligados.keys()]).toEqual(['popstate']);
      expect(total()).toBe(1);
      real.dispatchEvent(new Event('popstate'));
      parar();
      expect(total()).toBe(0);
      real.dispatchEvent(new Event('popstate'));
    }
    expect(voltas).toBe(3);
  });
});

describe('reservaDoVoltar e alvoDoFocoNaTroca (ADR-42)', () => {
  it('reserva o caminho novo só quando o caminho mudou; consulta e fragmento não reservam', () => {
    expect(reservaDoVoltar('/demandas/DEM-20261022-0001', '/demandas')).toBe('/demandas');
    expect(reservaDoVoltar('/demandas', '/demandas')).toBeNull();
    expect(reservaDoVoltar(null, '/demandas')).toBe('/demandas');
  });

  it('a troca de tela foca "Menu" só quando a reserva é o caminho novo; senão, o h1 (a regra da 0.1.13)', () => {
    expect(alvoDoFocoNaTroca('/demandas', '/demandas')).toBe('menu');
    expect(alvoDoFocoNaTroca(null, '/demandas')).toBe('h1');
    expect(alvoDoFocoNaTroca('/demandas', '/demandas/nova')).toBe('h1');
    expect(alvoDoFocoNaTroca('/demandas', null)).toBe('h1');
  });
});

describe('fontes (ADR-41, ADR-42; GS-07, GS-08)', () => {
  const gaveta = fonteDe('./GavetaMenu.tsx');
  const foco = fonteDe('./FocoNaTrocaDeTela.tsx');
  const cabecalho = fonteDe('../CabecalhoPainel.tsx');

  it('a gaveta liga o ouvinte só aberta e fecha pelo mesmo caminho de Esc e véu (destino "menu", close())', () => {
    expect(gaveta).toMatch(/if \(!aberta \|\| !dialogo\) return;\s*return ouvirVoltar\(window, \(\) => \{/);
    expect(gaveta.match(/ouvirVoltar\(/g)).toHaveLength(1);
    expect(gaveta).toMatch(/reservaDeFoco\.current = reservaDoVoltar\(caminhoAtual\.current, window\.location\.pathname\);\s*destino\.current = 'menu';\s*dialogo\.close\(\);/);
  });

  it('o endereço lido no popstate só vai à reserva: nunca a navegação, href, HTML ou texto (GS-07)', () => {
    expect(gaveta.match(/location\.pathname/g)).toHaveLength(1);
    for (const [nome, f] of [['GavetaMenu', gaveta], ['FocoNaTrocaDeTela', foco], ['CabecalhoPainel', cabecalho]] as const)
      expect(f, nome).not.toMatch(/router\.(?:push|replace)\(|innerHTML|dangerouslySetInnerHTML/);
    // A única leitura da reserva é a do FocoNaTrocaDeTela, que só a compara (alvoDoFocoNaTroca).
    expect([...gaveta.matchAll(/=\s*reservaDeFoco\.current\b/g)]).toHaveLength(0);
    expect([...cabecalho.matchAll(/=\s*reservaDeFoco\.current\b/g)]).toHaveLength(0);
    expect(foco.match(/=\s*reservaDeFoco\.current\b/g)).toHaveLength(1);
  });

  it('o FocoNaTrocaDeTela consome a reserva em toda troca de caminho e decide por alvoDoFocoNaTroca', () => {
    expect(foco).toMatch(/const reservado = reservaDeFoco\.current;\s*reservaDeFoco\.current = null;/);
    expect(foco).toMatch(/alvoDoFocoNaTroca\(reservado, caminho\) === 'menu'/);
  });

  it('a reserva só é escrita na gaveta (o caminho) e no FocoNaTrocaDeTela (null)', () => {
    const escritas = (f: string) => [...f.matchAll(/reservaDeFoco\.current = ([^;]+);/g)].map((m) => m[1]);
    expect(escritas(gaveta)).toEqual(['reservaDoVoltar(caminhoAtual.current, window.location.pathname)']);
    expect(escritas(foco)).toEqual(['null']);
    expect(escritas(cabecalho)).toEqual([]);
  });
});

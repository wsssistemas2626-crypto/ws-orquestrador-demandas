// 06-T02-testes do DEC-DEM-20261214-0021-v1 (qa-automacao): o estado do Sair na casca, além dos casos do engenheiro.
//   - conduzirSaida ligado ao redutor de verdade, com a resposta presa até o teste soltar (sem relógio): rajada de
//     cliques durante o "Saindo…", nova tentativa, sucesso que deixa a guarda ligada e exceção síncrona (GS-01, GS-10);
//   - B-4 sem DOM: a gaveta fecha durante o "Saindo…" e a falha aparece no cabeçalho, no HTML do aviso;
//   - GS-05: o erro do servidor (com marcador fictício) não entra no evento, no estado nem no HTML do aviso;
//   - AvisoDoSair em todo estado alcançável × local × local ativo: uma região por local, o aviso exatamente uma vez
//     quando visível e só no local ativo (CA-03.6, CA-05.1), sem caixa nem margem quando vazio (ADR-44);
//   - o HTML do servidor do CabecalhoPainel, antes de qualquer tentativa, sem região do Sair (ADR-44, G5);
//   - GS-02: useSair chamado uma vez, só no CabecalhoPainel; gaveta, botão e aviso não guardam nem conduzem a saída;
//   - GS-06 sem brecha: a casca não cita history nem postMessage em forma nenhuma, nem lê consulta ou fragmento.
// O oráculo são as regras do 01, da 02 e da 04 escritas aqui, e não a função testada.
import { globSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it, vi } from 'vitest';
import { CabecalhoPainel } from '../CabecalhoPainel';
import { AvisoDoSair } from './AvisoDoSair';
import {
  ESTADO_INICIAL_DO_SAIR,
  TEXTOS_SAIR,
  avisoVisivel,
  conduzirSaida,
  conteudoDaRegiao,
  localAtivoDoAviso,
  proximoEstadoDoSair,
  rotuloDoBotao,
  type EstadoDoSair,
  type EventoDoSair,
  type LocalDoAviso,
  type PassosDaSaida,
} from './sair';

vi.mock('next/navigation', () => ({
  usePathname: () => '/demandas',
  useRouter: () => ({ replace: () => undefined, refresh: () => undefined, push: () => undefined }),
}));

const LOCAIS: readonly LocalDoAviso[] = ['cabecalho', 'gaveta'];
const TIPOS: readonly EventoDoSair['tipo'][] = ['iniciou', 'falhou', 'fechouAviso'];
const ERRO_500 = { data: null, error: { status: 500 } } as const;
const MARCADOR = 'MARCADOR-DO-SERVIDOR (fictício)';
// A classe que o CabecalhoPainel passa ao aviso dele (D-07).
const CLASSE_DO_CABECALHO = 'mx-4 mb-2 md:mt-3 md:mb-0';

const html = (estado: EstadoDoSair, local: LocalDoAviso, localAtivo: LocalDoAviso) =>
  renderToStaticMarkup(createElement(AvisoDoSair, { estado, local, localAtivo, aoFechar: () => undefined, className: CLASSE_DO_CABECALHO }));
const regiao = (s: string) => /<div role="status"[^>]*>([\s\S]*?)<\/div>/.exec(s)?.[1];
const ocorrencias = (s: string, trecho: string) => s.split(trecho).length - 1;

// A casca de mentira: o despachar aplica o redutor de verdade, como o useReducer do useSair.
function casca(encerrar: () => Promise<unknown>) {
  let estado: EstadoDoSair = ESTADO_INICIAL_DO_SAIR;
  const eventos: EventoDoSair[] = [];
  const idas: string[] = [];
  const passos: PassosDaSaida = {
    emAndamento: { current: false },
    despachar: (e) => {
      eventos.push(e);
      estado = proximoEstadoDoSair(estado, e);
    },
    encerrar,
    irParaEntrar: () => idas.push('/entrar'),
  };
  return { passos, eventos, idas, estado: () => estado };
}

// A resposta do encerramento fica presa até o teste soltar (como o page.route dos e2e), sem espera por tempo.
function respostaPresa() {
  const soltas: Array<(v: unknown) => void> = [];
  const encerrar = vi.fn(() => new Promise<unknown>((resolver) => soltas.push(resolver)));
  return {
    encerrar,
    soltar: (v: unknown) => {
      const s = soltas.shift();
      if (!s) throw new Error('nenhuma resposta presa para soltar');
      s(v);
    },
  };
}

describe('conduzirSaida com o redutor de verdade (GS-01, GS-10)', () => {
  it('rajada de cliques durante o "Saindo…": um só encerrar, um só iniciou e o estado parado em "Saindo…" até a resposta', async () => {
    const r = respostaPresa();
    const c = casca(r.encerrar);
    const corridas = Array.from({ length: 5 }, () => conduzirSaida(c.passos));
    expect(r.encerrar).toHaveBeenCalledTimes(1);
    expect(c.estado()).toEqual({ fase: 'saindo', falhas: 0, avisoAberto: false, pedidoDeFoco: 0 });
    expect(rotuloDoBotao(c.estado())).toBe(TEXTOS_SAIR.saindo);
    r.soltar(ERRO_500);
    await Promise.all(corridas);
    expect(c.eventos).toEqual([{ tipo: 'iniciou' }, { tipo: 'falhou' }]);
    expect(c.estado()).toEqual({ fase: 'falhou', falhas: 1, avisoAberto: true, pedidoDeFoco: 1 });
    expect(rotuloDoBotao(c.estado())).toBe(TEXTOS_SAIR.deNovo);
    expect(c.idas).toEqual([]);
  });

  it('nova tentativa: o aviso sai no "Saindo…", o clique a mais não encerra de novo, e a segunda falha traz o aviso e um pedido de foco novo', async () => {
    const r = respostaPresa();
    const c = casca(r.encerrar);
    const primeira = conduzirSaida(c.passos);
    r.soltar(ERRO_500);
    await primeira;
    const segunda = conduzirSaida(c.passos);
    const aMais = conduzirSaida(c.passos);
    expect(r.encerrar).toHaveBeenCalledTimes(2);
    expect(avisoVisivel(c.estado())).toBe(false);
    expect(rotuloDoBotao(c.estado())).toBe(TEXTOS_SAIR.saindo);
    r.soltar(ERRO_500);
    await Promise.all([segunda, aMais]);
    expect(c.eventos.map((e) => e.tipo)).toEqual(['iniciou', 'falhou', 'iniciou', 'falhou']);
    expect(c.estado()).toEqual({ fase: 'falhou', falhas: 2, avisoAberto: true, pedidoDeFoco: 2 });
    expect(c.idas).toEqual([]);
  });

  it('sucesso: /entrar uma vez; a guarda fica ligada e um clique depois não encerra de novo nem mexe no estado', async () => {
    const r = respostaPresa();
    const c = casca(r.encerrar);
    const saida = conduzirSaida(c.passos);
    r.soltar({ data: { success: true }, error: null });
    await saida;
    await conduzirSaida(c.passos);
    expect(r.encerrar).toHaveBeenCalledTimes(1);
    expect(c.idas).toEqual(['/entrar']);
    expect(c.eventos).toEqual([{ tipo: 'iniciou' }]);
    expect(c.estado().falhas).toBe(0);
    expect(c.passos.emAndamento.current).toBe(true);
  });

  it('encerrar que lança antes de devolver a promessa conta como falha: a guarda solta e nunca /entrar', async () => {
    const c = casca(() => {
      throw new TypeError('Failed to fetch');
    });
    await conduzirSaida(c.passos);
    expect(c.eventos.map((e) => e.tipo)).toEqual(['iniciou', 'falhou']);
    expect(c.idas).toEqual([]);
    expect(c.passos.emAndamento.current).toBe(false);
    expect(avisoVisivel(c.estado())).toBe(true);
  });

  it('B-4: a gaveta fecha durante o "Saindo…" e a falha aparece no cabeçalho, no HTML do aviso', async () => {
    const r = respostaPresa();
    const c = casca(r.encerrar);
    let ativo = localAtivoDoAviso(true);
    const saida = conduzirSaida(c.passos);
    // Na gaveta, o botão já diz "Saindo…": a região dela fica vazia.
    expect(regiao(html(c.estado(), 'gaveta', ativo))).toBe('');
    // Esc, véu, "Fechar menu" ou item de outra tela: a gaveta fecha, e o local ativo passa ao cabeçalho.
    ativo = localAtivoDoAviso(false);
    expect(regiao(html(c.estado(), 'cabecalho', ativo))).toMatch(/>Saindo…<\/span>$/);
    r.soltar(ERRO_500);
    await saida;
    expect(regiao(html(c.estado(), 'cabecalho', ativo))).toBe(TEXTOS_SAIR.falhou);
    expect(regiao(html(c.estado(), 'gaveta', ativo))).toBe('');
  });

  it.each<[string, () => Promise<unknown>]>([
    ['429 com mensagem, código e statusText', async () => ({ data: null, error: { status: 429, statusText: MARCADOR, message: MARCADOR, code: MARCADOR } })],
    ['500 com mensagem', async () => ({ data: null, error: { status: 500, message: MARCADOR } })],
    ['exceção com mensagem', () => Promise.reject(new Error(MARCADOR))],
    ['texto do servidor no lugar do objeto', async () => MARCADOR],
  ])('GS-05 (%s): o erro não entra no evento, no estado nem no HTML do aviso', async (_nome, encerrar) => {
    const c = casca(encerrar);
    await conduzirSaida(c.passos);
    expect(c.eventos).toEqual([{ tipo: 'iniciou' }, { tipo: 'falhou' }]);
    for (const e of c.eventos) expect(Object.keys(e)).toEqual(['tipo']);
    expect(Object.keys(c.estado()).sort()).toEqual(['avisoAberto', 'falhas', 'fase', 'pedidoDeFoco']);
    expect(JSON.stringify(c.estado())).not.toContain('MARCADOR');
    for (const local of LOCAIS) {
      const s = html(c.estado(), local, local);
      expect(s, local).not.toContain('MARCADOR');
      expect(regiao(s), local).toBe(TEXTOS_SAIR.falhou);
    }
  });
});

// Todo estado alcançável a partir do inicial com até 8 eventos.
function alcancaveis(): EstadoDoSair[] {
  const vistos = new Map<string, EstadoDoSair>([[JSON.stringify(ESTADO_INICIAL_DO_SAIR), ESTADO_INICIAL_DO_SAIR]]);
  let fronteira: EstadoDoSair[] = [ESTADO_INICIAL_DO_SAIR];
  for (let passo = 0; passo < 8; passo++) {
    const proxima: EstadoDoSair[] = [];
    for (const e of fronteira)
      for (const tipo of TIPOS) {
        const n = proximoEstadoDoSair(e, { tipo });
        const chave = JSON.stringify(n);
        if (vistos.has(chave)) continue;
        vistos.set(chave, n);
        proxima.push(n);
      }
    fronteira = proxima;
  }
  return [...vistos.values()];
}

describe('AvisoDoSair em todo estado alcançável × local × local ativo (ADR-44; CA-03.6, CA-05.1; GS-05)', () => {
  const estados = alcancaveis();
  const SAINDO = /^<span class="[^"]*\bmd:hidden\b[^"]*">Saindo…<\/span>$/;

  it('a busca não é vazia: chega às três fases, ao aviso fechado e a 3 falhas ou mais', () => {
    expect(new Set(estados.map((e) => e.fase))).toEqual(new Set(['parado', 'saindo', 'falhou']));
    expect(estados.some((e) => e.fase === 'falhou' && !e.avisoAberto)).toBe(true);
    expect(Math.max(...estados.map((e) => e.falhas))).toBeGreaterThanOrEqual(3);
  });

  it('parado: nenhum HTML; depois da primeira tentativa: uma região role="status" por local, sempre', () => {
    for (const e of estados)
      for (const ativo of LOCAIS)
        for (const local of LOCAIS) {
          const s = html(e, local, ativo);
          const ctx = `${JSON.stringify(e)} ${local}/${ativo}`;
          if (e.fase === 'parado') expect(s, ctx).toBe('');
          else expect(ocorrencias(s, 'role="status"'), ctx).toBe(1);
        }
  });

  it('o aviso aparece exatamente uma vez quando visível, e só no local ativo; senão, em nenhum', () => {
    for (const e of estados)
      for (const ativo of LOCAIS) {
        const ctx = `${JSON.stringify(e)} ativo=${ativo}`;
        const comAviso = LOCAIS.filter((local) => html(e, local, ativo).includes(TEXTOS_SAIR.falhou));
        expect(comAviso, ctx).toEqual(avisoVisivel(e) ? [ativo] : []);
        for (const local of LOCAIS) expect(ocorrencias(html(e, local, ativo), TEXTOS_SAIR.falhou), ctx).toBeLessThanOrEqual(1);
      }
  });

  it('o conteúdo da região é só um de três: vazio, a constante do aviso ou a linha "Saindo…" (só no cabeçalho ativo)', () => {
    for (const e of estados) {
      if (e.fase === 'parado') continue;
      for (const ativo of LOCAIS)
        for (const local of LOCAIS) {
          const ctx = `${JSON.stringify(e)} ${local}/${ativo}`;
          const conteudo = regiao(html(e, local, ativo));
          const esperado = conteudoDaRegiao(e, local, ativo);
          const linhaSaindo = e.fase === 'saindo' && local === 'cabecalho' && ativo === 'cabecalho';
          if (avisoVisivel(e) && local === ativo) expect(conteudo, ctx).toBe(TEXTOS_SAIR.falhou);
          else if (linhaSaindo) expect(conteudo, ctx).toMatch(SAINDO);
          else expect(conteudo, ctx).toBe('');
          expect(esperado, ctx).toBe(avisoVisivel(e) && local === ativo ? 'aviso' : linhaSaindo ? 'saindo' : null);
        }
    }
  });

  it('a marca data-aviso-do-sair e a classe de quem chama ficam só na caixa do aviso visível; a região vazia não tem caixa nem margem', () => {
    for (const e of estados) {
      if (e.fase === 'parado') continue;
      for (const ativo of LOCAIS)
        for (const local of LOCAIS) {
          const ctx = `${JSON.stringify(e)} ${local}/${ativo}`;
          const s = html(e, local, ativo);
          const comAviso = avisoVisivel(e) && local === ativo;
          expect(ocorrencias(s, 'data-aviso-do-sair='), ctx).toBe(comAviso ? 1 : 0);
          if (comAviso) expect(s, ctx).toContain(`data-aviso-do-sair="${local}"`);
          expect(s.includes(CLASSE_DO_CABECALHO), ctx).toBe(comAviso);
          if (regiao(s) === '') expect(s, ctx).toBe('<div><div role="status" class="min-w-0 flex-1"></div></div>');
        }
    }
  });
});

describe('CabecalhoPainel no HTML do servidor, antes de qualquer tentativa (ADR-44; G5)', () => {
  it('sem região do Sair, sem aviso e sem a marca do aviso; um só "Sair"', () => {
    const s = renderToStaticMarkup(createElement(CabecalhoPainel, { nome: 'Pessoa Ficticia CTO', papel: 'cto' }));
    expect(s).not.toContain('role="status"');
    expect(s).not.toContain('data-aviso-do-sair');
    expect(s).not.toContain(TEXTOS_SAIR.falhou);
    expect(s).not.toContain(TEXTOS_SAIR.saindo);
    expect(s.match(/>Sair<\/button>/g)).toHaveLength(1);
  });
});

const raiz = fileURLToPath(new URL('../../../', import.meta.url));
const ler = (a: string) => readFileSync(`${raiz}${a}`, 'utf8');
const semComentario = (fonte: string) => fonte.replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, '');
const naoTeste = (a: string) => !/\.test\.tsx?$/.test(a);
const codigo = globSync('src/**/*.{ts,tsx}', { cwd: raiz }).filter(naoTeste).sort();
const arquivosDaCasca = [...globSync('src/components/casca/**/*.{ts,tsx}', { cwd: raiz }), 'src/components/CabecalhoPainel.tsx'].filter(naoTeste).sort();
// Quem chama, sem contar a definição da própria função.
const chamadas = (nome: string) =>
  codigo.flatMap((a) => {
    const fonte = semComentario(ler(a)).replace(new RegExp(`\\bfunction\\s+${nome}\\s*\\(`, 'g'), '');
    return (fonte.match(new RegExp(`\\b${nome}\\s*\\(`, 'g')) ?? []).map(() => a);
  });

describe('GS-02: o resultado da saída é do useSair, e o useSair é do CabecalhoPainel', () => {
  it('a varredura enxerga o código (falha se o glob quebrar)', () => {
    expect(codigo).toEqual(expect.arrayContaining(['src/components/CabecalhoPainel.tsx', 'src/components/casca/useSair.ts', 'src/components/casca/sair.ts']));
    expect(arquivosDaCasca).toEqual(expect.arrayContaining(['src/components/CabecalhoPainel.tsx', 'src/components/casca/GavetaMenu.tsx', 'src/components/casca/AvisoDoSair.tsx']));
  });

  it('useSair é chamado uma vez, só no CabecalhoPainel; conduzirSaida, só no useSair; o redutor vira estado só no useSair', () => {
    expect(chamadas('useSair')).toEqual(['src/components/CabecalhoPainel.tsx']);
    expect(chamadas('conduzirSaida')).toEqual(['src/components/casca/useSair.ts']);
    expect(codigo.filter((a) => /\buseReducer\s*\(\s*proximoEstadoDoSair\b/.test(semComentario(ler(a))))).toEqual(['src/components/casca/useSair.ts']);
  });

  it('a gaveta, o botão e o aviso não guardam, não conduzem e não encerram a saída: recebem o estado por prop', () => {
    const PROIBIDO = /\buseReducer\b|\buseSair\b|\bconduzirSaida\b|\bproximoEstadoDoSair\b|\btentarSair\b|\bauthClient\b|\bsignOut\b|\buseRouter\b/;
    for (const a of ['src/components/casca/GavetaMenu.tsx', 'src/components/casca/BotaoSair.tsx', 'src/components/casca/AvisoDoSair.tsx'])
      expect(semComentario(ler(a)), a).not.toMatch(PROIBIDO);
    expect(semComentario(ler('src/components/casca/GavetaMenu.tsx'))).not.toMatch(/\buseState\b/);
    expect(semComentario(ler('src/components/casca/AvisoDoSair.tsx'))).not.toMatch(/\buse[A-Z]\w*\s*\(/);
  });

  it('o mesmo controle chega aos dois botões: o do menu lateral e o da gaveta; não há terceiro', () => {
    const botoes = codigo.flatMap((a) => (semComentario(ler(a)).match(/<BotaoSair\b[^>]*>/g) ?? []).map((t) => [a, t] as const));
    expect(botoes.map(([a]) => a)).toEqual(['src/components/CabecalhoPainel.tsx', 'src/components/casca/GavetaMenu.tsx']);
    for (const [a, t] of botoes) {
      expect(t, a).toMatch(/\bestado=\{controleDoSair\.estado\}/);
      expect(t, a).toMatch(/\baoSair=\{controleDoSair\.sair\}/);
    }
    // A chamada da gaveta tem `() =>` no aoFechar: o fim dela é o `/>`, e não o primeiro `>`.
    expect(semComentario(ler('src/components/CabecalhoPainel.tsx'))).toMatch(/<GavetaMenu\b(?:(?!\/>)[\s\S])*\bcontroleDoSair=\{controleDoSair\}/);
  });
});

// GS-06 (04): o estado do Sair e a reserva de foco ficam só na memória do React: nada de histórico, mensagem entre
// janelas, consulta ou fragmento. A nona regra de casca.test.ts pega as formas diretas (history.pushState,
// history.state, postMessage(); esta guarda pega também as indiretas (history?., history[...], apelido, ouvinte de
// "message", location.search e location.hash).
const PROIBIDOS_GS06: ReadonlyArray<readonly [string, RegExp]> = [
  ['history', /\bhistory\b/],
  ['pushState ou replaceState', /\b(?:pushState|replaceState)\b/],
  ['postMessage', /\bpostMessage\b/],
  ['ouvinte de message', /\bonmessage\b|addEventListener\s*\(\s*['"`]message['"`]/],
  ['consulta ou fragmento', /\blocation\s*\??\.\s*(?:search|hash)\b|\buseSearchParams\b|\bURLSearchParams\b/],
];
const achadosGs06 = (fonte: string) => PROIBIDOS_GS06.filter(([, p]) => p.test(semComentario(fonte))).map(([n]) => n);

describe('GS-06: a casca não usa histórico, mensagem entre janelas, consulta nem fragmento, em forma nenhuma', () => {
  it('cada forma plantada é reprovada, inclusive as que a nona regra de casca.test.ts deixa passar', () => {
    expect(achadosGs06("history?.pushState(null, '', '/x');")).toEqual(['history', 'pushState ou replaceState']);
    expect(achadosGs06("const s = window['history'].state;")).toEqual(['history']);
    expect(achadosGs06("const h = window.history;\nh.replaceState(null, '');")).toEqual(['history', 'pushState ou replaceState']);
    expect(achadosGs06("window.top?.postMessage('x', '*');")).toEqual(['postMessage']);
    expect(achadosGs06("window.addEventListener('message', (e) => despachar(e.data));")).toEqual(['ouvinte de message']);
    expect(achadosGs06('window.onmessage = aoReceber;')).toEqual(['ouvinte de message']);
    expect(achadosGs06('const q = new URLSearchParams(window.location.search);')).toEqual(['consulta ou fragmento']);
    expect(achadosGs06('const f = location.hash;')).toEqual(['consulta ou fragmento']);
    expect(achadosGs06('const p = useSearchParams();')).toEqual(['consulta ou fragmento']);
  });

  it('deixa passar o que a casca pode: o evento popstate, o caminho do endereço e comentário que cita o proibido', () => {
    expect(achadosGs06("window.addEventListener('popstate', aoVoltar);\nconst c = window.location.pathname;")).toEqual([]);
    expect(achadosGs06('// nunca history.state nem postMessage\nconst a = 1;')).toEqual([]);
  });

  it('nenhum arquivo da casca tem uma das formas', () => {
    expect(arquivosDaCasca.flatMap((a) => achadosGs06(ler(a)).map((n) => `${a}: ${n}`))).toEqual([]);
  });
});

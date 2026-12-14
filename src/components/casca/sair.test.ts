// DEC-DEM-20261130-0020-v1, 03-correcao, ORQ-06: quando o sair falha (429, 5xx ou rede), o "Sair" não finge sucesso. A
// decisão fica numa função pura (o projeto não tem DOM no teste de unidade); o componente é conferido pelo HTML do
// servidor e por varredura da fonte. O caminho inteiro na tela (aviso, foco e sessão ainda válida) é do e2e.
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it, vi } from 'vitest';
import { BotaoSair } from './BotaoSair';
import {
  ESTADO_INICIAL_DO_SAIR,
  TEXTOS_SAIR,
  avisoVisivel,
  conduzirSaida,
  conteudoDaRegiao,
  destinoAoFecharAviso,
  localAtivoDoAviso,
  proximoEstadoDoSair,
  regiaoDoSairExiste,
  rotuloDoBotao,
  tentarSair,
  type EstadoDoSair,
  type EventoDoSair,
  type LocalDoAviso,
  type PassosDaSaida,
} from './sair';

vi.mock('next/navigation', () => ({ useRouter: () => ({ replace: () => undefined, refresh: () => undefined }) }));

describe('tentarSair', () => {
  it("sem erro: 'saiu'", async () => {
    expect(await tentarSair(async () => ({ data: { success: true }, error: null }))).toBe('saiu');
    expect(await tentarSair(async () => ({ data: { success: true } }))).toBe('saiu');
  });

  it.each([429, 500, 502, 503])("erro devolvido com status %i: 'falhou'", async (status) => {
    expect(await tentarSair(async () => ({ data: null, error: { status, statusText: 'x' } }))).toBe('falhou');
  });

  it("exceção (rede fora, por exemplo): 'falhou', e a exceção não sobe", async () => {
    expect(
      await tentarSair(async () => {
        throw new TypeError('Failed to fetch');
      }),
    ).toBe('falhou');
    expect(await tentarSair(() => Promise.reject(new Error('rede (fictício)')))).toBe('falhou');
  });

  it("resposta fora do formato (nada, texto, erro sem status): 'falhou', nunca sucesso presumido", async () => {
    for (const r of [undefined, null, 'ok', 0, { error: {} }, { error: 'x' }]) expect(await tentarSair(async () => r), String(r)).toBe('falhou');
  });
});

describe('TEXTOS_SAIR', () => {
  it('são os textos da 03 do DEC-DEM-20261214-0021-v1 (8.1, T-03)', () => {
    expect(TEXTOS_SAIR).toEqual({
      sair: 'Sair',
      saindo: 'Saindo…',
      falhou: 'Não foi possível sair. Sua sessão pode continuar aberta. Tente de novo pelo menu.',
      deNovo: 'Tentar sair de novo',
      fecharAviso: 'Fechar aviso',
    });
  });
});

// 0.5.0 (B-4 do DEC-DEM-20261214-0021-v1; 02, seção 3; ADR-43 e ADR-44): o estado do Sair é um redutor puro da casca.
const aplicar = (...tipos: EventoDoSair['tipo'][]): EstadoDoSair =>
  tipos.reduce<EstadoDoSair>((e, tipo) => proximoEstadoDoSair(e, { tipo }), ESTADO_INICIAL_DO_SAIR);

const ESTADOS: ReadonlyArray<readonly [string, EstadoDoSair]> = [
  ['parado', aplicar()],
  ['saindo', aplicar('iniciou')],
  ['falhou com aviso', aplicar('iniciou', 'falhou')],
  ['falhou com o aviso fechado', aplicar('iniciou', 'falhou', 'fechouAviso')],
  ['saindo de novo', aplicar('iniciou', 'falhou', 'iniciou')],
];

describe('proximoEstadoDoSair (02, seção 3; GS-01, GS-10, GS-11)', () => {
  it('estado inicial: parado, sem falha, sem aviso, sem pedido de foco, congelado', () => {
    expect(ESTADO_INICIAL_DO_SAIR).toEqual({ fase: 'parado', falhas: 0, avisoAberto: false, pedidoDeFoco: 0 });
    expect(Object.isFrozen(ESTADO_INICIAL_DO_SAIR)).toBe(true);
  });

  it('parado + iniciou → saindo, sem aviso', () => {
    expect(aplicar('iniciou')).toEqual({ fase: 'saindo', falhas: 0, avisoAberto: false, pedidoDeFoco: 0 });
  });

  it('saindo + iniciou → o mesmo objeto (GS-10: nenhuma segunda saída)', () => {
    const saindo = aplicar('iniciou');
    expect(proximoEstadoDoSair(saindo, { tipo: 'iniciou' })).toBe(saindo);
  });

  it('saindo + falhou → falhou, uma falha a mais, aviso aberto e um pedido de foco novo', () => {
    expect(aplicar('iniciou', 'falhou')).toEqual({ fase: 'falhou', falhas: 1, avisoAberto: true, pedidoDeFoco: 1 });
  });

  it('falhou + fechouAviso → só o aviso fecha; as falhas e o pedido de foco ficam (GS-11)', () => {
    expect(aplicar('iniciou', 'falhou', 'fechouAviso')).toEqual({ fase: 'falhou', falhas: 1, avisoAberto: false, pedidoDeFoco: 1 });
  });

  it('falhou + iniciou → saindo, e o aviso sai da tela; a segunda falha o traz de volta, com pedido novo (CA-04.3)', () => {
    expect(aplicar('iniciou', 'falhou', 'iniciou')).toEqual({ fase: 'saindo', falhas: 1, avisoAberto: false, pedidoDeFoco: 1 });
    expect(aplicar('iniciou', 'falhou', 'iniciou', 'falhou')).toEqual({ fase: 'falhou', falhas: 2, avisoAberto: true, pedidoDeFoco: 2 });
    expect(aplicar('iniciou', 'falhou', 'fechouAviso', 'iniciou', 'falhou')).toMatchObject({ falhas: 2, avisoAberto: true });
  });

  it.each([
    ['parado', aplicar()],
    ['saindo', aplicar('iniciou')],
    ['falhou com o aviso fechado', aplicar('iniciou', 'falhou', 'fechouAviso')],
  ])('%s + fechouAviso → o mesmo objeto', (_nome, antes) => {
    expect(proximoEstadoDoSair(antes, { tipo: 'fechouAviso' })).toBe(antes);
  });

  it.each([
    ['parado', aplicar()],
    ['falhou', aplicar('iniciou', 'falhou')],
  ])('%s + falhou → o mesmo objeto (falha só vem de uma saída em curso)', (_nome, antes) => {
    expect(proximoEstadoDoSair(antes, { tipo: 'falhou' })).toBe(antes);
  });

  it('não há evento de sucesso: nenhuma sequência de eventos volta o rótulo a "Sair" depois de uma falha (GS-01, GS-11)', () => {
    const tipos: EventoDoSair['tipo'][] = ['iniciou', 'falhou', 'fechouAviso'];
    let estados: EstadoDoSair[] = [aplicar('iniciou', 'falhou')];
    for (let passo = 0; passo < 4; passo++) estados = estados.flatMap((e) => tipos.map((tipo) => proximoEstadoDoSair(e, { tipo })));
    for (const e of estados) expect(rotuloDoBotao(e), JSON.stringify(e)).not.toBe(TEXTOS_SAIR.sair);
  });
});

describe('derivados do estado do Sair', () => {
  it('rotuloDoBotao: "Sair", "Saindo…" e, depois da primeira falha, "Tentar sair de novo" até a saída dar certo', () => {
    expect(ESTADOS.map(([nome, e]) => [nome, rotuloDoBotao(e)])).toEqual([
      ['parado', 'Sair'],
      ['saindo', 'Saindo…'],
      ['falhou com aviso', 'Tentar sair de novo'],
      ['falhou com o aviso fechado', 'Tentar sair de novo'],
      ['saindo de novo', 'Saindo…'],
    ]);
  });

  it('avisoVisivel só com a fase falhou e o aviso aberto', () => {
    expect(ESTADOS.map(([, e]) => avisoVisivel(e))).toEqual([false, false, true, false, false]);
  });

  it('a região existe a partir da primeira tentativa (ADR-44): parado não tem região', () => {
    expect(ESTADOS.map(([, e]) => regiaoDoSairExiste(e))).toEqual([false, true, true, true, true]);
  });

  it('o local ativo é a gaveta aberta; fechada, o cabeçalho', () => {
    expect(localAtivoDoAviso(true)).toBe('gaveta');
    expect(localAtivoDoAviso(false)).toBe('cabecalho');
  });

  it('conteudoDaRegiao: "Saindo…" só no cabeçalho ativo; o aviso só no local ativo; nada no inativo', () => {
    const [, saindo] = ESTADOS[1]!;
    const [, comAviso] = ESTADOS[2]!;
    const [, fechado] = ESTADOS[3]!;
    expect(conteudoDaRegiao(saindo, 'cabecalho', 'cabecalho')).toBe('saindo');
    expect(conteudoDaRegiao(saindo, 'gaveta', 'gaveta')).toBeNull();
    expect(conteudoDaRegiao(saindo, 'cabecalho', 'gaveta')).toBeNull();
    expect(conteudoDaRegiao(comAviso, 'cabecalho', 'cabecalho')).toBe('aviso');
    expect(conteudoDaRegiao(comAviso, 'gaveta', 'gaveta')).toBe('aviso');
    expect(conteudoDaRegiao(comAviso, 'cabecalho', 'gaveta')).toBeNull();
    expect(conteudoDaRegiao(comAviso, 'gaveta', 'cabecalho')).toBeNull();
    expect(conteudoDaRegiao(fechado, 'cabecalho', 'cabecalho')).toBeNull();
  });

  it('em todo estado e local ativo, no máximo um local tem o aviso (CA-03.6)', () => {
    const locais: LocalDoAviso[] = ['cabecalho', 'gaveta'];
    for (const [nome, e] of ESTADOS)
      for (const ativo of locais) expect(locais.filter((l) => conteudoDaRegiao(e, l, ativo) === 'aviso').length, `${nome}, ${ativo}`).toBeLessThanOrEqual(1);
  });

  it('destinoAoFecharAviso: na barra do celular, "Menu"; no menu lateral e na gaveta, o botão de saída (03, 2.2)', () => {
    expect(destinoAoFecharAviso('cabecalho', false)).toBe('menu');
    expect(destinoAoFecharAviso('cabecalho', true)).toBe('botaoSair');
    expect(destinoAoFecharAviso('gaveta', true)).toBe('botaoSair');
    expect(destinoAoFecharAviso('gaveta', false)).toBe('botaoSair');
  });
});

// T02 do DEC-DEM-20261214-0021-v1 (D-06): a condução da saída, com os passos injetados, sem DOM.
function passos(encerrar: () => Promise<unknown>) {
  const eventos: EventoDoSair['tipo'][] = [];
  const idas: string[] = [];
  const p: PassosDaSaida = {
    emAndamento: { current: false },
    despachar: (e) => eventos.push(e.tipo),
    encerrar,
    irParaEntrar: () => idas.push('/entrar'),
  };
  return { p, eventos, idas };
}

describe('conduzirSaida (GS-01, GS-10)', () => {
  it('sucesso: iniciou e /entrar, sem falhou; a guarda fica ligada (a casca sai da tela)', async () => {
    const { p, eventos, idas } = passos(async () => ({ data: { success: true }, error: null }));
    await conduzirSaida(p);
    expect(eventos).toEqual(['iniciou']);
    expect(idas).toEqual(['/entrar']);
    expect(p.emAndamento.current).toBe(true);
  });

  it.each<[string, () => Promise<unknown>]>([
    ['429', async () => ({ data: null, error: { status: 429 } })],
    ['500', async () => ({ data: null, error: { status: 500 } })],
    ['rede fora', () => Promise.reject(new TypeError('Failed to fetch'))],
    ['resposta fora do formato', async () => null],
  ])('falha (%s): iniciou e falhou, nunca /entrar (GS-01)', async (_nome, encerrar) => {
    const { p, eventos, idas } = passos(encerrar);
    await conduzirSaida(p);
    expect(eventos).toEqual(['iniciou', 'falhou']);
    expect(idas).toEqual([]);
    expect(p.emAndamento.current).toBe(false);
  });

  it('segunda chamada com a primeira em curso: um só encerrar e um só iniciou (GS-10)', async () => {
    let soltar: (v: unknown) => void = () => undefined;
    const encerrar = vi.fn(() => new Promise<unknown>((r) => (soltar = r)));
    const { p, eventos } = passos(encerrar);
    const primeira = conduzirSaida(p);
    const segunda = conduzirSaida(p);
    expect(encerrar).toHaveBeenCalledTimes(1);
    soltar({ data: null, error: { status: 500 } });
    await Promise.all([primeira, segunda]);
    expect(eventos).toEqual(['iniciou', 'falhou']);
  });

  it('depois de uma falha, a nova tentativa encerra de novo', async () => {
    const encerrar = vi.fn(async () => ({ data: null, error: { status: 500 } }));
    const { p, eventos } = passos(encerrar);
    await conduzirSaida(p);
    await conduzirSaida(p);
    expect(encerrar).toHaveBeenCalledTimes(2);
    expect(eventos).toEqual(['iniciou', 'falhou', 'iniciou', 'falhou']);
  });
});

const semComentario = (fonte: string) => fonte.replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, '');
const fonteDe = (arquivo: string) => semComentario(readFileSync(fileURLToPath(new URL(arquivo, import.meta.url)), 'utf8'));

describe('useSair.ts: o único lugar que encerra e navega (GS-01, GS-02)', () => {
  const fonte = fonteDe('./useSair.ts');

  it('não navega em `finally`: /entrar uma vez, só no passo irParaEntrar, que conduzirSaida chama só com "saiu"', () => {
    expect(fonte).not.toMatch(/\bfinally\b/);
    expect(fonte.match(/router\.replace\(/g)).toHaveLength(1);
    expect(fonte).toMatch(/irParaEntrar: \(\) => \{\s*router\.replace\('\/entrar'\);\s*router\.refresh\(\);\s*\}/);
  });

  it('a decisão é de conduzirSaida (tentarSair); o estado é o redutor puro; o encerramento é o do Better Auth', () => {
    expect(fonte).toMatch(/conduzirSaida\(\{/);
    expect(fonte).toMatch(/useReducer\(proximoEstadoDoSair, ESTADO_INICIAL_DO_SAIR\)/);
    expect(fonte).toMatch(/encerrar: async \(\) => \{\s*return await authClient\(\)\.signOut\(\);\s*\}/);
    expect(fonte).not.toMatch(/\bconsole\./);
  });
});

describe('BotaoSair.tsx: só apresentação (ADR-43)', () => {
  const fonte = fonteDe('./BotaoSair.tsx');
  const html = (estado: EstadoDoSair) =>
    renderToStaticMarkup(createElement(BotaoSair, { estado, aoSair: () => undefined, refDoBotao: { current: null }, className: 'w-full' }));

  it('antes de qualquer tentativa: só o botão "Sair", sem aviso', () => {
    const s = html(ESTADO_INICIAL_DO_SAIR);
    expect(s).toMatch(/^<button type="button"[^>]*>Sair<\/button>$/);
    expect(s).not.toContain('role=');
    expect(s).not.toContain(TEXTOS_SAIR.falhou);
  });

  it('saindo: "Saindo…" desabilitado; depois de uma falha, "Tentar sair de novo" habilitado, também com o aviso fechado', () => {
    expect(html(aplicar('iniciou'))).toMatch(/^<button type="button" disabled=""[^>]*>Saindo…<\/button>$/);
    expect(html(aplicar('iniciou', 'falhou'))).toMatch(/^<button type="button"(?![^>]*disabled="")[^>]*>Tentar sair de novo<\/button>$/);
    expect(html(aplicar('iniciou', 'falhou', 'fechouAviso'))).toMatch(/>Tentar sair de novo<\/button>$/);
  });

  it('não encerra, não navega, não decide, não guarda estado e não mostra aviso', () => {
    expect(fonte).not.toMatch(/\bsignOut\b|\btentarSair\b|\bconduzirSaida\b|\buseRouter\b|\buseState\b|\buseReducer\b|<Alerta\b|<AvisoDoSair\b/);
  });

  it('o foco depois da falha: só um pedido novo, e só se o botão está visível (03, 2.2; CA-03.5)', () => {
    expect(fonte).toMatch(/if \(estado\.pedidoDeFoco === pedidoVisto\.current\) return;/);
    expect(fonte).toMatch(/getClientRects\(\)\.length > 0/);
  });
});

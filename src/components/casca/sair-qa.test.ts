// src/components/casca/sair-qa.test.ts — 06-T01-testes do DEC-DEM-20261214-0021-v1 (qa-automacao; RF-03, RF-04, RF-05 e
// RF-08 na regra; CA-03.3, CA-03.6, CA-04.2, CA-04.3, CA-05.1, CA-05.2, CA-08.1 para o T-03; GS-01, GS-06, GS-10, GS-11).
// Prova adversarial do redutor do Sair: todo estado alcançável a partir do inicial (busca em largura, até 8 eventos) é
// conferido contra invariantes escritas a partir dos requisitos, e não contra a própria função. Cada invariante tem um
// mutante plantado que ela reprova. Os textos do T-03 são lidos da própria 03 (seção 8.1). Sem DOM, sem relógio, sem
// rede e sem ordem entre os testes.
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import {
  ESTADO_INICIAL_DO_SAIR,
  TEXTOS_SAIR,
  avisoVisivel,
  conteudoDaRegiao,
  destinoAoFecharAviso,
  localAtivoDoAviso,
  proximoEstadoDoSair,
  regiaoDoSairExiste,
  rotuloDoBotao,
  type EstadoDoSair,
  type EventoDoSair,
  type LocalDoAviso,
} from './sair';

type Tipo = EventoDoSair['tipo'];
type Redutor = (estado: EstadoDoSair, evento: EventoDoSair) => EstadoDoSair;

const TIPOS: readonly Tipo[] = ['iniciou', 'falhou', 'fechouAviso'];
const LOCAIS: readonly LocalDoAviso[] = ['cabecalho', 'gaveta'];
const PROFUNDIDADE = 8;

const chave = (e: EstadoDoSair) => JSON.stringify([e.fase, e.falhas, e.avisoAberto, e.pedidoDeFoco]);

// Todos os estados alcançáveis a partir do inicial com até PROFUNDIDADE eventos, sem repetição.
function alcancaveis(redutor: Redutor): EstadoDoSair[] {
  const vistos = new Map<string, EstadoDoSair>([[chave(ESTADO_INICIAL_DO_SAIR), ESTADO_INICIAL_DO_SAIR]]);
  let fronteira: EstadoDoSair[] = [ESTADO_INICIAL_DO_SAIR];
  for (let passo = 0; passo < PROFUNDIDADE; passo++) {
    const proxima: EstadoDoSair[] = [];
    for (const e of fronteira)
      for (const tipo of TIPOS) {
        // Cópia sem congelar: a mutação da entrada é cobrada em violacoes(), não aqui.
        const t = redutor({ ...e }, { tipo });
        if (!vistos.has(chave(t))) {
          vistos.set(chave(t), t);
          proxima.push(t);
        }
      }
    fronteira = proxima;
  }
  return [...vistos.values()];
}

// O rótulo que os requisitos pedem (CA-03.3, GS-11), escrito aqui por extenso, sem TEXTOS_SAIR.
const rotuloEsperado = (e: EstadoDoSair) => (e.fase === 'saindo' ? 'Saindo…' : e.falhas > 0 ? 'Tentar sair de novo' : 'Sair');

// Cada transição de cada estado alcançável, conferida contra as regras do pedido. Devolve a lista do que quebrou.
function violacoes(redutor: Redutor): string[] {
  const erros: string[] = [];
  const estados = alcancaveis(redutor);
  for (const s of estados) {
    const nome = chave(s);
    // Estado: aviso aberto só na falha (RF-04); uma falha, um pedido de foco (CA-04.3, CA-05.1).
    if (s.avisoAberto && s.fase !== 'falhou') erros.push(`aviso aberto fora da falha: ${nome}`);
    if (s.pedidoDeFoco !== s.falhas) erros.push(`pedidoDeFoco diferente de falhas: ${nome}`);
    if (s.fase === 'parado' && s.falhas !== 0) erros.push(`parado depois de falhar: ${nome}`);
    for (const tipo of TIPOS) {
      const antes = Object.freeze({ ...s });
      const copia = JSON.stringify(antes);
      let t: EstadoDoSair;
      try {
        t = redutor(antes, { tipo });
      } catch (erro) {
        erros.push(`${tipo} em ${nome} lançou (mutou a entrada?): ${String(erro)}`);
        continue;
      }
      const passo = `${nome} + ${tipo} → ${chave(t)}`;
      if (JSON.stringify(antes) !== copia) erros.push(`entrada mudou: ${passo}`);
      // Nunca volta a parado: não há evento de sucesso (GS-01).
      if (t.fase === 'parado' && s.fase !== 'parado') erros.push(`voltou a parado: ${passo}`);
      // GS-10: já saindo, um novo início não muda nada (nenhuma segunda saída).
      if (s.fase === 'saindo' && tipo === 'iniciou' && t !== antes) erros.push(`segunda saída: ${passo}`);
      // Falha só vem de uma saída em curso, e conta uma vez.
      const conta = s.fase === 'saindo' && tipo === 'falhou' ? 1 : 0;
      if (t.falhas - s.falhas !== conta) erros.push(`contagem de falhas errada: ${passo}`);
      if (tipo === 'falhou' && s.fase !== 'saindo' && t !== antes) erros.push(`falha fora de uma saída mudou o estado: ${passo}`);
      // RF-04: o aviso só some quando a pessoa o fecha ou tenta de novo.
      if (avisoVisivel(s) && !avisoVisivel(t) && tipo === 'falhou') erros.push(`aviso sumiu sem a pessoa: ${passo}`);
      // CA-04.3: o aviso só (re)aparece numa falha, com pedido de foco novo, para ser anunciado de novo.
      if (!avisoVisivel(s) && avisoVisivel(t) && !(tipo === 'falhou' && t.pedidoDeFoco > s.pedidoDeFoco))
        erros.push(`aviso apareceu sem falha nova: ${passo}`);
      // CA-04.3: tentar de novo tira o aviso da tela durante o "Saindo…".
      if (tipo === 'iniciou' && t.fase === 'saindo' && t.avisoAberto) erros.push(`aviso durante o Saindo…: ${passo}`);
      // CA-04.2, GS-11: fechar o aviso não mexe em fase, falhas nem pedido de foco.
      if (tipo === 'fechouAviso' && (t.fase !== s.fase || t.falhas !== s.falhas || t.pedidoDeFoco !== s.pedidoDeFoco))
        erros.push(`fechar o aviso mexeu em outra coisa: ${passo}`);
      if (tipo === 'fechouAviso' && avisoVisivel(t)) erros.push(`aviso continuou depois de fechar: ${passo}`);
      // ADR-44: a região, depois que existe, não some (o aviso não pode perder o lugar).
      if (regiaoDoSairExiste(s) && !regiaoDoSairExiste(t)) erros.push(`região sumiu: ${passo}`);
    }
  }
  return erros;
}

describe('redutor do Sair: todo estado alcançável cumpre as regras do pedido (busca em largura)', () => {
  const estados = alcancaveis(proximoEstadoDoSair);

  it('a busca chega a estados com várias falhas e às três fases', () => {
    expect(new Set(estados.map((e) => e.fase))).toEqual(new Set(['parado', 'saindo', 'falhou']));
    expect(Math.max(...estados.map((e) => e.falhas))).toBeGreaterThanOrEqual(3);
    expect(estados.some((e) => e.fase === 'falhou' && !e.avisoAberto)).toBe(true);
  });

  it('nenhuma regra quebra em nenhuma transição', () => {
    expect(violacoes(proximoEstadoDoSair)).toEqual([]);
  });

  it('a entrada nunca é alterada: o estado inicial segue congelado e igual depois de qualquer sequência', () => {
    for (const e of estados) for (const tipo of TIPOS) proximoEstadoDoSair(e, { tipo });
    expect(Object.isFrozen(ESTADO_INICIAL_DO_SAIR)).toBe(true);
    expect(ESTADO_INICIAL_DO_SAIR).toEqual({ fase: 'parado', falhas: 0, avisoAberto: false, pedidoDeFoco: 0 });
  });

  it('GS-10: de todo estado "saindo" (primeira ou n-ésima tentativa), um novo início devolve o mesmo objeto', () => {
    const saindo = estados.filter((e) => e.fase === 'saindo');
    expect(saindo.length).toBeGreaterThanOrEqual(3);
    for (const e of saindo) expect(proximoEstadoDoSair(e, { tipo: 'iniciou' }), chave(e)).toBe(e);
  });

  it('falhou com o aviso fechado + iniciou → saindo, as falhas e o pedido de foco ficam', () => {
    const semAviso = (['iniciou', 'falhou', 'fechouAviso'] as const).reduce<EstadoDoSair>(
      (e, tipo) => proximoEstadoDoSair(e, { tipo }),
      ESTADO_INICIAL_DO_SAIR,
    );
    expect(proximoEstadoDoSair(semAviso, { tipo: 'iniciou' })).toEqual({ fase: 'saindo', falhas: 1, avisoAberto: false, pedidoDeFoco: 1 });
  });

  // Os mutantes: cada um quebra uma regra do pedido; o verificador tem de reprovar todos.
  const real: Redutor = (e, ev) => proximoEstadoDoSair(e, ev);
  it.each<[string, Redutor]>([
    ['fechar o aviso zera as falhas (o rótulo voltaria a "Sair", GS-11)', (e, ev) =>
      ev.tipo === 'fechouAviso' && e.fase === 'falhou' ? { ...e, avisoAberto: false, falhas: 0, pedidoDeFoco: 0 } : real(e, ev)],
    ['fechar o aviso volta a parado (GS-01)', (e, ev) =>
      ev.tipo === 'fechouAviso' && e.fase === 'falhou' ? { ...e, fase: 'parado', avisoAberto: false } : real(e, ev)],
    ['tentar de novo deixa o aviso aberto durante o "Saindo…" (CA-04.3)', (e, ev) =>
      ev.tipo === 'iniciou' && e.fase === 'falhou' ? { ...e, fase: 'saindo' } : real(e, ev)],
    ['saindo + iniciou devolve um objeto novo (GS-10)', (e, ev) => (ev.tipo === 'iniciou' && e.fase === 'saindo' ? { ...e } : real(e, ev))],
    ['falha fora de uma saída conta (falha duplicada)', (e, ev) =>
      ev.tipo === 'falhou' && e.fase === 'falhou' ? { ...e, falhas: e.falhas + 1, pedidoDeFoco: e.pedidoDeFoco + 1 } : real(e, ev)],
    ['a segunda falha não pede foco novo (o aviso não seria anunciado de novo, CA-04.3)', (e, ev) => {
      const t = real(e, ev);
      return ev.tipo === 'falhou' && e.falhas > 0 && t !== e ? { ...t, pedidoDeFoco: e.pedidoDeFoco } : t;
    }],
    ['uma falha repetida fecha o aviso (RF-04)', (e, ev) => (ev.tipo === 'falhou' && e.fase === 'falhou' ? { ...e, avisoAberto: false } : real(e, ev))],
    ['fechar o aviso não o fecha', (e, ev) => (ev.tipo === 'fechouAviso' ? e : real(e, ev))],
    ['fechar o aviso muta a entrada e devolve o mesmo objeto (a tela não saberia que mudou)', (e, ev) => {
      if (ev.tipo !== 'fechouAviso' || !e.avisoAberto) return real(e, ev);
      (e as { avisoAberto: boolean }).avisoAberto = false;
      return e;
    }],
  ])('mutante reprovado: %s', (_nome, mutante) => {
    expect(violacoes(mutante).length).toBeGreaterThan(0);
  });
});

describe('derivados em todo estado alcançável', () => {
  const estados = alcancaveis(proximoEstadoDoSair);

  it('rotuloDoBotao é o do requisito: "Saindo…" durante a saída; "Tentar sair de novo" depois de qualquer falha (CA-03.3, GS-11)', () => {
    for (const e of estados) expect(rotuloDoBotao(e), chave(e)).toBe(rotuloEsperado(e));
  });

  it('o rótulo é sempre um dos textos de TEXTOS_SAIR, nunca o do aviso nem o de fechar', () => {
    const permitidos = new Set<string>([TEXTOS_SAIR.sair, TEXTOS_SAIR.saindo, TEXTOS_SAIR.deNovo]);
    for (const e of estados) expect(permitidos.has(rotuloDoBotao(e)), chave(e)).toBe(true);
  });

  it('regiaoDoSairExiste só falta no estado parado', () => {
    for (const e of estados) expect(regiaoDoSairExiste(e), chave(e)).toBe(e.fase !== 'parado');
  });

  it('CA-03.6, CA-05.1 e CA-05.2: com o aviso visível, há exatamente um local com ele, o ativo (gaveta aberta ou fechada); sem aviso, nenhum', () => {
    for (const e of estados)
      for (const gavetaAberta of [true, false]) {
        const ativo = localAtivoDoAviso(gavetaAberta);
        const comAviso = LOCAIS.filter((l) => conteudoDaRegiao(e, l, ativo) === 'aviso');
        expect(comAviso, `${chave(e)}, gaveta ${gavetaAberta ? 'aberta' : 'fechada'}`).toEqual(avisoVisivel(e) ? [ativo] : []);
      }
  });

  it('B-4: fechar a gaveta não descarta o aviso — o mesmo estado mostra o aviso no cabeçalho quando a gaveta fecha', () => {
    for (const e of estados.filter(avisoVisivel)) {
      expect(conteudoDaRegiao(e, 'gaveta', localAtivoDoAviso(true)), chave(e)).toBe('aviso');
      expect(conteudoDaRegiao(e, 'cabecalho', localAtivoDoAviso(false)), chave(e)).toBe('aviso');
    }
  });

  it('a linha "Saindo…" só aparece no cabeçalho ativo durante a saída; nunca na gaveta, nunca junto com o aviso', () => {
    for (const e of estados)
      for (const local of LOCAIS)
        for (const ativo of LOCAIS) {
          const esperado = local === ativo && local === 'cabecalho' && e.fase === 'saindo' ? 'saindo' : local === ativo && avisoVisivel(e) ? 'aviso' : null;
          expect(conteudoDaRegiao(e, local, ativo), `${chave(e)}, ${local}, ativo ${ativo}`).toBe(esperado);
        }
  });

  it('localAtivoDoAviso e destinoAoFecharAviso devolvem só valores conhecidos (CA-04.2: nunca o body)', () => {
    expect([true, false].map(localAtivoDoAviso)).toEqual(['gaveta', 'cabecalho']);
    for (const local of LOCAIS)
      for (const visivel of [true, false]) expect(['botaoSair', 'menu']).toContain(destinoAoFecharAviso(local, visivel));
  });
});

describe('T-03: os textos do Sair são os da própria 03 (seção 8.1; CA-08.1)', () => {
  const entrega = readFileSync(new URL('../../../docs/construcao/DEC-DEM-20261214-0021-v1/03-ux-ui-design.md', import.meta.url), 'utf8');
  const secao81 = entrega.slice(entrega.indexOf('#### 8.1'), entrega.indexOf('#### 8.2'));
  // Linhas da tabela do T-03: a constante entre crases e o texto entre a primeira e a última aspa da última célula.
  const linhasT03 = secao81
    .split('\n')
    .filter((l) => l.startsWith('| T-03 |'))
    .map((l) => {
      const constante = /`TEXTOS_SAIR\.(\w+)`/.exec(l)?.[1];
      const celula = l.split('|').at(-2) ?? '';
      return [constante, celula.slice(celula.indexOf('"') + 1, celula.lastIndexOf('"'))] as const;
    });

  it('a seção 8.1 foi achada e tem as linhas do T-03', () => {
    expect(secao81.length).toBeGreaterThan(500);
    expect(linhasT03.length).toBe(5);
  });

  it('TEXTOS_SAIR tem exatamente as chaves do T-03 da 03, nem mais nem menos', () => {
    expect(Object.keys(TEXTOS_SAIR).sort()).toEqual(linhasT03.map(([c]) => c).sort());
  });

  it.each(Object.keys(TEXTOS_SAIR) as (keyof typeof TEXTOS_SAIR)[])('TEXTOS_SAIR.%s é igual, por extenso, ao texto da 03', (constante) => {
    const daEntrega = linhasT03.find(([c]) => c === constante)?.[1];
    expect(daEntrega, constante).toBeTruthy();
    expect(TEXTOS_SAIR[constante]).toBe(daEntrega);
  });

  it('o texto antigo do aviso (0.4.2) saiu', () => {
    expect(TEXTOS_SAIR.falhou).not.toContain('neste navegador');
  });
});

describe('GS-06 / CV-16: sair.ts continua puro (sem DOM, sessão, cookie, rota, armazenamento, histórico, rede ou relógio)', () => {
  const fonte = readFileSync(fileURLToPath(new URL('./sair.ts', import.meta.url)), 'utf8')
    .replace(/\/\*[\s\S]*?\*\//g, '')
    .replace(/^\s*\/\/.*$/gm, '');

  it.each([
    ['import que não é só de tipo', /^\s*import\s+(?!type\b)/m],
    ['require', /\brequire\s*\(/],
    ['window', /\bwindow\b/],
    ['document', /\bdocument\b/],
    ['globalThis', /\bglobalThis\b/],
    ['localStorage', /\blocalStorage\b/],
    ['sessionStorage', /\bsessionStorage\b/],
    ['history', /\bhistory\b/],
    ['location', /\blocation\b/],
    ['cookie', /\bcookie/i],
    ['fetch', /\bfetch\s*\(/],
    ['Date', /\bDate\b/],
    ['Math.random', /\bMath\.random\b/],
    ['setTimeout / setInterval', /\bset(Timeout|Interval)\b/],
  ])('sem %s', (_nome, padrao) => {
    expect(fonte).not.toMatch(padrao);
  });

  it('a limpeza de comentários não apagou o código (a varredura lê o redutor)', () => {
    expect(fonte).toContain('export function proximoEstadoDoSair');
    expect(fonte).not.toContain('Nada daqui lê sessão, cookie');
  });
});

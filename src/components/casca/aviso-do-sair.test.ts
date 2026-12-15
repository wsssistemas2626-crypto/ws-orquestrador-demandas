// T02 do DEC-DEM-20261214-0021-v1 (ADR-44; CA-03.6, CA-05.1; GS-05, GS-08): o aviso do Sair, pelo HTML do servidor. A
// região role="status" só existe depois da primeira tentativa; o texto fica só no local ativo; o aviso é só a constante.
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { AvisoDoSair } from './AvisoDoSair';
import { ESTADO_INICIAL_DO_SAIR, proximoEstadoDoSair, TEXTOS_SAIR, type EstadoDoSair, type EventoDoSair, type LocalDoAviso } from './sair';

const aplicar = (...tipos: EventoDoSair['tipo'][]): EstadoDoSair =>
  tipos.reduce<EstadoDoSair>((e, tipo) => proximoEstadoDoSair(e, { tipo }), ESTADO_INICIAL_DO_SAIR);
const html = (estado: EstadoDoSair, local: LocalDoAviso, localAtivo: LocalDoAviso) =>
  renderToStaticMarkup(createElement(AvisoDoSair, { estado, local, localAtivo, aoFechar: () => undefined }));
const regiao = (s: string) => /<div role="status"[^>]*>([\s\S]*?)<\/div>/.exec(s)?.[1];

describe('AvisoDoSair (ADR-44)', () => {
  it('parado: nada no HTML, nem região (as páginas sem tentativa não ganham role="status")', () => {
    expect(html(ESTADO_INICIAL_DO_SAIR, 'cabecalho', 'cabecalho')).toBe('');
    expect(html(ESTADO_INICIAL_DO_SAIR, 'gaveta', 'gaveta')).toBe('');
  });

  it('saindo, no cabeçalho ativo: a região com a linha "Saindo…" só abaixo de 768 px, sem caixa de erro', () => {
    const s = html(aplicar('iniciou'), 'cabecalho', 'cabecalho');
    expect(regiao(s)).toMatch(/^<span class="[^"]*\bmd:hidden\b[^"]*">Saindo…<\/span>$/);
    expect(s).not.toContain('data-aviso-do-sair');
    expect(s).not.toContain('bg-erro-fundo');
  });

  it('saindo, na gaveta: a região existe e fica vazia (o botão já diz "Saindo…")', () => {
    expect(regiao(html(aplicar('iniciou'), 'gaveta', 'gaveta'))).toBe('');
  });

  it.each<[LocalDoAviso]>([['cabecalho'], ['gaveta']])('falha, %s ativo: a região tem só a constante, na caixa de erro marcada pelo local (GS-05)', (local) => {
    const s = html(aplicar('iniciou', 'falhou'), local, local);
    expect(regiao(s)).toBe(TEXTOS_SAIR.falhou);
    expect(s).toContain(`data-aviso-do-sair="${local}"`);
    expect(s).toMatch(/class="[^"]*\bborder-erro\b[^"]*\bbg-erro-fundo\b[^"]*\btext-erro\b/);
    expect(s.match(/role="status"/g)).toHaveLength(1);
  });

  it('falha, local inativo: a região existe vazia, sem caixa (um só aviso no DOM, CA-03.6)', () => {
    const s = html(aplicar('iniciou', 'falhou'), 'cabecalho', 'gaveta');
    expect(regiao(s)).toBe('');
    expect(s).not.toContain(TEXTOS_SAIR.falhou);
    expect(s).not.toContain('data-aviso-do-sair');
  });

  it('aviso fechado: a região existe vazia, sem caixa', () => {
    const s = html(aplicar('iniciou', 'falhou', 'fechouAviso'), 'cabecalho', 'cabecalho');
    expect(regiao(s)).toBe('');
    expect(s).not.toContain('data-aviso-do-sair');
  });

  it('a fonte não usa HTML cru, style nem console (GS-05, GS-08)', () => {
    const fonte = readFileSync(fileURLToPath(new URL('./AvisoDoSair.tsx', import.meta.url)), 'utf8');
    expect(fonte).not.toMatch(/dangerouslySetInnerHTML|innerHTML|style=\{|\.style\b|console\./);
  });
});

// T03 do DEC-DEM-20261214-0021-v1 (03, C4; CA-04.4; D-08, D-09): "Fechar aviso" fora da região, o anel do claro na
// caixa e a folga do topo de 12rem com o aviso na barra do celular.
describe('"Fechar aviso" (T03; 03, C4; CA-04.4)', () => {
  it('com o aviso: um botão irmão da região, fora dela, com o nome "Fechar aviso" e o ícone fora da leitura', () => {
    const s = html(aplicar('iniciou', 'falhou'), 'cabecalho', 'cabecalho');
    expect(s).toMatch(/<div role="status"[^>]*>[^<]*<\/div><button type="button" aria-label="Fechar aviso"[^>]*><svg[^>]*aria-hidden="true"/);
    expect(s).toMatch(/<button[^>]*class="[^"]*\bmin-h-11\b[^"]*\bmin-w-11\b/);
    expect(s).toMatch(/data-aviso-do-sair="cabecalho" class="[^"]*\bsuperficie-clara\b/);
  });

  it('sem o aviso (saindo, inativo ou fechado), nada de "Fechar aviso"', () => {
    for (const [e, local, ativo] of [
      [aplicar('iniciou'), 'cabecalho', 'cabecalho'],
      [aplicar('iniciou', 'falhou'), 'cabecalho', 'gaveta'],
      [aplicar('iniciou', 'falhou', 'fechouAviso'), 'gaveta', 'gaveta'],
    ] as const)
      expect(html(e, local, ativo)).not.toContain(TEXTOS_SAIR.fecharAviso);
  });
});

describe('globals.css: anel de foco na caixa clara e folga do topo com o aviso (03, 3.1 e 6.4; D-09)', () => {
  const css = readFileSync(fileURLToPath(new URL('../../app/globals.css', import.meta.url)), 'utf8');

  it('.superficie-clara volta o anel a acao-escura, sem cor nova', () => {
    expect(css).toMatch(/\.superficie-clara\s*\{\s*--cor-foco:\s*var\(--color-acao-escura\);\s*\}/);
  });

  it('abaixo de 768 px, com o aviso no cabeçalho, a folga do topo passa a 12rem', () => {
    expect(css).toMatch(/@media \(width < 768px\)\s*\{\s*:root:has\(\[data-aviso-do-sair='cabecalho'\]\)\s*\{\s*--altura-cabecalho:\s*12rem;\s*\}\s*\}/);
  });
});

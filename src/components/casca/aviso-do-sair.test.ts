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

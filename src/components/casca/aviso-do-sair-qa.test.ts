// 06-T03-testes do DEC-DEM-20261214-0021-v1 (qa-automacao; CA-04.4; 03, C4, 3.1 e 6.4; D-08, D-09): o "Fechar aviso"
// pelo HTML do servidor nos dois locais (o teste da T03 olha só o cabeçalho), em todo estado alcançável com até 6 eventos,
// e a folga de 12rem sem vazar para fora da regra do celular. Sem DOM (D-05).
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { AvisoDoSair } from './AvisoDoSair';
import {
  conteudoDaRegiao,
  ESTADO_INICIAL_DO_SAIR,
  proximoEstadoDoSair,
  TEXTOS_SAIR,
  type EstadoDoSair,
  type EventoDoSair,
  type LocalDoAviso,
} from './sair';

const LOCAIS: readonly LocalDoAviso[] = ['cabecalho', 'gaveta'];
const TIPOS: readonly EventoDoSair['tipo'][] = ['iniciou', 'falhou', 'fechouAviso'];
const html = (estado: EstadoDoSair, local: LocalDoAviso, localAtivo: LocalDoAviso) =>
  renderToStaticMarkup(createElement(AvisoDoSair, { estado, local, localAtivo, aoFechar: () => undefined }));

// Todos os estados alcançáveis com até 6 eventos, cada um uma vez (por igualdade estrutural).
function estadosAlcancaveis(): EstadoDoSair[] {
  const vistos = new Map<string, EstadoDoSair>([[JSON.stringify(ESTADO_INICIAL_DO_SAIR), ESTADO_INICIAL_DO_SAIR]]);
  let fronteira: EstadoDoSair[] = [ESTADO_INICIAL_DO_SAIR];
  for (let passo = 0; passo < 6; passo++) {
    const proxima: EstadoDoSair[] = [];
    for (const e of fronteira)
      for (const tipo of TIPOS) {
        const t = proximoEstadoDoSair(e, { tipo });
        const chave = JSON.stringify(t);
        if (!vistos.has(chave)) {
          vistos.set(chave, t);
          proxima.push(t);
        }
      }
    fronteira = proxima;
  }
  return [...vistos.values()];
}

describe('"Fechar aviso" nos dois locais, em todo estado alcançável (CA-04.4; D-08)', () => {
  const estados = estadosAlcancaveis();

  it('a busca chega ao aviso aberto, ao aviso fechado e a mais de uma falha', () => {
    expect(estados.some((e) => e.fase === 'falhou' && e.avisoAberto)).toBe(true);
    expect(estados.some((e) => e.fase === 'falhou' && !e.avisoAberto)).toBe(true);
    expect(estados.some((e) => e.falhas >= 2)).toBe(true);
  });

  it('com o aviso, exatamente um botão, "Fechar aviso", só com o ícone oculto, fora da região e na caixa clara; sem o aviso, nenhum botão nem caixa clara', () => {
    for (const estado of estados)
      for (const local of LOCAIS)
        for (const ativo of LOCAIS) {
          const s = html(estado, local, ativo);
          const caso = `${JSON.stringify(estado)} ${local}/${ativo}`;
          if (conteudoDaRegiao(estado, local, ativo) === 'aviso') {
            expect(s.match(/<button\b/g), caso).toHaveLength(1);
            expect(s.match(/aria-label="[^"]*"/g), caso).toEqual([`aria-label="${TEXTOS_SAIR.fecharAviso}"`]);
            expect(s, caso).toMatch(/<button type="button" aria-label="Fechar aviso" class="[^"]*"><svg[^>]*aria-hidden="true"[^>]*>(?:(?!<\/svg>)[\s\S])*<\/svg><\/button><\/div>$/);
            expect(s, caso).toMatch(new RegExp(`^<div data-aviso-do-sair="${local}" class="superficie-clara `));
            expect(/<div role="status"[^>]*>([\s\S]*?)<\/div>/.exec(s)?.[1], caso).toBe(TEXTOS_SAIR.falhou);
          } else {
            expect(s, caso).not.toContain('<button');
            expect(s, caso).not.toContain('superficie-clara');
            expect(s, caso).not.toContain(TEXTOS_SAIR.fecharAviso);
          }
        }
  });
});

describe('globals.css: a folga de 12rem e o anel do claro sem vazar (03, 3.1 e 6.4; D-09)', () => {
  const css = readFileSync(fileURLToPath(new URL('../../app/globals.css', import.meta.url)), 'utf8');

  it('12rem aparece uma vez só, dentro da regra do celular com o aviso no cabeçalho', () => {
    expect(css.match(/--altura-cabecalho:\s*12rem/g)).toHaveLength(1);
    expect(css.match(/data-aviso-do-sair/g)).toHaveLength(1);
    expect(css).not.toMatch(/data-aviso-do-sair='gaveta'/);
  });

  it('.superficie-clara só troca a cor do anel, para um token que já existe', () => {
    const regras = [...css.matchAll(/\.superficie-clara\s*\{([^}]*)\}/g)].map((m) => m[1]?.trim());
    expect(regras).toEqual(['--cor-foco: var(--color-acao-escura);']);
    expect(css).toMatch(/--color-acao-escura:\s*#[0-9a-f]{6};/i);
  });
});

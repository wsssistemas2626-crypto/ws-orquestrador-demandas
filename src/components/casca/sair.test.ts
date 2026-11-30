// DEC-DEM-20261130-0020-v1, 03-correcao, ORQ-06: quando o sair falha (429, 5xx ou rede), o "Sair" não finge sucesso. A
// decisão fica numa função pura (o projeto não tem DOM no teste de unidade); o componente é conferido pelo HTML do
// servidor e por varredura da fonte. O caminho inteiro na tela (aviso, foco e sessão ainda válida) é do e2e.
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it, vi } from 'vitest';
import { BotaoSair } from './BotaoSair';
import { TEXTOS_SAIR, tentarSair } from './sair';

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
  it('são os textos fixos da 02-triagem', () => {
    expect(TEXTOS_SAIR).toEqual({
      sair: 'Sair',
      saindo: 'Saindo…',
      falhou: 'Não foi possível sair. Sua sessão pode continuar aberta neste navegador. Tente de novo.',
      deNovo: 'Tentar sair de novo',
    });
  });
});

describe('BotaoSair.tsx', () => {
  const semComentario = (fonte: string) => fonte.replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, '');
  const fonte = semComentario(readFileSync(fileURLToPath(new URL('./BotaoSair.tsx', import.meta.url)), 'utf8'));

  it('antes de qualquer tentativa: só o botão "Sair", sem aviso', () => {
    const html = renderToStaticMarkup(createElement(BotaoSair, { className: 'w-full' }));
    expect(html).toMatch(/^<button type="button"[^>]*>Sair<\/button>$/);
    expect(html).not.toContain('role="alert"');
    expect(html).not.toContain(TEXTOS_SAIR.falhou);
  });

  it('não navega em `finally`: /entrar só no ramo em que o sair deu certo', () => {
    expect(fonte).not.toMatch(/\bfinally\b/);
    expect(fonte.match(/router\.replace\(/g)).toHaveLength(1);
    expect(fonte).toMatch(/if \(resultado === 'saiu'\) \{\s*router\.replace\('\/entrar'\);\s*router\.refresh\(\);\s*return;\s*\}/);
  });

  it('a decisão vem de tentarSair, e a falha vira o aviso com anúncio (role="alert") e o foco no botão', () => {
    expect(fonte).toMatch(/await tentarSair\(/);
    expect(fonte).toMatch(/<Alerta tipo="erro" envio>\s*\{TEXTOS_SAIR\.falhou\}\s*<\/Alerta>/);
    expect(fonte).toMatch(/botao\.current\?\.focus\(\)/);
    expect(fonte).toMatch(/TEXTOS_SAIR\.deNovo/);
  });
});

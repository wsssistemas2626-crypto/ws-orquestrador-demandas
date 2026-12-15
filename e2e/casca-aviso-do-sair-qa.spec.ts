// 06-T03-testes do DEC-DEM-20261214-0021-v1 (qa-automacao; RF-04, CA-04.1, CA-04.3, CA-04.4; GS-05, GS-11; 03, 3.1 e
// 6.4): o que o e2e da T03 não cobre. O anel de foco de "Fechar aviso" conferido pelo efeito (a cor do contorno com o
// foco de teclado) nos três lugares, e não só pela variável; o alvo de 44 px na gaveta e no menu lateral; a folga do topo
// conferida pelo scroll-padding-top do html, nas duas larguras; o aviso que atravessa a troca de tela pela gaveta, no
// celular; a segunda falha dentro da gaveta; e o aviso que volta numa nova falha depois de fechado. Só leitura (C-36): a
// saída de verdade nunca roda aqui.
import type { Locator, Page } from '@playwright/test';
import { abrirGaveta, entrarComo, expect, semViolacoes, test } from './apoio';
import { AVISO_DO_SAIR, com500, LIMITE_DE_1_S, prenderSaida, ROTA_DE_SAIDA } from './saida';

const CELULAR = { width: 390, height: 844 } as const;
const ESTREITO = { width: 320, height: 640 } as const;
const COMPUTADOR = { width: 1280, height: 720 } as const;
const MARCADOR = 'MARCADOR-DO-SERVIDOR (fictício)';
const gaveta = (page: Page) => page.getByRole('dialog', { name: 'Menu' });
const banner = (page: Page) => page.getByRole('banner');
const botaoMenu = (page: Page) => page.getByRole('button', { name: 'Menu', exact: true });
const fecharAviso = (area: Locator) => area.getByRole('button', { name: 'Fechar aviso', exact: true });
const deNovo = (area: Locator) => area.getByRole('button', { name: 'Tentar sair de novo', exact: true });
const variavel = (page: Page, nome: string) =>
  page.evaluate((n) => getComputedStyle(document.documentElement).getPropertyValue(n).trim(), nome);
const folgaDoTopo = (page: Page) => page.evaluate(() => getComputedStyle(document.documentElement).scrollPaddingTop);

// '#rrggbb' → 'rgb(r, g, b)', o formato do outlineColor calculado.
const rgb = (hex: string): string => {
  const n = Number.parseInt(hex.slice(1), 16);
  return `rgb(${(n >> 16) & 255}, ${(n >> 8) & 255}, ${n & 255})`;
};

// CA-04.4 pelo efeito: com o foco de teclado, o contorno é de 2 px na cor de acao-escura (o anel do claro), e não o
// branco da superfície marinho em volta.
async function anelDoClaro(page: Page, botao: Locator, onde: string): Promise<void> {
  await expect(botao, onde).toBeFocused();
  const token = await variavel(page, '--color-acao-escura');
  expect(token, 'acao-escura em hexadecimal de 6 dígitos').toMatch(/^#[0-9a-f]{6}$/i);
  const anel = await botao.evaluate((e) => {
    const s = getComputedStyle(e);
    return { focoVisivel: e.matches(':focus-visible'), estilo: s.outlineStyle, largura: s.outlineWidth, cor: s.outlineColor };
  });
  expect(anel, onde).toEqual({ focoVisivel: true, estilo: 'solid', largura: '2px', cor: rgb(token) });
  expect(anel.cor, `${onde}: não é o anel branco`).not.toBe(rgb(await variavel(page, '--color-branco')));
}

async function alvoDe44(botao: Locator, onde: string): Promise<void> {
  const caixa = await botao.boundingBox();
  expect(caixa?.width ?? 0, `${onde}: largura`).toBeGreaterThanOrEqual(44);
  expect(caixa?.height ?? 0, `${onde}: altura`).toBeGreaterThanOrEqual(44);
}

// Falha com 500 (sem prender) a partir do botão "Sair" da área.
async function falhar(page: Page, area: Locator, corpo?: string): Promise<void> {
  await page.route(ROTA_DE_SAIDA, com500(corpo));
  await area.getByRole('button', { name: 'Sair', exact: true }).click();
  await expect(area.getByRole('status')).toHaveText(AVISO_DO_SAIR, LIMITE_DE_1_S);
}

test.describe('celular (390 × 844)', () => {
  test.use({ viewport: CELULAR });

  test('CA-04.4: o anel de "Fechar aviso" pelo teclado é o do claro no banner e na gaveta; 44 px na gaveta; em 320 px, à direita do texto e alinhado ao topo', async ({ page }) => {
    await entrarComo(page, 'cto');
    await page.goto('/demandas');
    await abrirGaveta(page);
    await falhar(page, gaveta(page));
    await expect(deNovo(gaveta(page))).toBeFocused();
    await page.keyboard.press('Shift+Tab');
    await anelDoClaro(page, fecharAviso(gaveta(page)), 'na gaveta');
    await alvoDe44(fecharAviso(gaveta(page)), 'na gaveta');
    await page.keyboard.press('Escape');
    await expect(gaveta(page)).toBeHidden(LIMITE_DE_1_S);
    await expect(botaoMenu(page)).toBeFocused();
    await page.keyboard.press('Tab');
    await page.keyboard.press('Tab');
    await anelDoClaro(page, fecharAviso(banner(page)), 'no banner');
    // 03, 3.1: em 320 px o texto quebra, e o botão continua à direita dele, alinhado ao topo.
    await page.setViewportSize(ESTREITO);
    await expect(fecharAviso(banner(page))).toBeFocused();
    const regiao = await banner(page).getByRole('status').boundingBox();
    const botao = await fecharAviso(banner(page)).boundingBox();
    expect(regiao && botao ? botao.x - (regiao.x + regiao.width) : -1, '320 px: o botão à direita do texto').toBeGreaterThanOrEqual(-0.5);
    expect(regiao && botao ? Math.abs(botao.y - regiao.y) : Infinity, '320 px: alinhados ao topo').toBeLessThanOrEqual(1);
    expect((botao?.x ?? Infinity) + (botao?.width ?? 0), '320 px: o botão dentro da tela').toBeLessThanOrEqual(ESTREITO.width);
  });

  test('CA-04.1 pela gaveta: o aviso atravessa a troca de tela e volta ao banner da tela nova, com a folga de 12rem no scroll-padding-top; ao fechar, 64 px', async ({ page }) => {
    await entrarComo(page, 'cto');
    await page.goto('/demandas');
    expect(await folgaDoTopo(page), 'antes de qualquer tentativa').toBe('64px');
    await abrirGaveta(page);
    await falhar(page, gaveta(page));
    await page.keyboard.press('Escape');
    await expect(banner(page).getByRole('status')).toHaveText(AVISO_DO_SAIR, LIMITE_DE_1_S);
    expect(await folgaDoTopo(page), 'aviso no banner').toBe('192px');
    await abrirGaveta(page);
    await gaveta(page).getByRole('navigation', { name: 'Principal' }).getByRole('link', { name: 'Nova demanda' }).click();
    await expect(page.getByRole('heading', { level: 1, name: 'Nova demanda' })).toBeVisible();
    await expect(gaveta(page)).toBeHidden(LIMITE_DE_1_S);
    await expect(banner(page).getByRole('status')).toHaveText(AVISO_DO_SAIR, LIMITE_DE_1_S);
    await expect(page.getByText(AVISO_DO_SAIR)).toHaveCount(1);
    await expect(fecharAviso(banner(page))).toBeVisible();
    expect(await folgaDoTopo(page), 'aviso no banner da tela nova').toBe('192px');
    await fecharAviso(banner(page)).click();
    await expect(page.getByText(AVISO_DO_SAIR)).toHaveCount(0);
    await expect(botaoMenu(page)).toBeFocused();
    expect(await folgaDoTopo(page), 'aviso fechado').toBe('64px');
  });

  test('CA-04.3 e GS-05 na gaveta: na segunda tentativa o aviso sai durante o "Saindo…" e volta com a nova falha, sem o que o servidor mandou; um POST', async ({ page }) => {
    await entrarComo(page, 'cto');
    await page.goto('/demandas');
    await abrirGaveta(page);
    await falhar(page, gaveta(page), MARCADOR);
    await page.unroute(ROTA_DE_SAIDA);
    const { metodos, soltar } = await prenderSaida(page);
    await deNovo(gaveta(page)).click();
    await expect(gaveta(page).getByRole('button', { name: 'Saindo…', exact: true })).toBeDisabled();
    await expect(page.getByText(AVISO_DO_SAIR)).toHaveCount(0);
    await expect(fecharAviso(gaveta(page))).toHaveCount(0);
    soltar(com500(MARCADOR));
    await expect(gaveta(page).getByRole('status')).toHaveText(AVISO_DO_SAIR, LIMITE_DE_1_S);
    await expect(page.getByText(AVISO_DO_SAIR)).toHaveCount(1);
    await expect(deNovo(gaveta(page))).toBeFocused();
    expect(await page.locator('body').innerText()).not.toContain('MARCADOR-DO-SERVIDOR');
    expect(metodos).toEqual(['POST']);
    await semViolacoes(page, 'aviso do Sair na gaveta aberta, segunda falha (390 × 844)');
  });
});

test.describe('computador (1280 × 720)', () => {
  test.use({ viewport: COMPUTADOR });

  test('CA-04.4 no menu lateral: anel do claro pelo teclado e 44 px; a folga do topo continua 1rem com o aviso (a de 12rem é só abaixo de 768 px)', async ({ page }) => {
    await entrarComo(page, 'cto');
    await page.goto('/demandas');
    await falhar(page, banner(page));
    await expect(deNovo(banner(page))).toBeFocused();
    await page.keyboard.press('Shift+Tab');
    await anelDoClaro(page, fecharAviso(banner(page)), 'no menu lateral');
    await alvoDe44(fecharAviso(banner(page)), 'no menu lateral');
    expect(await variavel(page, '--altura-cabecalho')).toBe('1rem');
    expect(await folgaDoTopo(page)).toBe('16px');
  });

  test('RF-04 e GS-11: fechado o aviso, uma nova falha o traz de volta, com "Fechar aviso" e o foco em "Tentar sair de novo"; um POST', async ({ page }) => {
    await entrarComo(page, 'cto');
    await page.goto('/demandas');
    await falhar(page, banner(page));
    await page.keyboard.press('Shift+Tab');
    await page.keyboard.press('Space');
    await expect(page.getByText(AVISO_DO_SAIR)).toHaveCount(0);
    await expect(deNovo(banner(page))).toBeFocused();
    await page.unroute(ROTA_DE_SAIDA);
    const { metodos, soltar } = await prenderSaida(page);
    await page.keyboard.press('Enter');
    await expect(banner(page).getByRole('button', { name: 'Saindo…', exact: true })).toBeDisabled();
    await expect(page.getByText(AVISO_DO_SAIR)).toHaveCount(0);
    soltar(com500());
    await expect(banner(page).getByRole('status')).toHaveText(AVISO_DO_SAIR, LIMITE_DE_1_S);
    await expect(page.getByText(AVISO_DO_SAIR)).toHaveCount(1);
    await expect(fecharAviso(banner(page))).toBeVisible();
    await expect(deNovo(banner(page))).toBeFocused();
    expect(metodos).toEqual(['POST']);
  });
});

// DEC-DEM-20261214-0021-v1, T03 (RF-04, RF-05, RF-06; 03, C1 a C4; GS-05, GS-11; RNF-01 a RNF-03): o aviso do Sair só
// some quando a pessoa o fecha ou tenta de novo; "Fechar aviso" leva o foco a "Menu" na barra do celular e a "Tentar
// sair de novo" no menu lateral e na gaveta; a barra com o aviso cabe na folga de 12rem; o anel de foco na caixa é o do
// claro; o aviso nunca mostra o que o servidor mandou. Só leitura (C-36): a saída de verdade nunca roda aqui.
import type { Locator, Page } from '@playwright/test';
import { abrirGaveta, entrarComo, expect, semViolacoes, test } from './apoio';
import { AVISO_DO_SAIR, com500, LIMITE_DE_1_S, prenderSaida, ROTA_DE_SAIDA } from './saida';

const CELULAR = { width: 390, height: 844 } as const;
const ESTREITO = { width: 320, height: 640 } as const;
const COMPUTADOR = { width: 1280, height: 720 } as const;
const gaveta = (page: Page) => page.getByRole('dialog', { name: 'Menu' });
const banner = (page: Page) => page.getByRole('banner');
const botaoMenu = (page: Page) => page.getByRole('button', { name: 'Menu', exact: true });
const fecharAviso = (area: Locator) => area.getByRole('button', { name: 'Fechar aviso', exact: true });
const deNovo = (area: Locator) => area.getByRole('button', { name: 'Tentar sair de novo', exact: true });
const variavel = (page: Page, nome: string) =>
  page.evaluate((n) => getComputedStyle(document.documentElement).getPropertyValue(n).trim(), nome);

// Falha com 500 (sem prender) a partir do botão "Sair" da área.
async function falhar(page: Page, area: Locator, corpo?: string): Promise<void> {
  await page.route(ROTA_DE_SAIDA, com500(corpo));
  await area.getByRole('button', { name: 'Sair', exact: true }).click();
  await expect(area.getByRole('status')).toHaveText(AVISO_DO_SAIR, LIMITE_DE_1_S);
}

// A falha com a gaveta fechada, em 390: o aviso fica no banner.
async function falharComAGavetaFechada(page: Page, corpo?: string): Promise<void> {
  await entrarComo(page, 'cto');
  await page.goto('/demandas');
  await abrirGaveta(page);
  await falhar(page, gaveta(page), corpo);
  await page.keyboard.press('Escape');
  await expect(gaveta(page)).toBeHidden(LIMITE_DE_1_S);
  await expect(banner(page).getByRole('status')).toHaveText(AVISO_DO_SAIR, LIMITE_DE_1_S);
}

test.describe('celular (390 × 844)', () => {
  test.use({ viewport: CELULAR });

  test('CA-05.2, CA-04.4 e 03, 3.1: o aviso passa ao banner; "Fechar aviso" com 44 px e anel do claro; folga de 12rem e barra que cabe em 390 e 320 px; axe', async ({ page }) => {
    await falharComAGavetaFechada(page);
    const fechar = fecharAviso(banner(page));
    const caixa = await fechar.boundingBox();
    expect(caixa?.width ?? 0).toBeGreaterThanOrEqual(44);
    expect(caixa?.height ?? 0).toBeGreaterThanOrEqual(44);
    expect(await fechar.evaluate((e) => getComputedStyle(e).getPropertyValue('--cor-foco').trim())).toBe(await variavel(page, '--color-acao-escura'));
    expect(await variavel(page, '--altura-cabecalho')).toBe('12rem');
    for (const janela of [CELULAR, ESTREITO]) {
      await page.setViewportSize(janela);
      await expect.poll(async () => (await banner(page).boundingBox())?.height ?? Infinity, `${janela.width} px`).toBeLessThanOrEqual(184);
      expect(await page.evaluate(() => document.documentElement.scrollWidth), `${janela.width} px sem rolagem lateral`).toBeLessThanOrEqual(janela.width);
    }
    await page.setViewportSize(CELULAR);
    await semViolacoes(page, 'aviso do Sair no banner, gaveta fechada (390 × 844)');
  });

  test('CA-04.2 e GS-11: "Fechar aviso" pelo Enter: o aviso some, o foco vai a "Menu", a folga volta a 4rem e o botão da gaveta continua "Tentar sair de novo"', async ({ page }) => {
    await falharComAGavetaFechada(page);
    await fecharAviso(banner(page)).focus();
    await page.keyboard.press('Enter');
    await expect(page.getByText(AVISO_DO_SAIR)).toHaveCount(0);
    await expect(botaoMenu(page)).toBeFocused();
    expect(await variavel(page, '--altura-cabecalho')).toBe('4rem');
    await abrirGaveta(page);
    await expect(deNovo(gaveta(page))).toBeVisible();
    await expect(gaveta(page).getByRole('button', { name: 'Sair', exact: true })).toHaveCount(0);
  });

  test('CA-05.2 pelo véu e por "Fechar menu"; dentro da gaveta, "Fechar aviso" pelo Espaço leva o foco a "Tentar sair de novo" da gaveta', async ({ page }) => {
    await entrarComo(page, 'cto');
    await page.goto('/demandas');
    await abrirGaveta(page);
    await falhar(page, gaveta(page));
    await page.mouse.click(380, 400); // o véu, à direita da gaveta de 320 px
    await expect(gaveta(page)).toBeHidden(LIMITE_DE_1_S);
    await expect(banner(page).getByRole('status')).toHaveText(AVISO_DO_SAIR, LIMITE_DE_1_S);
    await abrirGaveta(page);
    await expect(gaveta(page).getByRole('status')).toHaveText(AVISO_DO_SAIR);
    await expect(page.getByText(AVISO_DO_SAIR)).toHaveCount(1);
    await gaveta(page).getByRole('button', { name: 'Fechar menu' }).click();
    await expect(banner(page).getByRole('status')).toHaveText(AVISO_DO_SAIR, LIMITE_DE_1_S);
    await abrirGaveta(page);
    await fecharAviso(gaveta(page)).focus();
    await page.keyboard.press('Space');
    await expect(page.getByText(AVISO_DO_SAIR)).toHaveCount(0);
    await expect(deNovo(gaveta(page))).toBeFocused();
  });

  test('GS-05: o 500 com um marcador no corpo não aparece na tela; só a constante', async ({ page }) => {
    await falharComAGavetaFechada(page, 'MARCADOR-DO-SERVIDOR (fictício)');
    expect(await page.locator('body').innerText()).not.toContain('MARCADOR-DO-SERVIDOR');
    await expect(banner(page).getByRole('status')).toHaveText(AVISO_DO_SAIR);
  });

  test('RNF-01: a linha "Saindo…" na barra passa no axe; CA-06.3: o aviso em 390 continua um só, visível, em 1280', async ({ page }) => {
    await entrarComo(page, 'cto');
    await page.goto('/demandas');
    await abrirGaveta(page);
    const { soltar } = await prenderSaida(page);
    await gaveta(page).getByRole('button', { name: 'Sair', exact: true }).click();
    await page.keyboard.press('Escape');
    await expect(banner(page).getByRole('status')).toHaveText('Saindo…');
    await semViolacoes(page, 'linha "Saindo…" na barra (390 × 844)');
    soltar(com500());
    await expect(banner(page).getByRole('status')).toHaveText(AVISO_DO_SAIR, LIMITE_DE_1_S);
    await page.setViewportSize(COMPUTADOR);
    await expect(page.getByText(AVISO_DO_SAIR)).toHaveCount(1);
    await expect(page.getByText(AVISO_DO_SAIR)).toBeVisible();
  });
});

test.describe('computador (1280 × 720)', () => {
  test.use({ viewport: COMPUTADOR });

  test('CA-04.1, CA-04.2 e GS-11: o aviso atravessa a troca de tela; "Fechar aviso" pelo clique leva o foco a "Tentar sair de novo"; axe', async ({ page }) => {
    await entrarComo(page, 'cto');
    await page.goto('/demandas');
    await falhar(page, banner(page));
    await semViolacoes(page, 'aviso do Sair no menu lateral (1280 × 720)');
    await banner(page).getByRole('navigation', { name: 'Principal' }).getByRole('link', { name: 'Nova demanda' }).click();
    await expect(page.getByRole('heading', { level: 1, name: 'Nova demanda' })).toBeVisible();
    await expect(banner(page).getByRole('status')).toHaveText(AVISO_DO_SAIR);
    await fecharAviso(banner(page)).click();
    await expect(page.getByText(AVISO_DO_SAIR)).toHaveCount(0);
    await expect(deNovo(banner(page))).toBeFocused();
  });

  test('CA-04.3: na segunda tentativa, o aviso sai da tela durante o "Saindo…" e volta com a nova falha', async ({ page }) => {
    await entrarComo(page, 'cto');
    await page.goto('/demandas');
    await falhar(page, banner(page));
    await page.unroute(ROTA_DE_SAIDA);
    const { metodos, soltar } = await prenderSaida(page);
    await deNovo(banner(page)).click();
    await expect(page.getByText(AVISO_DO_SAIR)).toHaveCount(0);
    soltar(com500());
    await expect(banner(page).getByRole('status')).toHaveText(AVISO_DO_SAIR, LIMITE_DE_1_S);
    await expect(deNovo(banner(page))).toBeFocused();
    expect(metodos).toEqual(['POST']);
  });
});

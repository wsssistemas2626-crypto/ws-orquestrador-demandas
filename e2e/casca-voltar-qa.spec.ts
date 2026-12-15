// 06-T04-testes do DEC-DEM-20261214-0021-v1 (qa-automacao; RF-01, RF-02, RF-03, RF-05, RF-06; CA-01.2, CA-01.5, CA-03.2,
// CA-03.3, CA-03.5, CA-03.6, CA-05.2; ADR-41, ADR-42; GS-09; RNF-02): o que o e2e da T04 não percorre. O CA-05.2 de fato
// (a falha chega com a gaveta aberta e só depois o voltar a fecha); o "Saindo…" que atravessa um voltar e um avanço; o
// CA-01.2 por inteiro (a tela do endereço e a rolagem); o CA-01.5 pelo tamanho do histórico; a gaveta reaberta depois de
// um voltar, que volta a fechar (o ouvinte religa); a reserva de foco que não sobra para a travessia seguinte com a
// gaveta fechada (regra da 0.1.13, foco no h1); e o computador, onde a gaveta não existe e o voltar segue como na 0.4.2.
// Entradas do histórico só por navegação do app (D-13); a saída de verdade nunca roda aqui (C-36).
import type { Locator, Page } from '@playwright/test';
import { abrirGaveta, entrarComo, expect, test } from './apoio';
import { AVISO_DO_SAIR, com500, LIMITE_DE_1_S, prenderSaida } from './saida';

const CELULAR = { width: 390, height: 844 } as const;
const COMPUTADOR = { width: 1280, height: 720 } as const;
const gaveta = (page: Page) => page.getByRole('dialog', { name: 'Menu' });
const banner = (page: Page) => page.getByRole('banner');
const botaoMenu = (page: Page) => page.getByRole('button', { name: 'Menu', exact: true });
const h1 = (page: Page) => page.locator('main h1');
const deNovo = (area: Locator) => area.getByRole('button', { name: 'Tentar sair de novo', exact: true });
const fecharAviso = (area: Locator) => area.getByRole('button', { name: 'Fechar aviso', exact: true });
const tamanhoDoHistorico = (page: Page) => page.evaluate(() => window.history.length);
const fimDoCaminho = (caminho: string) => new RegExp(`${caminho}$`);

// Da fila à T05 da primeira demanda visível, pelo link do app. Devolve o caminho da T05.
async function daFilaAoDetalhe(page: Page): Promise<string> {
  await page.goto('/demandas');
  await expect(h1(page)).toHaveText('Demandas');
  const link = page.locator('main a[href^="/demandas/DEM-"]:visible').first();
  const caminho = (await link.getAttribute('href')) ?? '';
  expect(caminho, 'a fila tem uma demanda do seed').toMatch(/^\/demandas\/DEM-/);
  await link.click();
  await expect(page).toHaveURL(fimDoCaminho(caminho));
  await expect(h1(page)).not.toHaveText('Demandas');
  return caminho;
}

async function conferirGavetaFechada(page: Page): Promise<void> {
  await expect(page.locator('dialog#gaveta-menu')).not.toHaveAttribute('open', LIMITE_DE_1_S);
  await expect(page.locator('html')).not.toHaveClass(/\bgaveta-aberta\b/, LIMITE_DE_1_S);
  await expect(botaoMenu(page)).toHaveAttribute('aria-expanded', 'false', LIMITE_DE_1_S);
  await expect(botaoMenu(page)).toBeFocused(LIMITE_DE_1_S);
}

async function conferirQueRola(page: Page): Promise<void> {
  expect(await page.evaluate(() => getComputedStyle(document.documentElement).overflowY)).not.toBe('hidden');
  expect(await page.evaluate(() => document.documentElement.scrollHeight - window.innerHeight), 'a tela é mais alta que a janela').toBeGreaterThan(100);
  await page.evaluate(() => window.scrollTo(0, 0));
  await page.mouse.move(195, 600);
  await page.mouse.wheel(0, 400);
  await expect.poll(() => page.evaluate(() => window.scrollY)).toBeGreaterThan(0);
}

test.beforeEach(async ({ page }) => {
  await entrarComo(page, 'cto');
});

test.describe('celular (390 × 844)', () => {
  test.use({ viewport: CELULAR });

  test('CA-05.2 pelo voltar: a falha chega com a gaveta aberta; o voltar a fecha e o aviso passa ao banner da tela nova, um só, com "Fechar aviso" e o foco em "Menu"', async ({ page }) => {
    await daFilaAoDetalhe(page);
    await abrirGaveta(page);
    const { metodos, soltar } = await prenderSaida(page);
    await gaveta(page).getByRole('button', { name: 'Sair', exact: true }).click();
    await expect(gaveta(page).getByRole('button', { name: 'Saindo…', exact: true })).toBeDisabled();
    soltar(com500());
    // CA-05.1: a falha com a gaveta aberta fica na gaveta, com o foco em "Tentar sair de novo".
    await expect(gaveta(page).getByRole('status')).toHaveText(AVISO_DO_SAIR, LIMITE_DE_1_S);
    await expect(deNovo(gaveta(page))).toBeFocused();
    await page.goBack();
    await expect(page).toHaveURL(/\/demandas$/);
    await conferirGavetaFechada(page);
    await expect(h1(page)).toHaveText('Demandas');
    await expect(banner(page).getByRole('status')).toHaveText(AVISO_DO_SAIR, LIMITE_DE_1_S);
    await expect(page.getByText(AVISO_DO_SAIR)).toHaveCount(1);
    await expect(fecharAviso(banner(page))).toBeVisible();
    await expect(deNovo(banner(page))).toHaveCount(0);
    await conferirQueRola(page);
    expect((await page.request.get('/api/demandas')).status(), 'a sessão segue valendo').toBe(200);
    expect(metodos).toEqual(['POST']);
  });

  test('CA-03.2, CA-03.3 e CA-03.5: o "Saindo…" atravessa um voltar e um avanço (linha na barra, botão da gaveta reaberta desabilitado); a falha cai no banner, um aviso só, e o foco fica em "Menu"', async ({ page }) => {
    const detalhe = await daFilaAoDetalhe(page);
    await abrirGaveta(page);
    const { metodos, soltar } = await prenderSaida(page);
    await gaveta(page).getByRole('button', { name: 'Sair', exact: true }).click();
    await expect(gaveta(page).getByRole('button', { name: 'Saindo…', exact: true })).toBeDisabled();
    await page.goBack();
    await expect(page).toHaveURL(/\/demandas$/);
    await conferirGavetaFechada(page);
    await expect(banner(page).getByRole('status')).toHaveText('Saindo…');
    await abrirGaveta(page);
    await expect(gaveta(page).getByRole('button', { name: 'Saindo…', exact: true })).toBeDisabled();
    await page.goForward();
    await expect(page).toHaveURL(fimDoCaminho(detalhe));
    await conferirGavetaFechada(page);
    await expect(h1(page)).not.toBeFocused();
    await expect(banner(page).getByRole('status')).toHaveText('Saindo…');
    soltar(com500());
    await expect(banner(page).getByRole('status')).toHaveText(AVISO_DO_SAIR, LIMITE_DE_1_S);
    await expect(page.getByText(AVISO_DO_SAIR)).toHaveCount(1);
    await expect(botaoMenu(page)).toBeFocused();
    expect(await page.evaluate(() => document.activeElement === document.body), 'o foco não vai ao body').toBe(false);
    expect((await page.request.get('/api/demandas')).status(), 'a sessão segue valendo').toBe(200);
    expect(metodos).toEqual(['POST']);
  });

  test('CA-01.2 por inteiro: o voltar que só tira o filtro mostra a fila sem filtro ("Todas" pressionado de novo), fecha a gaveta e a página rola', async ({ page }) => {
    await page.goto('/demandas');
    await expect(h1(page)).toHaveText('Demandas');
    const grupo = page.getByRole('group', { name: 'Filtrar por status' });
    const pressionado = grupo.getByRole('button', { pressed: true });
    await expect(pressionado).toHaveCount(1);
    await expect(pressionado).toHaveAccessibleName(/^Todas\b/);
    const contador = grupo.getByRole('button', { pressed: false }).first();
    const rotulo = ((await contador.innerText()).split('\n')[0] ?? '').trim();
    expect(rotulo, 'o contador é de um status').not.toBe('Todas');
    await contador.click();
    await expect(page).toHaveURL(/\/demandas\?.*status=/);
    await expect(pressionado).toHaveCount(1);
    await expect(pressionado).toHaveAccessibleName(new RegExp(`^${rotulo}\\b`));
    await abrirGaveta(page);
    await page.goBack();
    await expect(page).toHaveURL(/\/demandas$/);
    await conferirGavetaFechada(page);
    await expect(pressionado).toHaveCount(1);
    await expect(pressionado).toHaveAccessibleName(/^Todas\b/);
    await expect(h1(page)).toHaveText('Demandas');
    await conferirQueRola(page);
  });

  test('CA-01.5 pelo tamanho do histórico: abrir e fechar a gaveta por "Fechar menu", Esc, véu e voltar não acrescenta entrada; um avanço e um voltar andam uma tela cada', async ({ page }) => {
    const detalhe = await daFilaAoDetalhe(page);
    const antes = await tamanhoDoHistorico(page);
    await abrirGaveta(page);
    await gaveta(page).getByRole('button', { name: 'Fechar menu' }).click();
    await conferirGavetaFechada(page);
    await abrirGaveta(page);
    await page.keyboard.press('Escape');
    await conferirGavetaFechada(page);
    await abrirGaveta(page);
    // O véu é o próprio <dialog>: o clique com alvo nele, sem coordenada.
    await gaveta(page).dispatchEvent('click');
    await conferirGavetaFechada(page);
    expect(await tamanhoDoHistorico(page), 'controles da gaveta').toBe(antes);
    await abrirGaveta(page);
    await page.goBack();
    await expect(page).toHaveURL(/\/demandas$/);
    await conferirGavetaFechada(page);
    expect(await tamanhoDoHistorico(page), 'voltar com a gaveta aberta').toBe(antes);
    await page.goForward();
    await expect(page).toHaveURL(fimDoCaminho(detalhe));
    await page.goBack();
    await expect(page).toHaveURL(/\/demandas$/);
    await expect(h1(page)).toHaveText('Demandas');
  });

  test('GS-09 e RF-02 depois do voltar: a gaveta reaberta fecha de novo no voltar e no Esc; com ela fechada, o avanço e o voltar põem o foco no h1 (a reserva não sobra)', async ({ page }) => {
    const detalhe = await daFilaAoDetalhe(page);
    await page.getByRole('navigation', { name: 'Nesta página' }).getByRole('link', { name: 'Histórico' }).click();
    await expect(page).toHaveURL(/#/);
    await abrirGaveta(page);
    await page.goBack();
    await expect(page).toHaveURL(fimDoCaminho(detalhe));
    await conferirGavetaFechada(page);
    await abrirGaveta(page);
    await page.goBack();
    await expect(page).toHaveURL(/\/demandas$/);
    await conferirGavetaFechada(page);
    await expect(h1(page)).toHaveText('Demandas');
    await abrirGaveta(page);
    await page.keyboard.press('Escape');
    await conferirGavetaFechada(page);
    // Gaveta fechada: nenhum ouvinte do voltar (GS-09), e a travessia segue a regra da 0.1.13.
    await page.goForward();
    await expect(page).toHaveURL(fimDoCaminho(detalhe));
    await expect(h1(page)).toBeFocused();
    await expect(page.locator('dialog#gaveta-menu')).not.toHaveAttribute('open');
    await page.goBack();
    await expect(page).toHaveURL(/\/demandas$/);
    await expect(h1(page)).toHaveText('Demandas');
    await expect(h1(page)).toBeFocused();
    await expect(botaoMenu(page)).toHaveAttribute('aria-expanded', 'false');
  });
});

test.describe('computador (1280 × 720)', () => {
  test.use({ viewport: COMPUTADOR });

  test('RF-02 e RF-06: no menu lateral, o voltar e o avanço seguem como na 0.4.2 (foco no h1), sem gaveta aberta nem a classe gaveta-aberta', async ({ page }) => {
    const detalhe = await daFilaAoDetalhe(page);
    await page.goBack();
    await expect(page).toHaveURL(/\/demandas$/);
    await expect(h1(page)).toHaveText('Demandas');
    await expect(h1(page)).toBeFocused();
    await expect(page.locator('dialog#gaveta-menu')).not.toHaveAttribute('open');
    await expect(page.locator('html')).not.toHaveClass(/\bgaveta-aberta\b/);
    await page.goForward();
    await expect(page).toHaveURL(fimDoCaminho(detalhe));
    await expect(h1(page)).toBeFocused();
    await expect(page.locator('dialog#gaveta-menu')).not.toHaveAttribute('open');
  });
});

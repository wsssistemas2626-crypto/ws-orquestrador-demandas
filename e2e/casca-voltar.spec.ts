// DEC-DEM-20261214-0021-v1, T04 (R-03; RF-01, RF-02, CA-03.2 e CA-05.2; ADR-41 e ADR-42; RNF-02): em 390 × 844, a gaveta
// fecha em toda volta ou avanço do histórico (caminho, consulta ou fragmento), em até 1 s, com a página rolando, "Menu"
// com aria-expanded="false" e o foco nele; abrir e fechar a gaveta não deixa entrada no histórico. As entradas vêm de
// navegação do próprio app (link da fila, contador de status, "Nesta página"), nunca de page.goto: assim o voltar é o
// do roteador (popstate), e não uma recarga. Só leitura (C-36); o teste do Sair não encerra a sessão.
import type { Page } from '@playwright/test';
import { abrirGaveta, entrarComo, expect, test } from './apoio';
import { AVISO_DO_SAIR, com500, LIMITE_DE_1_S, prenderSaida } from './saida';

test.use({ viewport: { width: 390, height: 844 } });

const gaveta = (page: Page) => page.getByRole('dialog', { name: 'Menu' });
const botaoMenu = (page: Page) => page.getByRole('button', { name: 'Menu', exact: true });
const h1 = (page: Page) => page.locator('main h1');

// Da fila à T05 da primeira demanda da lista, pelo link (entrada do histórico do app). Devolve o caminho da T05. Em
// 390 px a tabela da fila fica oculta e a lista em cartões aparece: o link é o primeiro visível.
async function daFilaAoDetalhe(page: Page): Promise<string> {
  await page.goto('/demandas');
  await expect(h1(page)).toHaveText('Demandas');
  const link = page.locator('main a[href^="/demandas/DEM-"]:visible').first();
  const caminho = (await link.getAttribute('href')) ?? '';
  await link.click();
  await expect(page).toHaveURL(new RegExp(`${caminho}$`));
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

test('CA-01.1: na T05, vinda da fila, o voltar fecha a gaveta e mostra a fila; a página rola; foco em "Menu"', async ({ page }) => {
  await daFilaAoDetalhe(page);
  await abrirGaveta(page);
  await page.goBack();
  await expect(page).toHaveURL(/\/demandas$/);
  await conferirGavetaFechada(page);
  await expect(h1(page)).toHaveText('Demandas');
  await conferirQueRola(page);
});

test('CA-01.2: só a consulta muda (contador de status da fila): o voltar fecha a gaveta', async ({ page }) => {
  await page.goto('/demandas');
  const contador = page.getByRole('group', { name: 'Filtrar por status' }).locator('button[aria-pressed="false"]').first();
  await contador.click();
  await expect(page).toHaveURL(/\/demandas\?.*status=/);
  await abrirGaveta(page);
  await page.goBack();
  await expect(page).toHaveURL(/\/demandas$/);
  await conferirGavetaFechada(page);
});

test('CA-01.3: só o fragmento muda ("Nesta página" da T05): o voltar fecha a gaveta; a página rola', async ({ page }) => {
  await daFilaAoDetalhe(page);
  await page.getByRole('navigation', { name: 'Nesta página' }).getByRole('link', { name: 'Histórico' }).click();
  await expect(page).toHaveURL(/#/);
  await abrirGaveta(page);
  await page.goBack();
  await expect(page).not.toHaveURL(/#/);
  await conferirGavetaFechada(page);
  await conferirQueRola(page);
});

test('CA-01.4 e ADR-42: o avanço até a T05 fecha a gaveta com o foco em "Menu", e não no h1; depois, um item da gaveta volta a mandar o foco ao h1', async ({ page }) => {
  const detalhe = await daFilaAoDetalhe(page);
  await page.goBack();
  await expect(page).toHaveURL(/\/demandas$/);
  await abrirGaveta(page);
  await page.goForward();
  await expect(page).toHaveURL(new RegExp(`${detalhe}$`));
  await conferirGavetaFechada(page);
  await expect(h1(page)).not.toBeFocused();
  await conferirQueRola(page);
  // A reserva foi consumida: o item de outra tela segue a regra da 0.1.13 (CA-02.1).
  await abrirGaveta(page);
  await gaveta(page).getByRole('link', { name: 'Agentes e teto' }).click();
  await expect(page.getByRole('heading', { level: 1, name: 'Agentes e teto de gasto' })).toBeFocused();
});

test('CA-01.5: abrir e fechar a gaveta (Fechar menu, Esc, véu) não deixa entrada no histórico: um voltar leva à fila', async ({ page }) => {
  await daFilaAoDetalhe(page);
  await abrirGaveta(page);
  await gaveta(page).getByRole('button', { name: 'Fechar menu' }).click();
  await abrirGaveta(page);
  await page.keyboard.press('Escape');
  await abrirGaveta(page);
  await page.mouse.click(380, 400);
  await expect(gaveta(page)).toBeHidden();
  await page.goBack();
  await expect(page).toHaveURL(/\/demandas$/);
  await expect(h1(page)).toHaveText('Demandas');
});

test('CA-03.2 e CA-05.2: o voltar fecha a gaveta no "Saindo…"; a falha aparece no banner da tela nova, com o foco em "Menu"', async ({ page }) => {
  await daFilaAoDetalhe(page);
  await abrirGaveta(page);
  const { metodos, soltar } = await prenderSaida(page);
  await gaveta(page).getByRole('button', { name: 'Sair', exact: true }).click();
  await expect(gaveta(page).getByRole('button', { name: 'Saindo…' })).toBeDisabled();
  await page.goBack();
  await expect(page).toHaveURL(/\/demandas$/);
  await conferirGavetaFechada(page);
  soltar(com500());
  await expect(page.getByRole('banner').getByRole('status')).toHaveText(AVISO_DO_SAIR, LIMITE_DE_1_S);
  await expect(botaoMenu(page)).toBeFocused();
  expect((await page.request.get('/api/demandas')).status(), 'a sessão segue valendo').toBe(200);
  expect(metodos).toEqual(['POST']);
});

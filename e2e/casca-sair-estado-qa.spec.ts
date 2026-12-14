// 06-T02-testes do DEC-DEM-20261214-0021-v1 (qa-automacao; B-4, RF-03, GS-01, GS-02, GS-10): o resultado do Sair
// sobrevive às outras formas de fechar a gaveta durante o "Saindo…", além do Esc do e2e do engenheiro
// (casca-sair-estado.spec.ts): "Fechar menu", o véu e um item de outra tela, que fecha a gaveta e troca de tela. Em
// todas, a falha aparece no banner com role="status", com um só aviso na página, o foco não cai no body e a sessão segue
// valendo; com a resposta de sucesso depois da troca de tela, a saída não é cancelada (/entrar e 401 com o cookie antigo).
// O CA-05.2 (fechar a gaveta depois da falha) e o axe do banner em 390 × 844 são da T03.
// A resposta do POST fica presa até o teste soltar (sem espera por tempo).
// Só leitura: entra pela API e abre telas; não cria demanda (C-36), e encerra só a sessão do próprio teste.
import type { Page } from '@playwright/test';
import { abrirGaveta, entrarComo, expect, test } from './apoio';
import { AVISO_DO_SAIR, com500, cookiesDeSessao, deVerdade, LIMITE_DE_1_S, prenderSaida } from './saida';

const CELULAR = { width: 390, height: 844 } as const;
const gaveta = (page: Page) => page.getByRole('dialog', { name: 'Menu' });
const botaoMenu = (page: Page) => page.getByRole('button', { name: 'Menu', exact: true });
const regiaoDoBanner = (page: Page) => page.getByRole('banner').getByRole('status');
const focoNoBody = (page: Page) => page.evaluate(() => document.activeElement === null || document.activeElement === document.body);

// Abre a gaveta na fila, prende o POST de saída e ativa "Sair" da gaveta: o botão fica em "Saindo…".
async function sairPelaGaveta(page: Page) {
  await entrarComo(page, 'cto');
  await page.goto('/demandas');
  await abrirGaveta(page);
  const presa = await prenderSaida(page);
  await gaveta(page).getByRole('button', { name: 'Sair', exact: true }).click();
  await expect(gaveta(page).getByRole('button', { name: 'Saindo…' })).toBeDisabled();
  return presa;
}

async function conferirSessaoViva(page: Page) {
  expect(await cookiesDeSessao(page), 'o cookie de sessão continua no navegador').toHaveLength(1);
  // page.request não passa pela interceptação: é o servidor de verdade, com o cookie do navegador.
  expect((await page.request.get('/api/demandas')).status(), 'a sessão segue valendo').toBe(200);
}

const FECHAMENTOS: ReadonlyArray<readonly [string, (page: Page) => Promise<void>]> = [
  ['"Fechar menu"', (page) => gaveta(page).getByRole('button', { name: 'Fechar menu' }).click()],
  // O véu: à direita da gaveta de 320 px, com a gaveta já parada (abrirGaveta espera a entrada).
  ['o véu', (page) => page.mouse.click(370, 400)],
];

test.describe('celular (390 × 844): outras formas de fechar a gaveta durante o "Saindo…" (B-4)', () => {
  test.use({ viewport: CELULAR });

  for (const [nome, fechar] of FECHAMENTOS) {
    test(`fechar por ${nome}: a falha vem no banner com role="status", um só aviso, foco em "Menu", sessão viva`, async ({ page }) => {
      const { metodos, soltar } = await sairPelaGaveta(page);
      await fechar(page);
      await expect(gaveta(page)).toBeHidden(LIMITE_DE_1_S);
      await expect(botaoMenu(page)).toBeFocused();
      await expect(regiaoDoBanner(page)).toHaveText('Saindo…');
      soltar(com500());
      await expect(regiaoDoBanner(page)).toHaveText(AVISO_DO_SAIR, LIMITE_DE_1_S);
      await expect(page.getByText(AVISO_DO_SAIR)).toHaveCount(1);
      await expect(botaoMenu(page)).toBeFocused();
      await expect(page).toHaveURL(/\/demandas$/);
      await conferirSessaoViva(page);
      expect(metodos).toEqual(['POST']);
    });
  }

  test('item de outra tela no "Saindo…": a gaveta fecha, a tela muda, e a falha chega ao banner da tela nova sem tirar o foco do h1', async ({ page }) => {
    const { metodos, soltar } = await sairPelaGaveta(page);
    await gaveta(page).getByRole('link', { name: 'Nova demanda' }).click();
    await expect(page).toHaveURL(/\/demandas\/nova$/);
    await expect(gaveta(page)).toBeHidden();
    await expect(page.locator('main h1')).toBeFocused();
    await expect(regiaoDoBanner(page)).toHaveText('Saindo…');
    soltar(com500());
    await expect(regiaoDoBanner(page)).toHaveText(AVISO_DO_SAIR, LIMITE_DE_1_S);
    await expect(page.getByText(AVISO_DO_SAIR)).toHaveCount(1);
    await expect(page.locator('main h1')).toBeFocused();
    expect(await focoNoBody(page), 'o foco não cai no body').toBe(false);
    await expect(page).toHaveURL(/\/demandas\/nova$/);
    await conferirSessaoViva(page);
    expect(metodos).toEqual(['POST']);
  });

  test('item de outra tela no "Saindo…" e resposta de sucesso: a troca de tela não cancela a saída; /entrar e 401 com o cookie antigo (GS-01)', async ({ page }) => {
    const { metodos, soltar } = await sairPelaGaveta(page);
    await gaveta(page).getByRole('link', { name: 'Nova demanda' }).click();
    await expect(page).toHaveURL(/\/demandas\/nova$/);
    await expect(regiaoDoBanner(page)).toHaveText('Saindo…');
    const antes = await page.context().cookies();
    expect(await cookiesDeSessao(page), 'cookie de sessão antes de soltar').toHaveLength(1);
    soltar(deVerdade);
    await expect(page).toHaveURL(/\/entrar$/);
    await expect(page.getByRole('heading', { level: 1, name: 'Entrar' })).toBeVisible();
    await page.context().addCookies(antes);
    expect((await page.request.get('/api/demandas')).status(), 'cookie antigo depois de sair').toBe(401);
    expect(metodos).toEqual(['POST']);
  });
});

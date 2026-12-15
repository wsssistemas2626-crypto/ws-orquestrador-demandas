// DEC-DEM-20261214-0021-v1, T02 (B-4; RF-03; ADR-43 e ADR-44; GS-01, GS-02, GS-10): o estado do Sair é da casca.
// Fechar a gaveta durante o "Saindo…" não descarta o resultado: a falha aparece no banner, com role="status", o foco
// fica onde estava ("Menu") e a sessão segue valendo; o sucesso, com a gaveta fechada, vai a /entrar. Um clique a mais
// durante o "Saindo…" não gera segundo POST. A resposta do POST fica presa até o teste soltar (sem espera por tempo).
// Só leitura: entra pela API e abre telas; não cria demanda (C-36), e encerra só a sessão do próprio teste.
import type { Page } from '@playwright/test';
import { abrirGaveta, entrarComo, expect, test } from './apoio';
import { AVISO_DO_SAIR, com500, cookiesDeSessao, deVerdade, LIMITE_DE_1_S, prenderSaida } from './saida';

const CELULAR = { width: 390, height: 844 } as const;
const COMPUTADOR = { width: 1280, height: 720 } as const;
const gaveta = (page: Page) => page.getByRole('dialog', { name: 'Menu' });
const botaoMenu = (page: Page) => page.getByRole('button', { name: 'Menu', exact: true });
const regiaoDoBanner = (page: Page) => page.getByRole('banner').getByRole('status');

async function sairPelaGavetaEFecharComEsc(page: Page) {
  await entrarComo(page, 'cto');
  await page.goto('/demandas');
  await abrirGaveta(page);
  const presa = await prenderSaida(page);
  await gaveta(page).getByRole('button', { name: 'Sair', exact: true }).click();
  await expect(gaveta(page).getByRole('button', { name: 'Saindo…' })).toBeDisabled();
  await page.keyboard.press('Escape');
  await expect(gaveta(page)).toBeHidden(LIMITE_DE_1_S);
  await expect(botaoMenu(page)).toBeFocused();
  // A linha "Saindo…" da barra (03, 3.1), na região que nasceu no clique.
  await expect(regiaoDoBanner(page)).toHaveText('Saindo…');
  return presa;
}

test.describe('celular (390 × 844)', () => {
  test.use({ viewport: CELULAR });

  test('CA-03.1, CA-03.5 e CA-03.6: a falha depois de fechar a gaveta aparece no banner com role="status"; foco em "Menu"; sessão viva', async ({ page }) => {
    const { metodos, soltar } = await sairPelaGavetaEFecharComEsc(page);
    soltar(com500());
    await expect(regiaoDoBanner(page)).toHaveText(AVISO_DO_SAIR, LIMITE_DE_1_S);
    await expect(page.getByText(AVISO_DO_SAIR)).toHaveCount(1);
    await expect(botaoMenu(page)).toBeFocused();
    await expect(page).toHaveURL(/\/demandas$/);
    expect(await cookiesDeSessao(page)).toHaveLength(1);
    expect((await page.request.get('/api/demandas')).status(), 'a sessão segue valendo').toBe(200);
    expect(metodos).toEqual(['POST']);
  });

  test('CA-03.4: com a gaveta fechada, o sucesso leva a /entrar e o cookie antigo recebe 401', async ({ page }) => {
    const { soltar } = await sairPelaGavetaEFecharComEsc(page);
    const antes = await page.context().cookies();
    expect(await cookiesDeSessao(page), 'cookie de sessão antes de soltar').toHaveLength(1);
    soltar(deVerdade);
    await expect(page).toHaveURL(/\/entrar$/);
    await page.context().addCookies(antes);
    expect((await page.request.get('/api/demandas')).status(), 'cookie antigo depois de sair').toBe(401);
  });

  test('CA-03.3 e GS-10: reaberta no "Saindo…", a gaveta mostra o botão desabilitado; clicar não gera POST; a falha chega à gaveta com o foco no botão (CA-05.1)', async ({ page }) => {
    const { metodos, soltar } = await sairPelaGavetaEFecharComEsc(page);
    await abrirGaveta(page);
    const botao = gaveta(page).getByRole('button', { name: 'Saindo…' });
    await expect(botao).toBeDisabled();
    await botao.click({ force: true });
    soltar(com500());
    const deNovo = gaveta(page).getByRole('button', { name: 'Tentar sair de novo', exact: true });
    await expect(deNovo).toBeFocused(LIMITE_DE_1_S);
    await expect(gaveta(page).getByRole('status')).toHaveText(AVISO_DO_SAIR);
    await expect(page.getByText(AVISO_DO_SAIR)).toHaveCount(1);
    expect(metodos).toEqual(['POST']);
  });
});

test.describe('computador (1280 × 720)', () => {
  test.use({ viewport: COMPUTADOR });

  test('GS-10: duplo clique em "Sair" faz um POST só; a falha vem no banner com o foco em "Tentar sair de novo"', async ({ page }) => {
    await entrarComo(page, 'cto');
    await page.goto('/demandas');
    const { metodos, soltar } = await prenderSaida(page);
    await page.getByRole('banner').getByRole('button', { name: 'Sair', exact: true }).dblclick();
    await expect(page.getByRole('banner').getByRole('button', { name: 'Saindo…' })).toBeDisabled();
    soltar(com500());
    await expect(regiaoDoBanner(page)).toHaveText(AVISO_DO_SAIR, LIMITE_DE_1_S);
    await expect(page.getByRole('banner').getByRole('button', { name: 'Tentar sair de novo', exact: true })).toBeFocused();
    expect(metodos).toEqual(['POST']);
  });
});

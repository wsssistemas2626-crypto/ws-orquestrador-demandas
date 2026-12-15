// DEC-DEM-20261130-0020-v1, 04-regressao, ORQ-06: o "Sair" que falha não finge que saiu. Na casca (1280 × 720) e na
// gaveta (390 × 844), com o POST /api/auth/sign-out respondendo 429, 500 ou sem rede (interceptado no navegador: nada
// chega ao servidor), a tela fica onde está, avisa com role="status" que a sessão pode continuar aberta, põe o foco em
// "Tentar sair de novo" e a sessão segue valendo na API. Com a resposta de volta ao normal, a nova tentativa, pelo
// teclado, encerra a sessão e vai a /entrar. Na 0.4.1, o `finally` do BotaoSair levava a /entrar nos três casos. O
// caminho feliz direto está em casca.spec.ts (CA-03.5 e CV-16).
// Só leitura: entra pela API e abre telas; não cria demanda nem versão (C-36), e encerra só a sessão do próprio teste.
// Sem espera por tempo: a resposta interceptada fica presa até o teste conferir o "Saindo…".
import type { Locator, Page, Route } from '@playwright/test';
import { abrirGaveta, entrarComo, expect, semViolacoes, test } from './apoio';

const CELULAR = { width: 390, height: 844 } as const;
const COMPUTADOR = { width: 1280, height: 720 } as const;
const ROTA_DE_SAIDA = '**/api/auth/sign-out';
// O texto da 03 do DEC-DEM-20261214-0021-v1 (8.1, T-03), por extenso: o teste falha se ele mudar sem querer.
const AVISO = 'Não foi possível sair. Sua sessão pode continuar aberta. Tente de novo pelo menu.';

const responder = (status: number, message: string) => (rota: Route) =>
  rota.fulfill({ status, contentType: 'application/json', body: JSON.stringify({ message }) });

const FALHAS: ReadonlyArray<readonly [string, (rota: Route) => Promise<void>]> = [
  ['429 do limite', responder(429, 'Too many requests. Please try again later.')],
  ['500 do servidor', responder(500, 'Erro ficticio do servidor.')],
  ['rede fora', (rota) => rota.abort('failed')],
];

const cookiesDeSessao = async (page: Page) => (await page.context().cookies()).filter((c) => /session_token$/.test(c.name));

// O estado depois de uma falha: aviso anunciado, botão novo com o foco, a mesma tela e a sessão viva no servidor.
async function conferirFalha(page: Page, area: Locator): Promise<void> {
  const aviso = area.getByRole('status');
  await expect(aviso).toHaveCount(1);
  await expect(aviso).toHaveText(AVISO);
  await expect(aviso).toBeVisible();
  await expect(page.getByText(AVISO)).toHaveCount(1);
  const deNovo = area.getByRole('button', { name: 'Tentar sair de novo', exact: true });
  await expect(deNovo).toBeEnabled();
  await expect(deNovo).toBeFocused();
  await expect(area.getByRole('button', { name: 'Sair', exact: true })).toHaveCount(0);
  await expect(page).toHaveURL(/\/demandas$/);
  await expect(page.locator('main h1')).toHaveText('Demandas');
  expect(await cookiesDeSessao(page), 'o cookie de sessão continua no navegador').toHaveLength(1);
  // page.request não passa pela interceptação: é o servidor de verdade, com o cookie do navegador.
  expect((await page.request.get('/api/demandas')).status(), 'a sessão segue valendo na API').toBe(200);
}

async function sairComFalha(page: Page, area: Locator, falha: (rota: Route) => Promise<void>, rotulo: string): Promise<void> {
  const antes = await page.context().cookies();
  expect(await cookiesDeSessao(page), 'cookie de sessão antes de sair').toHaveLength(1);

  const metodos: string[] = [];
  let liberar: () => void = () => undefined;
  const preso = new Promise<void>((resolver) => (liberar = resolver));
  await page.route(ROTA_DE_SAIDA, async (rota) => {
    metodos.push(rota.request().method());
    await preso;
    await falha(rota);
  });

  await expect(area.getByRole('status')).toHaveCount(0);
  await area.getByRole('button', { name: 'Sair', exact: true }).click();
  // Enquanto a resposta não volta: "Saindo…", desabilitado, sem aviso e sem sair da tela.
  await expect(area.getByRole('button', { name: 'Saindo…' })).toBeDisabled();
  await expect(area.getByText(AVISO)).toHaveCount(0);
  liberar();

  await conferirFalha(page, area);
  expect(metodos).toEqual(['POST']);
  await semViolacoes(page, rotulo);

  // O aviso e o botão ficam dentro da área (menu lateral de 248 px ou gaveta), sem corte lateral.
  const caixaDaArea = await area.boundingBox();
  for (const elemento of [area.getByRole('status'), area.getByRole('button', { name: 'Tentar sair de novo' })]) {
    const caixa = await elemento.boundingBox();
    expect(caixa?.x ?? -1).toBeGreaterThanOrEqual(caixaDaArea?.x ?? 0);
    expect((caixa?.x ?? 0) + (caixa?.width ?? Number.POSITIVE_INFINITY)).toBeLessThanOrEqual((caixaDaArea?.x ?? 0) + (caixaDaArea?.width ?? 0));
  }

  // Segunda falha seguida, pelo teclado: mais um POST, o mesmo aviso e o foco de volta ao botão.
  await page.keyboard.press('Enter');
  await expect.poll(() => metodos.length).toBe(2);
  await conferirFalha(page, area);
  expect(metodos).toEqual(['POST', 'POST']);

  // Sem a interceptação, a nova tentativa chega ao servidor: /entrar, e o cookie antigo não vale mais.
  await page.unroute(ROTA_DE_SAIDA);
  const resposta = page.waitForResponse((r) => new URL(r.url()).pathname === '/api/auth/sign-out');
  await page.keyboard.press('Enter');
  expect((await resposta).status()).toBe(200);
  await expect(page).toHaveURL(/\/entrar$/);
  await expect(page.getByRole('heading', { level: 1, name: 'Entrar' })).toBeVisible();
  await page.context().addCookies(antes);
  expect((await page.request.get('/api/demandas')).status(), 'cookie antigo depois de sair').toBe(401);
}

test.describe('Sair com falha na casca (1280 × 720)', () => {
  test.use({ viewport: COMPUTADOR });

  for (const [nome, falha] of FALHAS) {
    test(`ORQ-06: ${nome}: fica na tela, avisa, foca "Tentar sair de novo", sessão viva; depois sai`, async ({ page }) => {
      await entrarComo(page, 'cto');
      await page.goto('/demandas');
      await sairComFalha(page, page.getByRole('banner'), falha, `casca com o aviso do Sair (${nome})`);
    });
  }
});

test.describe('Sair com falha na gaveta (390 × 844)', () => {
  test.use({ viewport: CELULAR });

  for (const [nome, falha] of FALHAS) {
    test(`ORQ-06: ${nome}: a gaveta fica aberta, avisa, foca "Tentar sair de novo", sessão viva; depois sai`, async ({ page }) => {
      await entrarComo(page, 'cto');
      await page.goto('/demandas');
      await abrirGaveta(page);
      await sairComFalha(page, page.getByRole('dialog', { name: 'Menu' }), falha, `gaveta com o aviso do Sair (${nome})`);
    });
  }
});

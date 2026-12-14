// Apoio dos e2e do Sair da 0.5.0 (DEC-DEM-20261214-0021-v1): a rota de saída presa até o teste soltar, com a contagem
// dos pedidos. Enquanto presa, nada chega ao servidor; `deVerdade` deixa o pedido seguir ao servidor de verdade.
import type { Cookie, Page, Route } from '@playwright/test';

export const ROTA_DE_SAIDA = '**/api/auth/sign-out';
// O texto da 03 (8.1, T-03), por extenso: o teste falha se ele mudar sem querer.
export const AVISO_DO_SAIR = 'Não foi possível sair. Sua sessão pode continuar aberta. Tente de novo pelo menu.';
// RNF-02: o aviso e o fechamento da gaveta em até 1 s.
export const LIMITE_DE_1_S = { timeout: 1_000 } as const;

export type Resposta = (rota: Route) => Promise<void>;
export const com500 =
  (corpo = 'Erro ficticio do servidor.'): Resposta =>
  (rota) =>
    rota.fulfill({ status: 500, contentType: 'application/json', body: JSON.stringify({ message: corpo }) });
export const deVerdade: Resposta = (rota) => rota.continue();

export async function prenderSaida(page: Page): Promise<{ metodos: string[]; soltar: (r: Resposta) => void }> {
  const metodos: string[] = [];
  let soltar: (r: Resposta) => void = () => undefined;
  const escolhida = new Promise<Resposta>((resolver) => (soltar = resolver));
  await page.route(ROTA_DE_SAIDA, async (rota) => {
    metodos.push(rota.request().method());
    await (await escolhida)(rota);
  });
  return { metodos, soltar };
}

export const cookiesDeSessao = async (page: Page): Promise<Cookie[]> =>
  (await page.context().cookies()).filter((c) => /session_token$/.test(c.name));

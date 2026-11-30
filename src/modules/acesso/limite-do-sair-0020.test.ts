// DEC-DEM-20261130-0020-v1, 03-correcao, ORQ-06: o "Sair" não recebe 429 pelo limite global por IP (10 por minuto). O
// /sign-out tem regra própria folgada (60 por minuto por IP), com teto; o /sign-in/email continua em 10 por minuto, e os
// demais caminhos seguem na regra global. O contador do Better Auth é por IP e caminho. Better Auth e Postgres reais
// (Testcontainers); cada caso com IP fictício próprio (faixa de documentação 198.51.100.0/24). Dados fictícios.
import type { BetterAuthOptions } from 'better-auth';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { CONFIG_TESTE, criarContaDeTeste } from '../../../test/auth';
import { novoBanco, type BancoDeTeste } from '../../../test/banco';
import { substituirDestinoDoLog } from '../../lib/log';
import { criarAuth, type Auth } from './auth';

let b: BancoDeTeste;
let auth: Auth;
beforeAll(async () => {
  substituirDestinoDoLog({ write: () => undefined });
  b = await novoBanco();
  auth = criarAuth({ db: b.db, config: CONFIG_TESTE });
});
afterAll(async () => {
  substituirDestinoDoLog(null);
  await b.fechar();
});

const post = (caminho: string, corpo: unknown, ip: string, cookie?: string) =>
  auth.handler(
    new Request(`${CONFIG_TESTE.urlBase}/api/auth${caminho}`, {
      method: 'POST',
      headers: { 'content-type': 'application/json', origin: CONFIG_TESTE.urlBase, 'x-real-ip': ip, ...(cookie ? { cookie } : {}) },
      body: JSON.stringify(corpo),
    }),
  );
const cookieDe = (r: Response) =>
  r.headers
    .getSetCookie()
    .map((s) => s.split(';')[0])
    .join('; ');

describe('ORQ-06: o limite por IP do Better Auth', () => {
  it('a configuração: global 10 por minuto; regra própria só para /sign-in/email (10) e /sign-out (60)', () => {
    const opcoes: BetterAuthOptions = auth.options;
    expect(opcoes.rateLimit).toEqual({
      enabled: true,
      window: 60,
      max: 10,
      storage: 'memory',
      customRules: { '/sign-in/email': { window: 60, max: 10 }, '/sign-out': { window: 60, max: 60 } },
    });
  });

  it('/sign-out: 60 saídas do mesmo IP no minuto sem nenhum 429 (a primeira encerra a sessão); a 61ª é 429 (o teto existe)', async () => {
    const ip = '198.51.100.230';
    const c = await criarContaDeTeste(auth, { papel: 'cto' });
    const login = await post('/sign-in/email', { email: c.email, password: c.senha }, ip);
    expect(login.status).toBe(200);
    const cookie = cookieDe(login);

    const primeira = await post('/sign-out', {}, ip, cookie);
    expect(primeira.status).toBe(200);
    const status: number[] = [primeira.status];
    for (let i = 1; i < 60; i++) status.push((await post('/sign-out', {}, ip, cookie)).status);
    expect(status).toHaveLength(60);
    expect(status.filter((s) => s === 429)).toEqual([]);
    // A 11ª, que na 0.4.1 era 429, passa.
    expect(status[10]).not.toBe(429);

    expect((await post('/sign-out', {}, ip, cookie)).status).toBe(429);
    // O balde é por IP: outro IP sai na hora.
    expect((await post('/sign-out', {}, '198.51.100.231', cookie)).status).not.toBe(429);
  });

  it('/sign-in/email não afrouxou: 10 por minuto por IP, a 11ª é 429 mesmo com a senha certa', async () => {
    const ip = '198.51.100.232';
    const c = await criarContaDeTeste(auth, { papel: 'cto' });
    for (let i = 0; i < 10; i++) expect((await post('/sign-in/email', { email: c.email, password: 'senha-ficticia-errada-0000' }, ip)).status).toBe(401);
    expect((await post('/sign-in/email', { email: c.email, password: c.senha }, ip)).status).toBe(429);
  });

  it('as saídas não gastam o balde do login do mesmo IP, nem o login gasta o das saídas', async () => {
    const ip = '198.51.100.233';
    const c = await criarContaDeTeste(auth, { papel: 'cto' });
    for (let i = 0; i < 20; i++) expect((await post('/sign-out', {}, ip)).status).not.toBe(429);
    // Depois de 20 saídas, o login ainda tem as 10 tentativas dele, e só elas.
    for (let i = 0; i < 10; i++) expect((await post('/sign-in/email', { email: c.email, password: 'senha-ficticia-errada-0000' }, ip)).status).toBe(401);
    expect((await post('/sign-in/email', { email: c.email, password: c.senha }, ip)).status).toBe(429);
    expect((await post('/sign-out', {}, ip)).status).not.toBe(429);
  });

  it('os demais caminhos seguem na regra global: a 11ª chamada do mesmo IP no minuto é 429', async () => {
    const ip = '198.51.100.234';
    const status: number[] = [];
    for (let i = 0; i < 11; i++) status.push((await post('/update-user', { name: 'Pessoa Ficticia' }, ip)).status);
    expect(status.slice(0, 10).filter((s) => s === 429)).toEqual([]);
    expect(status[10]).toBe(429);
  });
});

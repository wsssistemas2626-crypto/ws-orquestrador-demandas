// DEC-DEM-20261214-0021-v1, T05 (ORQ-25; RF-07, RF-08; GS-12 a GS-15): cada texto revisto é o da própria entrega da
// ux-ui-design, por igualdade exata, lido do arquivo da entrega (03, seções 8.1 e 8.2); o inventário da seção 7 é
// fechado (T-01 a T-13); e o que os textos não podem afrouxar fica fixado: os 409 sem id nem nome e em minúscula, o 429
// num ramo só e sem prometer menos que o bloqueio real, e o alcance do C-28.
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { MENSAGENS_2FA, MENSAGENS_ENTRAR, mensagemDoErro, type EtapaDoAuth } from '../lib/auth-cliente';
import { MENSAGENS_DECISAO } from '../modules/pacotes-decisao/decidir';
import { MENSAGENS_PEDIDO } from '../modules/pedido-construcao/gerar';
import { TEXTOS_SAIR } from './casca/sair';
import { TEXTOS_DEMANDA } from './dados-da-demanda';
import { TEXTOS_ETAPAS_INDISPONIVEIS } from './dados-das-etapas';
import { MENSAGENS_PEDIDO_DO_SERVIDOR, orientacaoDoPedido, TEXTOS_PEDIDO } from './dados-do-pedido';

const entrega = readFileSync(new URL('../../docs/construcao/DEC-DEM-20261214-0021-v1/03-ux-ui-design.md', import.meta.url), 'utf8');
const trecho = (de: string, ate: string) => entrega.slice(entrega.indexOf(de), entrega.indexOf(ate));
const SECAO_7 = trecho('### 7.', '### 8.');
const SECAO_8 = trecho('#### 8.1', '#### 8.3');
const celulas = (linha: string) => linha.split('|').slice(1, -1).map((c) => c.trim());
const linhasDaTabela = (s: string) => s.split('\n').filter((l) => /^\| T-\d{2} \|/.test(l));
// O nome do objeto aceita dígito depois da primeira letra (MENSAGENS_2FA).
const constanteDa = (linha: string) => /^`([A-Z][A-Z0-9_]*\.[A-Za-z]+)`$/.exec(celulas(linha)[1] ?? '')?.[1];
function textoDa(constante: string): string | undefined {
  const linha = linhasDaTabela(SECAO_8).find((l) => constanteDa(l) === constante);
  const ultima = linha ? celulas(linha).at(-1) : undefined;
  return ultima ? ultima.slice(ultima.indexOf('"') + 1, ultima.lastIndexOf('"')) : undefined;
}

// O valor de cada constante da 8.1 e da 8.2 no código. ORIENTACAO não é exportada: sai pela orientacaoDoPedido, com um
// erro só no campo da linha (a primeira linha da lista é a do campo).
const NO_CODIGO: Readonly<Record<string, string | undefined>> = {
  'MENSAGENS_DECISAO.aguardaConfirmacao': MENSAGENS_DECISAO.aguardaConfirmacao,
  'MENSAGENS_PEDIDO.aguardaConfirmacao': MENSAGENS_PEDIDO.aguardaConfirmacao,
  'TEXTOS_SAIR.sair': TEXTOS_SAIR.sair,
  'TEXTOS_SAIR.saindo': TEXTOS_SAIR.saindo,
  'TEXTOS_SAIR.falhou': TEXTOS_SAIR.falhou,
  'TEXTOS_SAIR.deNovo': TEXTOS_SAIR.deNovo,
  'TEXTOS_SAIR.fecharAviso': TEXTOS_SAIR.fecharAviso,
  'TEXTOS_ETAPAS_INDISPONIVEIS.barra': TEXTOS_ETAPAS_INDISPONIVEIS.barra,
  'TEXTOS_ETAPAS_INDISPONIVEIS.acao': TEXTOS_ETAPAS_INDISPONIVEIS.acao,
  'TEXTOS_ETAPAS_INDISPONIVEIS.detalhe': TEXTOS_ETAPAS_INDISPONIVEIS.detalhe,
  'MENSAGENS_DECISAO.demandaFinal': MENSAGENS_DECISAO.demandaFinal,
  'MENSAGENS_PEDIDO.demandaFinal': MENSAGENS_PEDIDO.demandaFinal,
  'MENSAGENS_DECISAO.desatualizado': MENSAGENS_DECISAO.desatualizado,
  'MENSAGENS_PEDIDO.desatualizado': MENSAGENS_PEDIDO.desatualizado,
  'TEXTOS_DEMANDA.dicaNome': TEXTOS_DEMANDA.dicaNome,
  'TEXTOS_DEMANDA.avisoMinimizacao': TEXTOS_DEMANDA.avisoMinimizacao,
  'MENSAGENS_ENTRAR.muitasTentativas': MENSAGENS_ENTRAR.muitasTentativas,
  'MENSAGENS_2FA.naoCopiou': MENSAGENS_2FA.naoCopiou,
  'TEXTOS_PEDIDO.avisoDadoPessoal': TEXTOS_PEDIDO.avisoDadoPessoal,
  'TEXTOS_PEDIDO.confirmacao': TEXTOS_PEDIDO.confirmacao,
  'TEXTOS_PEDIDO.semConfirmacao': TEXTOS_PEDIDO.semConfirmacao,
  'MENSAGENS_PEDIDO.semConfirmacao': MENSAGENS_PEDIDO.semConfirmacao,
  'MENSAGENS_PEDIDO_DO_SERVIDOR.semConfirmacao': MENSAGENS_PEDIDO_DO_SERVIDOR.semConfirmacao,
  'ORIENTACAO.nome': orientacaoDoPedido(['demanda.titulo: nome'])[0],
  'ORIENTACAO.demanda': orientacaoDoPedido(['demanda.titulo: e-mail'])[0],
  'ORIENTACAO.esp': orientacaoDoPedido(['especificacao.conteudo: e-mail'])[0],
  'ORIENTACAO.risco': orientacaoDoPedido(['risco.conteudo: e-mail'])[0],
  'ORIENTACAO.decisao': orientacaoDoPedido(['decisao.opcaoEscolhida: e-mail'])[0],
  'TEXTOS_PEDIDO.orientacao': TEXTOS_PEDIDO.orientacao,
};

describe('03, seção 7: o inventário é fechado (CA-07.1)', () => {
  it('T-01 a T-13, cada um uma vez, na ordem, com as seis colunas preenchidas', () => {
    const linhas = linhasDaTabela(SECAO_7);
    expect(linhas.map((l) => celulas(l)[0])).toEqual(Array.from({ length: 13 }, (_, i) => `T-${String(i + 1).padStart(2, '0')}`));
    for (const l of linhas) expect(celulas(l).filter((c) => c.length > 0), celulas(l)[0]).toHaveLength(6);
  });
});

describe('03, seções 8.1 e 8.2: o texto no código é o da entrega (CA-08.1)', () => {
  it('a tabela foi achada, e este teste cobre exatamente as 29 linhas dela', () => {
    const constantes = linhasDaTabela(SECAO_8).map(constanteDa);
    expect(constantes).toHaveLength(29);
    expect([...constantes].sort()).toEqual(Object.keys(NO_CODIGO).sort());
  });

  it.each(Object.entries(NO_CODIGO))('%s', (constante, valor) => {
    const texto = textoDa(constante);
    expect(texto, `${constante} na 03`).toBeTruthy();
    expect(valor).toBe(texto);
  });

  it('RN-08: as duas cópias do 422 sem a confirmação são iguais', () => {
    expect(MENSAGENS_PEDIDO_DO_SERVIDOR.semConfirmacao).toBe(MENSAGENS_PEDIDO.semConfirmacao);
  });
});

describe('GS-12 e CA-08.4: os 409 revistos', () => {
  const DO_409: Readonly<Record<string, string>> = {
    'MENSAGENS_DECISAO.aguardaConfirmacao': MENSAGENS_DECISAO.aguardaConfirmacao,
    'MENSAGENS_PEDIDO.aguardaConfirmacao': MENSAGENS_PEDIDO.aguardaConfirmacao,
    'MENSAGENS_DECISAO.demandaFinal': MENSAGENS_DECISAO.demandaFinal,
    'MENSAGENS_PEDIDO.demandaFinal': MENSAGENS_PEDIDO.demandaFinal,
    'MENSAGENS_DECISAO.desatualizado': MENSAGENS_DECISAO.desatualizado,
    'MENSAGENS_PEDIDO.desatualizado': MENSAGENS_PEDIDO.desatualizado,
  };

  it.each(Object.entries(DO_409))('%s: texto fixo, sem id nem nome, em minúscula', (_constante, texto) => {
    expect(typeof texto).toBe('string');
    expect(texto).not.toMatch(/DE[CM]-/);
    expect(texto).not.toMatch(/Ficticia|Fictícia/);
    expect(texto).toMatch(/^[a-zà-ú]/);
  });
});

describe('GS-13: o 429 num ramo só', () => {
  const ETAPAS: readonly EtapaDoAuth[] = ['senha', 'codigo', 'recuperacao', 'ativar', 'verificarAtivacao'];

  it('em toda etapa, com e sem code, sempre o mesmo texto (não separa o limite por IP do bloqueio por conta)', () => {
    for (const etapa of ETAPAS)
      for (const code of [undefined, 'VERIFICACAO_BLOQUEADA', 'TOO_MANY_REQUESTS', 'qualquer-coisa'])
        expect(mensagemDoErro(etapa, code === undefined ? { status: 429 } : { status: 429, code }), `${etapa} ${code}`).toEqual({
          mensagem: MENSAGENS_ENTRAR.muitasTentativas,
          expirou: false,
        });
  });

  it('o texto não promete espera menor que o bloqueio de 15 minutos', () => {
    expect(MENSAGENS_ENTRAR.muitasTentativas).toContain('até 15 minutos');
    expect(MENSAGENS_ENTRAR.muitasTentativas).not.toMatch(/um minuto|1 minuto|segundos/);
  });
});

describe('GS-15: o alcance do C-28 não encolhe', () => {
  const C28: Readonly<Record<string, string>> = {
    avisoDadoPessoal: TEXTOS_PEDIDO.avisoDadoPessoal,
    confirmacao: TEXTOS_PEDIDO.confirmacao,
    semConfirmacaoDoServidor: MENSAGENS_PEDIDO.semConfirmacao,
    semConfirmacaoDaTela: MENSAGENS_PEDIDO_DO_SERVIDOR.semConfirmacao,
  };

  it.each(Object.entries(C28))('%s cita nome, e-mail, telefone e CPF, sem CNPJ', (_nome, texto) => {
    for (const tipo of ['nome', 'e-mail', 'telefone', 'CPF']) expect(texto).toContain(tipo);
    expect(texto).not.toContain('CNPJ');
  });

  it('o aviso vale para qualquer pessoa ou o cliente; a confirmação e o 422, para ninguém', () => {
    expect(C28.avisoDadoPessoal).toContain('de qualquer pessoa ou do cliente');
    for (const t of [C28.confirmacao, C28.semConfirmacaoDoServidor, C28.semConfirmacaoDaTela]) expect(t).toContain('de ninguém');
  });
});

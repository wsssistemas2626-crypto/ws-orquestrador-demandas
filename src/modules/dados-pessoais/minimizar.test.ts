// Minimização do texto que vai ao provedor de IA (RF-20, C-23): e-mail, telefone, CPF e CNPJ viram marcadores, e as
// linhas de cabeçalho de e-mail encaminhado saem inteiras. Sem banco; só valores fictícios.
import { describe, expect, it } from 'vitest';
import { SENTINELAS } from '../../../test/sentinelas';
import { DETECTORES, encontrarDadosPessoais, type TipoDadoPessoal } from './detectores';
import {
  CABECALHOS_DE_EMAIL,
  MARCADOR_NOME,
  MARCADORES,
  PARTICULAS_DO_NOME,
  haFronteira,
  minimizar,
  minimizarValor,
  partesDoNome,
  temNome,
} from './minimizar';

const TIPOS: TipoDadoPessoal[] = ['e-mail', 'telefone', 'CPF', 'CNPJ'];

describe('minimizar: dado pessoal vira marcador', () => {
  it('CA-20.1: e-mail, telefone e CPF fictícios viram marcadores', () => {
    const s = minimizar('Fale com contato@exemplo.test ou (11) 90000-0000, CPF 123.456.789-09, CNPJ 12.345.678/0001-90.');
    for (const v of ['contato@exemplo.test', '90000-0000', '123.456.789-09', '12.345.678/0001-90']) expect(s).not.toContain(v);
    expect(s).toContain('[e-mail removido]');
    expect(s).toContain('[CNPJ removido]');
  });

  it('os quatro marcadores são os do plano', () => {
    expect(MARCADORES).toEqual({
      'e-mail': '[e-mail removido]',
      telefone: '[telefone removido]',
      CPF: '[CPF removido]',
      CNPJ: '[CNPJ removido]',
    });
  });

  it.each([
    ['contato@exemplo.test', '[e-mail removido]'],
    ['pessoa.ficticia+demanda@sub.exemplo.test', '[e-mail removido]'],
    ['(11) 90000-0000', '[telefone removido]'],
    ['11 90000-0000', '[telefone removido]'],
    ['+55 11 90000-0000', '[telefone removido]'],
    ['(11) 3000-0000', '[telefone removido]'],
    ['123.456.789-09', '[CPF removido]'],
    ['12345678909', '[CPF removido]'],
    ['12.345.678/0001-90', '[CNPJ removido]'],
    ['12345678000190', '[CNPJ removido]'],
  ])('%s vira %s, e o resto do texto fica', (valor, marcador) => {
    expect(minimizar(`Antes ${valor} depois.`)).toBe(`Antes ${marcador} depois.`);
  });

  it('todas as ocorrências, não só a primeira', () => {
    const s = minimizar('a@exemplo.test, b@exemplo.test e c@exemplo.test; (11) 90000-0000 e (21) 90000-0001');
    expect(s).toBe('[e-mail removido], [e-mail removido] e [e-mail removido]; [telefone removido] e [telefone removido]');
  });

  it('nada dos quatro tipos sobra no resultado, pelos próprios detectores', () => {
    const s = minimizar(
      `Contato ${SENTINELAS.email}, ${SENTINELAS.telefone}, 123.456.789-09, 12345678909, 12.345.678/0001-90 e 12345678000190.`,
    );
    expect(encontrarDadosPessoais(s, TIPOS)).toEqual([]);
  });

  it('texto sem dado pessoal passa igual, ids do sistema inclusive', () => {
    const t = 'Corrigir o importador do ERP. DEM-20261022-0042, ESP-DEM-20261022-0042-v2, em 2026-10-22, versão 16.3.8.';
    expect(minimizar(t)).toBe(t);
  });

  it('é idempotente, e chamar de novo dá o mesmo resultado (os detectores globais não guardam estado)', () => {
    const t = 'Fale com contato@exemplo.test ou (11) 90000-0000.';
    const uma = minimizar(t);
    expect(minimizar(t)).toBe(uma);
    expect(minimizar(uma)).toBe(uma);
    for (const tipo of TIPOS) expect(DETECTORES[tipo].lastIndex).toBe(0);
  });

  it('texto vazio continua vazio', () => {
    expect(minimizar('')).toBe('');
  });
});

// M-a e B-2 da revisão do 0011 (DEC-DEM-20261104-0012-v1): o e-mail é trocado em tempo linear e, com acento no usuário,
// vira um marcador só. Só valores fictícios, no domínio reservado exemplo.test.
describe('M-a e B-2 do 0011: e-mail linear e com acento no usuário', () => {
  const E = MARCADORES['e-mail'];

  it.each([
    ['100 mil letras de usuário sem @', 'a'.repeat(100_000)],
    ['50 mil de usuário, @ e domínio de 49.999 sem ponto', 'a'.repeat(50_000) + '@' + 'b'.repeat(49_999)],
  ])('tempo: %s passa igual, em menos de 200 ms', (_nome, t) => {
    const inicio = performance.now();
    const s = minimizar(t);
    const ms = performance.now() - inicio;
    expect(s).toBe(t);
    expect(ms).toBeLessThan(200);
  });

  it.each([
    'joão.ficticia@exemplo.test',
    'conceição.ficticia@exemplo.test',
    'érica@exemplo.test',
    'JOÃO.FICTICIO@exemplo.test',
    'joão.ficticia@exemplo.test'.normalize('NFD'),
    'contato.ficticio.departamento.de.atendimento.ao.cliente.exemplo.2026@exemplo.test',
    'nome.sobrenome@empresa.exemplo.test',
    'pessoa.ficticia+demanda@sub.exemplo.test',
    'n_s-1@exemplo.test',
    'a@b.co',
  ])('%j vira um marcador só', (v) => {
    expect(minimizar(`Antes ${v} depois.`)).toBe(`Antes ${E} depois.`);
  });

  it.each([
    ['<x@exemplo.test>', `<${E}>`],
    ['mailto:x@exemplo.test', `mailto:${E}`],
    ['x@exemplo.test.', `${E}.`],
    // Como antes: o primeiro "x@" não forma e-mail; o e-mail é o que vem depois do segundo "@".
    ['x@y@exemplo.test', `x@${E}`],
    // Como antes: o separador colado ao e-mail faz parte da sequência do usuário; com espaço antes, ele fica.
    ['-'.repeat(70) + 'joana.ficticia@exemplo.test', E],
    ['_'.repeat(70) + 'joana.ficticia@exemplo.test', E],
    ['-'.repeat(70) + ' joana.ficticia@exemplo.test', `${'-'.repeat(70)} ${E}`],
    ['_'.repeat(70) + ' joana.ficticia@exemplo.test', `${'_'.repeat(70)} ${E}`],
  ])('%j vira %j', (t, esperado) => {
    expect(minimizar(t)).toBe(esperado);
    expect(minimizar(esperado)).toBe(esperado);
  });
});

describe('minimizar: cabeçalho de e-mail encaminhado (C-23)', () => {
  it('C-23: linhas de cabeçalho de e-mail encaminhado saem inteiras, em pt-BR e em inglês', () => {
    const s = minimizar(
      '---------- Mensagem encaminhada ----------\nDe: Pessoa Ficticia <x@exemplo.test>\nPara: Outra Pessoa\nEnviado: 22/10\nFrom: A\nTo: B\nReply-To: C\nO pedido é este.',
    );
    expect(s).not.toMatch(/Pessoa Ficticia|Outra Pessoa|^From:|^To:|^Reply-To:/m);
    expect(s).toContain('O pedido é este.');
  });

  it.each([
    'De',
    'Para',
    'Cc',
    'Cco',
    'Enviado',
    'Enviado em',
    'Responder para',
    'From',
    'To',
    'Bcc',
    'Sent',
    'Reply-To',
  ])('a linha "%s: ..." sai inteira, com a quebra de linha', (cabecalho) => {
    expect(minimizar(`Antes\n${cabecalho}: ${SENTINELAS.nome}\nDepois`)).toBe('Antes\nDepois');
  });

  it('maiúscula ou minúscula, com espaço antes dos dois-pontos, citado com ">" e em negrito', () => {
    const t = ['FROM: Pessoa A', 'de : Pessoa B', '> De: Pessoa C', '>> To: Pessoa D', '  Para: Pessoa E', '*De:* Pessoa F', '**From:** Pessoa G', 'Fica.'].join(
      '\n',
    );
    expect(minimizar(t)).toBe('Fica.');
  });

  it('quebra de linha CRLF: a linha sai sem deixar o \\r', () => {
    expect(minimizar('Antes\r\nDe: Pessoa Ficticia\r\nDepois')).toBe('Antes\r\nDepois');
  });

  it('cabeçalho na última linha, sem quebra no fim', () => {
    expect(minimizar('Antes\nPara: Pessoa Ficticia')).toBe('Antes\n');
  });

  it('"De:" no meio da linha não é cabeçalho, e "Assunto:" e "Data:" ficam', () => {
    const t = 'A tela mostra os campos De: e Para: lado a lado.\nAssunto: pedidos duplicados\nData: 22/10/2026';
    expect(minimizar(t)).toBe(t);
  });

  it('palavra que só começa igual ao cabeçalho não é cabeçalho', () => {
    const t = 'Desde: ontem\nParabéns: entregue\nToday: ok\nSentido: norte';
    expect(minimizar(t)).toBe(t);
  });

  it('o cabeçalho sai antes dos detectores: nome e e-mail da linha não sobram nem como marcador', () => {
    const s = minimizar(`De: ${SENTINELAS.nome} <${SENTINELAS.email}>\nTexto`);
    expect(s).toBe('Texto');
  });

  it('CABECALHOS_DE_EMAIL é a regex exportada, global e por linha', () => {
    expect(CABECALHOS_DE_EMAIL.flags).toContain('g');
    expect(CABECALHOS_DE_EMAIL.flags).toContain('m');
    expect('Antes\nDe: X\nDepois'.replace(CABECALHOS_DE_EMAIL, '')).toBe('Antes\nDepois');
  });
});

describe('minimizar: nome conhecido do solicitante (RF-20)', () => {
  it('o nome inteiro vira marcador, sem diferença de caixa e com espaço variável', () => {
    const s = minimizar(`Att.,\n${SENTINELAS.nome}\nfalei com PESSOA  FICTICIA   SENTINELA ontem`, { nomes: [SENTINELAS.nome] });
    expect(s).toBe(`Att.,\n${MARCADOR_NOME}\nfalei com ${MARCADOR_NOME} ontem`);
    expect(MARCADOR_NOME).toBe('[nome removido]');
  });

  it('parte de outra palavra não é o nome', () => {
    expect(minimizar('Anabela e Ana e Banana', { nomes: ['Ana'] })).toBe(`Anabela e ${MARCADOR_NOME} e Banana`);
  });

  // B-1 da revisão do 0011 (DEC-DEM-20261104-0012-v1): "PessoaXFicticia" tem duas bordas de CamelCase ("Pessoa|X" e
  // "X|Ficticia", fim de sigla), e as duas partes do nome viram marcador; o nome completo continua literal.
  it('caractere especial do nome é literal, não regex', () => {
    expect(minimizar('Fale com Pessoa (Ficticia) e PessoaXFicticia', { nomes: ['Pessoa (Ficticia)'] })).toBe(
      `Fale com ${MARCADOR_NOME} e ${MARCADOR_NOME}X${MARCADOR_NOME}`,
    );
    expect(minimizar('a.b e axb', { nomes: ['a.b'] })).toBe(`${MARCADOR_NOME} e axb`);
  });

  it('nome com menos de 3 letras não é trocado (seria palavra comum)', () => {
    expect(minimizar('Ele e eu, a casa', { nomes: ['Eu', 'a', '  ', ''] })).toBe('Ele e eu, a casa');
  });

  it('sem nomes, nada muda além dos detectores', () => {
    expect(minimizar('Pessoa Ficticia', { nomes: [] })).toBe('Pessoa Ficticia');
    expect(minimizar('Pessoa Ficticia')).toBe('Pessoa Ficticia');
  });

  // 06-T24-testes (qa-automacao): casos de borda acrescentados.
  it('nome com acento em maiúscula também vira marcador', () => {
    expect(minimizar('Falei com PESSOA FICTÍCIA ontem', { nomes: ['Pessoa Fictícia'] })).toBe(`Falei com ${MARCADOR_NOME} ontem`);
  });

  // B-1 da revisão do 0011: "é|Ana" é borda de CamelCase (minúscula seguida de maiúscula) e a parte sai; "Ana|é" não é
  // borda (minúscula depois da parte), e "Anaé" fica.
  it('letra acentuada colada ao nome: depois do nome é outra palavra; antes, em CamelCase, é borda', () => {
    expect(minimizar('Ana, éAna e Anaé', { nomes: ['Ana'] })).toBe(`${MARCADOR_NOME}, é${MARCADOR_NOME} e Anaé`);
  });

  it('regressão RF-20: e-mail cujo usuário é o nome do solicitante vira o marcador de e-mail, sem sobrar o domínio', () => {
    expect(minimizar('Escreva para ficticia@empresa-exemplo.test hoje', { nomes: ['Ficticia'] })).toBe('Escreva para [e-mail removido] hoje');
    expect(minimizar('Ou contato.ficticia@empresa-exemplo.test', { nomes: ['Ficticia'] })).toBe('Ou [e-mail removido]');
  });

  // 06-T24-construcao (2ª volta): o nome é trocado depois dos detectores, e nunca dentro de um marcador.
  it.each(['removido', 'Removido', 'e-mail', 'telefone', 'CPF', 'CNPJ', 'nome removido', 'e-mail removido'])(
    'nome igual a palavra de marcador ("%s") não estraga marcador, nem chamando de novo',
    (nome) => {
      const op = { nomes: [nome] };
      const s = minimizar(`A: contato@exemplo.test; B: (11) 90000-0000; C: 123.456.789-09; D: 12.345.678/0001-90; E: ${nome}.`, op);
      expect(s).toBe(`A: [e-mail removido]; B: [telefone removido]; C: [CPF removido]; D: [CNPJ removido]; E: ${MARCADOR_NOME}.`);
      expect(minimizar(s, op)).toBe(s);
    },
  );

  it('o nome colado a um marcador, fora dele, ainda vira marcador', () => {
    expect(minimizar('Ficticia [e-mail removido] Ficticia', { nomes: ['Ficticia'] })).toBe(
      `${MARCADOR_NOME} [e-mail removido] ${MARCADOR_NOME}`,
    );
  });

  // 06-T24-testes, 2ª passada (qa-automacao): bordas da ordem nova (detectores antes do nome) e da partição.
  it('regressão RF-20: nome no começo do usuário (nome.x@) ou no domínio do e-mail não desmonta o e-mail', () => {
    const op = { nomes: ['Ficticia'] };
    const s = minimizar('Para ficticia.contato@empresa-exemplo.test e contato@ficticia.test, ou FICTICIA_2@exemplo.test', op);
    expect(s).toBe('Para [e-mail removido] e [e-mail removido], ou [e-mail removido]');
    expect(minimizar(s, op)).toBe(s);
  });

  it.each<[string[], string]>([
    [['Pessoa Ficticia', 'nome'], `${MARCADOR_NOME} assinou; ${MARCADOR_NOME} também.`],
    [['nome', 'Pessoa Ficticia'], `${MARCADOR_NOME} assinou; ${MARCADOR_NOME} também.`],
    // M-1 do 0009 (DEC-DEM-20261104-0011-v1): a parte "nome" de "nome removido" troca "Nome", que começa por maiúscula.
    [['Pessoa Ficticia', 'nome removido', 'removido'], `${MARCADOR_NOME} assinou; ${MARCADOR_NOME} também.`],
  ])('vários nomes (%j): o marcador posto por um não é estragado pelo seguinte', (nomes, esperado) => {
    const s = minimizar('Pessoa Ficticia assinou; Nome também.', { nomes });
    expect(s).toBe(esperado);
    expect(minimizar(s, { nomes })).toBe(s);
  });

  it('cabeçalho, e-mail com o nome, telefone e o nome solto juntos: a ordem completa num texto só', () => {
    const op = { nomes: ['Ficticia'] };
    const t = 'De: Ficticia <ficticia@empresa-exemplo.test>\nOi, aqui é Ficticia (ficticia@empresa-exemplo.test, (11) 90000-0000).';
    const s = minimizar(t, op);
    expect(s).toBe(`Oi, aqui é ${MARCADOR_NOME} ([e-mail removido], [telefone removido]).`);
    expect(s).not.toMatch(/empresa-exemplo|ficticia/i);
    expect(minimizar(s, op)).toBe(s);
  });

  it('texto que só tem marcadores, com o nome igual a palavra de marcador, passa igual', () => {
    const t = `${MARCADOR_NOME}${MARCADORES['e-mail']}${MARCADORES.CPF}`;
    expect(minimizar(t, { nomes: ['removido', 'nome removido'] })).toBe(t);
  });
});

// 04-regressao do DEC-DEM-20261103-0008-v1 (qa-automacao): `minimizarValor` saiu da entrada do agente e passou a ser a
// regra única também da vista da API para quem não é pessoa (M-1). Dados fictícios da 01 do 0008.
describe('minimizarValor: a regra única da entrada do agente e da vista da API (M-1 do 0008)', () => {
  const NOME = 'Maria Ficticia Teste';
  const T = 'Falar com Maria Ficticia Teste, maria.teste@exemplo.invalid, CPF 123.456.789-09, tel (11) 90000-0000';
  const T_MIN = 'Falar com [nome removido], [e-mail removido], CPF [CPF removido], tel [telefone removido]';

  it('texto: o mesmo resultado de minimizar com os nomes', () => {
    expect(minimizarValor(T, [NOME])).toBe(T_MIN);
    expect(minimizarValor(T, [NOME])).toBe(minimizar(T, { nomes: [NOME] }));
  });

  it('lista, inclusive aninhada: cada texto minimizado, na mesma ordem; o que não é texto fica', () => {
    expect(minimizarValor([T, 'Dúvida sem dado', [T], 7, null], [NOME])).toEqual([T_MIN, 'Dúvida sem dado', [T_MIN], 7, null]);
    expect(minimizarValor([], [NOME])).toEqual([]);
  });

  it('nulo, número, booleano e indefinido saem como estão', () => {
    for (const v of [null, undefined, 0, 42, true, false]) expect(minimizarValor(v, [NOME])).toBe(v);
  });

  it('sem nome na lista, só os detectores: o nome do solicitante fica, e-mail, CPF e telefone saem', () => {
    expect(minimizarValor(T, [])).toBe('Falar com Maria Ficticia Teste, [e-mail removido], CPF [CPF removido], tel [telefone removido]');
  });

  // M-1 do 0009 (DEC-DEM-20261104-0011-v1, decisão 3 do maestro): a parte em comum ("Exemplo") também sai; o resto do
  // nome do outro fica.
  it('o nome de outro solicitante não troca o nome deste (cada item da listagem usa o seu), salvo a parte em comum', () => {
    expect(minimizarValor('Pedido de Ana Exemplo Lima', ['Bruno Exemplo Rocha'])).toBe('Pedido de Ana [nome removido] Lima');
  });

  it('nome com menos de 3 letras não é trocado; com espaço duplo e caixa diferente, é', () => {
    expect(minimizarValor('Eu e a casa', ['Eu'])).toBe('Eu e a casa');
    expect(minimizarValor('falar com MARIA  FICTICIA   TESTE', [NOME])).toBe('falar com [nome removido]');
  });

  it('é idempotente: o texto já minimizado passa igual', () => {
    expect(minimizarValor(T_MIN, [NOME])).toBe(T_MIN);
  });
});

// M-1 do 0009 (DEC-DEM-20261104-0011-v1, D-1): além do nome completo, cada parte do nome do solicitante com 3 letras ou
// mais vira marcador, se no texto começar por maiúscula; partícula e sufixo de parentesco ficam; sem diferença de acento
// nos dois sentidos. Casos da 01 e da 02 do pedido; todos os nomes são fictícios.
describe('M-1 do 0009: cada parte do nome', () => {
  const M = MARCADOR_NOME;
  const NFD = (s: string) => s.normalize('NFD');

  const CASOS: [string, string, string][] = [
    // Tabela do D-1 da 01.
    ['Joana Ficticia', 'Joana Ficticia confirmou', `${M} confirmou`],
    ['Ana dos Santos', 'A Ana pediu os dados dos clientes; Santos aprovou.', `A ${M} pediu os dados dos clientes; ${M} aprovou.`],
    ['Bruno Dias Lima', 'Prazo de 30 dias; suco de lima; Lima aprovou.', `Prazo de 30 dias; suco de lima; ${M} aprovou.`],
    ['Bruno Dias Lima', 'Dias depois o Bruno ligou.', `${M} depois o ${M} ligou.`],
    [
      'Carla Rosa Campos',
      'camisa rosa, os campos do formulário; Rosa e Campos assinaram',
      `camisa rosa, os campos do formulário; ${M} e ${M} assinaram`,
    ],
    ['Joana Ficticia', 'JOANA pediu', `${M} pediu`],
    ['Joana Ficticia', 'a joana pediu', 'a joana pediu'],
    ['Joana Ficticia', 'Escreva para joana.ficticia@exemplo.test ou Joana@exemplo.test', 'Escreva para [e-mail removido] ou [e-mail removido]'],
    ['Joana Conceição Ficticia', 'a Conceição pediu; CONCEIÇÃO aprovou', `a ${M} pediu; ${M} aprovou`],
    ['Joana Conceição Ficticia', 'a Conceicao pediu', `a ${M} pediu`],
    ['Removido Ficticia', '[e-mail removido] Removido', `[e-mail removido] ${M}`],
    ['Joana Ficticia', 'Joanabela e Ficticias', 'Joanabela e Ficticias'],
    // Casos da 02.
    [
      'Joana Ficticia',
      'A Joana pediu o relatório. Falei com a Ficticia ontem. Joana Ficticia confirmou.',
      `A ${M} pediu o relatório. Falei com a ${M} ontem. ${M} confirmou.`,
    ],
    ['Joana Conceicao Ficticia', 'a Conceição pediu; CONCEIÇÃO aprovou', `a ${M} pediu; ${M} aprovou`],
    ['Joana Conceição Ficticia', 'joana conceicao ficticia ligou', `${M} ligou`],
    ['Joana Conceição Ficticia', NFD('a Conceição pediu'), `a ${M} pediu`],
    ['Érica Ícaro Ficticia', 'a Érica e o ÍCARO', `a ${M} e o ${M}`],
    ["Ana-Clara D'Ávila", "a Clara e a Ávila; D'Ávila assinou", `a ${M} e a ${M}; D'${M} assinou`],
    ['Carlos Ficticio Neto', 'o Neto do cliente e o Carlos', `o Neto do cliente e o ${M}`],
    ['Ana dos Santos', 'Dos Santos e Da Silva', `Dos ${M} e Da Silva`],
    // Bordas a mais: nome em NFD com texto em NFC, sufixo com acento, nome completo em NFD no texto.
    [NFD('Joana Conceição Ficticia'), 'a Conceição pediu', `a ${M} pediu`],
    ['Carlos Ficticio Júnior', 'o Júnior e o Junior; Carlos ligou', `o Júnior e o Junior; ${M} ligou`],
    ['Joana Conceição Ficticia', NFD('JOANA CONCEIÇÃO FICTICIA ligou'), `${M} ligou`],
  ];

  it.each(CASOS)('nome %j, texto %j', (nome, texto, esperado) => {
    const op = { nomes: [nome] };
    const s = minimizar(texto, op);
    expect(s).toBe(esperado);
    expect(minimizar(s, op)).toBe(s);
  });

  it('o resto do texto não é normalizado: o acento decomposto fora do nome fica como veio', () => {
    const t = NFD('Conceição pediu a revisão da ação');
    const s = minimizar(t, { nomes: ['Joana Conceição Ficticia'] });
    expect(s).toBe(`${M}${NFD(' pediu a revisão da ação')}`);
  });

  it('PARTICULAS_DO_NOME é a lista fechada da triagem, minúscula e sem acento', () => {
    expect([...PARTICULAS_DO_NOME].sort()).toEqual(
      [
        'da',
        'das',
        'de',
        'do',
        'dos',
        'du',
        'del',
        'della',
        'di',
        'van',
        'von',
        'der',
        'den',
        'le',
        'la',
        'e',
        'y',
        'filho',
        'filha',
        'neto',
        'neta',
        'junior',
        'sobrinho',
      ].sort(),
    );
  });

  it.each<[string, string[]]>([
    ['Ana dos Santos Filho', ['Ana', 'Santos']],
    ['Joana Ficticia', ['Joana', 'Ficticia']],
    ["Ana-Clara D'Ávila", ['Ana', 'Clara', 'Ávila']],
    ['Pessoa (Ficticia)', ['Pessoa', 'Ficticia']],
    ['Ana Ana ANA', ['Ana']],
    ['Eu a', []],
    ['  ', []],
    ['Carlos Van Der Berg Júnior', ['Carlos', 'Berg']],
    ['Joana  Ficticia‐Teste’Lima', ['Joana', 'Ficticia', 'Teste', 'Lima']],
  ])('partesDoNome(%j) é %j', (nome, partes) => {
    expect(partesDoNome(nome)).toEqual(partes);
  });

  it('vários nomes: todos os nomes completos antes das partes, e um marcador por nome completo', () => {
    const op = { nomes: ['Ana Exemplo Lima', 'Bruno Exemplo Rocha'] };
    const s = minimizar('Ana Exemplo Lima falou com Bruno Exemplo Rocha; Exemplo e Rocha assinaram.', op);
    expect(s).toBe(`${M} falou com ${M}; ${M} e ${M} assinaram.`);
    expect(minimizar(s, op)).toBe(s);
  });

  it('as partes "Nome" e "Removido" não estragam nenhum marcador', () => {
    const op = { nomes: ['Nome Removido Telefone'] };
    const t = 'Fale com contato@exemplo.test, (11) 90000-0000, CPF 123.456.789-09; Nome e Removido e Telefone.';
    const s = minimizar(t, op);
    expect(s).toBe(`Fale com [e-mail removido], [telefone removido], CPF [CPF removido]; ${M} e ${M} e ${M}.`);
    expect(minimizar(s, op)).toBe(s);
  });

  it('tempo: nome de 200 caracteres com muitas partes, sobre texto de 100.000 caracteres, em menos de 1 s', () => {
    const letras = 'bcdfghjklmnpqrstvz';
    const partes: string[] = [];
    for (let i = 0; partes.join(' ').length < 196; i++) partes.push(`A${letras[i % letras.length]}${letras[Math.floor(i / letras.length) % letras.length]}`);
    const nome = partes.join(' ').slice(0, 200);
    const t = 'Texto fictício com palavras Comuns e Abc minúsculas, Conceição e ação; '.repeat(1500).slice(0, 100_000);
    expect(t.length).toBe(100_000);
    const inicio = performance.now();
    minimizar(t, { nomes: [nome] });
    expect(performance.now() - inicio).toBeLessThan(1000);
  });
});

// 04-regressao do 0011 (qa-automacao): bordas da regra das partes que os casos da 01 e da 02 não cobrem. A regra da
// maiúscula vale para o texto, não para o campo do nome; partícula com maiúscula no começo da frase fica; pontuação é
// borda, e número e "_" colados também (B-1 da revisão do 0011); o resto do texto em NFD não é normalizado. Todos os
// nomes são fictícios.
describe('M-1 do 0009 (04-regressao do 0011): bordas das partes do nome', () => {
  const M = MARCADOR_NOME;
  const NFD = (s: string) => s.normalize('NFD');

  const CASOS: [string, string, string][] = [
    // O nome digitado em minúscula ou em maiúscula no campo: a parte com inicial maiúscula no texto sai do mesmo jeito.
    ['joana ficticia', 'Joana pediu e a Ficticia aprovou', `${M} pediu e a ${M} aprovou`],
    ['ANA FICTICIA', 'Ana pediu; a ana não', `${M} pediu; a ana não`],
    // Partícula com maiúscula fica, também no começo da frase e toda em maiúscula.
    ['Carlos Van Der Berg', 'Van Der Berg ligou; o Carlos e a Berg', `Van Der ${M} ligou; o ${M} e a ${M}`],
    ['Ana de Souza', 'De acordo com a Ana, a Souza assina.', `De acordo com a ${M}, a ${M} assina.`],
    ['Ana dos Santos', 'DOS SANTOS aprovou', `DOS ${M} aprovou`],
    // Pontuação é borda; desde o B-1 da revisão do 0011, número e "_" colados também são.
    ['Joana Ficticia', '(Joana), "Joana", Joana. Joana!', `(${M}), "${M}", ${M}. ${M}!`],
    ['Joana Ficticia', 'Joana2 e Joana_x e x_Joana e 2Joana', `${M}2 e ${M}_x e x_${M} e 2${M}`],
    // Começa por minúscula: fica, mesmo com o resto em maiúscula (risco que sobra, aceito no RSK).
    ['Joana Ficticia', 'jOANA pediu', 'jOANA pediu'],
    // Nome completo com quebra de linha e tab entre os pedaços: um marcador só.
    ['Joana Ficticia', 'Joana\n\tFicticia confirmou', `${M} confirmou`],
    // Inicial com ponto no nome: a inicial sozinha (1 letra) fica; o nome completo e as partes saem.
    ['Maria J. Ficticia', 'a Maria J. Ficticia e a J. e a Maria', `a ${M} e a J. e a ${M}`],
    // Nome com hífen escrito no texto sem o resto do nome: as duas partes saem, o hífen fica.
    ['Ana-Clara Ficticia', 'a Ana-Clara pediu', `a ${M}-${M} pediu`],
    // Parte que é começo de outra parte do mesmo nome: cada uma casa inteira.
    ['Ana Anabela Ficticia', 'a Anabela e a Ana', `a ${M} e a ${M}`],
  ];

  it.each(CASOS)('nome %j, texto %j', (nome, texto, esperado) => {
    const op = { nomes: [nome] };
    const s = minimizar(texto, op);
    expect(s).toBe(esperado);
    expect(minimizar(s, op)).toBe(s);
  });

  it('texto em NFD com a parte começando por maiúscula acentuada: sai; a minúscula e o resto ficam em NFD', () => {
    const t = NFD('a Érica pediu; a érica não');
    const op = { nomes: ['Érica Ficticia'] };
    const s = minimizar(t, op);
    expect(s).toBe(`a ${M}${NFD(' pediu; a érica não')}`);
    expect(minimizar(s, op)).toBe(s);
  });

  it('a mesma palavra comum em minúscula fica, para qualquer um dos nomes da lista', () => {
    const op = { nomes: ['Carla Rosa Campos', 'Bruno Dias Lima'] };
    const t = 'Em 30 dias: camisa rosa, suco de lima, os campos do formulário. Rosa, Dias, Lima e Campos assinaram.';
    expect(minimizar(t, op)).toBe(`Em 30 dias: camisa rosa, suco de lima, os campos do formulário. ${M}, ${M}, ${M} e ${M} assinaram.`);
  });

  it('sem nome, a regra das partes não troca nada (o texto só passa pelos detectores)', () => {
    const t = 'A Joana pediu; Rosa e Campos assinaram.';
    expect(minimizar(t)).toBe(t);
    expect(minimizar(t, { nomes: [] })).toBe(t);
    expect(minimizarValor(t, [])).toBe(t);
  });
});

// B-1 da revisão do 0011 (DEC-DEM-20261104-0012-v1): a parte do nome também sai grudada em número, em "_" e em
// CamelCase (minúscula seguida de maiúscula, ou fim de sigla: maiúscula seguida de maiúscula e minúscula); o nome
// completo aceita "_" entre os pedaços. Continua a regra da inicial maiúscula, e o pedaço do meio de outra palavra fica.
// Cada caso confere também que a segunda chamada não muda nada. Todos os nomes são fictícios.
describe('B-1 do 0011: nome grudado', () => {
  const M = MARCADOR_NOME;
  const JF = 'Joana Ficticia';

  const CASOS: [string, string, string][] = [
    [JF, 'A Joana2 pediu', `A ${M}2 pediu`],
    [JF, 'Usuário Joana_Ficticia aprovou', `Usuário ${M} aprovou`],
    [JF, 'Usuário joana_ficticia aprovou', `Usuário ${M} aprovou`],
    [JF, 'Siga @JoanaFicticia', `Siga @${M}${M}`],
    [JF, 'Falei com JoanaFicticia', `Falei com ${M}${M}`],
    [JF, 'ContatoJoana e 2Joana e x_Joana', `Contato${M} e 2${M} e x_${M}`],
    [JF, 'JOANA2 e JOANA_X', `${M}2 e ${M}_X`],
    [JF, 'JoanaSilva ligou', `${M}Silva ligou`],
    [JF, 'JOANAFicticia', `${M}${M}`],
    [JF, 'JOANAFICTICIA e joana2 e jOANA', 'JOANAFICTICIA e joana2 e jOANA'],
    ['Ana Ficticia', 'A Mariana pediu', 'A Mariana pediu'],
    ['Ana Ficticia', 'ANATEL e ANABELA', 'ANATEL e ANABELA'],
    ['Ana Ficticia', 'AnAna', `An${M}`],
    ['Ana Ficticia', 'MariAna', `Mari${M}`],
    ['Carla Rosa Campos', 'RosaTech', `${M}Tech`],
    [JF, 'a Joana_Ficticia_2', `a ${M}_2`],
  ];

  it.each(CASOS)('nome %j, texto %j', (nome, texto, esperado) => {
    const op = { nomes: [nome] };
    const s = minimizar(texto, op);
    expect(s).toBe(esperado);
    expect(minimizar(s, op)).toBe(s);
  });

  it.each<[string, number, boolean]>([
    ['Joana', 0, true],
    ['Joana', 5, true],
    ['Joana2', 5, true],
    ['Joana_x', 5, true],
    ['x_Joana', 2, true],
    ['JoanaFicticia', 5, true],
    ['JOANAFicticia', 5, true],
    ['JOANAFICTICIA', 5, false],
    ['Anabela', 3, false],
    ['ANATEL', 3, false],
    ['Anaé', 3, false],
    ['éAna', 1, true],
    ['(Ana)', 1, true],
    // Texto em NFD: a marca do "e" não conta como caractere; o que vale é a letra antes dela.
    ['éAna'.normalize('NFD'), 2, true],
    ['éana'.normalize('NFD'), 2, false],
    // Fim de sigla com marca combinante depois da maiúscula: "z" pula a marca.
    ['JOANAÉrica'.normalize('NFD'), 5, true],
  ])('haFronteira(%j, %i) é %s', (s, pos, esperado) => {
    expect(haFronteira(s, pos)).toBe(esperado);
  });

  it.each([
    ['ANA', 'ANA'.repeat(33_334).slice(0, 100_000)],
    ['AnA', 'AnA'.repeat(33_334).slice(0, 100_000)],
    ['Ana', 'Ana'.repeat(33_334).slice(0, 100_000)],
    ['anaAna ', 'anaAna '.repeat(14_286).slice(0, 100_000)],
  ])('tempo: %j repetido até 100.000 caracteres, com o nome Ana Ficticia, em menos de 1 s', (_padrao, t) => {
    expect(t.length).toBe(100_000);
    const inicio = performance.now();
    minimizar(t, { nomes: ['Ana Ficticia'] });
    expect(performance.now() - inicio).toBeLessThan(1000);
  });
});

// 04-regressao do 0012 (qa-automacao): o que a 0.1.10 trocava continua trocado, e a borda nova do nome não estraga texto
// comum (sigla, palavra que contém a parte, identificador com "_"). Todos os nomes e e-mails são fictícios.
describe('M-a e B-1 do 0011 (04-regressao do 0012): sem perda em relação à 0.1.10', () => {
  const E = MARCADORES['e-mail'];
  const M = MARCADOR_NOME;

  // A 0.1.10 trocava os dois (ou os três) e-mails: o seguinte começava logo depois do fim do anterior.
  it.each([
    ['joana.ficticia@exemplo.test+pedro.ficticio@exemplo.test', 'pedro'],
    ['joana.ficticia@exemplo.test_pedro.ficticio@exemplo.test', 'pedro'],
    ['joana.ficticia@exemplo.test-pedro@exemplo.test', 'pedro'],
    ['joana.ficticia@exemplo.test2pedro@exemplo.test', 'pedro'],
    ['ana@exemplo.test-bia@exemplo.test-caio@exemplo.test', 'bia'],
  ])('e-mails colados %j: nenhum usuário nem "@" sobra', (t, usuario) => {
    const s = minimizar(`Contatos: ${t}.`);
    expect(s).not.toContain('@');
    expect(s).not.toContain(usuario);
    expect(s.startsWith(`Contatos: ${E}`)).toBe(true);
    expect(minimizar(s)).toBe(s);
  });

  it.each<[string, string]>([
    ['Ana Ficticia', 'A ANAC, a ANATEL e o ANALISTA aprovaram.'],
    ['Ana Ficticia', 'Mariana, Anabela, Banana, Ananias e ANAlise.'],
    ['Ana Ficticia', 'campo_analise, tabela_ANALISE e var_Analise'],
    ['Ana Ficticia', 'MARIANA e Mariana'.normalize('NFD')],
    ['Carla Rosa Campos', 'ROSACEA, Rosado, Camposanto e CAMPOSINHO'],
    ['Joana Ficticia', 'Joanasilva, JOANASILVA, joanasilva e FICTICIAS'],
  ])('nome %j: texto comum %j fica igual', (nome, t) => {
    expect(minimizar(t, { nomes: [nome] })).toBe(t);
  });

  it('tempo: "Ana" repetido 33.333 vezes vira 33.333 marcadores, em menos de 1 s', () => {
    const t = 'Ana'.repeat(33_333);
    const inicio = performance.now();
    const s = minimizar(t, { nomes: ['Ana Ficticia'] });
    const ms = performance.now() - inicio;
    expect(s).toBe(M.repeat(33_333));
    expect(ms).toBeLessThan(1000);
  });
});

// 03-correcao do 0012, 2ª volta: a cadeia longa de e-mails colados vira um marcador por e-mail, sem sobrar usuário, e
// continua linear. Só valores fictícios, no domínio reservado exemplo.test.
describe('M-a do 0011 (03-correcao do 0012, 2ª volta): cadeia de e-mails colados em minimizar', () => {
  const E = MARCADORES['e-mail'];

  // 0.4.2 (ORQ-09 do DEC-DEM-20261130-0020-v1): a prova de que o detector é linear deixou de ser um limite absoluto
  // (200 ms), que media a máquina e já falhou na suíte inteira com o código certo. Agora é a razão entre o tempo de duas
  // entradas, uma 4 vezes maior que a outra: perto de 4 no linear, perto de 16 no quadrático (o defeito do 0012), em
  // qualquer máquina. De cada tamanho vale a menor de 5 medidas, depois de uma rodada de aquecimento com cada entrada. O
  // limite de 10 fica entre os dois. O relógio da medida é injetável: o controle abaixo usa um contador de passos, sem
  // relógio nenhum, e prova que a mesma conta aprova o linear e reprova o quadrático.
  type Relogio = () => number;
  const menorTempo = (f: (t: string) => unknown, entrada: string, agora: Relogio, medidas = 5): number => {
    let menor = Number.POSITIVE_INFINITY;
    for (let i = 0; i < medidas; i++) {
      const inicio = agora();
      f(entrada);
      menor = Math.min(menor, agora() - inicio);
    }
    return menor;
  };
  const razaoDeTempo = (f: (t: string) => unknown, pequena: string, grande: string, agora: Relogio = () => performance.now()): number => {
    f(pequena);
    f(grande);
    return menorTempo(f, grande, agora) / menorTempo(f, pequena, agora);
  };
  const LIMITE_DA_RAZAO = 10;
  const colados = (sep: string, n: number) => `ana@exemplo.test${sep}`.repeat(n);

  it.each(['+', '_', '-', '%'])('20 mil e-mails colados por %j viram 20 mil marcadores, e o tempo cresce linear (4 vezes a entrada, menos de 10 vezes o tempo)', (sep) => {
    expect(minimizar(colados(sep, 20_000))).toBe(E.repeat(20_000) + sep);
    // A entrada maior também sai inteira: a medida não é de um caminho que desistiu.
    expect(minimizar(colados(sep, 40_000))).toBe(E.repeat(40_000) + sep);
    expect(razaoDeTempo(minimizar, colados(sep, 10_000), colados(sep, 40_000))).toBeLessThan(LIMITE_DA_RAZAO);
  });

  it('controle da medida, sem relógio (contador de passos): o custo linear dá razão 4 e é aprovado; o quadrático dá 16 e é reprovado', () => {
    // O "tempo" é o número de passos que a função deu: o resultado é exato e igual em toda máquina.
    let passos = 0;
    const agora = () => passos;
    const linear = (t: string) => void (passos += t.length / 17);
    // Para cada e-mail colado, relê tudo o que veio antes dele: o custo do defeito do 0012.
    const quadratica = (t: string) => void (passos += (t.length / 17) ** 2);
    const pequena = colados('+', 10_000);
    const grande = colados('+', 40_000);
    expect(razaoDeTempo(linear, pequena, grande, agora)).toBe(4);
    expect(razaoDeTempo(linear, pequena, grande, agora)).toBeLessThan(LIMITE_DA_RAZAO);
    expect(razaoDeTempo(quadratica, pequena, grande, agora)).toBe(16);
    expect(razaoDeTempo(quadratica, pequena, grande, agora)).toBeGreaterThanOrEqual(LIMITE_DA_RAZAO);
  });

  it('e-mail colado com letra acentuada no começo do usuário seguinte vira um marcador por e-mail', () => {
    expect(minimizar('ana@exemplo.testébia@exemplo.test')).toBe(E + E);
  });
});

// D1 do 0013 (DEC-DEM-20261104-0013-v1): o Pedido de Construção pergunta se o texto tem o nome do solicitante por
// `temNome`, que é a etapa do nome de `minimizar` (nome completo e partes), sem o cabeçalho de e-mail e sem os
// detectores. Para cada caso de nome deste arquivo cuja entrada não tem e-mail, telefone, CPF, CNPJ nem cabeçalho,
// `temNome` diz sim exatamente quando `minimizar` com o nome muda algo além do que muda sem ele. Todos os nomes são
// fictícios.
describe('temNome (D1 do 0013)', () => {
  const NFD = (s: string) => s.normalize('NFD');
  const JF = 'Joana Ficticia';

  const CASOS: [string[], string][] = [
    // minimizar: nome conhecido do solicitante.
    [[SENTINELAS.nome], `Att.,\n${SENTINELAS.nome}\nfalei com PESSOA  FICTICIA   SENTINELA ontem`],
    [['Ana'], 'Anabela e Ana e Banana'],
    [['Pessoa (Ficticia)'], 'Fale com Pessoa (Ficticia) e PessoaXFicticia'],
    [['a.b'], 'a.b e axb'],
    [['Eu', 'a', '  ', ''], 'Ele e eu, a casa'],
    [[], 'Pessoa Ficticia'],
    [['Pessoa Fictícia'], 'Falei com PESSOA FICTÍCIA ontem'],
    [['Ana'], 'Ana, éAna e Anaé'],
    [['Ficticia'], 'Ficticia [e-mail removido] Ficticia'],
    [['Pessoa Ficticia', 'nome'], 'Pessoa Ficticia assinou; Nome também.'],
    [['nome', 'Pessoa Ficticia'], 'Pessoa Ficticia assinou; Nome também.'],
    [['Pessoa Ficticia', 'nome removido', 'removido'], 'Pessoa Ficticia assinou; Nome também.'],
    [['removido', 'nome removido'], `${MARCADOR_NOME}${MARCADORES['e-mail']}${MARCADORES.CPF}`],
    // minimizarValor.
    [['Bruno Exemplo Rocha'], 'Pedido de Ana Exemplo Lima'],
    [['Eu'], 'Eu e a casa'],
    [['Maria Ficticia Teste'], 'falar com MARIA  FICTICIA   TESTE'],
    // M-1 do 0009: cada parte do nome.
    [[JF], 'Joana Ficticia confirmou'],
    [['Ana dos Santos'], 'A Ana pediu os dados dos clientes; Santos aprovou.'],
    [['Bruno Dias Lima'], 'Prazo de 30 dias; suco de lima; Lima aprovou.'],
    [['Bruno Dias Lima'], 'Dias depois o Bruno ligou.'],
    [['Carla Rosa Campos'], 'camisa rosa, os campos do formulário; Rosa e Campos assinaram'],
    [[JF], 'JOANA pediu'],
    [[JF], 'a joana pediu'],
    [['Joana Conceição Ficticia'], 'a Conceição pediu; CONCEIÇÃO aprovou'],
    [['Joana Conceição Ficticia'], 'a Conceicao pediu'],
    [['Removido Ficticia'], '[e-mail removido] Removido'],
    [[JF], 'Joanabela e Ficticias'],
    [[JF], 'A Joana pediu o relatório. Falei com a Ficticia ontem. Joana Ficticia confirmou.'],
    [['Joana Conceicao Ficticia'], 'a Conceição pediu; CONCEIÇÃO aprovou'],
    [['Joana Conceição Ficticia'], 'joana conceicao ficticia ligou'],
    [['Joana Conceição Ficticia'], NFD('a Conceição pediu')],
    [['Érica Ícaro Ficticia'], 'a Érica e o ÍCARO'],
    [["Ana-Clara D'Ávila"], "a Clara e a Ávila; D'Ávila assinou"],
    [['Carlos Ficticio Neto'], 'o Neto do cliente e o Carlos'],
    [['Ana dos Santos'], 'Dos Santos e Da Silva'],
    [[NFD('Joana Conceição Ficticia')], 'a Conceição pediu'],
    [['Carlos Ficticio Júnior'], 'o Júnior e o Junior; Carlos ligou'],
    [['Joana Conceição Ficticia'], NFD('JOANA CONCEIÇÃO FICTICIA ligou')],
    [['Joana Conceição Ficticia'], NFD('Conceição pediu a revisão da ação')],
    [['Ana Exemplo Lima', 'Bruno Exemplo Rocha'], 'Ana Exemplo Lima falou com Bruno Exemplo Rocha; Exemplo e Rocha assinaram.'],
    [['Nome Removido Telefone'], 'Nome e Removido e Telefone.'],
    // M-1 do 0009 (04-regressao do 0011): bordas das partes.
    [['joana ficticia'], 'Joana pediu e a Ficticia aprovou'],
    [['ANA FICTICIA'], 'Ana pediu; a ana não'],
    [['Carlos Van Der Berg'], 'Van Der Berg ligou; o Carlos e a Berg'],
    [['Ana de Souza'], 'De acordo com a Ana, a Souza assina.'],
    [['Ana dos Santos'], 'DOS SANTOS aprovou'],
    [[JF], '(Joana), "Joana", Joana. Joana!'],
    [[JF], 'Joana2 e Joana_x e x_Joana e 2Joana'],
    [[JF], 'jOANA pediu'],
    [[JF], 'Joana\n\tFicticia confirmou'],
    [['Maria J. Ficticia'], 'a Maria J. Ficticia e a J. e a Maria'],
    [['Ana-Clara Ficticia'], 'a Ana-Clara pediu'],
    [['Ana Anabela Ficticia'], 'a Anabela e a Ana'],
    [['Érica Ficticia'], NFD('a Érica pediu; a érica não')],
    [['Carla Rosa Campos', 'Bruno Dias Lima'], 'Em 30 dias: camisa rosa, suco de lima, os campos do formulário. Rosa, Dias, Lima e Campos assinaram.'],
    [[], 'A Joana pediu; Rosa e Campos assinaram.'],
    // B-1 do 0011: nome grudado.
    [[JF], 'A Joana2 pediu'],
    [[JF], 'Usuário Joana_Ficticia aprovou'],
    [[JF], 'Usuário joana_ficticia aprovou'],
    [[JF], 'Siga @JoanaFicticia'],
    [[JF], 'Falei com JoanaFicticia'],
    [[JF], 'ContatoJoana e 2Joana e x_Joana'],
    [[JF], 'JOANA2 e JOANA_X'],
    [[JF], 'JoanaSilva ligou'],
    [[JF], 'JOANAFicticia'],
    [[JF], 'JOANAFICTICIA e joana2 e jOANA'],
    [['Ana Ficticia'], 'A Mariana pediu'],
    [['Ana Ficticia'], 'ANATEL e ANABELA'],
    [['Ana Ficticia'], 'AnAna'],
    [['Ana Ficticia'], 'MariAna'],
    [['Carla Rosa Campos'], 'RosaTech'],
    [[JF], 'a Joana_Ficticia_2'],
    // 04-regressao do 0012: texto comum fica igual.
    [['Ana Ficticia'], 'A ANAC, a ANATEL e o ANALISTA aprovaram.'],
    [['Ana Ficticia'], 'Mariana, Anabela, Banana, Ananias e ANAlise.'],
    [['Ana Ficticia'], 'campo_analise, tabela_ANALISE e var_Analise'],
    [['Ana Ficticia'], NFD('MARIANA e Mariana')],
    [['Carla Rosa Campos'], 'ROSACEA, Rosado, Camposanto e CAMPOSINHO'],
    [[JF], 'Joanasilva, JOANASILVA, joanasilva e FICTICIAS'],
  ];

  it.each(CASOS)('nomes %j, texto %j: temNome === (minimizar com o nome !== minimizar sem o nome)', (nomes, texto) => {
    expect(temNome(texto, nomes)).toBe(minimizar(texto, { nomes }) !== minimizar(texto));
  });

  it('a lista tem casos dos dois lados', () => {
    const sim = CASOS.filter(([nomes, texto]) => temNome(texto, nomes)).length;
    expect(sim).toBeGreaterThan(30);
    expect(CASOS.length - sim).toBeGreaterThan(10);
  });

  it('só a etapa do nome: cabeçalho de e-mail e e-mail não contam; parte em minúscula também não (risco aceito no 0011)', () => {
    expect(temNome('Para: o financeiro', [JF])).toBe(false);
    expect(temNome('De: o financeiro\nTexto', [JF])).toBe(false);
    expect(temNome('contato@exemplo.test', ['Contato Ficticio'])).toBe(false);
    expect(temNome('a joana pediu', [JF])).toBe(false);
  });

  it('sim para o nome inteiro, a parte com maiúscula e o nome grudado; não sem nome e com nome de menos de 3 letras', () => {
    for (const t of ['Pedido da Joana Ficticia', 'joana ficticia monta', 'Hoje a Joána Fictícia junta', 'Depende da Joana', 'JoanaFicticia', 'Joana_Ficticia', 'Joana2'])
      expect(temNome(t, [JF]), t).toBe(true);
    expect(temNome('Pedido da Joana', [])).toBe(false);
    expect(temNome('Pedido Li', ['Li'])).toBe(false);
  });
});

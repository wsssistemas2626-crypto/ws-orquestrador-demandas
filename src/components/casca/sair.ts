// A decisão do "Sair" (0.4.2, ORQ-06 do DEC-DEM-20261130-0020-v1), fora do componente para ter teste sem DOM. O sair só
// deu certo quando a chamada devolveu um objeto sem erro. Erro devolvido (429 do limite, 5xx), exceção (rede fora) ou
// resposta fora do formato contam como falha: a sessão pode continuar aberta no servidor, e a tela não finge que saiu.
// Nada daqui lê sessão, cookie nem rota (CV-16): quem encerra é a função que o BotaoSair passa.
export type ResultadoDoSair = 'saiu' | 'falhou';

// Textos fixos da 02-triagem, para revisão da ux-ui-design.
export const TEXTOS_SAIR = {
  sair: 'Sair',
  saindo: 'Saindo…',
  falhou: 'Não foi possível sair. Sua sessão pode continuar aberta neste navegador. Tente de novo.',
  deNovo: 'Tentar sair de novo',
} as const;

export async function tentarSair(encerrar: () => Promise<unknown>): Promise<ResultadoDoSair> {
  try {
    const resposta = await encerrar();
    if (resposta === null || typeof resposta !== 'object') return 'falhou';
    return (resposta as { error?: unknown }).error ? 'falhou' : 'saiu';
  } catch {
    return 'falhou';
  }
}

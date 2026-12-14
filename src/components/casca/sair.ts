// A decisão do "Sair" (0.4.2, ORQ-06 do DEC-DEM-20261130-0020-v1), fora do componente para ter teste sem DOM. O sair só
// deu certo quando a chamada devolveu um objeto sem erro. Erro devolvido (429 do limite, 5xx), exceção (rede fora) ou
// resposta fora do formato contam como falha: a sessão pode continuar aberta no servidor, e a tela não finge que saiu.
// Nada daqui lê sessão, cookie nem rota (CV-16): quem encerra é a função que o useSair passa.
// 0.5.0 (B-4 do DEC-DEM-20261214-0021-v1): o estado do Sair (parado, saindo, falhou) vira um redutor puro, dono da casca.
export type ResultadoDoSair = 'saiu' | 'falhou';

// Textos da 03 do DEC-DEM-20261214-0021-v1 (seção 8.1, T-03).
export const TEXTOS_SAIR = {
  sair: 'Sair',
  saindo: 'Saindo…',
  falhou: 'Não foi possível sair. Sua sessão pode continuar aberta. Tente de novo pelo menu.',
  deNovo: 'Tentar sair de novo',
  fecharAviso: 'Fechar aviso',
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

// 0.5.0 (B-4 do DEC-DEM-20261214-0021-v1; 02, seção 3; ADR-43 e ADR-44): o estado do Sair é da casca, num redutor puro,
// e não do botão; fechar a gaveta não descarta o resultado. O sucesso não é evento: a tela vai a /entrar e a casca sai
// da tela. Nenhuma função daqui lê sessão, cookie, rota, armazenamento ou histórico (CV-16, GS-06).
export type FaseDoSair = 'parado' | 'saindo' | 'falhou';
export type EstadoDoSair = Readonly<{ fase: FaseDoSair; falhas: number; avisoAberto: boolean; pedidoDeFoco: number }>;
export type EventoDoSair = Readonly<{ tipo: 'iniciou' }> | Readonly<{ tipo: 'falhou' }> | Readonly<{ tipo: 'fechouAviso' }>;

export const ESTADO_INICIAL_DO_SAIR: EstadoDoSair = Object.freeze({ fase: 'parado', falhas: 0, avisoAberto: false, pedidoDeFoco: 0 });

export function proximoEstadoDoSair(estado: EstadoDoSair, evento: EventoDoSair): EstadoDoSair {
  switch (evento.tipo) {
    case 'iniciou':
      // Já saindo: nada muda (GS-10). Senão, o aviso sai da tela durante o "Saindo…" (CA-04.3).
      return estado.fase === 'saindo' ? estado : { ...estado, fase: 'saindo', avisoAberto: false };
    case 'falhou':
      return estado.fase === 'saindo'
        ? { fase: 'falhou', falhas: estado.falhas + 1, avisoAberto: true, pedidoDeFoco: estado.pedidoDeFoco + 1 }
        : estado;
    case 'fechouAviso':
      // As falhas ficam: o botão continua "Tentar sair de novo" (GS-11).
      return estado.fase === 'falhou' && estado.avisoAberto ? { ...estado, avisoAberto: false } : estado;
    default: {
      const desconhecido: never = evento;
      return desconhecido;
    }
  }
}

export const avisoVisivel = (estado: EstadoDoSair): boolean => estado.fase === 'falhou' && estado.avisoAberto;

export function rotuloDoBotao(estado: EstadoDoSair): string {
  if (estado.fase === 'saindo') return TEXTOS_SAIR.saindo;
  return estado.falhas > 0 ? TEXTOS_SAIR.deNovo : TEXTOS_SAIR.sair;
}

// ADR-44: uma região role="status" por local, com o texto só no local ativo.
export type LocalDoAviso = 'cabecalho' | 'gaveta';
export const localAtivoDoAviso = (gavetaAberta: boolean): LocalDoAviso => (gavetaAberta ? 'gaveta' : 'cabecalho');
export const regiaoDoSairExiste = (estado: EstadoDoSair): boolean => estado.fase !== 'parado';

export type ConteudoDaRegiao = 'saindo' | 'aviso' | null;
export function conteudoDaRegiao(estado: EstadoDoSair, local: LocalDoAviso, localAtivo: LocalDoAviso): ConteudoDaRegiao {
  if (local !== localAtivo) return null;
  if (avisoVisivel(estado)) return 'aviso';
  // A linha "Saindo…" é só da barra do celular (03, 3.1); na gaveta, o próprio botão já diz "Saindo…".
  return estado.fase === 'saindo' && local === 'cabecalho' ? 'saindo' : null;
}

// 03, 2.2: depois de "Fechar aviso", o foco vai ao botão de saída visível do mesmo local; na barra do celular, que não
// tem esse botão, a "Menu". Nunca ao body (CA-04.2).
export function destinoAoFecharAviso(local: LocalDoAviso, botaoSairVisivel: boolean): 'botaoSair' | 'menu' {
  return local === 'gaveta' || botaoSairVisivel ? 'botaoSair' : 'menu';
}

// T02 do DEC-DEM-20261214-0021-v1 (D-06): o que o CabecalhoPainel repassa às duas áreas.
export type ControleDoSair = { estado: EstadoDoSair; sair: () => void; fecharAviso: () => void };

// A condução da saída, com os passos injetados para ter teste sem DOM: um encerramento por vez (GS-10); /entrar só
// com 'saiu' (GS-01); na falha, a guarda solta e o redutor recebe `falhou`. Com 'saiu', a guarda fica ligada: a casca
// está saindo da tela.
export type PassosDaSaida = {
  emAndamento: { current: boolean };
  despachar: (evento: EventoDoSair) => void;
  encerrar: () => Promise<unknown>;
  irParaEntrar: () => void;
};

export async function conduzirSaida(passos: PassosDaSaida): Promise<void> {
  if (passos.emAndamento.current) return;
  passos.emAndamento.current = true;
  passos.despachar({ tipo: 'iniciou' });
  const resultado = await tentarSair(passos.encerrar);
  if (resultado === 'saiu') {
    passos.irParaEntrar();
    return;
  }
  passos.emAndamento.current = false;
  passos.despachar({ tipo: 'falhou' });
}

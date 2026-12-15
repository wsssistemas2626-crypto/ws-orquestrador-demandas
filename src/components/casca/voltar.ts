// O voltar e o avançar do histórico com a gaveta aberta (R-03; ADR-41 e ADR-42 do DEC-DEM-20261214-0021-v1). A gaveta
// ouve popstate só enquanto aberta e fecha pelo mesmo caminho de Esc e véu, sem entrada própria no histórico. Quando o
// caminho mudou, ela reserva o foco para "Menu"; o FocoNaTrocaDeTela consome a reserva na troca de tela. O endereço
// lido só é comparado e guardado: nunca vira navegação, link ou texto (GS-07).
export type AlvoDoVoltar = {
  addEventListener(tipo: 'popstate', ouvinte: () => void): void;
  removeEventListener(tipo: 'popstate', ouvinte: () => void): void;
};

export function ouvirVoltar(alvo: AlvoDoVoltar, aoVoltar: () => void): () => void {
  const ouvinte = () => aoVoltar();
  alvo.addEventListener('popstate', ouvinte);
  return () => alvo.removeEventListener('popstate', ouvinte);
}

export function reservaDoVoltar(caminhoDaTela: string | null, caminhoDoEndereco: string): string | null {
  return caminhoDoEndereco === caminhoDaTela ? null : caminhoDoEndereco;
}

export function alvoDoFocoNaTroca(reservado: string | null, caminho: string | null): 'menu' | 'h1' {
  return reservado !== null && reservado === caminho ? 'menu' : 'h1';
}

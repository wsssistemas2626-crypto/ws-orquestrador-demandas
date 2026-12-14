'use client';

// Aviso do Sair (03, 3.4, C4; ADR-44 do DEC-DEM-20261214-0021-v1). Uma região role="status" por local (cabeçalho e
// gaveta), que só existe depois da primeira tentativa de sair: as páginas sem tentativa não ganham região. O texto fica
// só na região do local ativo (a gaveta, se aberta; senão o cabeçalho), para haver um só aviso no DOM (CA-03.6). Mostra
// só a constante, nunca nada do servidor (GS-05). Sem conteúdo, não tem altura nem caixa. Visual do Alerta de erro.
import { conteudoDaRegiao, regiaoDoSairExiste, TEXTOS_SAIR, type EstadoDoSair, type LocalDoAviso } from './sair';

type Props = { estado: EstadoDoSair; local: LocalDoAviso; localAtivo: LocalDoAviso; aoFechar: () => void; className?: string };

const CAIXA = 'flex flex-wrap items-start gap-2 rounded-campo border-l-4 border-erro bg-erro-fundo px-4 py-3 text-erro';

export function AvisoDoSair({ estado, local, localAtivo, className }: Props) {
  if (!regiaoDoSairExiste(estado)) return null;
  const conteudo = conteudoDaRegiao(estado, local, localAtivo);
  const classe = conteudo === 'aviso' ? [CAIXA, className].filter(Boolean).join(' ') : conteudo === 'saindo' ? 'px-4 pb-2' : undefined;
  return (
    <div data-aviso-do-sair={conteudo === 'aviso' ? local : undefined} className={classe}>
      <div role="status" className="min-w-0 flex-1">
        {conteudo === 'aviso' ? TEXTOS_SAIR.falhou : null}
        {conteudo === 'saindo' ? <span className="text-sm font-semibold text-texto-claro md:hidden">{TEXTOS_SAIR.saindo}</span> : null}
      </div>
    </div>
  );
}

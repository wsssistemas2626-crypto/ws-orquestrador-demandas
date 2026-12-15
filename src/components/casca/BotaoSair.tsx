'use client';

// "Sair" da casca (03, 3.2 e 3.3; CV-16). 0.5.0 (ADR-43 do DEC-DEM-20261214-0021-v1): só apresentação. O estado é da
// casca (useSair, no CabecalhoPainel), o mesmo no menu lateral e na gaveta. "Saindo…" desabilitado durante a saída;
// "Tentar sair de novo" depois da primeira falha, até a saída dar certo. Nada de link: não existe saída por GET. Depois
// de uma falha, o botão pega o foco uma vez por falha, só se estiver visível e já montado quando ela chegou: o do menu
// lateral escondido abaixo de 768 px não pega, e a gaveta reaberta não rouba o foco de "Fechar menu".
import { useEffect, useRef, type RefObject } from 'react';
import { Botao } from '../Botao';
import { rotuloDoBotao, TEXTOS_SAIR, type EstadoDoSair } from './sair';

type Props = { estado: EstadoDoSair; aoSair: () => void; refDoBotao: RefObject<HTMLButtonElement | null>; className?: string };

export function BotaoSair({ estado, aoSair, refDoBotao, className }: Props) {
  const pedidoVisto = useRef(estado.pedidoDeFoco);

  useEffect(() => {
    if (estado.pedidoDeFoco === pedidoVisto.current) return;
    pedidoVisto.current = estado.pedidoDeFoco;
    const botao = refDoBotao.current;
    if (botao && botao.getClientRects().length > 0) botao.focus();
  }, [estado.pedidoDeFoco, refDoBotao]);

  return (
    <Botao
      ref={refDoBotao}
      variante="sobre-escuro"
      onClick={aoSair}
      carregando={estado.fase === 'saindo'}
      textoCarregando={TEXTOS_SAIR.saindo}
      className={className}
    >
      {rotuloDoBotao(estado)}
    </Botao>
  );
}

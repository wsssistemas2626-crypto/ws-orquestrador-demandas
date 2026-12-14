'use client';

// Foco no h1 ao trocar de tela pelo painel, e não na primeira carga (03, 3.2; a regra da 0.1.13 sem mudança): na
// primeira carga, o primeiro Tab é o "Pular para o conteúdo". Um componente só, para a regra não rodar duas vezes (menu
// lateral e gaveta); ao ativar um item da gaveta, este foco vem depois do fechamento e prevalece (ADR-15).
//
// 0.5.0 (R-03; ADR-42 do DEC-DEM-20261214-0021-v1): quando a gaveta fecha pela volta ou pelo avanço do histórico, ela
// reserva o foco para "Menu" com o caminho novo; se a troca é para esse caminho, o foco fica em "Menu", e não no h1.
import { usePathname } from 'next/navigation';
import { useEffect, useRef, type RefObject } from 'react';
import { alvoDoFocoNaTroca } from './voltar';

type Props = {
  reservaDeFoco: RefObject<string | null>;
  botaoMenu: RefObject<HTMLButtonElement | null>;
};

export function FocoNaTrocaDeTela({ reservaDeFoco, botaoMenu }: Props) {
  const caminho = usePathname();
  // O caminho da última tela focada. Comparar o caminho, e não "já rodou uma vez", porque o efeito roda duas vezes na
  // mesma tela em modo estrito do React.
  const caminhoAnterior = useRef(caminho);

  // eslint-disable-next-line react-hooks/immutability -- ADR-42: o efeito zera o ref da reserva (ver abaixo), e não um valor de render.
  useEffect(() => {
    if (caminhoAnterior.current === caminho) return;
    caminhoAnterior.current = caminho;
    // ADR-42: a reserva vale para uma troca só, e sai em toda troca.
    const reservado = reservaDeFoco.current;
    // eslint-disable-next-line react-hooks/immutability -- ADR-42: a prop é o ref da reserva (useRef do CabecalhoPainel), e consumi-la é zerar o current; o nome reservaDeFoco é o da G7 do plano, que os testes de fonte fixam.
    reservaDeFoco.current = null;
    if (alvoDoFocoNaTroca(reservado, caminho) === 'menu') {
      botaoMenu.current?.focus();
      return;
    }
    const h1 = document.querySelector<HTMLElement>('main h1');
    if (!h1) return;
    if (!h1.hasAttribute('tabindex')) h1.setAttribute('tabindex', '-1');
    h1.focus();
  }, [caminho, reservaDeFoco, botaoMenu]);

  return null;
}

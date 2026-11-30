'use client';

// "Sair" da casca (03, 3.2 e 3.3; CV-16): a mesma função de hoje, pelo cliente do Better Auth (T37), que encerra a
// sessão no servidor por POST com Origin; depois a tela vai a /entrar, e entrar de novo pede o código (C-05). Um
// componente só, usado pelo menu lateral e pela gaveta; enquanto sai, "Saindo…" e desabilitado. Nada de link: não existe
// saída por GET.
//
// 0.4.2 (ORQ-06 do DEC-DEM-20261130-0020-v1; muda o desenho da 03, 3.4, que mandava a /entrar também na falha): a tela
// só vai a /entrar quando o sair deu certo (tentarSair, sair.ts). Com falha (429, 5xx ou rede), fica onde está, mostra o
// aviso fixo de que a sessão pode continuar aberta, com anúncio (role="alert", o padrão do Alerta de envio), e o botão
// vira "Tentar sair de novo" e recebe o foco (desabilitado durante o "Saindo…", ele o tinha perdido).
import { useRouter } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import { authClient } from '../../lib/auth-cliente';
import { Alerta } from '../Alerta';
import { Botao } from '../Botao';
import { TEXTOS_SAIR, tentarSair } from './sair';

export function BotaoSair({ className }: { className?: string }) {
  const router = useRouter();
  const [saindo, setSaindo] = useState(false);
  // Quantas tentativas falharam: zero, nenhum aviso; cada falha nova devolve o foco ao botão.
  const [falhas, setFalhas] = useState(0);
  const botao = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (falhas > 0) botao.current?.focus();
  }, [falhas]);

  async function sair() {
    setSaindo(true);
    const resultado = await tentarSair(async () => {
      return await authClient().signOut();
    });
    if (resultado === 'saiu') {
      router.replace('/entrar');
      router.refresh();
      return;
    }
    setSaindo(false);
    setFalhas((n) => n + 1);
  }

  return (
    <>
      {falhas > 0 ? (
        <Alerta tipo="erro" envio>
          {TEXTOS_SAIR.falhou}
        </Alerta>
      ) : null}
      <Botao ref={botao} variante="sobre-escuro" onClick={sair} carregando={saindo} textoCarregando={TEXTOS_SAIR.saindo} className={className}>
        {falhas > 0 ? TEXTOS_SAIR.deNovo : TEXTOS_SAIR.sair}
      </Botao>
    </>
  );
}

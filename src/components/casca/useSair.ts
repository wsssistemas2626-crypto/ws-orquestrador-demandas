// O Sair da casca (CV-16; ADR-43 do DEC-DEM-20261214-0021-v1): o único lugar que encerra a sessão, pelo cliente do
// Better Auth (POST com Origin), e que vai a /entrar. Chamado só pelo CabecalhoPainel, que repassa o estado às duas
// áreas; o resultado não depende da gaveta nem do botão (B-4, GS-02).
import { useRouter } from 'next/navigation';
import { useCallback, useReducer, useRef } from 'react';
import { authClient } from '../../lib/auth-cliente';
import { conduzirSaida, ESTADO_INICIAL_DO_SAIR, proximoEstadoDoSair, type ControleDoSair } from './sair';

export function useSair(): ControleDoSair {
  const router = useRouter();
  const [estado, despachar] = useReducer(proximoEstadoDoSair, ESTADO_INICIAL_DO_SAIR);
  const emAndamento = useRef(false);

  const sair = useCallback(() => {
    void conduzirSaida({
      emAndamento,
      despachar,
      encerrar: async () => {
        return await authClient().signOut();
      },
      irParaEntrar: () => {
        router.replace('/entrar');
        router.refresh();
      },
    });
  }, [router]);

  const fecharAviso = useCallback(() => despachar({ tipo: 'fechouAviso' }), []);

  return { estado, sair, fecharAviso };
}

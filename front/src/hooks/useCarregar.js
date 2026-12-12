/* Busca dados de um service e controla carregando / erro / recarregar.
 * Uso: const { dados, carregando, erro, recarregar } = useCarregar(() => service.algo(), []); */
import { useCallback, useEffect, useRef, useState } from 'react';

export function useCarregar(funcao, dependencias = []) {
  const [dados, setDados] = useState(null);
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState(null);
  const montado = useRef(true);

  const recarregar = useCallback(async () => {
    setCarregando(true);
    setErro(null);
    try {
      const r = await funcao();
      if (montado.current) setDados(r);
      return r;
    } catch (e) {
      if (montado.current) setErro(e);
      return null;
    } finally {
      if (montado.current) setCarregando(false);
    }
  }, dependencias); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    montado.current = true;
    recarregar();
    return () => {
      montado.current = false;
    };
  }, [recarregar]);

  return { dados, setDados, carregando, erro, recarregar };
}

import { useEffect, useState } from 'react';

// Conta de 0 até o valor quando o número aparece (respeita reduced-motion)
export function useNumeroAnimado(alvo, duracao = 1200) {
  const [valor, setValor] = useState(0);
  useEffect(() => {
    if (alvo == null) return undefined;
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) {
      setValor(alvo);
      return undefined;
    }
    let quadro;
    const inicio = performance.now();
    const passo = (agora) => {
      const t = Math.min(1, (agora - inicio) / duracao);
      setValor(Math.round(alvo * (1 - Math.pow(1 - t, 3))));
      if (t < 1) quadro = requestAnimationFrame(passo);
    };
    quadro = requestAnimationFrame(passo);
    return () => cancelAnimationFrame(quadro);
  }, [alvo, duracao]);
  return valor;
}

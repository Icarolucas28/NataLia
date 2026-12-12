import { useEffect, useRef } from 'react';

/* Pausa as animações de um elemento (e dos filhos) enquanto ele está fora
 * da tela. Economiza GPU/bateria: a neve e a vila só se mexem quando vistas. */
export function usePausarForaDaTela() {
  const ref = useRef(null);
  useEffect(() => {
    const el = ref.current;
    if (!el || !('IntersectionObserver' in window)) return undefined;
    const obs = new IntersectionObserver(([e]) => el.classList.toggle('pausado', !e.isIntersecting), { rootMargin: '80px' });
    obs.observe(el);
    return () => obs.disconnect();
  }, []);
  return ref;
}

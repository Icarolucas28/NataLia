import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';

// Ao trocar de tela, volta para o topo
export function RolarParaTopo() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' });
  }, [pathname]);
  return null;
}

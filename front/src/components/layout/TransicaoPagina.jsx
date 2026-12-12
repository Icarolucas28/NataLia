/* Entrada suave (fade + leve subida) a cada troca de tela.
 * A chave é o caminho: ao navegar, o conteúdo novo entra animado. */
import { useLocation } from 'react-router-dom';

export function TransicaoPagina({ children }) {
  const { pathname } = useLocation();
  return (
    <div key={pathname} className="transicao-pagina">
      {children}
    </div>
  );
}

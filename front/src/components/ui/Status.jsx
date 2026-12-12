/* Selo de status com um único vocabulário: Disponível → Apadrinhada → Entregue */
import { ROTULOS_STATUS } from '../../utils/constantes';

export function Status({ valor, children }) {
  return <span className={`chip chip--${valor}`}>{children || ROTULOS_STATUS[valor] || valor}</span>;
}

/* Versão compacta da cartinha para listas (confirmar, apadrinhamento confirmado) */
import { Avatar } from './Avatar';
import { formatarMoeda } from '../../utils/formatadores';
import './CartinhaLinha.css';

export function CartinhaLinha({ cartinha, children, carimbo }) {
  return (
    <div className="cartinha-linha">
      <Avatar nome={cartinha.primeiro_nome} idade={cartinha.idade} tamanho={42} />
      <div className="cartinha-linha__info">
        <strong>
          {cartinha.primeiro_nome} · {cartinha.idade} anos
        </strong>
        <span className="cartinha-linha__pedido">{cartinha.presente_pedido}</span>
        {children}
      </div>
      <strong className="cartinha-linha__valor">{formatarMoeda(cartinha.valor_estimado)}</strong>
      {carimbo}
    </div>
  );
}

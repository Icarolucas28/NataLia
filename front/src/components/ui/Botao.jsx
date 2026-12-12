/* Botão padrão. variante: primario | verde | dourado | contorno | fantasma | perigo | neutro
 * Aceita "para" (vira <Link>) e "carregando" (mostra o giro e bloqueia). */
import { Link } from 'react-router-dom';
import { Icone } from './Icone';

export function Botao({
  variante = 'primario',
  pequeno,
  bloco,
  carregando,
  icone,
  iconeDireita,
  para,
  children,
  className = '',
  type = 'button',
  ...resto
}) {
  const classes = ['btn', `btn--${variante}`, pequeno && 'btn--pequeno', bloco && 'btn--bloco', carregando && 'btn--carregando', className]
    .filter(Boolean)
    .join(' ');

  const conteudo = (
    <>
      {carregando ? <span className="btn__giro" aria-hidden="true" /> : icone && <Icone nome={icone} tamanho={18} />}
      {children}
      {iconeDireita && !carregando && <Icone nome={iconeDireita} tamanho={18} />}
    </>
  );

  if (para) {
    return (
      <Link to={para} className={classes} {...resto}>
        {conteudo}
      </Link>
    );
  }
  return (
    <button type={type} className={classes} aria-busy={carregando || undefined} disabled={carregando || resto.disabled} {...resto}>
      {conteudo}
    </button>
  );
}

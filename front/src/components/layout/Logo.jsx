import { Link } from 'react-router-dom';
import { siteConfig } from '../../config/site.config';
import { Guirlanda } from '../../elementos/Guirlanda';
import { Icone } from '../ui/Icone';

export function Logo({ subtitulo = siteConfig.campanha.assinatura, para = '/' }) {
  return (
    <Link to={para} className="logo" aria-label={`${siteConfig.campanha.nome}, página inicial`}>
      {siteConfig.elementos.guirlandaNoLogo ? (
        <Guirlanda tamanho={42} />
      ) : (
        <span className="logo__icone">
          <Icone nome="presente" tamanho={22} />
        </span>
      )}
      <span className="logo__texto">
        <strong>{siteConfig.campanha.nome}</strong>
        <small>{subtitulo}</small>
      </span>
    </Link>
  );
}

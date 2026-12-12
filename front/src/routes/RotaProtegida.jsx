/* RF08 / RNF03 · cada área só abre para o perfil certo.
 * (O back-end também confere o perfil em cada rota: isto é só a interface.) */
import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { ROTA_INICIAL } from '../utils/constantes';
import { CarregandoPagina } from '../components/ui/Carregando';

export function RotaProtegida({ perfil }) {
  const { usuario, carregando } = useAuth();
  const local = useLocation();

  if (carregando) {
    return (
      <div className="container">
        <CarregandoPagina />
      </div>
    );
  }
  if (!usuario) return <Navigate to="/entrar" replace state={{ de: local.pathname }} />;
  if (usuario.perfil !== perfil) return <Navigate to={ROTA_INICIAL[usuario.perfil]} replace />;
  return <Outlet />;
}

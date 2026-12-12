import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { TransicaoPagina } from '../components/layout/TransicaoPagina';
import { Cabecalho } from '../components/layout/Cabecalho';
import { useAuth } from '../context/AuthContext';

export function InstituicaoLayout() {
  const { usuario } = useAuth();
  const { pathname } = useLocation();
  const aprovada = usuario?.status_instituicao === 'aprovada';

  // RF09 · sem aprovação, a instituição só vê a tela de análise
  if (!aprovada && pathname !== '/instituicao/analise') return <Navigate to="/instituicao/analise" replace />;
  if (aprovada && pathname === '/instituicao/analise') return <Navigate to="/instituicao/cartinhas" replace />;

  const links = aprovada
    ? [
        { rotulo: 'Cartinhas', para: '/instituicao/cartinhas', exato: true },
        { rotulo: 'Nova cartinha', para: '/instituicao/cartinhas/nova' },
      ]
    : [];

  return (
    <>
      <Cabecalho subtitulo={`Área da instituição · ${usuario?.nome}`} links={links} mostrarUsuario />
      <main id="conteudo" className="container pagina">
        <TransicaoPagina>
          <Outlet />
        </TransicaoPagina>
      </main>
    </>
  );
}

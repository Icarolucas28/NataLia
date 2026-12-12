import { Outlet } from 'react-router-dom';
import { TransicaoPagina } from '../components/layout/TransicaoPagina';
import { Cabecalho } from '../components/layout/Cabecalho';

const LINKS = [
  { rotulo: 'Instituições', para: '/admin/instituicoes', exato: true },
];

export function AdminLayout() {
  return (
    <>
      <Cabecalho subtitulo="Administração" links={LINKS} mostrarUsuario />
      <main id="conteudo" className="container pagina">
        <TransicaoPagina>
          <Outlet />
        </TransicaoPagina>
      </main>
    </>
  );
}

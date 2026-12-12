import { Outlet } from 'react-router-dom';
import { TransicaoPagina } from '../components/layout/TransicaoPagina';
import { Cabecalho } from '../components/layout/Cabecalho';
import { SelecaoProvider } from '../context/SelecaoContext';

const LINKS = [
  { rotulo: 'Sugestões', para: '/padrinho/sugestoes' },
  { rotulo: 'Meus apadrinhamentos', para: '/padrinho/apadrinhamentos' },
  { rotulo: 'Meu perfil', para: '/padrinho/perfil' },
];

export function PadrinhoLayout() {
  return (
    <SelecaoProvider>
      <Cabecalho subtitulo="Área do padrinho" links={LINKS} mostrarUsuario />
      <main id="conteudo" className="container pagina">
        <TransicaoPagina>
          <Outlet />
        </TransicaoPagina>
      </main>
    </SelecaoProvider>
  );
}

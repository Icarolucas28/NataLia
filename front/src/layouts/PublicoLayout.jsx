import { Outlet, useLocation } from 'react-router-dom';
import { TransicaoPagina } from '../components/layout/TransicaoPagina';
import { Cabecalho } from '../components/layout/Cabecalho';
import { Rodape } from '../components/layout/Rodape';
import { Botao } from '../components/ui/Botao';
import { useAuth } from '../context/AuthContext';
import { ROTA_INICIAL } from '../utils/constantes';

const LINKS_HOME = [
  { rotulo: 'A campanha', ancora: 'campanha' },
  { rotulo: 'Como funciona', ancora: 'como-funciona' },
  { rotulo: 'Impacto', ancora: 'impacto' },
  { rotulo: 'Dúvidas', ancora: 'duvidas' },
];

export function PublicoLayout() {
  const { pathname } = useLocation();
  const { usuario } = useAuth();
  const naHome = pathname === '/';

  const acoes = usuario ? (
    <Botao para={ROTA_INICIAL[usuario.perfil]} pequeno iconeDireita="seta">
      Minha área
    </Botao>
  ) : naHome ? (
    <>
      <Botao variante="contorno" pequeno para="/entrar">
        Entrar
      </Botao>
      <Botao pequeno para="/cadastro/padrinho">
        Quero apadrinhar
      </Botao>
    </>
  ) : (
    <Botao variante="fantasma" pequeno para="/" icone="voltar">
      Voltar à campanha
    </Botao>
  );

  return (
    <>
      <Cabecalho links={naHome ? LINKS_HOME : []} acoes={acoes} />
      <main id="conteudo">
        <TransicaoPagina>
          <Outlet />
        </TransicaoPagina>
      </main>
      {naHome && <Rodape />}
    </>
  );
}

/* Cabeçalho de vidro fosco + varal de luzes.
 * links: [{ rotulo, para }] para as áreas logadas
 * ou [{ rotulo, ancora }] para rolar até uma seção da página inicial */
import { memo } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { VaralDeLuzes } from '../../elementos/VaralDeLuzes';
import { Logo } from './Logo';
import { BotaoTema } from './BotaoTema';
import { Botao } from '../ui/Botao';
import { inicial } from '../../utils/formatadores';
import './Cabecalho.css';

const rolar = (id) => document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });

// o varal não muda nunca: memo evita redesenhá-lo a cada troca de tela
const Varal = memo(VaralDeLuzes);

export function Cabecalho({ subtitulo, links = [], acoes, mostrarUsuario = false }) {
  const { usuario, sair } = useAuth();
  const navegar = useNavigate();

  const aoSair = () => {
    sair();
    navegar('/');
  };

  return (
    <header className="topo">
      <div className="container topo__linha">
        <Logo subtitulo={subtitulo} />

        {links.length > 0 && (
          <nav className="topo__nav" aria-label="Principal">
            {links.map((l) =>
              l.ancora ? (
                <button key={l.rotulo} type="button" className="topo__link" onClick={() => rolar(l.ancora)}>
                  {l.rotulo}
                </button>
              ) : (
                <NavLink key={l.rotulo} to={l.para} end={l.exato} className={({ isActive }) => `topo__link ${isActive ? 'topo__link--ativo' : ''}`}>
                  {l.rotulo}
                </NavLink>
              ),
            )}
          </nav>
        )}

        <div className="topo__acoes">
          <BotaoTema />
          {acoes}
          {mostrarUsuario && usuario && (
            <>
              <span className="topo__avatar" title={usuario.nome} aria-hidden="true">
                {inicial(usuario.nome)}
              </span>
              <Botao variante="fantasma" pequeno onClick={aoSair} icone="sair">
                Sair
              </Botao>
            </>
          )}
        </div>
      </div>
      <Varal />
    </header>
  );
}

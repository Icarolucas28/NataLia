import { Link } from 'react-router-dom';
import { siteConfig } from '../../config/site.config';
import { Logo } from './Logo';
import { Botao } from '../ui/Botao';
import { Icone } from '../ui/Icone';

const rolar = (id) => document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });

const SECOES = [
  ['A campanha', 'campanha'],
  ['Como funciona', 'como-funciona'],
  ['Impacto', 'impacto'],
  ['Perguntas frequentes', 'duvidas'],
];

// Colinas e pinheiros em silhueta no topo do rodapé (desenho estático)
function HorizonteRodape() {
  const pinheiros = [[70, 1], [104, 0.7], [1180, 1.1], [1218, 0.75], [1370, 0.9]];
  return (
    <svg className="rodape__horizonte" viewBox="0 0 1440 70" preserveAspectRatio="none" aria-hidden="true">
      <path d="M0 70 V38 Q240 8 520 34 T1040 28 T1440 30 V70 Z" fill="rgba(255,255,255,.04)" />
      {pinheiros.map(([x, s]) => (
        <path key={x} transform={`translate(${x} 40) scale(${s})`} d="M0 -34 L10 -18 H5 L14 -4 H-14 L-5 -18 H-10 Z" fill="rgba(255,255,255,.06)" />
      ))}
    </svg>
  );
}

export function Rodape() {
  const { campanha, textos } = siteConfig;
  return (
    <footer className="rodape">
      <HorizonteRodape />
      <div className="container">
        <div className="rodape__chamada">
          <div>
            <strong>Faça parte do Natal Solidário {campanha.ano}.</strong>
            <span>Você paga o presente, a instituição entrega à criança.</span>
          </div>
          <div className="linha" style={{ gap: 10 }}>
            <Botao para="/cadastro/padrinho" variante="dourado" iconeDireita="seta">
              Quero apadrinhar
            </Botao>
            <Botao para="/cadastro/instituicao" variante="contorno" className="rodape__botao-claro">
              Sou uma instituição
            </Botao>
          </div>
        </div>

        <div className="rodape__grade">
          <div className="rodape__marca">
            <Logo />
            <p>{textos.rodape.descricao}</p>
          </div>
          <nav aria-label="Campanha">
            <h3>Campanha</h3>
            {SECOES.map(([rotulo, id]) => (
              <button key={id} type="button" onClick={() => rolar(id)}>
                {rotulo}
              </button>
            ))}
          </nav>
          <nav aria-label="Participe">
            <h3>Participe</h3>
            <Link to="/cadastro/padrinho">Quero apadrinhar</Link>
            <Link to="/cadastro/instituicao">Sou uma instituição</Link>
            <Link to="/entrar">Entrar</Link>
          </nav>
          <div>
            <h3>Realização</h3>
            <span className="rodape__contato">
              <Icone nome="estrela" tamanho={16} />
              {campanha.assinatura}
            </span>
            <span className="rodape__contato">
              <Icone nome="local" tamanho={16} />
              {campanha.cidade}
            </span>
          </div>
        </div>

        <div className="rodape__base">
          <span>
            © {campanha.ano} {campanha.assinatura} · Campanha de Natal {campanha.ano}
          </span>
          <span className="rodape__privacidade">
            <Icone nome="escudo" tamanho={15} />
            {textos.rodape.privacidade}
          </span>
          <button type="button" className="rodape__topo" onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}>
            Voltar ao topo ↑
          </button>
        </div>
      </div>
    </footer>
  );
}

/* =====================================================================
 * PÁGINA INICIAL (RF01) · pública, sem nenhum dado de criança
 * Seções: topo com a vila · números (árvore + painel) · como funciona ·
 * compromissos · dúvidas · chamada final + instituições
 * Todos os textos vêm de site.config.js → textos
 * ===================================================================== */
import { useState } from 'react';
import { siteConfig } from '../../config/site.config';
import { campanhaService } from '../../services/campanhaService';
import { useCarregar } from '../../hooks/useCarregar';
import { useContagem } from '../../hooks/useContagem';
import { useNumeroAnimado } from '../../hooks/useNumeroAnimado';
import { Botao } from '../../components/ui/Botao';
import { Icone } from '../../components/ui/Icone';
import { Esqueleto } from '../../components/ui/Carregando';
import { VilaNatalina } from '../../elementos/VilaNatalina';
import { EnvelopeCartinha } from '../../elementos/EnvelopeCartinha';
import { ArvoreImpacto } from '../../elementos/ArvoreImpacto';
import { CaixaDeCorreio } from '../../elementos/CaixaDeCorreio';
import { Neve } from '../../elementos/Neve';
import { ILUSTRACOES_CAMINHO } from '../../elementos/IlustracoesCaminho';
import { EnfeiteCard } from '../../elementos/EnfeiteCard';
import './Inicio.css';

function Topo({ numeros }) {
  const { hero } = siteConfig.textos;
  const dias = useContagem(siteConfig.campanha.dataFim);
  return (
    <section id="campanha" className="container hero-secao">
      <div className="hero card-decorado">
        <VilaNatalina />

        <div className="hero__conteudo">
          <div className="hero__texto">
            <div className="linha" style={{ gap: 10 }}>
              <span className="hero__chip">
                {hero.sobrelinha}
              </span>
              {dias > 0 && (
                <span className="hero__chip hero__chip--contagem">
                  <Icone nome="calendario" tamanho={14} /> faltam {dias} {dias === 1 ? 'dia' : 'dias'}
                </span>
              )}
            </div>
            <h1 className="hero__titulo">
              {hero.titulo} <em>{hero.tituloDestaque}</em>
            </h1>
            <p className="hero__subtitulo">{hero.subtitulo}</p>
            <div className="linha">
              <Botao para="/cadastro/padrinho" iconeDireita="seta" className="hero__botao-principal">
                {hero.botaoPrincipal}
              </Botao>
              <Botao para="/cadastro/instituicao" variante="contorno" className="hero__botao-secundario">
                {hero.botaoSecundario}
              </Botao>
            </div>
            <p className="hero__aviso">{hero.aviso}</p>
          </div>

          <EnvelopeCartinha aguardando={numeros?.disponiveis} />
        </div>
      </div>
    </section>
  );
}

function Numero({ valor, rotulo, detalhe, cor }) {
  const animado = useNumeroAnimado(valor);
  return (
    <div className="numero">
      <strong className={`numero__valor numero__valor--${cor}`}>{valor == null ? '–' : animado}</strong>
      <div>
        <span className="numero__rotulo">{rotulo}</span>
        <span className="numero__detalhe">{detalhe}</span>
      </div>
    </div>
  );
}

/* Números reais da campanha (GET /campanha/numeros, ver campanhaService).
 * Sem resposta da API, os números aparecem como "–" e a árvore fica apagada. */
function Impacto({ numeros, carregando }) {
  const { impacto } = siteConfig.textos;
  const pct = numeros?.total ? Math.round((numeros.atendidas / numeros.total) * 100) : 0;
  return (
    <section id="impacto" className="container secao">
      <div className="impacto">
        <div className="impacto__arvore card-decorado">
          <Neve quantidade={10} />
          {carregando ? <Esqueleto altura={360} raio={20} /> : <ArvoreImpacto total={numeros?.total ?? 0} acesas={numeros?.atendidas ?? 0} />}
          <p className="impacto__legenda">{impacto.legenda}</p>
        </div>

        <div className="impacto__dados card">
          <div>
            <span className="sobrelinha">{impacto.sobrelinha}</span>
            <h2 className="titulo-secao">{impacto.titulo}</h2>
          </div>
          <div className="impacto__numeros">
            <Numero valor={numeros?.atendidas} rotulo="Cartinhas apadrinhadas" detalhe={numeros ? `${numeros.entregues} ${numeros.entregues === 1 ? 'presente já entregue' : 'presentes já entregues'}` : 'Com padrinho'} cor="verde" />
            <Numero valor={numeros?.disponiveis} rotulo="Aguardando padrinho" detalhe="Pedidos ainda disponíveis" cor="vermelho" />
            <Numero valor={numeros?.total} rotulo="Cartinhas cadastradas" detalhe={`Na campanha de ${siteConfig.campanha.ano}`} cor="noite" />
          </div>
          <div className="impacto__progresso">
            <div className="linha entre">
              <strong>{pct}% das cartinhas já têm padrinho</strong>
              <span className="texto-2 mini">
                {numeros?.atendidas ?? 0} de {numeros?.total ?? 0}
              </span>
            </div>
            <div className="barra">
              <span style={{ width: `${pct}%` }} />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

function Caminho() {
  const { caminho } = siteConfig.textos;
  return (
    <section id="como-funciona" className="container secao">
      <div className="secao__cabecalho">
        <span className="sobrelinha">{caminho.sobrelinha}</span>
        <h2 className="titulo-secao">{caminho.titulo}</h2>
      </div>
      <ol className="caminho">
        {caminho.passos.map((passo, i) => {
          const Ilustracao = ILUSTRACOES_CAMINHO[i % ILUSTRACOES_CAMINHO.length];
          return (
            <li key={passo.titulo} className={`caminho__passo card lift caminho__passo--${i % 4}`}>
              <div className="caminho__topo">
                <span className="caminho__numero">{i + 1}</span>
                <span className="caminho__ilustracao">
                  <Ilustracao />
                </span>
              </div>
              <h3>{passo.titulo}</h3>
              <p>{passo.texto}</p>
            </li>
          );
        })}
      </ol>
    </section>
  );
}

function Compromissos() {
  return (
    <section className="container secao secao--compacta">
      <div className="compromissos">
        <h2 className="titulo-secao">Nossos compromissos</h2>
        <div className="grade">
          {siteConfig.textos.compromissos.map((c) => (
            <div key={c.titulo} className="compromisso">
              <span className="compromisso__icone">
                <Icone nome={c.icone} tamanho={22} />
              </span>
              <div>
                <h3>{c.titulo}</h3>
                <p>{c.texto}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

function Duvidas() {
  const [aberto, setAberto] = useState(0);
  const { duvidas, faq } = siteConfig.textos;
  return (
    <section id="duvidas" className="container secao">
      <div className="duvidas">
        <div className="duvidas__lado">
          <span className="sobrelinha">{duvidas.sobrelinha}</span>
          <h2 className="titulo-secao">{duvidas.titulo}</h2>
          <p className="texto-2">{duvidas.texto}</p>
          {/* a cada pergunta aberta, uma cartinha cai na caixa de correio */}
          <div className="duvidas__correio">
            <CaixaDeCorreio chave={aberto} />
            <strong className="duvidas__correio-titulo">{duvidas.correioTitulo}</strong>
            <p className="duvidas__correio-texto">{duvidas.correioTexto}</p>
          </div>
        </div>
        <div className="faq">
          {faq.map((item, i) => {
            const estaAberto = aberto === i;
            return (
              <div key={item.pergunta} className={`faq__item ${estaAberto ? 'faq__item--aberto' : ''}`}>
                <h3>
                  <button
                    type="button"
                    className="faq__pergunta"
                    aria-expanded={estaAberto}
                    aria-controls={`faq-${i}`}
                    onClick={() => setAberto(estaAberto ? -1 : i)}
                  >
                    {item.pergunta}
                    <span className="faq__sinal" aria-hidden="true" />
                  </button>
                </h3>
                <div id={`faq-${i}`} className="faq__painel" role="region" aria-hidden={!estaAberto}>
                  <div>
                    <p>{item.resposta}</p>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

function Chamadas() {
  const { chamadaFinal, instituicoes } = siteConfig.textos;
  return (
    <section className="container secao">
      <div className="chamada-final">
        <EnfeiteCard tipo="azevinho" tamanho={56} posicao="centro" className="chamada-final__enfeite" />
        <h2>{chamadaFinal.titulo}</h2>
        <p>{chamadaFinal.texto}</p>
        <div className="linha" style={{ justifyContent: 'center' }}>
          <Botao para="/cadastro/padrinho" iconeDireita="seta">
            {chamadaFinal.botao}
          </Botao>
          <Botao variante="contorno" onClick={() => document.getElementById('como-funciona')?.scrollIntoView({ behavior: 'smooth' })}>
            Ver como funciona
          </Botao>
        </div>
      </div>

      <div className="chamada-instituicao card-decorado">
        <Neve quantidade={10} />
        <EnfeiteCard tipo="azevinho" tamanho={60} posicao="canto-sup-dir" />
        <div className="chamada-instituicao__texto">
          <span className="chamada-instituicao__sobrelinha">{instituicoes.sobrelinha}</span>
          <h2>{instituicoes.titulo}</h2>
          <p>{instituicoes.texto}</p>
        </div>
        <Botao para="/cadastro/instituicao" variante="contorno" icone="predio" className="chamada-instituicao__botao">
          {instituicoes.botao}
        </Botao>
      </div>
    </section>
  );
}

export default function Inicio() {
  const { dados: numeros, carregando } = useCarregar(() => campanhaService.numeros(), []);
  return (
    <>
      <Topo numeros={numeros} />
      <Impacto numeros={numeros} carregando={carregando} />
      <Caminho />
      <Compromissos />
      <Duvidas />
      <Chamadas />
    </>
  );
}

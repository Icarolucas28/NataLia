/* Aplica o site.config.js no CSS: cada cor e fonte do config vira uma
 * variável CSS no <html>. Também controla o modo claro/escuro. */
import { createContext, useContext, useEffect, useLayoutEffect, useMemo, useState } from 'react';
import { siteConfig } from '../config/site.config';
import { armazenamento } from '../utils/armazenamento';

const TemaContext = createContext(null);
const CHAVE = 'natal.tema';

const kebab = (s) => s.replace(/[A-Z]/g, (l) => `-${l.toLowerCase()}`);

function aplicarConfig() {
  const raiz = document.documentElement.style;
  Object.entries(siteConfig.cores).forEach(([nome, cor]) => raiz.setProperty(`--cfg-${nome}`, cor));
  Object.entries(siteConfig.coresLocais).forEach(([nome, cor]) => {
    if (Array.isArray(cor)) cor.forEach((c, i) => raiz.setProperty(`--cfg-${kebab(nome)}-${i + 1}`, c));
    else raiz.setProperty(`--cfg-${kebab(nome)}`, cor);
  });
  raiz.setProperty('--fonte-titulo', siteConfig.fontes.titulo);
  raiz.setProperty('--fonte-texto', siteConfig.fontes.texto);
  raiz.setProperty('--fonte-manuscrita', siteConfig.fontes.manuscrita);
  if (siteConfig.fontes.destaque) raiz.setProperty('--fonte-destaque', siteConfig.fontes.destaque);
}

function temaInicial() {
  const salvo = armazenamento.ler(CHAVE);
  if (salvo === 'claro' || salvo === 'escuro') return salvo;
  if (siteConfig.elementos.temaInicial === 'sistema') {
    return window.matchMedia?.('(prefers-color-scheme: dark)').matches ? 'escuro' : 'claro';
  }
  return siteConfig.elementos.temaInicial === 'escuro' ? 'escuro' : 'claro';
}

export function TemaProvider({ children }) {
  const [tema, setTema] = useState(temaInicial);

  useLayoutEffect(aplicarConfig, []);

  useEffect(() => {
    document.documentElement.dataset.tema = tema;
    armazenamento.salvar(CHAVE, tema);
  }, [tema]);

  const valor = useMemo(() => ({ tema, alternar: () => setTema((t) => (t === 'claro' ? 'escuro' : 'claro')) }), [tema]);
  return <TemaContext.Provider value={valor}>{children}</TemaContext.Provider>;
}

export const useTema = () => useContext(TemaContext);

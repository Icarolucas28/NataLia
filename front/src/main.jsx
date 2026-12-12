import React from 'react';
import ReactDOM from 'react-dom/client';
import { BrowserRouter, HashRouter } from 'react-router-dom';
// estilos globais ANTES dos componentes: assim o CSS de cada tela pode sobrescrever a base
import './styles/fontes.css';
import './styles/tokens.css';
import './styles/base.css';
import App from './App';
import { env } from './config/env';

// hash = funciona em qualquer hospedagem estática · browser = URLs limpas (Vercel)
const Roteador = env.router === 'browser' ? BrowserRouter : HashRouter;

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <Roteador>
      <App />
    </Roteador>
  </React.StrictMode>,
);

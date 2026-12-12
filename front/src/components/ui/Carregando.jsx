export function Esqueleto({ altura = 16, largura = '100%', raio, style }) {
  return <div className="esqueleto" style={{ height: altura, width: largura, borderRadius: raio, ...style }} aria-hidden="true" />;
}

export function CarregandoPagina({ texto = 'Carregando…' }) {
  return (
    <div className="pilha" style={{ padding: '40px 0' }} role="status">
      <span className="sr-only">{texto}</span>
      <Esqueleto altura={40} largura="45%" />
      <Esqueleto altura={18} largura="70%" />
      <div className="grade" style={{ marginTop: 16 }}>
        {[1, 2, 3].map((i) => (
          <Esqueleto key={i} altura={180} raio={20} />
        ))}
      </div>
    </div>
  );
}

export function ErroCarregar({ erro, tentar }) {
  return (
    <div className="alerta alerta--erro" role="alert">
      <span>{erro?.message || 'Não foi possível carregar.'}</span>
      {tentar && (
        <button className="link" onClick={tentar} style={{ marginLeft: 'auto' }}>
          Tentar de novo
        </button>
      )}
    </div>
  );
}

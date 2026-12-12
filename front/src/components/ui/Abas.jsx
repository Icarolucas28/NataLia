export function Abas({ opcoes, valor, onChange, rotulo = 'Filtrar' }) {
  return (
    <div className="abas" role="tablist" aria-label={rotulo}>
      {opcoes.map((o) => (
        <button key={o.valor} type="button" role="tab" className="aba" aria-selected={valor === o.valor} onClick={() => onChange(o.valor)}>
          {o.rotulo}
          {o.qtd != null && ` · ${o.qtd}`}
        </button>
      ))}
    </div>
  );
}

/* Etiquetas para marcar/desmarcar interesses (lista no site.config.js).
 * Cada opção é { valor, rotulo }: a tela mostra o rótulo e guarda o valor,
 * que é a categoria exata do modelo de IA (ex.: 'eletronico'). */
import { siteConfig } from '../../config/site.config';

// Texto bonito de uma categoria vinda da API (ex.: 'ar_livre' → 'Ar livre')
export const rotuloInteresse = (valor) =>
  siteConfig.listas.interesses.find((o) => o.valor === valor)?.rotulo ?? valor;

export function SeletorInteresses({ valor = [], onChange, rotulo = 'Interesses · toque para marcar', opcoes = siteConfig.listas.interesses, erro }) {
  const alternar = (item) => onChange(valor.includes(item) ? valor.filter((v) => v !== item) : [...valor, item]);
  return (
    <fieldset className="campo" style={{ border: 0, padding: 0, margin: 0 }}>
      <legend className="campo__rotulo" style={{ padding: 0, marginBottom: 6 }}>
        {rotulo}
      </legend>
      <div className="etiquetas">
        {opcoes.map((opcao) => (
          <button type="button" key={opcao.valor} className="etiqueta" aria-pressed={valor.includes(opcao.valor)} onClick={() => alternar(opcao.valor)}>
            {valor.includes(opcao.valor) && <span aria-hidden="true">✓</span>}
            {opcao.rotulo}
          </button>
        ))}
      </div>
      {erro && (
        <span className="campo__erro" role="alert">
          {erro}
        </span>
      )}
    </fieldset>
  );
}

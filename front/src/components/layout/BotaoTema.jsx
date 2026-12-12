import { useTema } from '../../context/TemaContext';
import { Icone } from '../ui/Icone';

export function BotaoTema() {
  const { tema, alternar } = useTema();
  const escuro = tema === 'escuro';
  return (
    <button type="button" className="botao-tema" onClick={alternar} aria-label={escuro ? 'Usar modo claro' : 'Usar modo escuro'} title={escuro ? 'Modo claro' : 'Modo escuro'}>
      <Icone nome={escuro ? 'sol' : 'lua'} tamanho={18} />
    </button>
  );
}

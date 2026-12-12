import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useAviso } from '../../context/AvisoContext';
import { PainelAuth } from '../../components/layout/PainelAuth';
import { FormDadosInstituicao, validarInstituicao } from '../../components/instituicao/FormDadosInstituicao';
import { Botao } from '../../components/ui/Botao';
import { semErros } from '../../utils/validacoes';

export default function CadastroInstituicao() {
  const { cadastrarInstituicao } = useAuth();
  const avisar = useAviso();
  const navegar = useNavigate();
  const [form, setForm] = useState({ nome: '', cnpj: '', email: '', senha: '', telefone: '', responsavel: '', endereco: '', bairro: '', cidade: 'São Luís, MA' });
  const [erros, setErros] = useState({});
  const [erroGeral, setErroGeral] = useState('');
  const [enviando, setEnviando] = useState(false);

  async function enviar(e) {
    e.preventDefault();
    const v = validarInstituicao(form, { exigirSenha: true });
    setErros(v);
    if (!semErros(v)) return;
    setEnviando(true);
    setErroGeral('');
    try {
      await cadastrarInstituicao(form);
      avisar('Cadastro enviado para análise.');
      navegar('/instituicao/analise', { replace: true });
    } catch (err) {
      setErroGeral(err.message);
    } finally {
      setEnviando(false);
    }
  }

  return (
    <PainelAuth
      tom="verde"
      sobrelinha="Cadastro · Instituição"
      titulo="Sua instituição leva o Natal mais longe."
      texto="Depois da aprovação, sua equipe cadastra as cartinhas, compra os presentes com o valor pago pelos padrinhos e informa cada entrega."
      lista={[
        { titulo: 'Envie o cadastro', texto: 'Leva cerca de 3 minutos.' },
        { titulo: 'Aguarde a análise da equipe', texto: 'Só instituições aprovadas recebem presentes.' },
        { titulo: 'Cadastre as cartinhas do ano', texto: 'Com o valor estimado de cada presente.' },
        { titulo: 'Compre e entregue', texto: 'O padrinho paga; sua equipe compra o presente e entrega à criança.' },
      ]}
      formulario={
        <>
          <div>
            <h2>Cadastre sua instituição</h2>
            <p className="texto-2">Informe os dados da casa de acolhimento.</p>
          </div>
          <form onSubmit={enviar} noValidate>
            {erroGeral && (
              <div className="alerta alerta--erro" role="alert">
                {erroGeral}
              </div>
            )}
            <FormDadosInstituicao form={form} setForm={setForm} erros={erros} comSenha />
            <div className="alerta alerta--info">
              O endereço não é mostrado aos padrinhos. O cadastro de cartinhas é liberado após a aprovação.
            </div>
            <Botao type="submit" variante="verde" bloco carregando={enviando}>
              Enviar para análise
            </Botao>
          </form>
        </>
      }
    />
  );
}

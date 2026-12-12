/* INSTITUIÇÃO EM ANÁLISE (RF09) · até o ADM aprovar */
import { useState } from 'react';
import { instituicaoService } from '../../services/instituicaoService';
import { useCarregar } from '../../hooks/useCarregar';
import { useAuth } from '../../context/AuthContext';
import { useAviso } from '../../context/AvisoContext';
import { Botao } from '../../components/ui/Botao';
import { Icone } from '../../components/ui/Icone';
import { Status } from '../../components/ui/Status';
import { CarregandoPagina } from '../../components/ui/Carregando';
import { formatarDataLonga } from '../../utils/formatadores';
import { Mascote } from '../../elementos/Mascote';
import './Instituicao.css';

export default function EmAnalise() {
  const { recarregar } = useAuth();
  const avisar = useAviso();
  const { dados: inst, carregando } = useCarregar(() => instituicaoService.minha(), []);
  const [verificando, setVerificando] = useState(false);

  async function verificar() {
    setVerificando(true);
    try {
      const u = await recarregar();
      if (u.status_instituicao === 'aprovada') avisar('Instituição aprovada! O cadastro de cartinhas foi liberado.');
      else avisar('Ainda em análise. Avisaremos nesta tela.', 'erro');
    } finally {
      setVerificando(false);
    }
  }

  if (carregando || !inst) return <CarregandoPagina />;
  const recusada = inst.status === 'recusada';

  return (
    <div className="analise card card--painel card-decorado">
      <span className="deco analise__mascote">
        <Mascote tamanho={110} />
      </span>
      <div className="linha" style={{ gap: 12 }}>
        <span className="analise__icone">
          <Icone nome="predio" tamanho={26} />
        </span>
        <div>
          <h1 className="titulo-secao">{inst.nome}</h1>
          <Status valor={inst.status}>{recusada ? 'Cadastro recusado' : 'Cadastro em análise'}</Status>
        </div>
      </div>

      {recusada ? (
        <p className="texto-2">A equipe da campanha não aprovou este cadastro. Se achar que houve um engano, fale com a organização da campanha.</p>
      ) : (
        <>
          <p className="texto-2">A equipe da campanha está conferindo os dados. Assim que a instituição for aprovada, o cadastro de cartinhas é liberado aqui mesmo.</p>
          <ol className="linha-tempo">
            <li className="linha-tempo__item linha-tempo__item--feito">
              <strong>Cadastro enviado</strong>
              <span>{formatarDataLonga(inst.criado_em)}</span>
            </li>
            <li className="linha-tempo__item linha-tempo__item--atual">
              <strong>Análise da equipe</strong>
              <span>Em andamento</span>
            </li>
            <li className="linha-tempo__item">
              <strong>Cadastro de cartinhas liberado</strong>
              <span>Você será avisado nesta tela</span>
            </li>
          </ol>
          <div className="linha">
            <Botao variante="verde" icone="mais" disabled>
              Cadastrar cartinhas
            </Botao>
            <span className="mini texto-2">Disponível após a aprovação.</span>
            <Botao variante="contorno" carregando={verificando} onClick={verificar} style={{ marginLeft: 'auto' }}>
              Verificar agora
            </Botao>
          </div>
          <div className="alerta alerta--info">
            <Icone nome="carta" />
            <span>
              <strong>Enquanto isso:</strong> separe as cartinhas em papel deste ano e confira se nenhuma mostra sobrenome, endereço ou o nome da instituição. Isso agiliza o cadastro depois da aprovação.
            </span>
          </div>
        </>
      )}
    </div>
  );
}

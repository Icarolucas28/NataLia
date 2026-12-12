/* Campos de uma instituição. Usado no cadastro público e no ADM
 * (criar e editar instituição). */
import { Campo } from '../ui/Campo';
import { siteConfig } from '../../config/site.config';
import { emailValido, validarSenha } from '../../utils/validacoes';

const soDigitos = (v = '') => v.replace(/\D/g, '');

export function validarInstituicao(form, { exigirSenha } = {}) {
  return {
    nome: !form.nome?.trim() && 'Informe o nome da instituição.',
    cnpj: soDigitos(form.cnpj).length !== 14 && 'Informe um CNPJ com 14 dígitos.',
    email: !emailValido(form.email || '') && 'Informe um e-mail válido.',
    senha: exigirSenha ? validarSenha(form.senha) : null,
    endereco: !form.endereco?.trim() && 'Informe o endereço da instituição.',
    bairro: !form.bairro && 'Escolha o bairro.',
    cidade: !form.cidade?.trim() && 'Informe a cidade.',
  };
}

export function FormDadosInstituicao({ form, setForm, erros = {}, comSenha }) {
  const mudar = (campo) => (e) => setForm((f) => ({ ...f, [campo]: e.target.value }));
  return (
    <>
      <div className="campos">
        <Campo rotulo="Nome da instituição" value={form.nome} onChange={mudar('nome')} erro={erros.nome} />
        <Campo rotulo="CNPJ" inputMode="numeric" value={form.cnpj} onChange={mudar('cnpj')} erro={erros.cnpj} placeholder="00.000.000/0000-00" />
      </div>
      <div className="campos">
        <Campo rotulo="E-mail institucional" type="email" value={form.email} onChange={mudar('email')} erro={erros.email} />
        {comSenha && <Campo rotulo="Senha" type="password" value={form.senha} onChange={mudar('senha')} erro={erros.senha} ajuda="Mínimo de 6 caracteres." autoComplete="new-password" />}
      </div>
      <div className="campos">
        <Campo rotulo="Responsável" value={form.responsavel} onChange={mudar('responsavel')} />
        <Campo rotulo="Telefone" type="tel" value={form.telefone} onChange={mudar('telefone')} placeholder="(98) 0000-0000" />
      </div>
      <Campo rotulo="Endereço da instituição" value={form.endereco} onChange={mudar('endereco')} erro={erros.endereco} placeholder="Rua, número" />
      <div className="campos">
        <Campo rotulo="Bairro" como="select" value={form.bairro} onChange={mudar('bairro')} erro={erros.bairro}>
          <option value="">Escolha…</option>
          {siteConfig.listas.bairros.map((b) => (
            <option key={b}>{b}</option>
          ))}
        </Campo>
        <Campo rotulo="Cidade" value={form.cidade} onChange={mudar('cidade')} erro={erros.cidade} />
      </div>
    </>
  );
}

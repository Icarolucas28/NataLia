import { FOTO } from './constantes';

export const emailValido = (email) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(String(email).trim());

export function validarLogin({ email, senha }) {
  const erros = {};
  if (!email) erros.email = 'Informe seu e-mail.';
  else if (!emailValido(email)) erros.email = 'Este e-mail não parece válido.';
  if (!senha) erros.senha = 'Informe sua senha.';
  return erros;
}

export function validarSenha(senha) {
  if (!senha) return 'Crie uma senha.';
  if (senha.length < 6) return 'Use pelo menos 6 caracteres.';
  return null;
}

// RN02 · só primeiro nome ou apelido: nada de sobrenome
export function validarPrimeiroNome(nome) {
  if (!nome?.trim()) return 'Informe o primeiro nome ou apelido.';
  if (nome.trim().includes(' ')) return 'Use só o primeiro nome, sem sobrenome.';
  return null;
}

// RNF06 · foto JPG ou PNG até 5 MB
export function validarFoto(arquivo) {
  if (!arquivo) return null;
  if (!FOTO.tipos.includes(arquivo.type)) return 'A foto precisa ser JPG ou PNG.';
  if (arquivo.size > FOTO.tamanhoMaxMB * 1024 * 1024) return `A foto passa de ${FOTO.tamanhoMaxMB} MB.`;
  return null;
}

export const semErros = (erros) => Object.values(erros).every((v) => !v);

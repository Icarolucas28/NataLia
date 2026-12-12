const moeda = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' });

export const formatarMoeda = (valor) => moeda.format(Number(valor) || 0);

export function formatarData(iso, opcoes = { day: '2-digit', month: 'short' }) {
  if (!iso) return '—';
  return new Date(iso).toLocaleDateString('pt-BR', opcoes).replace('.', '');
}

export const formatarDataLonga = (iso) =>
  formatarData(iso, { day: '2-digit', month: 'long', year: 'numeric' });

export const inicial = (nome = '') => nome.trim().charAt(0).toUpperCase() || '?';

// Faixa etária define a cor do avatar: 3–6 verde, 7–10 dourado, 11+ azul
export function faixaEtaria(idade) {
  if (idade <= 6) return 'pequena';
  if (idade <= 10) return 'media';
  return 'grande';
}

// Converte "12,50" ou "12.50" em número
export const paraNumero = (texto) => Number(String(texto).replace(/\./g, '').replace(',', '.')) || 0;

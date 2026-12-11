// Tipo de cambio de referencia para demostración, según promedio BCRP de octubre de 2026.
// En producción debe obtenerse o fijarse por workspace y guardarse por fecha de presupuesto.
export const PEN_PER_USD = 3.442;

export function convertCurrency(amount, from = 'PEN', to = 'PEN') {
  const value = Number(amount) || 0;
  if (from === to) return value;
  return from === 'PEN' ? value / PEN_PER_USD : value * PEN_PER_USD;
}

export function formatCurrency(amount, currency = 'PEN', digits = 2) {
  return new Intl.NumberFormat(currency === 'USD' ? 'en-US' : 'es-PE', {
    style: 'currency', currency, minimumFractionDigits: digits,
    maximumFractionDigits: digits
  }).format(Number(amount) || 0);
}

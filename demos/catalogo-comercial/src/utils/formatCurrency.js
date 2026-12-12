export function formatCurrency(value) {
  if (value === null || value === undefined || value === '') {
    return 'Consultar';
  }

  return new Intl.NumberFormat('es-NI', {
    style: 'currency',
    currency: 'NIO',
    minimumFractionDigits: 2,
  }).format(Number(value));
}

// src/lib/utils.ts

/**
 * Formatea números grandes de forma compacta (ej: 1.2K, 1.5M)
 * y asegura que siempre se vea como moneda.
 */
export const formatCurrency = (value: number | undefined | null, compact = false) => {
  const num = value ?? 0;

  if (compact && num >= 1000) {
    return new Intl.NumberFormat('es-US', {
      style: 'currency',
      currency: 'USD',
      notation: 'compact',
      maximumFractionDigits: 1,
    }).format(num);
  }

  return new Intl.NumberFormat('es-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(num);
};
/**
 * Format Currency
 * @param value number
 * @param locales Intl.LocalesArgument
 * @param currency Intl.NumberFormatOptions['currency']
 * @returns {string}
 *
 * @example
 * formatCurrency(100_000, 'id-ID', 'IDR') // Rp. 100.000
 */
export const formatCurrency = (
  value: number,
  locales: Intl.LocalesArgument = 'id-ID',
  currency: Intl.NumberFormatOptions['currency'] = 'IDR',
) => {
  return new Intl.NumberFormat(locales, {
    style: 'currency',
    currency,
  }).format(value);
};

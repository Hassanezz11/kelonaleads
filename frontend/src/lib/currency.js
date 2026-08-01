// Moroccan Dirham has no standard Unicode currency symbol, and Intl's
// ICU data renders it inconsistently across browsers/OS versions — so for
// MAD we format the number ourselves and append "DH", the convention used
// in Morocco, instead of trusting Intl's currency-symbol rendering.
export function formatCurrency(amount, currency = 'MAD') {
  const value = amount ?? 0;

  if (currency === 'MAD') {
    const formatted = new Intl.NumberFormat('fr-FR', { maximumFractionDigits: 0 }).format(value);
    return `${formatted} DH`;
  }

  return new Intl.NumberFormat('en-US', { style: 'currency', currency, maximumFractionDigits: 0 }).format(value);
}

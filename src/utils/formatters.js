/**
 * Formatting helpers for Indian real estate values (Lakhs / Crores),
 * areas, and ML evaluation metrics.
 */

export function formatLakhsToDisplay(priceLakhs) {
  if (priceLakhs === null || priceLakhs === undefined || Number.isNaN(priceLakhs)) {
    return '—';
  }
  if (priceLakhs >= 100) {
    const crores = priceLakhs / 100;
    return `₹${crores.toFixed(2)} Cr`;
  }
  return `₹${priceLakhs.toFixed(1)} L`;
}

export function formatLakhsExact(priceLakhs) {
  if (priceLakhs === null || priceLakhs === undefined || Number.isNaN(priceLakhs)) {
    return '—';
  }
  return `₹${priceLakhs.toFixed(2)} Lakhs`;
}

export function formatINRFull(priceLakhs) {
  if (priceLakhs === null || priceLakhs === undefined || Number.isNaN(priceLakhs)) {
    return '—';
  }
  const rupees = Math.round(priceLakhs * 100000);
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(rupees);
}

export function formatArea(sqft) {
  if (sqft === null || sqft === undefined || Number.isNaN(sqft)) return '—';
  return `${Math.round(sqft).toLocaleString('en-IN')} sq. ft.`;
}

export function formatNumber(num, decimals = 0) {
  if (num === null || num === undefined || Number.isNaN(num)) return '—';
  return Number(num).toLocaleString('en-IN', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  });
}

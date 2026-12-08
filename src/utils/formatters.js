/**
 * Format a numeric value as Indian Rupees (INR) with en-IN grouping (e.g., ₹24,85,600).
 */
export function formatINR(amount, options = {}) {
  const value = Number(amount) || 0;
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: options.decimals ?? 0,
    minimumFractionDigits: options.decimals ?? 0,
  }).format(value);
}

/**
 * Format a compact INR amount for chart axes (e.g., ₹24.8L, ₹1.2Cr).
 */
export function formatCompactINR(amount) {
  const value = Number(amount) || 0;
  if (value >= 10000000) {
    return `₹${(value / 10000000).toFixed(1)}Cr`;
  }
  if (value >= 100000) {
    return `₹${(value / 100000).toFixed(1)}L`;
  }
  if (value >= 1000) {
    return `₹${(value / 1000).toFixed(0)}K`;
  }
  return `₹${value}`;
}

/**
 * Format a plain integer with Indian number grouping (e.g., 18,429).
 */
export function formatNumber(value) {
  return new Intl.NumberFormat('en-IN').format(Number(value) || 0);
}

/**
 * Format a signed percentage string (e.g., +12.8%, -3.2%).
 */
export function formatPercent(value, decimals = 1) {
  const num = Number(value) || 0;
  const sign = num > 0 ? '+' : '';
  return `${sign}${num.toFixed(decimals)}%`;
}

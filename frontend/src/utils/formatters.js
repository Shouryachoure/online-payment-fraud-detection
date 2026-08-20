/**
 * Utility functions for Indian Rupee (₹) presentation formatting.
 */

/**
 * Formats a number as Indian Rupees using en-IN locale formatting.
 * Examples: 1250 -> "₹1,250", 125000 -> "₹1,25,000", 1000000 -> "₹10,00,000"
 */
export function formatINR(amount) {
  if (amount === undefined || amount === null || isNaN(amount)) {
    return '₹0';
  }
  const val = Number(amount);
  const formatted = new Intl.NumberFormat('en-IN', {
    maximumFractionDigits: val % 1 === 0 ? 0 : 2,
    minimumFractionDigits: 0
  }).format(val);
  
  return `₹${formatted}`;
}

/**
 * Formats large amounts with Indian notation suffixes (K, L = Lakh, Cr = Crore).
 * Examples: 50000 -> "₹50K", 250000 -> "₹2.5L", 10000000 -> "₹1Cr"
 */
export function formatINRSuffix(amount) {
  if (amount === undefined || amount === null || isNaN(amount)) {
    return '₹0';
  }
  const val = Math.abs(Number(amount));
  
  if (val >= 10000000) {
    return `₹${(amount / 10000000).toFixed(2)}Cr`;
  }
  if (val >= 100000) {
    return `₹${(amount / 100000).toFixed(1)}L`;
  }
  if (val >= 1000) {
    return `₹${(amount / 1000).toFixed(0)}K`;
  }
  return formatINR(amount);
}

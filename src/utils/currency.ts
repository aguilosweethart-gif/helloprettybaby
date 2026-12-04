/**
 * Formats a numeric amount in Philippine Pesos (PHP) using the ₱ symbol.
 * Never uses USD ($) symbols.
 */
export function formatPhp(amount: number, includeDecimals = false): string {
  const safeAmount = Number.isFinite(amount) ? Math.max(0, amount) : 0;
  const formattedNumber = safeAmount.toLocaleString('en-PH', {
    minimumFractionDigits: includeDecimals ? 2 : 0,
    maximumFractionDigits: includeDecimals ? 2 : 0,
  });
  return `₱${formattedNumber}`;
}

export function formatPhpExplicit(amount: number): string {
  return `PHP ${formatPhp(amount, true)}`;
}

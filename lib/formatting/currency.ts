/**
 * Formats a number into Indonesian Rupiah (IDR) format.
 * Examples:
 *   1000000 -> "Rp1.000.000"
 *   -250000 -> "-Rp250.000"
 *   25000 with showSign=true -> "+Rp25.000"
 */
export function formatIDR(amount: number, options?: { showSign?: boolean; showZeroSign?: boolean }): string {
  const isNegative = amount < 0;
  const absAmount = Math.abs(Math.round(amount));
  
  // Format with Indonesian thousand separators (period)
  const formattedNumber = absAmount.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ".");
  
  if (isNegative) {
    return `-Rp${formattedNumber}`;
  }
  
  if (options?.showSign && amount > 0) {
    return `+Rp${formattedNumber}`;
  }
  
  return `Rp${formattedNumber}`;
}

/**
 * Parses user input into a clean integer Rupiah amount.
 * Strips "Rp", spaces, and periods.
 */
export function parseIDRInput(input: string): number {
  if (!input) return 0;
  // Remove non-digit characters except minus sign
  const cleaned = input.replace(/[^\d-]/g, "");
  const parsed = parseInt(cleaned, 10);
  return isNaN(parsed) ? 0 : parsed;
}

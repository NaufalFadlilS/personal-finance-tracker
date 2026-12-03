export interface FormatIDROptions {
  showSign?: boolean;
  showZeroSign?: boolean;
  space?: boolean;
  minusSymbol?: string;
  useMinusSignChar?: boolean; // Use unicode minus '−' instead of hyphen '-'
}

/**
 * Formats a number into Indonesian Rupiah (IDR) format.
 * Examples:
 *   1000000 -> "Rp 1.000.000"
 *   -250000 -> "-Rp 250.000" or "− Rp 250.000"
 *   25000 with showSign=true -> "+ Rp 25.000"
 */
export function formatIDR(amount: number, options?: FormatIDROptions): string {
  const isNegative = amount < 0;
  const absAmount = Math.abs(Math.round(amount || 0));

  // Format with Indonesian thousand separators (period)
  const formattedNumber = absAmount.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ".");
  const space = options?.space !== false ? " " : "";
  const minus = options?.minusSymbol || (options?.useMinusSignChar ? "− " : "-");

  if (isNegative) {
    return `${minus}Rp${space}${formattedNumber}`;
  }

  if (options?.showSign && amount > 0) {
    return `+${space}Rp${space}${formattedNumber}`;
  }

  return `Rp${space}${formattedNumber}`;
}

/**
 * Parses user input into a clean integer Rupiah amount.
 * Strips "Rp", spaces, and periods.
 */
export function parseIDRInput(input: string | number): number {
  if (typeof input === "number") return Math.round(input);
  if (!input) return 0;
  // Remove non-digit characters except minus sign
  const cleaned = input.replace(/[^\d-]/g, "");
  const parsed = parseInt(cleaned, 10);
  return isNaN(parsed) ? 0 : parsed;
}


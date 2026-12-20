/** Digits with an optional point and up to two decimals. Commas are stripped first. */
const AMOUNT_PATTERN = /^\d+(\.\d{1,2})?$/

/** A typed rupee amount such as "1,250.50" as a number, or null while it isn't a valid amount. */
export function parseAmount(text: string): number | null {
  const cleaned = text.replaceAll(',', '').trim()
  return AMOUNT_PATTERN.test(cleaned) ? Number(cleaned) : null
}

/** Only ASCII letters are case-normalized; do not turn lookalike Unicode letters into identifiers. */
export function normalizeIdentifier(input: string): string {
  const normalized = input.trim().replace(/[a-z]/g, (letter) => letter.toUpperCase())
  // Common copied typographic dashes and spaces around the LLPIN separator.
  // Never remove spaces inside a CIN, insert a missing hyphen, or fix O/0 or I/1.
  return normalized.replace(/^(\S{3})\s*[-‐‑‒–—−]\s*(\S+)$/u, '$1-$2')
}

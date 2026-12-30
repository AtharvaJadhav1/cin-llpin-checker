import type { BatchResult, EntityKind, ValidationResult } from '../types'
import { normalizeIdentifier } from './normalization'
import { createResult } from './result'
import { currentIndianYear, validateCIN } from './validateCIN'
import { validateLLPIN } from './validateLLPIN'

/** Guess the identifier family only to give more useful errors. Never claim an ambiguous input is a real entity. */
function identifyKind(value: string): EntityKind {
  // CIN-sized strings and shortened strings with the characteristic numeric industry segment.
  if (value.length >= 10 && /^[A-Z][0-9]{4,}/.test(value)) return 'company'
  // LLP-like strings, including a wrong separator or an overly long suffix.
  if (/^[A-Z0-9]{2,4}[-/–—]/.test(value) || /^[A-Z]{3}[0-9]{1,}$/.test(value)) return 'llp'
  if (value.length >= 15) return 'company'
  if (value.includes('-')) return 'llp'
  return 'unknown'
}

export function validateIdentifier(input: string, currentYear = currentIndianYear()): ValidationResult {
  const normalized = normalizeIdentifier(input)
  const kind = identifyKind(normalized)
  if (kind === 'company') return validateCIN(input, currentYear)
  if (kind === 'llp') return validateLLPIN(input)

  return createResult(input, normalized, 'unknown', [{
    code: 'IDENTIFIER_FORMAT',
    field: 'identifier',
    severity: 'error',
    message: 'Unrecognised identifier. Expected a 21-character CIN or an LLPIN with three letters, a hyphen and four digits.',
  }])
}

/** One identifier per line. Blank lines are ignored; duplicates stay in their original positions. */
export function processInput(input: string, currentYear = currentIndianYear()): BatchResult {
  const results: BatchResult['results'] = []
  const seen = new Map<string, number>()
  const summary: BatchResult['summary'] = { total: 0, valid: 0, invalid: 0, review: 0, duplicates: 0 }

  for (const [index, line] of input.split(/\r\n|\n|\r/).entries()) {
    if (line.trim() === '') continue

    const result = validateIdentifier(line, currentYear)
    const lineNumber = index + 1
    const duplicateOf = seen.get(result.normalized) ?? null
    if (duplicateOf === null) seen.set(result.normalized, lineNumber)
    else summary.duplicates++

    summary.total++
    summary[result.status]++
    results.push({ ...result, lineNumber, duplicateOf })
  }

  return { results, summary }
}

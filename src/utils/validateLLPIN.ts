import type { LLPDetails, ValidationIssue, ValidationResult } from '../types'
import { normalizeIdentifier } from './normalization'
import { createResult } from './result'

export function validateLLPIN(input: string): ValidationResult {
  const llpin = normalizeIdentifier(input)
  const issues: ValidationIssue[] = []

  const parts = llpin.split('-')
  if (parts.length !== 2) {
    const missingHyphen = /^[A-Z]{3}[0-9]{4}$/.test(llpin)
    issues.push({
      code: 'LLPIN_SEPARATOR',
      field: 'llpSeparator',
      severity: 'error',
      message: 'LLPIN must contain one hyphen between the three letters and four digits.',
      ...(missingHyphen ? { suggestion: `${llpin.slice(0, 3)}-${llpin.slice(3)}` } : {}),
    })
    return createResult(input, llpin, 'llp', issues)
  }

  const [prefix, serialNumber] = parts
  const prefixValid = /^[A-Z]{3}$/.test(prefix)
  const serialValid = /^[0-9]{4}$/.test(serialNumber)

  if (!prefixValid) {
    issues.push({ code: 'LLPIN_PREFIX', field: 'llpPrefix', severity: 'error',
      message: `LLPIN prefix must be exactly three letters; found "${prefix}".` })
  }
  if (!serialValid) {
    issues.push({ code: 'LLPIN_SERIAL', field: 'llpSerial', severity: 'error',
      message: `LLPIN suffix must be exactly four digits; found "${serialNumber}".` })
  }

  const details: LLPDetails = {
    listingStatus: null,
    state: null,
    incorporationYear: null,
    companyType: 'Limited liability partnership',
    prefix: prefixValid ? prefix : null,
    serialNumber: serialValid ? serialNumber : null,
  }

  return createResult(input, llpin, 'llp', issues, details)
}

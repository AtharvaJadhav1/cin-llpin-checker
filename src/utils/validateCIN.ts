import { companyTypes } from '../data/companyTypes'
import { reportingStateCodes, stateCodes } from '../data/stateCodes'
import type { CompanyDetails, ValidationIssue, ValidationResult } from '../types'
import { normalizeIdentifier } from './normalization'
import { createResult } from './result'

const letters = /^[A-Z]+$/
const numbers = /^[0-9]+$/

// Default to the Indian calendar year, including around the New Year boundary.
export function currentIndianYear(): number {
  return Number(new Intl.DateTimeFormat('en-GB', {
    timeZone: 'Asia/Kolkata',
    year: 'numeric',
  }).format(new Date()))
}

export function validateCIN(input: string, currentYear = currentIndianYear()): ValidationResult {
  const cin = normalizeIdentifier(input)
  const issues: ValidationIssue[] = []

  if (cin.length !== 21) {
    issues.push({
      code: 'CIN_LENGTH',
      field: 'length',
      severity: 'error',
      message: `CIN must have exactly 21 characters; found ${cin.length}.`,
    })
    // Wrong length makes fixed-position decoding unreliable.
    return createResult(input, cin, 'company', issues)
  }

  const listing = cin.slice(0, 1)
  const industryCode = cin.slice(1, 6)
  const stateCode = cin.slice(6, 8)
  const yearText = cin.slice(8, 12)
  const companyTypeCode = cin.slice(12, 15)
  const registrationNumber = cin.slice(15, 21)

  const listingStatus = listing === 'L' ? 'listed' : listing === 'U' ? 'unlisted' : null
  const industryValid = numbers.test(industryCode)
  const stateSyntaxValid = letters.test(stateCode)
  const yearSyntaxValid = numbers.test(yearText)
  const year = yearSyntaxValid ? Number(yearText) : null
  const typeSyntaxValid = letters.test(companyTypeCode)
  const registrationValid = numbers.test(registrationNumber)

  const state = stateSyntaxValid ? stateCodes[stateCode] : undefined
  const companyType = typeSyntaxValid ? companyTypes[companyTypeCode] : undefined

  if (!listingStatus) {
    issues.push({ code: 'CIN_LISTING', field: 'listing', severity: 'error',
      message: `Character 1 must be L (listed) or U (unlisted); found "${listing}".` })
  }
  if (!industryValid) {
    issues.push({ code: 'CIN_INDUSTRY', field: 'industry', severity: 'error',
      message: `Characters 2–6 must be five digits; found "${industryCode}".` })
  }
  if (!stateSyntaxValid) {
    issues.push({ code: 'CIN_STATE_FORMAT', field: 'state', severity: 'error',
      message: `Characters 7–8 must be two letters; found "${stateCode}".` })
  } else if (!state) {
    const reportingName = reportingStateCodes[stateCode]
    issues.push({
      code: 'CIN_STATE_UNKNOWN',
      field: 'state',
      severity: 'warning',
      message: reportingName
        ? `${stateCode} is a reporting abbreviation for ${reportingName}, but its CIN usage is not confirmed.`
        : `State code "${stateCode}" is not in our reference data. Verify it with MCA.`,
    })
  }
  if (!yearSyntaxValid) {
    issues.push({ code: 'CIN_YEAR_FORMAT', field: 'year', severity: 'error',
      message: `Characters 9–12 must be four digits; found "${yearText}".` })
  } else if (year === 0) {
    issues.push({ code: 'CIN_YEAR_ZERO', field: 'year', severity: 'error',
      message: 'Incorporation year cannot be 0000.' })
  } else if (year !== null && year > currentYear) {
    issues.push({ code: 'CIN_YEAR_FUTURE', field: 'year', severity: 'error',
      message: `Incorporation year ${year} is after the current year (${currentYear}).` })
  }
  if (!typeSyntaxValid) {
    issues.push({ code: 'CIN_TYPE_FORMAT', field: 'companyType', severity: 'error',
      message: `Characters 13–15 must be three letters; found "${companyTypeCode}".` })
  } else if (!companyType) {
    issues.push({ code: 'CIN_TYPE_UNKNOWN', field: 'companyType', severity: 'warning',
      message: `Company type code "${companyTypeCode}" is not in our reference data. Verify it with MCA.` })
  }
  if (!registrationValid) {
    issues.push({ code: 'CIN_REGISTRATION', field: 'registrationNumber', severity: 'error',
      message: `Characters 16–21 must be six digits; found "${registrationNumber}".` })
  }

  const details: CompanyDetails = {
    listingStatus,
    industryCode: industryValid ? industryCode : null,
    stateCode: stateSyntaxValid ? stateCode : null,
    state: state?.name ?? null,
    jurisdiction: state?.jurisdiction ?? null,
    incorporationYear: year !== null && year > 0 && year <= currentYear ? year : null,
    companyTypeCode: typeSyntaxValid ? companyTypeCode : null,
    companyType: companyType ?? null,
    registrationNumber: registrationValid ? registrationNumber : null,
  }

  return createResult(input, cin, 'company', issues, details)
}

import type { InputResult, ValidationStatus } from '../types'

export type StatusFilter = 'all' | ValidationStatus
export const PAGE_SIZE = 25

export const statusLabels: Record<ValidationStatus, string> = {
  valid: 'Valid format',
  review: 'Needs review',
  invalid: 'Invalid format',
}

/** Shared labels for desktop, mobile, search and CSV; missing values aren't guessed. */
export function getDisplayFields(result: InputResult) {
  const details = result.details
  const company = details && 'stateCode' in details ? details : null
  const isLLP = result.kind === 'llp'

  return {
    entity: result.kind === 'company' ? 'Company' : isLLP ? 'LLP' : 'Unrecognised',
    listing: isLLP ? 'Not applicable' : company?.listingStatus === 'listed'
      ? 'Listed' : company?.listingStatus === 'unlisted' ? 'Unlisted' : '—',
    state: isLLP ? 'Not encoded' : company?.state ?? (company?.stateCode ? 'Unknown (' + company.stateCode + ')' : '—'),
    jurisdiction: company?.jurisdiction ?? '',
    year: isLLP ? 'Not encoded' : String(company?.incorporationYear ?? '—'),
    companyType: isLLP ? 'Limited liability partnership'
      : company?.companyType ?? (company?.companyTypeCode ? 'Unknown (' + company.companyTypeCode + ')' : '—'),
    typeCode: company?.companyTypeCode ?? '',
    stateCode: company?.stateCode ?? '',
    industryCode: company?.industryCode ?? '',
    registrationNumber: company?.registrationNumber ?? '',
  }
}

/** Ignore whitespace and case in searches; retain original input order. */
export function filterResults(results: InputResult[], filter: StatusFilter, query: string): InputResult[] {
  const words = query.trim().toLowerCase().split(/\s+/).filter(Boolean)
  return results.filter((result) => {
    if (filter !== 'all' && filter !== result.status) return false
    if (!words.length) return true
    const fields = getDisplayFields(result)
    const searchable = [
      result.original, result.normalized, statusLabels[result.status],
      ...Object.values(fields), ...result.issues.map(issue => issue.message),
    ].join(' ').toLowerCase()
    return words.every(word => searchable.includes(word))
  })
}

export function paginateResults(results: InputResult[], page: number, pageSize = PAGE_SIZE) {
  const pageCount = Math.max(1, Math.ceil(results.length / pageSize))
  const currentPage = Math.min(Math.max(page, 1), pageCount)
  const start = (currentPage - 1) * pageSize
  return {
    rows: results.slice(start, start + pageSize),
    page: currentPage,
    pageCount,
    first: results.length ? start + 1 : 0,
    last: Math.min(start + pageSize, results.length),
  }
}

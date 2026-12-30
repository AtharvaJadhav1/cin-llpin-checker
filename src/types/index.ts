export type EntityKind = 'company' | 'llp' | 'unknown'
export type ValidationStatus = 'valid' | 'invalid' | 'review'
export type ListingStatus = 'listed' | 'unlisted'

export type IssueField =
  | 'identifier'
  | 'length'
  | 'listing'
  | 'industry'
  | 'state'
  | 'year'
  | 'companyType'
  | 'registrationNumber'
  | 'llpPrefix'
  | 'llpSeparator'
  | 'llpSerial'

export interface ValidationIssue {
  code: string
  field: IssueField
  severity: 'error' | 'warning'
  message: string
  suggestion?: string
}

export interface CompanyDetails {
  listingStatus: ListingStatus | null
  industryCode: string | null
  stateCode: string | null
  state: string | null
  jurisdiction: string | null
  incorporationYear: number | null
  companyTypeCode: string | null
  companyType: string | null
  registrationNumber: string | null
}

export interface LLPDetails {
  listingStatus: null
  state: null
  incorporationYear: null
  companyType: 'Limited liability partnership'
  prefix: string | null
  serialNumber: string | null
}

export interface ValidationResult {
  original: string
  normalized: string
  wasNormalized: boolean
  kind: EntityKind
  /** True when structural checks pass, including cases requiring review. */
  formatValid: boolean
  status: ValidationStatus
  issues: ValidationIssue[]
  details: CompanyDetails | LLPDetails | null
}

export interface InputResult extends ValidationResult {
  /** One-based position in the original multiline input. */
  lineNumber: number
  /** First line containing this normalized identifier, or null. */
  duplicateOf: number | null
}

export interface BatchResult {
  results: InputResult[]
  summary: {
    total: number
    valid: number
    invalid: number
    review: number
    duplicates: number
  }
}

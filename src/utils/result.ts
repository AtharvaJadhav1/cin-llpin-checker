import type { EntityKind, ValidationIssue, ValidationResult } from '../types'

export function createResult(
  original: string,
  normalized: string,
  kind: EntityKind,
  issues: ValidationIssue[],
  details: ValidationResult['details'] = null,
): ValidationResult {
  const formatValid = !issues.some((issue) => issue.severity === 'error')
  const status = !formatValid ? 'invalid' : issues.length > 0 ? 'review' : 'valid'

  return {
    original,
    normalized,
    wasNormalized: original !== normalized,
    kind,
    issues,
    details,
    formatValid,
    status,
  }
}

import type { InputResult } from '../types'
import { getDisplayFields, statusLabels } from './resultView'

/** Quote CSV fields and prevent spreadsheet formula injection from pasted text. */
export function escapeCsv(value: string | number): string {
  const text = String(value)
  const safe = /^[\s\uFEFF]*[=+\-@＝＋－＠]|^[\t\r\n]/u.test(text) ? "'" + text : text
  return '"' + safe.replace(/"/g, '""') + '"'
}

export function resultsToCsv(results: InputResult[]): string {
  const header = [
    'Line', 'Original input', 'Normalized identifier', 'Status', 'Entity', 'Listing (encoded)',
    'State', 'State code', 'Jurisdiction', 'Year of incorporation', 'Company type',
    'Company type code', 'Industry code', 'Registration number', 'Duplicate of line',
    'Issues', 'Suggested corrections',
  ]
  const rows = results.map(result => {
    const fields = getDisplayFields(result)
    return [
      result.lineNumber, result.original, result.normalized, statusLabels[result.status],
      fields.entity, fields.listing, fields.state, fields.stateCode, fields.jurisdiction,
      fields.year, fields.companyType, fields.typeCode, fields.industryCode, fields.registrationNumber,
      result.duplicateOf ?? '', result.issues.map(issue => issue.message).join('; '),
      result.issues.flatMap(issue => issue.suggestion ? [issue.suggestion] : []).join('; '),
    ]
  })
  return [header, ...rows].map(row => row.map(escapeCsv).join(',')).join('\r\n')
}

export function downloadResults(results: InputResult[]) {
  // BOM helps spreadsheet applications recognise UTF-8.
  const blob = new Blob(['\uFEFF', resultsToCsv(results)], { type: 'text/csv;charset=utf-8' })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = 'cin-llpin-results.csv'
  document.body.append(link)
  link.click()
  link.remove()
  // Give the browser time to start the download before revoking the URL.
  window.setTimeout(() => URL.revokeObjectURL(url), 1000)
}

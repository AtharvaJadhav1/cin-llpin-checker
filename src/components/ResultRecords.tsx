import type { InputResult, ValidationStatus } from '../types'
import { AlertTriangle, CheckCircle2, XCircle } from 'lucide-react'
import { Fragment } from 'react'
import { getDisplayFields, statusLabels } from '../utils/resultView'

export const StatusIcons = {
  valid: CheckCircle2,
  review: AlertTriangle,
  invalid: XCircle,
}

function StatusBadge({ status }: { status: ValidationStatus }) {
  const Icon = StatusIcons[status]
  return (
    <span className={'status-pill ' + status}>
      <Icon size={14} aria-hidden="true" /> {statusLabels[status]}
    </span>
  )
}

function Identifier({ result }: { result: InputResult }) {
  return (
    <>
      <div className="identifier-value">{result.normalized}</div>
      <div className="secondary-text">Line {result.lineNumber}</div>
      {result.wasNormalized && (
        <div className="secondary-text break-anywhere">
          Original: <span className="font-mono whitespace-pre-wrap">{result.original}</span>
        </div>
      )}
      {result.duplicateOf !== null && (
        <div className="mt-1 text-xs font-medium text-[#713a86]">Duplicate of line {result.duplicateOf}</div>
      )}
    </>
  )
}

function Issues({ result }: { result: InputResult }) {
  if (!result.issues.length) return null
  return (
    <ul className="space-y-1.5" aria-label={'Issues for line ' + result.lineNumber}>
      {result.issues.map((issue, index) => {
        const Icon = issue.severity === 'error' ? XCircle : AlertTriangle
        return (
          <li className={'issue ' + (issue.severity === 'error' ? 'invalid' : 'review')} key={issue.code + index}>
            <Icon size={15} className="mt-0.5 shrink-0" aria-hidden="true" />
            <div className="min-w-0 break-anywhere">
              {issue.message}
              {issue.suggestion && <div className="mt-0.5">Suggested correction: <code className="font-semibold">{issue.suggestion}</code></div>}
            </div>
          </li>
        )
      })}
    </ul>
  )
}

export function ResultsTable({ rows }: { rows: InputResult[] }) {
  return (
    <div className="desktop-results">
      <table className="results-table">
        <caption className="sr-only">Decoded identification numbers and validation results</caption>
        <colgroup>
          <col className="w-[24%]" /><col className="w-[13%]" /><col className="w-[16%]" />
          <col className="w-[9%]" /><col className="w-[23%]" /><col className="w-[15%]" />
        </colgroup>
        <thead><tr>
          <th scope="col">Identifier</th><th scope="col">Entity / listing</th>
          <th scope="col">State</th><th scope="col">Year</th><th scope="col">Company type</th><th scope="col">Status</th>
        </tr></thead>
        <tbody>
          {rows.map(result => {
            const f = getDisplayFields(result)
            return (
              <Fragment key={result.lineNumber}>
                <tr className={'data-row' + (result.issues.length ? ' has-issues' : '')}>
                  <th scope="row"><Identifier result={result} /></th>
                  <td>{f.entity}<span className="secondary-text">{f.listing}</span></td>
                  <td>{f.state}{f.jurisdiction && <span className="secondary-text">{f.jurisdiction}</span>}</td>
                  <td className="tabular-nums">{f.year}</td>
                  <td>{f.companyType}</td>
                  <td><StatusBadge status={result.status} /></td>
                </tr>
                {result.issues.length > 0 && (
                  <tr className="issue-row"><td colSpan={6}><Issues result={result} /></td></tr>
                )}
              </Fragment>
            )
          })}
        </tbody>
      </table>
    </div>
  )
}

export function ResultCards({ rows }: { rows: InputResult[] }) {
  return (
    <div className="mobile-results">
      {rows.map(result => {
        const f = getDisplayFields(result)
        return (
          <article className="result-card" key={result.lineNumber} aria-label={'Result for line ' + result.lineNumber}>
            <div className="min-w-0">
              <Identifier result={result} />
              <div className="mt-2"><StatusBadge status={result.status} /></div>
            </div>
            <dl className="mt-4 grid grid-cols-2 gap-x-4 gap-y-3 text-sm">
              <div className="min-w-0"><dt>Entity / listing</dt><dd>{f.entity}<span className="secondary-text">{f.listing}</span></dd></div>
              <div className="min-w-0"><dt>State</dt><dd>{f.state}{f.jurisdiction && <span className="secondary-text">{f.jurisdiction}</span>}</dd></div>
              <div className="min-w-0"><dt>Year</dt><dd>{f.year}</dd></div>
              <div className="min-w-0"><dt>Company type</dt><dd>{f.companyType}</dd></div>
            </dl>
            {result.issues.length > 0 && <div className="mt-3"><Issues result={result} /></div>}
          </article>
        )
      })}
    </div>
  )
}

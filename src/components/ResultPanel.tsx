import { useMemo, useState } from 'react'
import { ChevronLeft, ChevronRight, Download, Search, SearchX, X } from 'lucide-react'
import type { BatchResult } from '../types'
import { downloadResults } from '../utils/exportCsv'
import { filterResults, paginateResults, type StatusFilter } from '../utils/resultView'
import { ResultCards, ResultsTable, StatusIcons } from './ResultRecords'

const filters: { value: StatusFilter; label: string }[] = [
  { value: 'all', label: 'All' },
  { value: 'valid', label: 'Valid' },
  { value: 'review', label: 'Review' },
  { value: 'invalid', label: 'Invalid' },
]

export function ResultPanel({ batch, stale }: { batch: BatchResult; stale: boolean }) {
  const { summary, results } = batch
  const [filter, setFilter] = useState<StatusFilter>('all')
  const [query, setQuery] = useState('')
  const [page, setPage] = useState(1)

  const matches = useMemo(() => filterResults(results, filter, query), [results, filter, query])
  const current = paginateResults(matches, page)
  const counts = { all: summary.total, ...summary }
  const stats = [
    { status: 'all' as const, label: 'Total checked', value: summary.total },
    { status: 'valid' as const, label: 'Valid format', value: summary.valid },
    { status: 'review' as const, label: 'Needs review', value: summary.review },
    { status: 'invalid' as const, label: 'Invalid', value: summary.invalid },
  ]

  return (
    <section className="mt-6 sm:mt-7" aria-labelledby="results-heading">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-bold tracking-tight" id="results-heading">Results</h2>
          <p className="mt-1 text-sm text-muted" role="status">
            {summary.total.toLocaleString('en-IN')} {summary.total === 1 ? 'identifier' : 'identifiers'} checked
            {summary.duplicates > 0 && ' · ' + summary.duplicates.toLocaleString('en-IN') + ' duplicate' + (summary.duplicates === 1 ? '' : 's')}
            {stale && ' · Previous input'}
          </p>
        </div>
        <button className="btn btn-secondary" type="button" disabled={stale} onClick={() => downloadResults(results)} title="Export all checked results">
          <Download size={16} aria-hidden="true" /> Export CSV
        </button>
      </div>
      <dl className="summary-grid panel mb-3 grid grid-cols-2 sm:grid-cols-4">
        {stats.map(stat => {
          const Icon = stat.status !== 'all' ? StatusIcons[stat.status] : null
          return (
            <div className="stat" key={stat.status}>
              <dt className="flex items-center gap-1.5 text-xs font-medium text-muted sm:text-sm">
                {Icon && <Icon size={16} className={'text-' + stat.status + ' shrink-0'} aria-hidden="true" />}
                {stat.label}
              </dt>
              <dd className={'mt-1 text-[27px] font-semibold leading-tight tracking-tight tabular-nums text-' + stat.status}>{stat.value.toLocaleString('en-IN')}</dd>
            </div>
          )
        })}
      </dl>
      <div className="panel overflow-hidden">
        <div className="toolbar flex flex-wrap items-center justify-between gap-3 p-3 sm:p-4">
          <div className="flex flex-wrap gap-1" role="group" aria-label="Filter by status">
            {filters.map(item => (
              <button
                type="button"
                className="filter-btn"
                key={item.value}
                aria-pressed={filter === item.value}
                onClick={() => { setFilter(item.value); setPage(1) }}
              >
                {item.label} <span className="filter-count">{counts[item.value].toLocaleString('en-IN')}</span>
              </button>
            ))}
          </div>
          <div className="search-box">
            <Search size={17} className="shrink-0 text-muted" aria-hidden="true" />
            <input
              aria-label="Search results"
              type="search"
              placeholder="Search results"
              value={query}
              onChange={event => { setQuery(event.target.value); setPage(1) }}
            />
            {query && <button type="button" className="icon-btn" aria-label="Clear search" onClick={() => { setQuery(''); setPage(1) }}><X size={16} aria-hidden="true" /></button>}
          </div>
        </div>
        {matches.length ? (
          <>
            <ResultsTable rows={current.rows} />
            <ResultCards rows={current.rows} />
          </>
        ) : (
          <div className="empty-results" role="status">
            <SearchX size={26} className="text-muted" aria-hidden="true" />
            <p className="font-semibold">No matching results</p>
            <p className="text-sm text-muted">Try a different search or status filter.</p>
            <button type="button" className="btn btn-secondary mt-2" onClick={() => { setQuery(''); setFilter('all'); setPage(1) }}>Clear filters</button>
          </div>
        )}
        <div className="results-footer flex flex-wrap items-center justify-between gap-3 px-4 py-3 text-xs text-muted sm:text-sm">
          <p aria-live="polite">
            Showing {current.first.toLocaleString('en-IN')}{current.first !== current.last ? '–' + current.last.toLocaleString('en-IN') : ''} of {matches.length.toLocaleString('en-IN')} {matches.length === 1 ? 'result' : 'results'}
            {matches.length !== summary.total && ' (' + summary.total.toLocaleString('en-IN') + ' total)'}
          </p>
          {current.pageCount > 1 ? (
            <nav aria-label="Results pagination" className="flex items-center gap-2">
              <button type="button" className="pager-btn" aria-label="Previous page" disabled={current.page === 1} onClick={() => setPage(current.page - 1)}><ChevronLeft size={18} aria-hidden="true" /></button>
              <span className="whitespace-nowrap tabular-nums">Page {current.page} of {current.pageCount}</span>
              <button type="button" className="pager-btn" aria-label="Next page" disabled={current.page === current.pageCount} onClick={() => setPage(current.page + 1)}><ChevronRight size={18} aria-hidden="true" /></button>
            </nav>
          ) : <span>Original input order</span>}
        </div>
      </div>
    </section>
  )
}

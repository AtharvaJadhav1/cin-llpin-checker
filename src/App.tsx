import { useMemo, useState } from 'react'
import { ExternalLink, Info, ListChecks, ScanLine } from 'lucide-react'
import { IdentifierInput } from './components/IdentifierInput'
import { ResultPanel } from './components/ResultPanel'
import { processInput } from './utils/processInput'
import type { BatchResult } from './types'

const EXAMPLE = [
  'L17110MH1973PLC019786',
  'U72200TZ1998PTC008392',
  'AAA-0001',
  'U72900XX2020PTC123456',
  'U72900MH20A0PTC123456',
].join('\n')

export default function App() {
  const [input, setInput] = useState('')
  const [checked, setChecked] = useState<{ input: string; batch: BatchResult; id: number } | null>(null)
  const count = useMemo(() => input.split(/\r\n|\r|\n/).filter(line => line.trim()).length, [input])
  const stale = checked !== null && input !== checked.input

  function check(value: string) {
    const batch = processInput(value)
    if (!batch.summary.total) return
    // A new check resets search, filtering and pagination.
    setChecked(previous => ({ input: value, batch, id: (previous?.id ?? 0) + 1 }))
  }

  return (
    <div className="min-h-screen">
      <header className="site-header bg-white">
        <div className="page-width flex min-h-[60px] flex-wrap items-center justify-between gap-x-4 gap-y-2 py-3">
          <div className="flex min-w-0 items-center gap-2.5">
            <span className="brand-mark"><ScanLine size={21} aria-hidden="true" /></span>
            <span className="text-[15px] font-bold tracking-tight sm:text-lg">CIN &amp; LLPIN Checker</span>
          </div>
          <a className="mca-link" href="https://www.mca.gov.in/" target="_blank" rel="noopener noreferrer">
            MCA portal <ExternalLink size={14} aria-hidden="true" />
          </a>
        </div>
      </header>
      <main className="page-width py-6 sm:py-7">
        <div className="mb-5 sm:mb-6">
          <h1 className="text-[29px] font-bold leading-tight tracking-[-0.035em] sm:text-[34px]">
            Check company &amp; LLP numbers
          </h1>
          <p className="mt-2 max-w-3xl text-sm leading-relaxed text-muted sm:text-[16px]">
            Validate and decode Indian company and LLP identification numbers, one per line.
          </p>
        </div>
        <IdentifierInput
          input={input}
          count={count}
          stale={stale}
          onChange={setInput}
          onCheck={() => check(input)}
          onExample={() => { setInput(EXAMPLE); check(EXAMPLE) }}
          onClear={() => { setInput(''); setChecked(null) }}
        />
        {checked ? (
          <ResultPanel key={checked.id} batch={checked.batch} stale={stale} />
        ) : (
          <section className="panel mt-7 flex flex-col items-center gap-2 px-5 py-10 text-center sm:py-12" aria-label="Results">
            <span className="empty-icon"><ListChecks size={24} aria-hidden="true" /></span>
            <h2 className="mt-1 text-base font-semibold">Your results will appear here</h2>
            <p className="max-w-xs text-sm leading-relaxed text-muted">Enter your identifiers above or try the example to get started.</p>
          </section>
        )}
        <footer className="mt-5 flex items-start gap-2 pb-3 text-xs leading-relaxed text-muted sm:text-sm">
          <Info size={16} className="mt-0.5 shrink-0" aria-hidden="true" />
          <p><strong className="font-semibold">Format validation only.</strong> Results describe the identifier, not a verified registration or current company status. LLPINs do not encode listing, state or incorporation year.</p>
        </footer>
      </main>
    </div>
  )
}

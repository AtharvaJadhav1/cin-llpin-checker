import { CheckCircle2, ListPlus, Lock, RotateCcw } from 'lucide-react'
import { useRef } from 'react'

interface Props {
  input: string
  count: number
  stale: boolean
  onChange: (value: string) => void
  onCheck: () => void
  onExample: () => void
  onClear: () => void
}

export function IdentifierInput({ input, count, stale, onChange, onCheck, onExample, onClear }: Props) {
  const textarea = useRef<HTMLTextAreaElement>(null)

  return (
    <form
      className="panel p-4 sm:p-5"
      aria-label="Check identification numbers"
      onSubmit={event => { event.preventDefault(); if (count) onCheck() }}
    >
      <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
        <label htmlFor="identifiers" className="text-[15px] font-semibold">Enter CINs or LLPINs</label>
        <button className="btn btn-ghost" type="button" onClick={onExample}>
          <ListPlus size={17} aria-hidden="true" /> Try example
        </button>
      </div>
      <textarea
        ref={textarea}
        id="identifiers"
        className="identifier-input"
        rows={5}
        value={input}
        onChange={event => onChange(event.target.value)}
        placeholder={'L17110MH1973PLC019786\nAAA-1234\nPaste more numbers here, one per line…'}
        aria-describedby="input-count"
        spellCheck={false}
        autoComplete="off"
        autoCapitalize="characters"
      />
      <div className="mt-3 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <p id="input-count" className="text-sm text-muted tabular-nums">{count.toLocaleString('en-IN')} {count === 1 ? 'identifier' : 'identifiers'} entered · one per line</p>
        <div className="grid grid-cols-[1fr_2fr] gap-2 sm:flex">
          <button
            className="btn btn-secondary"
            type="button"
            disabled={!input}
            onClick={() => { onClear(); textarea.current?.focus() }}
          >
            <RotateCcw size={15} aria-hidden="true" /> Clear
          </button>
          <button className="btn btn-primary" type="submit" disabled={!count}>
            <CheckCircle2 size={17} aria-hidden="true" /> Check numbers
          </button>
        </div>
      </div>
      <div className="mt-3 flex items-center gap-1.5 text-xs text-muted">
        <Lock size={13} className="shrink-0" aria-hidden="true" /> Processed in your browser. No sign-in required.
      </div>
      {stale && (
        <p role="status" className="mt-3 rounded-lg bg-[#f7f0fa] px-3 py-2 text-sm text-[#713a86]">
          Input changed. Check numbers again to refresh your results.
        </p>
      )}
    </form>
  )
}

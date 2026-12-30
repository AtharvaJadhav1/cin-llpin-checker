import { describe, expect, it } from 'vitest'
import { processInput, validateIdentifier } from '../src/utils/processInput'

describe('batch input', () => {
  it('returns an empty result for blank input', () => {
    expect(processInput(' \n\r\n\t')).toEqual({
      results: [], summary: { total: 0, valid: 0, invalid: 0, review: 0, duplicates: 0 },
    })
  })

  it('handles mixed inputs and preserves line positions and ordering', () => {
    const result = processInput('L17110MH1973PLC019786\r\n\r\nAAA-0001\nU72900XX2020PTC123456\rABC', 2026)
    expect(result.summary).toEqual({ total: 4, valid: 2, review: 1, invalid: 1, duplicates: 0 })
    expect(result.results.map((row) => [row.lineNumber, row.kind, row.status])).toEqual([
      [1, 'company', 'valid'], [3, 'llp', 'valid'], [4, 'company', 'review'], [5, 'unknown', 'invalid'],
    ])
  })

  it('retains duplicates and references the original line number after normalization', () => {
    const result = processInput('\n AAA-0001\naaa – 0001\nAAA-0001')
    expect(result.summary).toEqual({ total: 3, valid: 3, invalid: 0, review: 0, duplicates: 2 })
    expect(result.results.map((row) => row.duplicateOf)).toEqual([null, 2, 2])
    expect(result.results[1].original).toBe('aaa – 0001')
  })

  it('retains repeated invalid input rather than silently deleting entries', () => {
    const result = processInput('WRONG\nwrong')
    expect(result.summary.invalid).toBe(2)
    expect(result.summary.duplicates).toBe(1)
  })

  it.each([
    ['X17110MH1973PLC019786', 'company', 'CIN_LISTING'],
    ['U72900MH2020PTC12345', 'company', 'CIN_LENGTH'],
    ['AA1-1234', 'llp', 'LLPIN_PREFIX'],
    ['AAA-123', 'llp', 'LLPIN_SERIAL'],
    ['AAA1234', 'llp', 'LLPIN_SEPARATOR'],
    ['AAA/1234', 'llp', 'LLPIN_SEPARATOR'],
    ['AAA-1234567890123456', 'llp', 'LLPIN_SERIAL'],
    ['F12345', 'unknown', 'IDENTIFIER_FORMAT'],
    ['ABC', 'unknown', 'IDENTIFIER_FORMAT'],
  ])('routes malformed input %s to the relevant checker', (input, kind, issueCode) => {
    const result = validateIdentifier(input, 2026)
    expect(result.kind).toBe(kind)
    expect(result.status).toBe('invalid')
    expect(result.issues[0].code).toBe(issueCode)
  })

  it('does not split comma-separated text into separate inputs', () => {
    const result = processInput('AAA-0001,AAA-0002')
    expect(result.summary.total).toBe(1)
    expect(result.summary.invalid).toBe(1)
  })

  it('processes 10,000 lines without dropping records', () => {
    const input = Array.from({ length: 10_000 }, (_, index) => `AAA-${String(index).padStart(4, '0')}`).join('\n')
    const result = processInput(input, 2026)
    expect(result.summary).toEqual({ total: 10_000, valid: 10_000, invalid: 0, review: 0, duplicates: 0 })
    expect(result.results.at(-1)).toMatchObject({ lineNumber: 10_000, normalized: 'AAA-9999' })
  })
})

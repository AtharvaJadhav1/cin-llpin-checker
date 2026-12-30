import { describe, expect, it } from 'vitest'
import { processInput } from '../src/utils/processInput'
import { filterResults, getDisplayFields, paginateResults } from '../src/utils/resultView'

const records = processInput([
  'L17110MH1973PLC019786',
  'U72200TZ1998PTC008392',
  'AAA-0001',
  'U72900XX2020PTC123456',
  'U72900MH20A0PTC123456',
].join('\n'), 2026).results

describe('display fields', () => {
  it('decodes a listed company', () => {
    expect(getDisplayFields(records[0])).toMatchObject({
      entity: 'Company', listing: 'Listed', state: 'Maharashtra', year: '1973',
      companyType: 'Public limited company',
    })
  })
  it('preserves special registration jurisdictions', () => {
    expect(getDisplayFields(records[1])).toMatchObject({ state: 'Tamil Nadu', jurisdiction: 'Coimbatore', stateCode: 'TZ' })
  })
  it('does not invent LLP attributes', () => {
    expect(getDisplayFields(records[2])).toMatchObject({
      entity: 'LLP', listing: 'Not applicable', state: 'Not encoded', year: 'Not encoded',
    })
  })
  it('preserves unknown codes', () => {
    expect(getDisplayFields(records[3]).state).toBe('Unknown (XX)')
  })
  it('does not present a malformed year as decoded', () => {
    expect(getDisplayFields(records[4]).year).toBe('—')
  })
  it('handles unrecognised identifiers without details', () => {
    expect(getDisplayFields(processInput('???').results[0])).toMatchObject({
      entity: 'Unrecognised', listing: '—', state: '—', year: '—', companyType: '—',
    })
  })
})

describe('filterResults', () => {
  it('keeps original order and all records when unfiltered', () => {
    expect(filterResults(records, 'all', '')).toEqual(records)
  })
  it('filters each status independently', () => {
    expect(filterResults(records, 'valid', '')).toHaveLength(3)
    expect(filterResults(records, 'review', '')).toEqual([records[3]])
    expect(filterResults(records, 'invalid', '')).toEqual([records[4]])
  })
  it('searches decoded state, jurisdiction, and code case-insensitively', () => {
    expect(filterResults(records, 'all', '  tamil COIMBATORE ')).toEqual([records[1]])
    expect(filterResults(records, 'all', 'aaa-0001')).toEqual([records[2]])
  })
  it('combines status and search', () => {
    expect(filterResults(records, 'valid', 'Maharashtra')).toEqual([records[0]])
    expect(filterResults(records, 'review', 'Maharashtra')).toEqual([])
  })
  it('includes issue messages in search', () => {
    expect(filterResults(records, 'all', 'four digits')).toEqual([records[4]])
  })
})

describe('paginateResults', () => {
  const large = processInput(Array.from({ length: 100 }, () => 'AAA-0001').join('\n')).results
  it('paginates 25 results at a time', () => {
    expect(paginateResults(large, 1)).toMatchObject({ page: 1, pageCount: 4, first: 1, last: 25 })
    expect(paginateResults(large, 2).rows[0].lineNumber).toBe(26)
  })
  it('clamps out-of-range pages', () => {
    expect(paginateResults(large, 999)).toMatchObject({ page: 4, first: 76, last: 100 })
    expect(paginateResults(large, -1).page).toBe(1)
  })
  it('shows a partial last page', () => {
    expect(paginateResults(records, 3, 2)).toMatchObject({ rows: [records[4]], first: 5, last: 5, pageCount: 3 })
  })
  it('handles no results without invalid page numbers', () => {
    expect(paginateResults([], 3)).toEqual({ rows: [], page: 1, pageCount: 1, first: 0, last: 0 })
  })
})

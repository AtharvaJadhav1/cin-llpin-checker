import { describe, expect, it } from 'vitest'
import { escapeCsv, resultsToCsv } from '../src/utils/exportCsv'
import { processInput } from '../src/utils/processInput'

describe('CSV escaping', () => {
  it('quotes commas and doubles embedded quotes', () => {
    expect(escapeCsv('a,b"c')).toBe('"a,b""c"')
  })
  it.each(['=1+1', '+1', '-1', '@SUM(A1)', '  =1', '\ttext', '＝1', '\ntext'])('neutralises formula-like cell %j', value => {
    expect(escapeCsv(value)).toBe('"\'' + value + '"')
  })
  it('keeps normal identifiers and leading zero characters as data', () => {
    expect(escapeCsv('AAA-0001')).toBe('"AAA-0001"')
    expect(escapeCsv('000001')).toBe('"000001"')
  })
})
describe('resultsToCsv', () => {
  it('exports all input lines, status, original, decoded fields, and duplicates', () => {
    const batch = processInput(' l17110mh1973plc019786 \nAAA-0001\nAAA-0001\nU72900XX2020PTC123456\nAAA1234')
    const csv = resultsToCsv(batch.results)
    const lines = csv.split('\r\n')
    expect(lines).toHaveLength(6)
    expect(lines[0]).toContain('"Original input","Normalized identifier","Status"')
    expect(lines[1]).toContain('" l17110mh1973plc019786 ","L17110MH1973PLC019786","Valid format"')
    expect(lines[2]).toContain('"LLP","Not applicable","Not encoded"')
    expect(lines[3]).toContain('"2","",""')
    expect(lines[4]).toContain('"Needs review"')
    expect(lines[5]).toContain('"AAA-1234"')
  })
  it('protects invalid user input before export', () => {
    const csv = resultsToCsv(processInput('=1+1').results)
    expect(csv).toContain('"\'=1+1","\'=1+1"')
  })
  it('has a header even with no results', () => {
    expect(resultsToCsv([]).split('\r\n')).toHaveLength(1)
  })
})

import { describe, expect, it } from 'vitest'
import { validateLLPIN } from '../src/utils/validateLLPIN'

describe('LLPIN validation', () => {
  it.each(['AAA-0001', 'AAB-2933', 'AAM-7999', 'ABC-6743', 'ABZ-6711', 'ACQ-5201'])(
    'accepts researched identifier %s', (id) => {
      expect(validateLLPIN(id)).toMatchObject({
        kind: 'llp', status: 'valid', formatValid: true, issues: [],
        details: { listingStatus: null, state: null, incorporationYear: null, companyType: 'Limited liability partnership' },
      })
    },
  )

  it('checks structure, not allocation or existence', () => {
    expect(validateLLPIN('ZZZ-9999').status).toBe('valid')
  })

  it('keeps leading zeros in the suffix', () => {
    expect(validateLLPIN('AAA-0001').details).toMatchObject({ prefix: 'AAA', serialNumber: '0001' })
  })

  it.each([' aaa-1234 ', 'AAA – 1234', 'AAA‑1234', 'AAA — 1234', 'AAA - 1234'])(
    'normalizes copied input %j transparently', (original) => {
      expect(validateLLPIN(original)).toMatchObject({
        original, normalized: 'AAA-1234', wasNormalized: true, status: 'valid',
      })
    },
  )

  it('suggests a missing hyphen without silently inserting it', () => {
    expect(validateLLPIN('AAA1234')).toMatchObject({
      normalized: 'AAA1234', status: 'invalid',
      issues: [expect.objectContaining({ code: 'LLPIN_SEPARATOR', suggestion: 'AAA-1234' })],
    })
  })

  it.each([
    ['AA1-1234', 'LLPIN_PREFIX'],
    ['AA-1234', 'LLPIN_PREFIX'],
    ['AAAA-1234', 'LLPIN_PREFIX'],
    ['AAA-12O4', 'LLPIN_SERIAL'],
    ['AAA-123', 'LLPIN_SERIAL'],
    ['AAA-12345', 'LLPIN_SERIAL'],
    ['AAA/1234', 'LLPIN_SEPARATOR'],
    ['AAA--1234', 'LLPIN_SEPARATOR'],
    ['AAA-１２３４', 'LLPIN_SERIAL'],
    ['ＡAA-1234', 'LLPIN_PREFIX'],
    ['AAA-', 'LLPIN_SERIAL'],
    ['', 'LLPIN_SEPARATOR'],
  ])('rejects %j with %s', (id, code) => {
    expect(validateLLPIN(id)).toMatchObject({
      formatValid: false, status: 'invalid',
      issues: expect.arrayContaining([expect.objectContaining({ code, severity: 'error' })]),
    })
  })

  it('reports both malformed prefix and suffix', () => {
    expect(validateLLPIN('A1-12X').issues.map((issue) => issue.code)).toEqual([
      'LLPIN_PREFIX', 'LLPIN_SERIAL',
    ])
  })
})

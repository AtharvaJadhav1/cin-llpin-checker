import { describe, expect, it } from 'vitest'
import { validateCIN } from '../src/utils/validateCIN'

const referenceYear = 2026
const validCIN = 'L17110MH1973PLC019786'

// Independent fixtures from the researched official records.
// SK is a secondary registry example (see docs/research.md).
const jurisdictionExamples = [
  ['U61100AN1992PTC000036', 'Andaman and Nicobar Islands'],
  ['U18100AP1992PTC013629', 'Andhra Pradesh'],
  ['U45201AR1992PTC003656', 'Arunachal Pradesh'],
  ['U51109AS1992PTC003641', 'Assam'],
  ['U00892BR1992PTC004724', 'Bihar'],
  ['U52331CH1992PTC011870', 'Chandigarh'],
  ['U01514CT1992PTC006867', 'Chhattisgarh'],
  ['U24246DD1992PTC001199', 'Daman and Diu'],
  ['U45201DL1992PTC046961', 'Delhi'],
  ['U36999DN1992PTC000115', 'Dadra and Nagar Haveli'],
  ['U00069GA1992PTC001186', 'Goa'],
  ['U99999GJ1992PTC016869', 'Gujarat'],
  ['U26942HP1992PTC011871', 'Himachal Pradesh'],
  ['U17110HR1992PTC031520', 'Haryana'],
  ['U00335JH1992PTC004726', 'Jharkhand'],
  ['U85190JK1992PTC001282', 'Jammu and Kashmir'],
  ['U29219KA1992PTC012671', 'Karnataka'],
  ['U45201KL1992PTC006326', 'Kerala'],
  ['U05004LD1987GOI004937', 'Lakshadweep'],
  ['U74999LH2021GOI011282', 'Ladakh'],
  ['U99999MH1992PTC064681', 'Maharashtra'],
  ['U01135ML1998PTC005298', 'Meghalaya'],
  ['U51433MN1992PTC003678', 'Manipur'],
  ['U18101MP1992PTC006865', 'Madhya Pradesh'],
  ['U20299MZ1992PTC003700', 'Mizoram'],
  ['U18101NL1992PTC003705', 'Nagaland'],
  ['U13100OR1992PTC002979', 'Odisha'],
  ['U28934PB1992PTC011868', 'Punjab'],
  ['U72100PN1992PTC137040', 'Maharashtra', 'Pune'],
  ['U99999PY1992PTC000789', 'Puducherry'],
  ['U45201RJ1992PTC006421', 'Rajasthan'],
  ['U74999SK2016PTC013232', 'Sikkim'],
  ['U17116TG1992PTC013628', 'Telangana'],
  ['U45201TN1992PTC021948', 'Tamil Nadu'],
  ['U67120TR1992PTC003665', 'Tripura'],
  ['U72200TZ1998PTC008392', 'Tamil Nadu', 'Coimbatore'],
  ['U65921UP1992PLC013904', 'Uttar Pradesh'],
  ['U31200UR1992PTC013921', 'Uttarakhand'],
  ['U74210WB1992PTC053976', 'West Bengal'],
]

const ownershipExamples = [
  ['U65921UP1992PLC013904', 'Public limited company'],
  ['U67120MH1992PTC064683', 'Private limited company'],
  ['U74999DL2015OPC281353', 'One person company'],
  ['U65993TN1992GOI022436', 'Central government company'],
  ['U65923DD1992SGC001221', 'State government company'],
  ['U73100MH1992NPL064919', 'Not-for-profit company (Section 8 / former Section 25)'],
  ['U29193MH1981FLC024364', 'Public limited company — foreign subsidiary'],
  ['U31909KA1992FTC012828', 'Private limited company — foreign subsidiary'],
  ['U74999MH1992GAP066130', 'Guarantee and association — public'],
  ['U92490GJ1992GAT016881', 'Guarantee and association — private'],
  ['U80302MH1992ULL064897', 'Public unlimited liability company'],
  ['U45201GJ1992ULT016969', 'Private unlimited liability company'],
]

describe('CIN validation and decoding', () => {
  it('decodes all six segments and preserves leading zeros', () => {
    const result = validateCIN(validCIN, referenceYear)
    expect(result).toMatchObject({
      kind: 'company', status: 'valid', formatValid: true, issues: [],
      details: {
        listingStatus: 'listed', industryCode: '17110', stateCode: 'MH',
        state: 'Maharashtra', incorporationYear: 1973, companyTypeCode: 'PLC',
        companyType: 'Public limited company', registrationNumber: '019786',
      },
    })
  })

  it.each(jurisdictionExamples)('accepts jurisdiction example %s', (cin, state, jurisdiction) => {
    const result = validateCIN(cin, referenceYear)
    expect(result.status).toBe('valid')
    expect(result.details).toMatchObject({ state })
    if (jurisdiction) expect(result.details).toMatchObject({ jurisdiction })
  })

  it.each(ownershipExamples)('decodes ownership example %s', (cin, label) => {
    const result = validateCIN(cin, referenceYear)
    expect(result.status).toBe('valid')
    expect(result.details).toMatchObject({ companyType: label })
  })

  it('normalizes only harmless outer whitespace and ASCII letter case', () => {
    const original = '  l17110mh1973plc019786  '
    expect(validateCIN(original, referenceYear)).toMatchObject({
      original, normalized: validCIN, wasNormalized: true, status: 'valid',
    })
  })

  it('accepts incorporation predating the state without a state/year rule', () => {
    expect(validateCIN('U74999TG1968PLC001210', referenceYear).status).toBe('valid')
  })

  it('accepts a pre-independence year', () => {
    expect(validateCIN('U60210AP1917PLC001237', referenceYear).status).toBe('valid')
  })

  it('accepts industry codes 99999 and leading zeros without a NIC lookup', () => {
    expect(validateCIN('U99999TG1969PTC001260', referenceYear).status).toBe('valid')
    expect(validateCIN('U00069GA1992PTC001186', referenceYear).details).toMatchObject({ industryCode: '00069' })
  })

  it('allows unlisted public companies', () => {
    expect(validateCIN('U17110MH1973PLC019786', referenceYear).details).toMatchObject({
      listingStatus: 'unlisted', companyType: 'Public limited company',
    })
  })

  it('accepts an incorporation in the current year', () => {
    expect(validateCIN('U72900MH2026PTC000001', referenceYear).status).toBe('valid')
  })

  it('uses the year option rather than hardcoding a cutoff', () => {
    expect(validateCIN('U72900MH2027PTC000001', 2027).status).toBe('valid')
  })

  it.each([
    ['', 'CIN_LENGTH'],
    ['L17110MH1973PLC01978', 'CIN_LENGTH'],
    ['L17110MH1973PLC0197867', 'CIN_LENGTH'],
    ['X17110MH1973PLC019786', 'CIN_LISTING'],
    ['L1711OMH1973PLC019786', 'CIN_INDUSTRY'],
    ['L17110M11973PLC019786', 'CIN_STATE_FORMAT'],
    ['L17110MH19A3PLC019786', 'CIN_YEAR_FORMAT'],
    ['L17110MH0000PLC019786', 'CIN_YEAR_ZERO'],
    ['L17110MH2027PLC019786', 'CIN_YEAR_FUTURE'],
    ['L17110MH1973PL1019786', 'CIN_TYPE_FORMAT'],
    ['L17110MH1973PLC01978O', 'CIN_REGISTRATION'],
    ['L17110 MH1973PLC019786', 'CIN_LENGTH'],
    ['L17110ＭH1973PLC019786', 'CIN_STATE_FORMAT'],
  ])('rejects %j with a specific error %s', (cin, code) => {
    const result = validateCIN(cin, referenceYear)
    expect(result.status).toBe('invalid')
    expect(result.formatValid).toBe(false)
    expect(result.issues).toContainEqual(expect.objectContaining({ code, severity: 'error' }))
  })

  it('reports every independently detectable segment error', () => {
    const result = validateCIN('X12A45M120X0PT112345Z', referenceYear)
    expect(result.issues.map((issue) => issue.code)).toEqual([
      'CIN_LISTING', 'CIN_INDUSTRY', 'CIN_STATE_FORMAT', 'CIN_YEAR_FORMAT',
      'CIN_TYPE_FORMAT', 'CIN_REGISTRATION',
    ])
  })

  it('does not guess segments when the length is incorrect', () => {
    expect(validateCIN('U72900MH2020PTC1', referenceYear).details).toBeNull()
  })

  it('reviews an unknown state without altering the identifier', () => {
    const input = 'U72900XX2020PTC123456'
    expect(validateCIN(input, referenceYear)).toMatchObject({
      normalized: input, formatValid: true, status: 'review',
      details: { stateCode: 'XX', state: null },
      issues: [expect.objectContaining({ code: 'CIN_STATE_UNKNOWN', severity: 'warning' })],
    })
  })

  it.each(['CG', 'DH', 'LA', 'OD', 'TS', 'UK'])('reviews reporting abbreviation %s', (code) => {
    const result = validateCIN(`U72900${code}2020PTC123456`, referenceYear)
    expect(result.status).toBe('review')
    expect(result.details).toMatchObject({ stateCode: code, state: null })
    expect(result.issues[0].message).toContain('reporting abbreviation')
  })

  it('reviews an unknown company type rather than falsely rejecting it', () => {
    expect(validateCIN('U72900MH2020XYZ123456', referenceYear)).toMatchObject({
      formatValid: true, status: 'review',
      details: { companyTypeCode: 'XYZ', companyType: null },
    })
  })

  it('prioritizes structural errors over warnings', () => {
    const result = validateCIN('X72900XX2020XYZ123456', referenceYear)
    expect(result.status).toBe('invalid')
    expect(result.issues.map((issue) => issue.severity)).toEqual(['error', 'warning', 'warning'])
  })
})

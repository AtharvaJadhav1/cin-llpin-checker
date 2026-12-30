/** See docs/research.md for source documents and the FLC terminology conflict. */
export const companyTypes: Readonly<Record<string, string>> = {
  PLC: 'Public limited company',
  PTC: 'Private limited company',
  OPC: 'One person company',
  GOI: 'Central government company',
  SGC: 'State government company',
  NPL: 'Not-for-profit company (Section 8 / former Section 25)',
  FLC: 'Public limited company — foreign subsidiary',
  FTC: 'Private limited company — foreign subsidiary',
  GAP: 'Guarantee and association — public',
  GAT: 'Guarantee and association — private',
  ULL: 'Public unlimited liability company',
  ULT: 'Private unlimited liability company',
}

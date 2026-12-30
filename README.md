# CIN & LLPIN Checker

A browser-only React + TypeScript + Tailwind CSS project for decoding Indian company and LLP identifiers. Paste one identifier per line, decode each segment, see precise validation errors, search and filter results, and export all checked results as CSV. All processing stays in the browser; no API, database, or sign-in is required.

## Getting started

Requirements: Node.js 20.19+ (prefer Node.js 22 LTS or newer) and npm.

From a terminal inside this folder:

```bash
npm ci
npm test
npm run dev
```

Open the localhost URL shown by Vite, paste a list, or select **Try example** to see a mix of companies, LLPs, and edge cases.

Other useful commands:

```bash
npm run test:watch
npm run typecheck
npm run build
npm run preview
```

## Architecture

```text
src/
  components/
    IdentifierInput.tsx    # Multiline input, example, count and check/clear actions
    ResultPanel.tsx        # Summary, filtering, search, pagination and export
    ResultRecords.tsx      # Desktop table and mobile result cards
  data/
    stateCodes.ts          # State and registration jurisdiction map
    companyTypes.ts        # Company ownership/type code map
  types/
    index.ts               # Shared validation and batch result types
  utils/
    normalization.ts       # Transparent input normalization
    result.ts              # Shared result/status construction
    validateCIN.ts         # Segment-by-segment CIN validation
    validateLLPIN.ts       # LLPIN validation
    processInput.ts        # Input routing, line numbers, duplicates, summary
    resultView.ts          # Display labels, filtering and pagination
    exportCsv.ts           # Safe CSV serialization and download
  App.tsx                  # Input and checked-batch state
  index.css                # Tailwind, design tokens and responsive styles
tests/
  validateCIN.test.ts
  validateLLPIN.test.ts
  processInput.test.ts
  resultView.test.ts
  exportCsv.test.ts
docs/
  research.md
ai-chats/                  # Add genuine, unedited chat exports yourself
```

The UI calls a pure function without an API or database:

```ts
import { processInput } from './utils/processInput'

const batch = processInput(
  'L17110MH1973PLC019786\nAAA-0001\nU72900XX2020PTC123456'
)

console.log(batch.summary)
// { total: 3, valid: 2, invalid: 0, review: 1, duplicates: 0 }

console.log(batch.results)
```

## Result statuses

- **Valid format**: structural checks pass and relevant codes are in the reference mapping.
- **Needs review**: structure passes, but a state or ownership code is not confirmed.
- **Invalid format**: an explicit format or year rule fails.

`formatValid` is true for both valid and review results. A duplicate is a separate annotation (`duplicateOf`), not an invalidity. Each result retains the original string, normalized identifier, line number and any field-level issues.

The validator does not claim that a structurally valid identifier is registered, active or currently listed. LLPINs do not encode state, incorporation year or listing status; these fields are represented with null values. The UI renders them as "Not encoded" or "Not applicable", rather than inventing values.

## Research and tests

See [research notes](docs/research.md) for sources and decisions. Test fixtures combine public registration examples and deliberately constructed edge cases. They do not assert live company status.

The test suite includes jurisdiction and ownership mappings, normalization, historical states and years, unknown codes, malformed segments, LLPINs, duplicate handling, blank inputs, and a 10,000-line batch.

## UI decisions

- A wide, responsive 1440px maximum page accommodates the six-column results table; at narrower widths it becomes labelled cards without horizontal scrolling.
- The input starts empty. Try example loads and checks five sample identifiers, including an unknown code and an invalid year.
- Only 25 matching rows are presented at a time, with pagination; the full list is still validated. Search and status filters retain input order.
- If the pasted input changes, prior results remain visible with a warning; CSV export is disabled until they are refreshed.
- CSV exports the entire checked batch, independent of filters, with original values, normalized identifiers, decoded fields, errors and suggestions. CSV cells are escaped and formula-like input is neutralized. Spreadsheet applications may automatically convert numeric strings such as registration numbers; import those columns as text to preserve leading zeros.
- The design has an original text-based product identity, restrained purple accents, no external font or image request, and accessible controls. It is not a reproduction of FileSure's proprietary interface.

## Testing

Run `npm test` for all validation and view/export tests. Run `npm run build` for typechecking and the production bundle. Run `npm audit` to check dependencies. The source is pinned through the package lock; Vitest was upgraded after the initial dependency audit.

Phase 2 verification: all 153 automated unit tests passed, typechecking and production build passed, and npm audit reported 0 vulnerabilities. In headless Chromium the production build was checked at viewport widths 320, 375, 390, 768, 1024, 1100, 1280, 1440 and 1920px, including a 10,000-line batch (programmatically populated), pagination, filters, search, CSV download, clear, duplicate handling, and stale input. This is browser emulation, not testing on physical mobile devices.

## Submission checklist (later)

- Review the completed responsive UI in your own browser.
- Deploy to a publicly accessible host.
- Push to a public GitHub repository.
- Export every relevant AI conversation unedited into `ai-chats/` and include share links.
- Record the project walkthrough in your own words.

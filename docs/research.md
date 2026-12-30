# CIN / LLPIN research and validation decisions

Research date: 30 December 2026. This is a record of the research used in the implementation, not a transcription or replacement for the required AI chat exports.

## Primary sources

- [MCA Corporate Data Management metadata](https://www.mcacdm.nic.in/docs/metadata.pdf) — CIN length and six encoded segments.
- [MoSPI ASI instruction manual 2016–17](https://www.mospi.gov.in/sites/default/files/publication_reports/instruction_for_filling_part-I-II_ASI_Schd16-17.pdf) — historical industry classification and ownership codes.
- [ASI 2024–25 instruction manual](https://mahaces.maharashtra.gov.in/files/survey/ASI%20Manual%202024-25.pdf) — newer ASI ownership definitions.
- [FIU FINGate 2.0 report manual, p. 70](https://fiuindia.gov.in/pdfs/quicklinks/User_Manual_Reports_FINGate_Portal.pdf) — structural rules, but differing FLC terminology.
- [MCA 1992 registration list](https://www.mca.gov.in/Ministry/pdf/llpreg_1992.pdf) — numerous historical CIN examples, including PN, TZ, GAP, GAT, ULL and ULT.
- [MCA 1981 registration list](https://www.mca.gov.in/Ministry/pdf/llpreg_1981.pdf) — UTC Fire & Security India Ltd., U29193MH1981FLC024364.
- [MCA 1998 registration list](https://www.mca.gov.in/Ministry/pdf/llpreg_1998.pdf) — Telangana, Meghalaya, Coimbatore and FLC examples.
- [MCA 2008 registration list](https://www.mca.gov.in/Ministry/pdf/llpreg_2008.pdf) — LD examples.
- [MCA Delhi STK-5 notice](https://www.mca.gov.in/Ministry/pdf/DelhiSTK5_13082019.pdf) — OPC example, U74999DL2015OPC281353.
- [MCA Circular 23/2014](https://www.mca.gov.in/Ministry/pdf/General_Circular_23_2014.pdf) — Indian subsidiaries of companies incorporated outside India can be public or private.
- [UTC Fire & Security India Ltd. 2019–20 annual report](https://www.carrier.com/commercial/en/bd/media/Annual%20Report%202019-20_tcm889-141872.pdf) — foreign-subsidiary classification in statutory disclosure.
- [BASF stock exchange filing](https://nsearchives.nseindia.com/corporate/BASFIL_25042025110802_SEletter25042025.pdf) — BASF Agricultural Solutions India Ltd. (U20219MH2025FLC440513) described as a subsidiary of BASF SE, Germany.
- [SEBI-hosted prospectus](https://www.sebi.gov.in/sebi_data/attachdocs/1287469544689.pdf) — actual TZ registration in Coimbatore, Tamil Nadu.
- [Government of Ladakh SIDCO order](https://cdnbbsr.s3waas.gov.in/s395192c98732387165bf8e396c0f2dad2/uploads/2026/10/202610291816992114.pdf) — U74999LH2021GOI011282.
- [Government of Lakshadweep notice](https://cdn.s3waas.gov.in/s358238e9ae2dd305d79c2ebc8c1883422/uploads/2020/06/2020060166.pdf) — U05004LD1987GOI004937.
- [MCA January 2023 statistical report](https://www.mca.gov.in/bin/dms/getdocument?mds=txTYdsRdDC%252BtNEfohyF1SQ%253D%253D&type=open) — state reporting abbreviations; not a CIN code catalogue.
- [MCA March 2026 statistical report](https://www.mca.gov.in/bin/dms/getdocument?mds=2RFseHtpruyQHnREym8FGA%253D%253D&type=open) — state-wise counts, including Sikkim.
- [MCA list of LLPs registered in 2009](https://www.mca.gov.in/Ministry/pdf/List%20of%20LLPs-2009.pdf) — AAA-0001, the first entry in the published list.
- [MCA 2013 registration list](https://www.mca.gov.in/Ministry/pdf/llpreg_2013.pdf) — AAB-2933.
- [Gazette of India, August 2024](https://egazette.gov.in/WriteReadData/2024/256019.pdf) — LLPs with multiple prefix series.
- [Haryana RERA document](https://haryanarera.gov.in/project/view_uploaded_Document_open/e69ce50f8eNjcxMzY%3D) — ACQ-5201.
- [MCA LLP Form 3 filing FAQ](https://www.mca.gov.in/content/dam/mca/pdf/Revised-Filing-Steps-and-FAQs-of-Form-3-LLP-20230607.pdf) — LLPIN examples and separate identifier categories.

Secondary evidence: [Sikkim corporate registry listing](https://in.corpreg.in/state/sikkim) for U74999SK2016PTC013232. The SK mapping is included to avoid false negatives, but the individual CIN was not independently retrieved in an official MCA registration list. 37 of the 39 jurisdiction codes were observed in MCA registration lists; LH was confirmed from a government document. The full nationwide company database has not been audited.

## Format

CIN characters: 1 listing (L/U), 5 digits industry, 2 letters state, 4 digits year, 3 letters company type, 6 digits registration number. LLPIN has three ASCII letters, a hyphen and four digits.

For CINs, the engine checks fixed positions only if length is exactly 21. This prevents misleading segment diagnoses when an inserted or missing character shifts the rest of the identifier.

## Decisions and discovered exceptions

| Finding | Decision |
|---|---|
| PN and TZ are used by Pune and Coimbatore registration jurisdictions | Map to Maharashtra and Tamil Nadu respectively, retain jurisdiction |
| LH is used in a Ladakh company's CIN | Include LH; LA is an unconfirmed CIN reporting abbreviation |
| DD, DN, OR, UR are historic jurisdiction codes | Preserve them |
| MCA statistical abbreviations CG, DH, LA, OD, TS, UK are not necessarily CIN codes | Review; do not silently rewrite them |
| State codes may reflect changes in registered location or administrative boundaries | Do not reject based on state formation year |
| MCA examples contain 99999 and industry codes with leading zeros | Validate the five-digit structure, not current NIC catalogue membership |
| Genuine records predate Indian independence | No arbitrary minimum year beyond rejecting the impossible year 0000 |
| A future incorporation year is not valid as encoded | Compare with current year in India, injectable in tests |
| Registration and LLPIN serial numbers may contain leading zeros | Store as strings; do not invent a checksum or allocation rule |
| FLC definitions conflict between FIU and ASI | Use the foreign-subsidiary public-company label, supported by ASI and company filings. Do not infer current shareholding or financial leasing activity |
| NPL references older Section 25 and modern Section 8 classifications | Use a label covering both |
| Unknown two-letter state or three-letter type code | Needs review, not proof of invalidity |
| Copy-paste artifacts: ASCII case, outer spaces, common dash variants and spaces around LLPIN separator | Normalize transparently, retain original |
| Missing LLPIN hyphen | Report structural error and provide a proposed correction; never insert it silently |
| LLPIN does not encode state, listing status or year | Return null, and let UI show not encoded/not applicable |
| Repeated inputs | Preserve and flag first matching line; not an invalid result |
| FCRN, FLLPIN and other identifier families | Out of scope; no claim about their existence |

## Limits

This project offers structural validation, not live MCA verification. A genuine company may have an outdated CIN or an uncommon code. No exhaustive set of all allocated identifiers or code values has been obtained. In case of uncertainty, show the warning and direct the user to [MCA Find CIN](https://www.mca.gov.in/content/mca/global/en/mca/fo-llp-services/findCinFinalSingleCom.html).

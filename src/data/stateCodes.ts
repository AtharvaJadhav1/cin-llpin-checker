interface StateInfo {
  name: string
  jurisdiction?: string
}

/** Observed CIN codes, not vehicle-registration or statistical abbreviations. */
export const stateCodes: Readonly<Record<string, StateInfo>> = {
  AN: { name: 'Andaman and Nicobar Islands' },
  AP: { name: 'Andhra Pradesh' },
  AR: { name: 'Arunachal Pradesh' },
  AS: { name: 'Assam' },
  BR: { name: 'Bihar' },
  CH: { name: 'Chandigarh' },
  CT: { name: 'Chhattisgarh' },
  DD: { name: 'Daman and Diu', jurisdiction: 'Historical territory; now part of Dadra and Nagar Haveli and Daman and Diu' },
  DL: { name: 'Delhi' },
  DN: { name: 'Dadra and Nagar Haveli', jurisdiction: 'Historical territory; now part of Dadra and Nagar Haveli and Daman and Diu' },
  GA: { name: 'Goa' },
  GJ: { name: 'Gujarat' },
  HP: { name: 'Himachal Pradesh' },
  HR: { name: 'Haryana' },
  JH: { name: 'Jharkhand' },
  JK: { name: 'Jammu and Kashmir' },
  KA: { name: 'Karnataka' },
  KL: { name: 'Kerala' },
  LD: { name: 'Lakshadweep' },
  LH: { name: 'Ladakh' },
  MH: { name: 'Maharashtra' },
  ML: { name: 'Meghalaya' },
  MN: { name: 'Manipur' },
  MP: { name: 'Madhya Pradesh' },
  MZ: { name: 'Mizoram' },
  NL: { name: 'Nagaland' },
  OR: { name: 'Odisha' },
  PB: { name: 'Punjab' },
  PN: { name: 'Maharashtra', jurisdiction: 'Pune' },
  PY: { name: 'Puducherry' },
  RJ: { name: 'Rajasthan' },
  // Confirmed by secondary registry records; MCA aggregate records also list Sikkim.
  SK: { name: 'Sikkim' },
  TG: { name: 'Telangana' },
  TN: { name: 'Tamil Nadu' },
  TR: { name: 'Tripura' },
  TZ: { name: 'Tamil Nadu', jurisdiction: 'Coimbatore' },
  UP: { name: 'Uttar Pradesh' },
  UR: { name: 'Uttarakhand' },
  WB: { name: 'West Bengal' },
}

/** Known report abbreviations, not confirmed as CIN segments in our research. */
export const reportingStateCodes: Readonly<Record<string, string>> = {
  CG: 'Chhattisgarh',
  DH: 'Dadra and Nagar Haveli',
  LA: 'Ladakh',
  OD: 'Odisha',
  TS: 'Telangana',
  UK: 'Uttarakhand',
}

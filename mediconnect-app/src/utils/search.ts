import type { Patient } from '../types/domain';

function normalize(value: string): string {
  return value.toLowerCase().replace(/\s+/g, '').trim();
}

export function matchesPatientSearch(patient: Patient, query: string): boolean {
  const prepared = normalize(query);
  if (!prepared) {
    return true;
  }

  const fullName = normalize(patient.fullName);
  const passportValue = normalize(`${patient.passport.series}${patient.passport.number}`);

  return fullName.includes(prepared) || passportValue.includes(prepared);
}

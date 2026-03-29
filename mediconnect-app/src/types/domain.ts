export interface DoctorProfile {
  id: number;
  fullName: string;
  specialization: string;
  licenseNumber: string;
  experienceYears: number;
  phone: string;
  email: string;
  hospital: HospitalInfo;
}

export interface HospitalInfo {
  name: string;
  number: string;
}

export interface PatientPassport {
  series: string;
  number: string;
}

export interface Patient {
  id: number;
  fullName: string;
  birthDate: string;
  gender: 'Мужской' | 'Женский' | 'Не указан';
  email: string;
  passport: PatientPassport;
}

export interface Prescription {
  medicationName: string;
  dosage: string;
  prescribedAt: string;
}

export interface VisitDocument {
  fileName: string;
  mimeType: string;
  dataUrl: string;
}

export interface Visit {
  id: number;
  patientId: number;
  visitNumber: string;
  visitDate: string;
  hospital: HospitalInfo;
  complaints: string;
  diagnosis: string;
  recommendations: string;
  prescription?: Prescription;
  document?: VisitDocument;
}

export interface CreateVisitDto {
  patientId: number;
  visitNumber: string;
  visitDate: string;
  hospital: HospitalInfo;
  complaints: string;
  diagnosis: string;
  recommendations: string;
  prescription?: Prescription;
  document?: VisitDocument;
}

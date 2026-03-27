export interface DoctorProfile {
  id: number;
  fullName: string;
  specialization: string;
  licenseNumber: string;
  experienceYears: number;
  phone: string;
  email: string;
}

export interface PatientPassport {
  series: string;
  number: string;
}

export interface Patient {
  id: number;
  fullName: string;
  birthDate: string;
  gender: 'Мужской' | 'Женский';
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
  complaints: string;
  diagnosis: string;
  recommendations: string;
  prescription?: Prescription;
  document?: VisitDocument;
}

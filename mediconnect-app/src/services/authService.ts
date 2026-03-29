import { apiClient } from './apiClient';

export type AuthRole = 'doctor' | 'patient';

export interface AuthUser {
  id: number;
  role: AuthRole;
  fullName: string;
  email: string;
}

export interface RegisterDoctorDto {
  fullName: string;
  specialization: string;
  licenseNumber: string;
  experienceYears: number;
  phone: string;
  email: string;
  password: string;
  hospital: {
    name: string;
    number: string;
  };
}

export interface RegisterPatientDto {
  fullName: string;
  passportSeries: string;
  passportNumber: string;
  email: string;
  password: string;
  birthDate: string;
}

export interface LoginDto {
  email: string;
  password: string;
  role: AuthRole;
}

const AUTH_STORAGE_KEY = 'mediconnect_auth';

export async function registerDoctor(dto: RegisterDoctorDto): Promise<AuthUser> {
  const response = await apiClient.post<AuthUser>('/auth/register/doctor', dto);
  return response.data;
}

export async function registerPatient(dto: RegisterPatientDto): Promise<AuthUser> {
  const response = await apiClient.post<AuthUser>('/auth/register/patient', dto);
  return response.data;
}

export async function login(dto: LoginDto): Promise<AuthUser> {
  const response = await apiClient.post<AuthUser>('/auth/login', dto);
  return response.data;
}

export function saveAuthUser(user: AuthUser): void {
  localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(user));
}

export function getAuthUser(): AuthUser | null {
  const raw = localStorage.getItem(AUTH_STORAGE_KEY);
  if (!raw) return null;

  try {
    return JSON.parse(raw) as AuthUser;
  } catch {
    localStorage.removeItem(AUTH_STORAGE_KEY);
    return null;
  }
}

export function clearAuthUser(): void {
  localStorage.removeItem(AUTH_STORAGE_KEY);
}

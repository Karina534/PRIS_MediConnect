import { apiClient } from './apiClient';
import type { DoctorProfile } from '../types/domain';

export async function getDoctorProfile(): Promise<DoctorProfile> {
  const response = await apiClient.get<DoctorProfile>('/doctor/profile');
  return response.data;
}

export async function updateDoctorProfile(profile: DoctorProfile): Promise<DoctorProfile> {
  const response = await apiClient.put<DoctorProfile>('/doctor/profile', profile);
  return response.data;
}

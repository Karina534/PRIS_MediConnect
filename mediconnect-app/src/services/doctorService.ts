import { apiClient } from './apiClient';
import type { DoctorProfile } from '../types/domain';
import { getAuthUser } from './authService';

function getCurrentDoctorId(): number {
  const auth = getAuthUser();
  if (!auth || auth.role !== 'doctor') {
    throw new Error('Требуется авторизация врача');
  }
  return auth.id;
}

export async function getDoctorProfile(): Promise<DoctorProfile> {
  const doctorId = getCurrentDoctorId();
  const response = await apiClient.get<DoctorProfile>('/doctor/profile', {
    params: { doctorId },
  });
  return response.data;
}

export async function updateDoctorProfile(profile: DoctorProfile): Promise<DoctorProfile> {
  const doctorId = getCurrentDoctorId();
  const response = await apiClient.put<DoctorProfile>('/doctor/profile', profile, {
    params: { doctorId },
  });
  return response.data;
}

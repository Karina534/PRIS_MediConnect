import { apiClient } from './apiClient';
import type { Patient } from '../types/domain';

export async function searchPatients(search: string): Promise<Patient[]> {
  const response = await apiClient.get<Patient[]>('/patients', {
    params: { search },
  });
  return response.data;
}

export async function getPatientById(patientId: number): Promise<Patient> {
  const response = await apiClient.get<Patient>(`/patients/${patientId}`);
  return response.data;
}


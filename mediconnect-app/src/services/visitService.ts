import { apiClient } from './apiClient';
import type { CreateVisitDto, Visit } from '../types/domain';

export async function getVisitsByPatientId(patientId: number): Promise<Visit[]> {
  const response = await apiClient.get<Visit[]>(`/patients/${patientId}/visits`);
  return response.data;
}

export async function createVisitForPatient(patientId: number, dto: CreateVisitDto): Promise<Visit> {
  const response = await apiClient.post<Visit>(`/patients/${patientId}/visits`, dto);
  return response.data;
}


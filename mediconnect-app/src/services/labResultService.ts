import { apiClient } from './apiClient';

export interface LabResult {
  id: number;
  patientId: number;
  name: string;
  value: string;
  date: string;
}

export async function getLabResultsForLastYear(patientId: number): Promise<LabResult[]> {
  const response = await apiClient.get<LabResult[]>(`/patients/${patientId}/lab-results`, {
    params: { period: 'last-year' },
  });
  return response.data;
}


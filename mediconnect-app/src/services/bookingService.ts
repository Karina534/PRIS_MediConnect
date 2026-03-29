import { apiClient } from './apiClient';

export interface DoctorListItem {
  id: number;
  fullName: string;
  specialization: string;
  hospital: {
    name: string;
    number: string;
  };
}

export interface AvailabilityDay {
  date: string;
  slots: string[];
  isAvailable: boolean;
}

export interface DoctorAvailabilityResponse {
  doctor: {
    id: number;
    fullName: string;
    specialization: string;
  };
  availability: AvailabilityDay[];
}

export interface UpcomingAppointment {
  id: number;
  appointmentDate: string;
  appointmentTime: string;
  status: string;
  doctor: {
    id: number;
    fullName: string;
    specialization: string;
    hospital: {
      name: string;
      number: string;
    };
  };
}

export interface DoctorTodayAppointment {
  id: number;
  appointmentDate: string;
  appointmentTime: string;
  patient: {
    id: number;
    fullName: string;
    birthDate: string;
    passport: {
      series: string;
      number: string;
    };
  };
}

export async function getDoctors(search: string): Promise<DoctorListItem[]> {
  const response = await apiClient.get<DoctorListItem[]>('/doctors', {
    params: { search },
  });
  return response.data;
}

export async function getDoctorAvailability(doctorId: number, days = 30): Promise<DoctorAvailabilityResponse> {
  const response = await apiClient.get<DoctorAvailabilityResponse>(`/doctors/${doctorId}/availability`, {
    params: { days },
  });
  return response.data;
}

export async function createAppointment(payload: {
  patientId: number;
  doctorId: number;
  appointmentDate: string;
  appointmentTime: string;
}) {
  const response = await apiClient.post('/appointments', payload);
  return response.data;
}

export async function getUpcomingAppointments(patientId: number): Promise<UpcomingAppointment[]> {
  const response = await apiClient.get<UpcomingAppointment[]>(`/appointments/patients/${patientId}/upcoming`);
  return response.data;
}

export async function cancelAppointment(appointmentId: number, patientId: number): Promise<void> {
  await apiClient.patch(`/appointments/${appointmentId}/cancel`, { patientId });
}

export async function getDoctorTodayAppointments(doctorId: number): Promise<DoctorTodayAppointment[]> {
  const response = await apiClient.get<DoctorTodayAppointment[]>(`/appointments/doctors/${doctorId}/today`);
  return response.data;
}

import { useCallback, useEffect, useState } from 'react';
import { getDoctorTodayAppointments, type DoctorTodayAppointment } from '../services/bookingService';

type Status = 'idle' | 'loading' | 'success' | 'error';

export function useDoctorTodayAppointments(doctorId: number) {
  const [appointments, setAppointments] = useState<DoctorTodayAppointment[]>([]);
  const [status, setStatus] = useState<Status>('idle');
  const [error, setError] = useState<string | null>(null);

  const refresh = useCallback(async () => {
    if (Number.isNaN(doctorId)) return;

    try {
      setStatus('loading');
      setError(null);
      const data = await getDoctorTodayAppointments(doctorId);
      setAppointments(data);
      setStatus('success');
    } catch (e) {
      setStatus('error');
      setError(e instanceof Error ? e.message : 'Ошибка загрузки расписания на сегодня');
    }
  }, [doctorId]);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  return { appointments, status, error, refresh };
}

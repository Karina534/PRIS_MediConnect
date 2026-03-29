import { useCallback, useEffect, useState } from 'react';
import { getUpcomingAppointments, type UpcomingAppointment } from '../services/bookingService';

type Status = 'idle' | 'loading' | 'success' | 'error';

export function useUpcomingAppointments(patientId: number) {
  const [appointments, setAppointments] = useState<UpcomingAppointment[]>([]);
  const [status, setStatus] = useState<Status>('idle');
  const [error, setError] = useState<string | null>(null);

  const refresh = useCallback(async () => {
    try {
      setStatus('loading');
      setError(null);
      const data = await getUpcomingAppointments(patientId);
      setAppointments(data);
      setStatus('success');
    } catch (e) {
      setStatus('error');
      setError(e instanceof Error ? e.message : 'Ошибка загрузки предстоящих записей');
    }
  }, [patientId]);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  return { appointments, status, error, refresh };
}

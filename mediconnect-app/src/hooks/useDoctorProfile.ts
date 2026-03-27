import { useCallback, useEffect, useState } from 'react';
import type { DoctorProfile } from '../types/domain';
import { getDoctorProfile, updateDoctorProfile } from '../services/doctorService';

type Status = 'idle' | 'loading' | 'success' | 'error';

export function useDoctorProfile() {
  const [profile, setProfile] = useState<DoctorProfile | null>(null);
  const [status, setStatus] = useState<Status>('idle');
  const [error, setError] = useState<string | null>(null);

  const refresh = useCallback(async () => {
    try {
      setStatus('loading');
      setError(null);
      const data = await getDoctorProfile();
      setProfile(data);
      setStatus('success');
    } catch (e) {
      setStatus('error');
      setError(e instanceof Error ? e.message : 'Не удалось загрузить профиль врача');
    }
  }, []);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  const save = useCallback(async (next: DoctorProfile) => {
    try {
      setStatus('loading');
      setError(null);
      const data = await updateDoctorProfile(next);
      setProfile(data);
      setStatus('success');
      return data;
    } catch (e) {
      setStatus('error');
      setError(e instanceof Error ? e.message : 'Не удалось сохранить профиль врача');
      throw e;
    }
  }, []);

  return { profile, status, error, refresh, save };
}


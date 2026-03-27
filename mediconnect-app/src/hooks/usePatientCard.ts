import { useCallback, useEffect, useState } from 'react';
import type { Patient, Visit } from '../types/domain';
import { getPatientById } from '../services/patientService';
import { getVisitsByPatientId } from '../services/visitService';

type Status = 'idle' | 'loading' | 'success' | 'error';

export function usePatientCard(patientId: number) {
  const [patient, setPatient] = useState<Patient | null>(null);
  const [visits, setVisits] = useState<Visit[]>([]);
  const [status, setStatus] = useState<Status>('idle');
  const [error, setError] = useState<string | null>(null);

  const refresh = useCallback(async () => {
    try {
      setStatus('loading');
      setError(null);
      const [p, v] = await Promise.all([getPatientById(patientId), getVisitsByPatientId(patientId)]);
      setPatient(p);
      // Chronological list (ascending)
      setVisits(v.slice().sort((a, b) => new Date(a.visitDate).getTime() - new Date(b.visitDate).getTime()));
      setStatus('success');
    } catch (e) {
      setStatus('error');
      setError(e instanceof Error ? e.message : 'Ошибка загрузки медицинской карты');
    }
  }, [patientId]);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  return { patient, visits, status, error, refresh };
}


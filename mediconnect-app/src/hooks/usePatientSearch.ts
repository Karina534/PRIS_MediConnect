import { useEffect, useMemo, useState } from 'react';
import type { Patient } from '../types/domain';
import { searchPatients } from '../services/patientService';

type Status = 'idle' | 'loading' | 'success' | 'error';

export function usePatientSearch() {
  const [query, setQuery] = useState('');
  const [patients, setPatients] = useState<Patient[]>([]);
  const [status, setStatus] = useState<Status>('idle');
  const [error, setError] = useState<string | null>(null);

  const trimmedQuery = useMemo(() => query.trim(), [query]);

  useEffect(() => {
    let cancelled = false;

    async function run() {
      try {
        setStatus('loading');
        setError(null);
        const data = await searchPatients(trimmedQuery);
        if (cancelled) return;
        setPatients(data);
        setStatus('success');
      } catch (e) {
        if (cancelled) return;
        setStatus('error');
        setError(e instanceof Error ? e.message : 'Ошибка поиска пациентов');
      }
    }

    void run();

    return () => {
      cancelled = true;
    };
  }, [trimmedQuery]);

  return { query, setQuery, patients, status, error };
}


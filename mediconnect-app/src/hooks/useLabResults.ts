import { useCallback, useState } from 'react';
import type { LabResult } from '../services/labResultService';
import { getLabResultsForLastYear } from '../services/labResultService';

type Status = 'idle' | 'loading' | 'success' | 'error';

export function useLabResults(patientId: number) {
  const [results, setResults] = useState<LabResult[]>([]);
  const [status, setStatus] = useState<Status>('idle');
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    try {
      setStatus('loading');
      setError(null);
      const data = await getLabResultsForLastYear(patientId);
      setResults(data);
      setStatus('success');
    } catch (e) {
      setStatus('error');
      setError(e instanceof Error ? e.message : 'Не удалось загрузить результаты анализов');
    }
  }, [patientId]);

  return { results, status, error, load };
}


import { useCallback, useMemo, useState } from 'react';
import type { CreateVisitDto, Prescription, VisitDocument } from '../types/domain';
import { createVisitForPatient } from '../services/visitService';
import { getDoctorProfile } from '../services/doctorService';
import { getTodayDateInput } from '../utils/date';
import { generateVisitNumber } from '../utils/visit';

type FormState = {
  visitNumber: string;
  visitDate: string;
  complaints: string;
  diagnosis: string;
  recommendations: string;
  shouldPrescribe: boolean;
  medicationName: string;
  dosage: string;
  document: VisitDocument | null;
};

export function useCreateVisitForm(patientId: number) {
  const initialState: FormState = useMemo(
    () => ({
      visitNumber: generateVisitNumber(patientId),
      visitDate: getTodayDateInput(),
      complaints: '',
      diagnosis: '',
      recommendations: '',
      shouldPrescribe: false,
      medicationName: '',
      dosage: '',
      document: null,
    }),
    [patientId],
  );

  const [form, setForm] = useState<FormState>(initialState);
  const [status, setStatus] = useState<'idle' | 'loading' | 'error' | 'success'>('idle');
  const [error, setError] = useState<string | null>(null);

  const update = useCallback(<K extends keyof FormState>(key: K, value: FormState[K]) => {
    setForm((prev) => ({ ...prev, [key]: value }));
  }, []);

  const validate = useCallback((): string | null => {
    if (!form.complaints.trim()) return 'Введите жалобы пациента';
    if (!form.diagnosis.trim()) return 'Введите диагноз';
    if (!form.recommendations.trim()) return 'Введите рекомендации';
    if (form.shouldPrescribe) {
      if (!form.medicationName.trim()) return 'Укажите название препарата';
      if (!form.dosage.trim()) return 'Укажите дозировку';
    }
    return null;
  }, [form]);

  const submit = useCallback(async (): Promise<CreateVisitDto> => {
    const validationError = validate();
    if (validationError) {
      setStatus('error');
      setError(validationError);
      throw new Error(validationError);
    }

    try {
      setStatus('loading');
      setError(null);

      const doctorProfile = await getDoctorProfile();

      const prescription: Prescription | undefined = form.shouldPrescribe
        ? {
            medicationName: form.medicationName,
            dosage: form.dosage,
            prescribedAt: form.visitDate,
          }
        : undefined;

      const dto: CreateVisitDto = {
        patientId,
        visitNumber: form.visitNumber,
        visitDate: form.visitDate,
        hospital: doctorProfile.hospital,
        complaints: form.complaints,
        diagnosis: form.diagnosis,
        recommendations: form.recommendations,
        prescription,
        document: form.document ?? undefined,
      };

      await createVisitForPatient(patientId, dto);
      setStatus('success');
      return dto;
    } catch (e) {
      setStatus('error');
      setError(e instanceof Error ? e.message : 'Ошибка создания посещения');
      throw e;
    }
  }, [form, patientId, validate]);

  return { form, status, error, update, submit };
}


import { useEffect, useMemo, useState } from 'react';
import { Link, Navigate, useParams } from 'react-router-dom';
import { Button } from '../../components/ui/Button';
import { getAuthUser } from '../../services/authService';
import { createAppointment, getDoctorAvailability, type AvailabilityDay } from '../../services/bookingService';
import { formatDate } from '../../utils/date';

export function PatientBookAppointmentPage() {
  const auth = getAuthUser();
  const params = useParams();
  const doctorId = params.id ? Number(params.id) : NaN;

  const [availability, setAvailability] = useState<AvailabilityDay[]>([]);
  const [doctorName, setDoctorName] = useState('');
  const [status, setStatus] = useState<'loading' | 'idle' | 'error'>('loading');
  const [error, setError] = useState<string | null>(null);
  const [selectedDate, setSelectedDate] = useState<string | null>(null);
  const [selectedTime, setSelectedTime] = useState<string | null>(null);
  const [confirmStatus, setConfirmStatus] = useState<'idle' | 'loading'>('idle');
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  useEffect(() => {
    if (Number.isNaN(doctorId)) return;

    void (async () => {
      try {
        setStatus('loading');
        setError(null);
        const data = await getDoctorAvailability(doctorId, 30);
        setDoctorName(data.doctor.fullName);
        setAvailability(data.availability);
        const firstAvailable = data.availability.find((d) => d.isAvailable);
        setSelectedDate(firstAvailable?.date ?? null);
        setSelectedTime(firstAvailable?.slots[0] ?? null);
        setStatus('idle');
      } catch (e) {
        setStatus('error');
        setError(e instanceof Error ? e.message : 'Не удалось загрузить доступные даты');
      }
    })();
  }, [doctorId]);

  const selectedDay = useMemo(
    () => availability.find((day) => day.date === selectedDate) ?? null,
    [availability, selectedDate]
  );

  if (!auth || auth.role !== 'patient') {
    return <Navigate to="/auth/login" replace />;
  }

  if (Number.isNaN(doctorId)) {
    return <p>Некорректный идентификатор врача</p>;
  }

  async function onConfirm() {
    if (!selectedDate || !selectedTime) {
      setError('Выберите дату и время приема');
      return;
    }

    try {
      setConfirmStatus('loading');
      setError(null);
      await createAppointment({
        patientId: auth.id,
        doctorId,
        appointmentDate: selectedDate,
        appointmentTime: selectedTime,
      });
      setSuccessMessage(`Вы записаны на ${formatDate(selectedDate)} в ${selectedTime}`);
      const data = await getDoctorAvailability(doctorId, 30);
      setAvailability(data.availability);
      const refreshedDay = data.availability.find((d) => d.date === selectedDate);
      if (!refreshedDay || !refreshedDay.slots.includes(selectedTime)) {
        setSelectedTime(refreshedDay?.slots[0] ?? null);
      }
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Не удалось записаться на прием');
    } finally {
      setConfirmStatus('idle');
    }
  }

  return (
    <section className="card">
      <h2>Календарь записи на прием</h2>
      <p className="text-muted">Врач: {doctorName || `#${doctorId}`}</p>

      {error ? <p className="text-error">{error}</p> : null}
      {successMessage ? <p className="text-success">{successMessage}</p> : null}
      {status === 'loading' ? <p className="text-muted">Загрузка календаря...</p> : null}

      <div className="calendar-grid" aria-label="Календарь доступных дат">
        {availability.map((day) => (
          <button
            key={day.date}
            type="button"
            className={`calendar-day${day.isAvailable ? ' calendar-day--available' : ''}${
              selectedDate === day.date ? ' calendar-day--selected' : ''
            }`}
            onClick={() => {
              if (!day.isAvailable) return;
              setSelectedDate(day.date);
              setSelectedTime(day.slots[0] ?? null);
            }}
            disabled={!day.isAvailable}
            title={day.isAvailable ? 'Есть свободные слоты' : 'Нет свободных слотов'}
          >
            {new Date(day.date).getDate()}
          </button>
        ))}
      </div>

      <div className="card__section">
        <h3>Свободные слоты времени</h3>
        {selectedDay && selectedDay.slots.length > 0 ? (
          <div className="slot-list">
            {selectedDay.slots.map((slot) => (
              <button
                key={slot}
                type="button"
                className={`slot-list__item${selectedTime === slot ? ' slot-list__item--active' : ''}`}
                onClick={() => setSelectedTime(slot)}
              >
                {slot}
              </button>
            ))}
          </div>
        ) : (
          <p>На выбранную дату нет свободных слотов.</p>
        )}

        <div className="card__actions">
          <Button variant="primary" onClick={() => void onConfirm()} disabled={confirmStatus === 'loading'}>
            {confirmStatus === 'loading' ? 'Подтверждаем...' : 'Подтвердить запись'}
          </Button>
          <Link className="btn-link" to="/patient/doctors">
            К списку врачей
          </Link>
        </div>
      </div>
    </section>
  );
}

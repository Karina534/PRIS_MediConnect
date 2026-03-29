import { useEffect, useState } from 'react';
import { Link, Navigate } from 'react-router-dom';
import { TextInput } from '../../components/ui/TextInput';
import { getAuthUser } from '../../services/authService';
import { getDoctors, type DoctorListItem } from '../../services/bookingService';

export function PatientDoctorsPage() {
  const auth = getAuthUser();
  const [search, setSearch] = useState('');
  const [doctors, setDoctors] = useState<DoctorListItem[]>([]);
  const [status, setStatus] = useState<'idle' | 'loading' | 'error'>('idle');
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const timer = setTimeout(() => {
      void (async () => {
        try {
          setStatus('loading');
          setError(null);
          const data = await getDoctors(search);
          setDoctors(data);
          setStatus('idle');
        } catch (e) {
          setStatus('error');
          setError(e instanceof Error ? e.message : 'Не удалось загрузить список врачей');
        }
      })();
    }, 300);

    return () => clearTimeout(timer);
  }, [search]);

  if (!auth || auth.role !== 'patient') {
    return <Navigate to="/auth/login" replace />;
  }

  return (
    <section className="card">
      <h2>Запись на прием к врачу</h2>

      <TextInput
        label="Поиск врача по имени или специальности"
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        placeholder="Например: Иванов или Кардиолог"
      />

      {error ? <p className="text-error">{error}</p> : null}
      {status === 'loading' ? <p className="text-muted">Загрузка списка врачей...</p> : null}

      <ul className="doctor-list">
        {doctors.map((doctor) => (
          <li key={doctor.id} className="doctor-list__item">
            <div className="doctor-list__main">
              <div className="doctor-list__name">{doctor.fullName}</div>
              <div className="doctor-list__meta">Специализация: {doctor.specialization}</div>
              <div className="doctor-list__meta">
                Больница: {doctor.hospital.name} №{doctor.hospital.number}
              </div>
            </div>
            <Link className="btn-link" to={`/patient/doctors/${doctor.id}/booking`}>
              Записаться на прием
            </Link>
          </li>
        ))}
      </ul>

      {doctors.length === 0 && status !== 'loading' ? <p>Врачи не найдены.</p> : null}

      <div className="card__actions">
        <Link className="btn-link" to="/patient/home">
          Назад в личный кабинет
        </Link>
      </div>
    </section>
  );
}

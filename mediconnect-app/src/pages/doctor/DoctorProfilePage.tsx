import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Button } from '../../components/ui/Button';
import { TextInput } from '../../components/ui/TextInput';
import type { DoctorProfile } from '../../types/domain';
import { useDoctorProfile } from '../../hooks/useDoctorProfile';
import { getAuthUser } from '../../services/authService';
import { useDoctorTodayAppointments } from '../../hooks/useDoctorTodayAppointments';

type Tab = 'profile' | 'schedule';

export function DoctorProfilePage() {
  const { profile, status, error, save } = useDoctorProfile();
  const [isEditing, setIsEditing] = useState(false);
  const [draft, setDraft] = useState<DoctorProfile | null>(null);
  const [validationError, setValidationError] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<Tab>('profile');

  const auth = getAuthUser();
  const doctorId = auth?.role === 'doctor' ? auth.id : NaN;
  const {
    appointments: todayAppointments,
    status: scheduleStatus,
    error: scheduleError,
    refresh: refreshSchedule,
  } = useDoctorTodayAppointments(doctorId);

  useEffect(() => {
    if (profile) {
      setDraft(profile);
    }
  }, [profile]);

  function startEdit() {
    if (profile) setDraft(profile);
    setValidationError(null);
    setIsEditing(true);
  }

  function cancel() {
    if (profile) setDraft(profile);
    setValidationError(null);
    setIsEditing(false);
  }

  function validateProfile(next: DoctorProfile): string | null {
    if (!next.fullName.trim()) return 'Поле "ФИО" не может быть пустым';
    if (!next.specialization.trim()) return 'Поле "Специализация" не может быть пустым';
    if (!next.licenseNumber.trim()) return 'Поле "Номер лицензии" не может быть пустым';
    if (!next.phone.trim()) return 'Поле "Телефон" не может быть пустым';
    if (!next.email.trim()) return 'Поле "Email" не может быть пустым';
    if (!next.hospital.name.trim()) return 'Поле "Больница (название)" не может быть пустым';
    if (!next.hospital.number.trim()) return 'Поле "Больница (номер)" не может быть пустым';

    if (Number.isNaN(next.experienceYears) || next.experienceYears < 0) {
      return 'Опыт работы не может быть меньше 0';
    }

    const hospitalNumber = Number(next.hospital.number);
    if (Number.isNaN(hospitalNumber) || hospitalNumber < 0) {
      return 'Номер больницы не может быть меньше 0';
    }

    return null;
  }

  async function onSave() {
    if (!draft) return;

    const nextError = validateProfile(draft);
    if (nextError) {
      setValidationError(nextError);
      return;
    }

    setValidationError(null);
    await save(draft);
    setIsEditing(false);
  }

  if (status === 'loading' && !profile) {
    return <p>Загрузка профиля...</p>;
  }

  if (!profile || !draft) {
    return <p>{error ?? 'Профиль врача недоступен'}</p>;
  }

  return (
    <section className="card">
      <h2>Профиль врача</h2>

      {error ? <p className="text-error">{error}</p> : null}
      {validationError ? <p className="text-error">{validationError}</p> : null}

      <div className="tabs" role="tablist" aria-label="Разделы профиля врача">
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'profile'}
          className={`tabs__button${activeTab === 'profile' ? ' tabs__button--active' : ''}`}
          onClick={() => setActiveTab('profile')}
        >
          Профиль
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'schedule'}
          className={`tabs__button${activeTab === 'schedule' ? ' tabs__button--active' : ''}`}
          onClick={() => setActiveTab('schedule')}
        >
          Расписание на сегодня
        </button>
      </div>

      {activeTab === 'profile' ? (
        <>
          <div className="grid grid--2">
            <TextInput
              label="ФИО"
              value={draft.fullName}
              disabled={!isEditing}
              onChange={(e) => setDraft({ ...draft, fullName: e.target.value })}
            />
            <TextInput
              label="Специализация"
              value={draft.specialization}
              disabled={!isEditing}
              onChange={(e) => setDraft({ ...draft, specialization: e.target.value })}
            />
            <TextInput
              label="Номер лицензии"
              value={draft.licenseNumber}
              disabled={!isEditing}
              onChange={(e) => setDraft({ ...draft, licenseNumber: e.target.value })}
            />
            <TextInput
              label="Опыт работы (лет)"
              type="number"
              value={draft.experienceYears}
              disabled={!isEditing}
              onChange={(e) => setDraft({ ...draft, experienceYears: Number(e.target.value) })}
            />
            <TextInput
              label="Телефон"
              value={draft.phone}
              disabled={!isEditing}
              onChange={(e) => setDraft({ ...draft, phone: e.target.value })}
            />
            <TextInput
              label="Email"
              type="email"
              value={draft.email}
              disabled={!isEditing}
              onChange={(e) => setDraft({ ...draft, email: e.target.value })}
            />
            <TextInput
              label="Больница (название)"
              value={draft.hospital.name}
              disabled={!isEditing}
              onChange={(e) =>
                setDraft({
                  ...draft,
                  hospital: { ...draft.hospital, name: e.target.value },
                })
              }
            />
            <TextInput
              label="Больница (номер)"
              value={draft.hospital.number}
              disabled={!isEditing}
              onChange={(e) =>
                setDraft({
                  ...draft,
                  hospital: { ...draft.hospital, number: e.target.value },
                })
              }
            />
          </div>

          <div className="card__actions">
            {isEditing ? (
              <>
                <Button variant="primary" onClick={() => void onSave()} disabled={status === 'loading'}>
                  Сохранить
                </Button>
                <Button variant="secondary" onClick={cancel} disabled={status === 'loading'}>
                  Отмена
                </Button>
              </>
            ) : (
              <Button variant="primary" onClick={startEdit}>
                Редактировать
              </Button>
            )}
          </div>
        </>
      ) : null}

      {activeTab === 'schedule' ? (
        <div className="tabs__panel" role="tabpanel">
          <div className="card__section-head">
            <h3>Пациенты, записанные на сегодня</h3>
            <Button variant="secondary" onClick={() => void refreshSchedule()} disabled={scheduleStatus === 'loading'}>
              {scheduleStatus === 'loading' ? 'Обновляем...' : 'Обновить'}
            </Button>
          </div>

          {scheduleError ? <p className="text-error">{scheduleError}</p> : null}

          {todayAppointments.length === 0 && scheduleStatus !== 'loading' ? (
            <p>На сегодня записей нет.</p>
          ) : null}

          <ul className="list">
            {todayAppointments.map((appointment) => (
              <li key={appointment.id} className="list__item">
                <Link to={`/doctor/patient/${appointment.patient.id}`}>
                  <div className="list__title">{appointment.patient.fullName}</div>
                  <div className="list__meta">Время: {appointment.appointmentTime}</div>
                  <div className="list__meta">
                    Паспорт: {appointment.patient.passport.series} {appointment.patient.passport.number}
                  </div>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      ) : null}
    </section>
  );
}


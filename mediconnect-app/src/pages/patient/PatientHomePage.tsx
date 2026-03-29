import { useEffect, useMemo, useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { Button } from '../../components/ui/Button';
import { clearAuthUser, getAuthUser } from '../../services/authService';
import { TextInput } from '../../components/ui/TextInput';
import { usePatientCard } from '../../hooks/usePatientCard';
import { updatePatientById } from '../../services/patientService';
import { formatDate } from '../../utils/date';
import { useLabResults } from '../../hooks/useLabResults';
import { useUpcomingAppointments } from '../../hooks/useUpcomingAppointments';
import { cancelAppointment } from '../../services/bookingService';

type MedicalTab = 'visits' | 'prescriptions' | 'upcoming' | 'labs';

export function PatientHomePage() {
  const navigate = useNavigate();
  const auth = useMemo(() => getAuthUser(), []);

  if (!auth || auth.role !== 'patient') {
    return <Navigate to="/auth/login" replace />;
  }

  const patientId = auth.id;
  const { patient, visits, status, error, refresh } = usePatientCard(patientId);
  const {
    results: labResults,
    status: labStatus,
    error: labError,
    load: loadLabResults,
  } = useLabResults(patientId);
  const {
    appointments: upcomingAppointments,
    refresh: refreshUpcomingAppointments,
    error: upcomingAppointmentsError,
  } = useUpcomingAppointments(patientId);
  const [cancelingId, setCancelingId] = useState<number | null>(null);

  const [isEditing, setIsEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [validationError, setValidationError] = useState<string | null>(null);
  const [draft, setDraft] = useState(patient);
  const [activeTab, setActiveTab] = useState<MedicalTab>('visits');

  useEffect(() => {
    setDraft(patient);
  }, [patient]);

  const prescriptions = visits
    .filter((v) => v.prescription)
    .map((v) => ({
      ...v.prescription!,
      visitDate: v.visitDate,
      visitNumber: v.visitNumber,
    }));

  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const upcomingVisits = visits.filter((v) => {
    const visitDate = new Date(v.visitDate);
    visitDate.setHours(0, 0, 0, 0);
    return visitDate > today;
  });

  useEffect(() => {
    if (activeTab === 'labs' && labStatus === 'idle') {
      void loadLabResults();
    }
  }, [activeTab, labStatus, loadLabResults]);

  function validateDraft() {
    if (!draft) return 'Профиль недоступен';
    if (!draft.fullName.trim()) return 'Поле "ФИО" не может быть пустым';
    if (!draft.birthDate.trim()) return 'Поле "Дата рождения" не может быть пустым';
    if (!draft.gender.trim()) return 'Поле "Пол" не может быть пустым';
    if (!draft.email.trim()) return 'Поле "Email" не может быть пустым';
    if (!draft.passport.series.trim()) return 'Поле "Серия паспорта" не может быть пустым';
    if (!draft.passport.number.trim()) return 'Поле "Номер паспорта" не может быть пустым';
    return null;
  }

  async function onSave() {
    const nextError = validateDraft();
    if (nextError) {
      setValidationError(nextError);
      return;
    }

    if (!draft) return;

    try {
      setSaving(true);
      setValidationError(null);
      await updatePatientById(patientId, draft);
      await refresh();
      setIsEditing(false);
    } catch (e) {
      setValidationError(e instanceof Error ? e.message : 'Не удалось сохранить профиль');
    } finally {
      setSaving(false);
    }
  }

  async function onCancelAppointment(appointmentId: number) {
    try {
      setCancelingId(appointmentId);
      await cancelAppointment(appointmentId, patientId);
      await refreshUpcomingAppointments();
    } catch (e) {
      setValidationError(e instanceof Error ? e.message : 'Не удалось отменить запись');
    } finally {
      setCancelingId(null);
    }
  }

  if (status === 'loading' && !patient) {
    return <p>Загрузка личного кабинета...</p>;
  }

  if (!patient || !draft) {
    return <p>{error ?? 'Данные пользователя недоступны'}</p>;
  }

  return (
    <section className="card">
      <h2>Личный кабинет пользователя</h2>

      <div className="card__actions">
        <Link className="btn-link" to="/patient/doctors">
          Записаться на прием
        </Link>
      </div>

      {error ? <p className="text-error">{error}</p> : null}
      {validationError ? <p className="text-error">{validationError}</p> : null}

      <div className="card__section">
        <div className="card__section-head">
          <h3>Личная информация</h3>
          {!isEditing ? (
            <Button variant="secondary" onClick={() => setIsEditing(true)}>
              Редактировать
            </Button>
          ) : null}
        </div>

        <div className="grid grid--2">
          <TextInput
            label="ФИО"
            value={draft.fullName}
            disabled={!isEditing || saving}
            onChange={(e) => setDraft({ ...draft, fullName: e.target.value })}
          />
          <TextInput
            label="Дата рождения"
            type="date"
            value={draft.birthDate}
            disabled={!isEditing || saving}
            onChange={(e) => setDraft({ ...draft, birthDate: e.target.value })}
          />

          <label className="field">
            <span className="field__label">Пол</span>
            <select
              className="field__input"
              value={draft.gender}
              disabled={!isEditing || saving}
              onChange={(e) =>
                setDraft({
                  ...draft,
                  gender: e.target.value as 'Мужской' | 'Женский' | 'Не указан',
                })
              }
            >
              <option value="Мужской">Мужской</option>
              <option value="Женский">Женский</option>
              <option value="Не указан">Не указан</option>
            </select>
          </label>

          <TextInput
            label="Email"
            type="email"
            value={draft.email}
            disabled={!isEditing || saving}
            onChange={(e) => setDraft({ ...draft, email: e.target.value })}
          />

          <TextInput
            label="Серия паспорта"
            value={draft.passport.series}
            disabled={!isEditing || saving}
            onChange={(e) =>
              setDraft({
                ...draft,
                passport: { ...draft.passport, series: e.target.value },
              })
            }
          />
          <TextInput
            label="Номер паспорта"
            value={draft.passport.number}
            disabled={!isEditing || saving}
            onChange={(e) =>
              setDraft({
                ...draft,
                passport: { ...draft.passport, number: e.target.value },
              })
            }
          />
        </div>

        {isEditing ? (
          <div className="card__actions">
            <Button variant="primary" onClick={() => void onSave()} disabled={saving}>
              {saving ? 'Сохраняем...' : 'Сохранить'}
            </Button>
            <Button
              variant="secondary"
              disabled={saving}
              onClick={() => {
                setDraft(patient);
                setValidationError(null);
                setIsEditing(false);
              }}
            >
              Отмена
            </Button>
          </div>
        ) : null}
      </div>

      <div className="card__section">
        <h3>Медицинская карта</h3>

        <div className="tabs" role="tablist" aria-label="Разделы медицинской карты">
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'visits'}
            className={`tabs__button${activeTab === 'visits' ? ' tabs__button--active' : ''}`}
            onClick={() => setActiveTab('visits')}
          >
            История посещений
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'prescriptions'}
            className={`tabs__button${activeTab === 'prescriptions' ? ' tabs__button--active' : ''}`}
            onClick={() => setActiveTab('prescriptions')}
          >
            Рецепты
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'upcoming'}
            className={`tabs__button${activeTab === 'upcoming' ? ' tabs__button--active' : ''}`}
            onClick={() => setActiveTab('upcoming')}
          >
            Предстоящие посещения
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'labs'}
            className={`tabs__button${activeTab === 'labs' ? ' tabs__button--active' : ''}`}
            onClick={() => setActiveTab('labs')}
          >
            Результаты анализов
          </button>
        </div>

        <div className="tabs__panel" role="tabpanel">
          {activeTab === 'visits' ? (
            <>
              {visits.length === 0 ? <p>История посещений пока пуста.</p> : null}

              <ul className="visit-list">
                {visits.map((v) => (
                  <li key={v.id} className="visit-list__item">
                    <div className="visit-list__head">
                      <div className="visit-list__date">{formatDate(v.visitDate)}</div>
                      <div className="visit-list__number">{v.visitNumber}</div>
                    </div>
                    <div className="visit-list__body">
                      <div className="visit-list__block">
                        <div className="visit-list__label">Жалобы</div>
                        <div className="visit-list__value">{v.complaints}</div>
                      </div>
                      <div className="visit-list__block">
                        <div className="visit-list__label">Диагноз</div>
                        <div className="visit-list__value">{v.diagnosis}</div>
                      </div>
                      <div className="visit-list__block">
                        <div className="visit-list__label">Рекомендации</div>
                        <div className="visit-list__value">{v.recommendations}</div>
                      </div>
                      <div className="visit-list__block">
                        <div className="visit-list__label">Больница</div>
                        <div className="visit-list__value">
                          {v.hospital.name} №{v.hospital.number}
                        </div>
                      </div>
                      {v.document ? (
                        <div className="visit-list__block">
                          <div className="visit-list__label">Документ</div>
                          <div className="visit-list__value">
                            <a className="link" href={v.document.dataUrl} download={v.document.fileName}>
                              Скачать: {v.document.fileName}
                            </a>
                          </div>
                        </div>
                      ) : null}
                    </div>
                  </li>
                ))}
              </ul>
            </>
          ) : null}

          {activeTab === 'prescriptions' ? (
            <>
              {prescriptions.length === 0 ? <p>Рецепты отсутствуют.</p> : null}
              <ul className="prescriptions">
                {prescriptions
                  .slice()
                  .sort((a, b) => new Date(a.prescribedAt).getTime() - new Date(b.prescribedAt).getTime())
                  .map((p, idx) => (
                    <li key={`${p.prescribedAt}-${idx}`} className="prescriptions__item">
                      <div className="prescriptions__title">{p.medicationName}</div>
                      <div className="prescriptions__meta">
                        Дозировка: {p.dosage} | Дата: {formatDate(p.prescribedAt)}
                      </div>
                      <div className="prescriptions__meta">Визит: {p.visitNumber}</div>
                    </li>
                  ))}
              </ul>
            </>
          ) : null}

          {activeTab === 'upcoming' ? (
            <>
              {upcomingVisits.length === 0 && upcomingAppointments.length === 0 ? (
                <p>Предстоящих посещений нет.</p>
              ) : null}
              {upcomingAppointmentsError ? <p className="text-error">{upcomingAppointmentsError}</p> : null}

              <ul className="prescriptions">
                {upcomingVisits.map((v) => (
                  <li key={v.id} className="prescriptions__item">
                    <div className="prescriptions__title">{v.visitNumber}</div>
                    <div className="prescriptions__meta">
                      Дата: {formatDate(v.visitDate)} | Больница: {v.hospital.name} №{v.hospital.number}
                    </div>
                  </li>
                ))}
                {upcomingAppointments.map((a) => (
                  <li key={`appointment-${a.id}`} className="prescriptions__item">
                    <div className="prescriptions__title">Запись на прием</div>
                    <div className="prescriptions__meta">
                      Дата: {formatDate(a.appointmentDate)} {a.appointmentTime}
                    </div>
                    <div className="prescriptions__meta">
                      Врач: {a.doctor.fullName} ({a.doctor.specialization})
                    </div>
                    <div className="prescriptions__meta">
                      Больница: {a.doctor.hospital.name} №{a.doctor.hospital.number}
                    </div>
                    <div className="card__actions">
                      <Button
                        variant="danger"
                        onClick={() => {
                          void onCancelAppointment(a.id);
                        }}
                        disabled={cancelingId === a.id}
                      >
                        {cancelingId === a.id ? 'Отменяем...' : 'Отменить'}
                      </Button>
                    </div>
                  </li>
                ))}
              </ul>
            </>
          ) : null}

          {activeTab === 'labs' ? (
            <>
              <div className="card__section-head">
                <h3>Результаты анализов (последний год)</h3>
                <Button
                  variant="secondary"
                  onClick={() => {
                    void loadLabResults();
                  }}
                  disabled={labStatus === 'loading'}
                >
                  {labStatus === 'loading' ? 'Загружаем...' : 'Обновить'}
                </Button>
              </div>

              {labError ? <p className="text-error">{labError}</p> : null}

              {labStatus === 'idle' && labResults.length === 0 ? (
                <p className="text-muted">Нажмите кнопку, чтобы загрузить данные из лаборатории.</p>
              ) : null}

              {labStatus === 'success' && labResults.length === 0 ? (
                <p>За последний год результаты анализов отсутствуют.</p>
              ) : null}

              {labResults.length > 0 ? (
                <ul className="prescriptions">
                  {labResults.map((r) => (
                    <li key={r.id} className="prescriptions__item">
                      <div className="prescriptions__title">{r.name}</div>
                      <div className="prescriptions__meta">
                        Результат: {r.value} | Дата: {formatDate(r.date)}
                      </div>
                    </li>
                  ))}
                </ul>
              ) : null}
            </>
          ) : null}
        </div>
      </div>

      <div className="card__actions">
        <Button
          variant="secondary"
          onClick={() => {
            clearAuthUser();
            navigate('/auth/login');
          }}
        >
          Выйти
        </Button>
      </div>
    </section>
  );
}

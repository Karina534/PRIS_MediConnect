import { Link, useParams } from 'react-router-dom';
import { TextInput } from '../../components/ui/TextInput';
import { Button } from '../../components/ui/Button';
import { usePatientCard } from '../../hooks/usePatientCard';
import { useLabResults } from '../../hooks/useLabResults';
import { formatDate } from '../../utils/date';

export function DoctorPatientCardPage() {
  const params = useParams();
  const id = params.id ? Number(params.id) : NaN;

  const { patient, visits, status, error } = usePatientCard(id);
  const {
    results: labResults,
    status: labStatus,
    error: labError,
    load: loadLabResults,
  } = useLabResults(id);

  const prescriptions = visits
    .filter((v) => v.prescription)
    .map((v) => ({
      ...v.prescription!,
      visitDate: v.visitDate,
      visitNumber: v.visitNumber,
    }));

  if (Number.isNaN(id)) {
    return <p>Некорректный идентификатор пациента</p>;
  }

  if (status === 'loading' && !patient) {
    return <p>Загрузка медицинской карты...</p>;
  }

  if (!patient) {
    return <p>{error ?? 'Медицинская карта недоступна'}</p>;
  }

  return (
    <section className="card">
      <h2>Медицинская карта пациента</h2>

      {error ? <p className="text-error">{error}</p> : null}

      <div className="card__section">
        <h3>Личные данные</h3>
        <div className="grid grid--2">
          <TextInput label="ФИО" value={patient.fullName} disabled />
          <TextInput label="Дата рождения" value={formatDate(patient.birthDate)} disabled />
          <TextInput label="Пол" value={patient.gender} disabled />
          <TextInput
            label="Паспорт"
            value={`${patient.passport.series} ${patient.passport.number}`}
            disabled
          />
        </div>
      </div>

      <div className="card__section">
        <div className="card__section-head">
          <h3>История визитов</h3>
          <Link className="btn-link" to={`/doctor/patient/${patient.id}/new-visit`}>
            Создать новое посещение
          </Link>
        </div>

        {visits.length === 0 ? <p>Визитов пока нет</p> : null}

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
      </div>

      <div className="card__section">
        <h3>Выписанные лекарства</h3>
        {prescriptions.length === 0 ? <p>Рецепты отсутствуют</p> : null}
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
      </div>

      <div className="card__section">
        <div className="card__section-head">
          <h3>Результаты анализов (последний год)</h3>
          <Button
            variant="secondary"
            onClick={() => {
              void loadLabResults();
            }}
            disabled={labStatus === 'loading'}
          >
            {labStatus === 'loading' ? 'Загружаем...' : 'Загрузить результаты'}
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
      </div>
    </section>
  );
}


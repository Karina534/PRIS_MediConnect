import { Link } from 'react-router-dom';
import { TextInput } from '../../components/ui/TextInput';
import { Button } from '../../components/ui/Button';
import { usePatientSearch } from '../../hooks/usePatientSearch';

export function DoctorPatientsPage() {
  const { query, setQuery, patients, status, error } = usePatientSearch();

  return (
    <section className="card">
      <h2>Поиск пациентов</h2>

      <div className="stack">
        <TextInput
          label="Поиск (ФИО ИЛИ серия/номер паспорта)"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Например: Петров 4501 123456"
        />
        <div className="card__actions">
          <Button
            variant="secondary"
            onClick={() => setQuery('')}
            disabled={!query.trim() || status === 'loading'}
          >
            Очистить
          </Button>
        </div>
      </div>

      {error ? <p className="text-error">{error}</p> : null}

      {status === 'loading' ? <p>Поиск...</p> : null}

      {status !== 'loading' ? (
        <ul className="list">
          {patients.map((p) => (
            <li key={p.id} className="list__item">
              <Link to={`/doctor/patient/${p.id}`} className="link">
                <div className="list__title">{p.fullName}</div>
                <div className="list__meta">
                  Паспорт: {p.passport.series} {p.passport.number}
                </div>
              </Link>
            </li>
          ))}
        </ul>
      ) : null}
    </section>
  );
}


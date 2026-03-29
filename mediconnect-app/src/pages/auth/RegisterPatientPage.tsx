import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Button } from '../../components/ui/Button';
import { TextInput } from '../../components/ui/TextInput';
import { registerPatient, saveAuthUser } from '../../services/authService';

export function RegisterPatientPage() {
  const navigate = useNavigate();
  const [status, setStatus] = useState<'idle' | 'loading' | 'error'>('idle');
  const [error, setError] = useState<string | null>(null);

  const [fullName, setFullName] = useState('');
  const [passportSeries, setPassportSeries] = useState('');
  const [passportNumber, setPassportNumber] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [birthDate, setBirthDate] = useState('');

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();

    if (
      !fullName.trim() ||
      !passportSeries.trim() ||
      !passportNumber.trim() ||
      !email.trim() ||
      !password.trim() ||
      !birthDate.trim()
    ) {
      setError('Все поля обязательны для заполнения');
      return;
    }

    try {
      setStatus('loading');
      setError(null);

      const user = await registerPatient({
        fullName,
        passportSeries,
        passportNumber,
        email,
        password,
        birthDate,
      });

      saveAuthUser(user);
      navigate('/patient/home');
    } catch (err) {
      setStatus('error');
      setError(err instanceof Error ? err.message : 'Ошибка регистрации пользователя');
      return;
    }

    setStatus('idle');
  }

  return (
    <section className="card auth-card">
      <h2>Регистрация пользователя</h2>
      {error ? <p className="text-error">{error}</p> : null}

      <form className="form" onSubmit={onSubmit}>
        <div className="grid grid--2">
          <TextInput label="ФИО" value={fullName} onChange={(e) => setFullName(e.target.value)} />
          <TextInput
            label="Серия паспорта"
            value={passportSeries}
            onChange={(e) => setPassportSeries(e.target.value)}
          />
          <TextInput
            label="Номер паспорта"
            value={passportNumber}
            onChange={(e) => setPassportNumber(e.target.value)}
          />
          <TextInput label="Email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} />
          <TextInput
            label="Пароль"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
          <TextInput
            label="Дата рождения"
            type="date"
            value={birthDate}
            onChange={(e) => setBirthDate(e.target.value)}
          />
        </div>

        <div className="card__actions">
          <Button type="submit" variant="primary" disabled={status === 'loading'}>
            {status === 'loading' ? 'Регистрируем...' : 'Зарегистрироваться'}
          </Button>
          <Link className="btn-link" to="/auth/login">
            Уже есть аккаунт
          </Link>
        </div>
      </form>
    </section>
  );
}

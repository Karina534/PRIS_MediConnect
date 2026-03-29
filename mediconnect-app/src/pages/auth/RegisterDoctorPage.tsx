import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Button } from '../../components/ui/Button';
import { TextInput } from '../../components/ui/TextInput';
import { registerDoctor, saveAuthUser } from '../../services/authService';

export function RegisterDoctorPage() {
  const navigate = useNavigate();
  const [status, setStatus] = useState<'idle' | 'loading' | 'error'>('idle');
  const [error, setError] = useState<string | null>(null);

  const [fullName, setFullName] = useState('');
  const [specialization, setSpecialization] = useState('');
  const [licenseNumber, setLicenseNumber] = useState('');
  const [experienceYears, setExperienceYears] = useState(0);
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [hospitalName, setHospitalName] = useState('');
  const [hospitalNumber, setHospitalNumber] = useState('');

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();

    if (
      !fullName.trim() ||
      !specialization.trim() ||
      !licenseNumber.trim() ||
      !phone.trim() ||
      !email.trim() ||
      !password.trim() ||
      !hospitalName.trim() ||
      !hospitalNumber.trim()
    ) {
      setError('Все поля обязательны для заполнения');
      return;
    }

    if (experienceYears < 0) {
      setError('Опыт работы не может быть меньше 0');
      return;
    }

    try {
      setStatus('loading');
      setError(null);

      const user = await registerDoctor({
        fullName,
        specialization,
        licenseNumber,
        experienceYears,
        phone,
        email,
        password,
        hospital: {
          name: hospitalName,
          number: hospitalNumber,
        },
      });

      saveAuthUser(user);
      navigate('/doctor/profile');
    } catch (err) {
      setStatus('error');
      setError(err instanceof Error ? err.message : 'Ошибка регистрации врача');
      return;
    }

    setStatus('idle');
  }

  return (
    <section className="card auth-card">
      <h2>Регистрация врача</h2>
      {error ? <p className="text-error">{error}</p> : null}

      <form className="form" onSubmit={onSubmit}>
        <div className="grid grid--2">
          <TextInput label="ФИО" value={fullName} onChange={(e) => setFullName(e.target.value)} />
          <TextInput
            label="Специализация"
            value={specialization}
            onChange={(e) => setSpecialization(e.target.value)}
          />
          <TextInput
            label="Номер лицензии"
            value={licenseNumber}
            onChange={(e) => setLicenseNumber(e.target.value)}
          />
          <TextInput
            label="Опыт работы (лет)"
            type="number"
            min={0}
            value={experienceYears}
            onChange={(e) => setExperienceYears(Number(e.target.value))}
          />
          <TextInput label="Телефон" value={phone} onChange={(e) => setPhone(e.target.value)} />
          <TextInput label="Email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} />
          <TextInput
            label="Пароль"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
          <TextInput
            label="Больница (название)"
            value={hospitalName}
            onChange={(e) => setHospitalName(e.target.value)}
          />
          <TextInput
            label="Больница (номер)"
            value={hospitalNumber}
            onChange={(e) => setHospitalNumber(e.target.value)}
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

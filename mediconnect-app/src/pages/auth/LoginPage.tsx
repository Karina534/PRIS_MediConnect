import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Button } from '../../components/ui/Button';
import { TextInput } from '../../components/ui/TextInput';
import { login, saveAuthUser, type AuthRole } from '../../services/authService';

export function LoginPage() {
  const navigate = useNavigate();
  const [role, setRole] = useState<AuthRole>('doctor');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [status, setStatus] = useState<'idle' | 'loading' | 'error'>('idle');
  const [error, setError] = useState<string | null>(null);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();

    if (!email.trim() || !password.trim()) {
      setError('Заполните email и пароль');
      return;
    }

    try {
      setStatus('loading');
      setError(null);

      const user = await login({ email, password, role });
      saveAuthUser(user);

      if (user.role === 'doctor') {
        navigate('/doctor/profile');
      } else {
        navigate('/patient/home');
      }
    } catch (err) {
      setStatus('error');
      setError(err instanceof Error ? err.message : 'Ошибка авторизации');
      return;
    }

    setStatus('idle');
  }

  return (
    <section className="card auth-card">
      <h2>Авторизация</h2>
      {error ? <p className="text-error">{error}</p> : null}

      <form className="form" onSubmit={onSubmit}>
        <label className="field">
          <span className="field__label">Роль</span>
          <select
            className="field__input"
            value={role}
            onChange={(e) => setRole(e.target.value as AuthRole)}
            disabled={status === 'loading'}
          >
            <option value="doctor">Врач</option>
            <option value="patient">Пользователь</option>
          </select>
        </label>

        <TextInput
          label="Email"
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          disabled={status === 'loading'}
        />

        <TextInput
          label="Пароль"
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          disabled={status === 'loading'}
        />

        <div className="card__actions">
          <Button type="submit" variant="primary" disabled={status === 'loading'}>
            {status === 'loading' ? 'Входим...' : 'Войти'}
          </Button>
        </div>
      </form>

      <div className="card__section">
        <p className="text-muted">Нет аккаунта? Зарегистрируйтесь:</p>
        <div className="card__actions">
          <Link className="btn-link" to="/auth/register/doctor">
            Регистрация врача
          </Link>
          <Link className="btn-link" to="/auth/register/patient">
            Регистрация пользователя
          </Link>
        </div>
      </div>
    </section>
  );
}

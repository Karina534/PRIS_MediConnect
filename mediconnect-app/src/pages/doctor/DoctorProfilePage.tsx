import { useEffect, useState } from 'react';
import { Button } from '../../components/ui/Button';
import { TextInput } from '../../components/ui/TextInput';
import type { DoctorProfile } from '../../types/domain';
import { useDoctorProfile } from '../../hooks/useDoctorProfile';

export function DoctorProfilePage() {
  const { profile, status, error, save } = useDoctorProfile();
  const [isEditing, setIsEditing] = useState(false);
  const [draft, setDraft] = useState<DoctorProfile | null>(null);

  useEffect(() => {
    if (profile) {
      setDraft(profile);
    }
  }, [profile]);

  function startEdit() {
    if (profile) setDraft(profile);
    setIsEditing(true);
  }

  function cancel() {
    if (profile) setDraft(profile);
    setIsEditing(false);
  }

  async function onSave() {
    if (!draft) return;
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
    </section>
  );
}


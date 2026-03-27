import { useMemo } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Button } from '../../components/ui/Button';
import { CheckboxField } from '../../components/ui/CheckboxField';
import { TextArea } from '../../components/ui/TextArea';
import { TextInput } from '../../components/ui/TextInput';
import { useCreateVisitForm } from '../../hooks/useCreateVisitForm';
import { getTodayDateInput } from '../../utils/date';

function readFileAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Не удалось прочитать файл'));
    reader.onload = () => resolve(String(reader.result));
    reader.readAsDataURL(file);
  });
}

export function NewVisitPage() {
  const params = useParams();
  const patientId = useMemo(() => (params.id ? Number(params.id) : NaN), [params.id]);
  const navigate = useNavigate();

  const { form, status, error, update, submit } = useCreateVisitForm(patientId);

  const canRender = !Number.isNaN(patientId);

  if (!canRender) {
    return <p>Некорректный идентификатор пациента</p>;
  }

  return (
    <section className="card">
      <h2>Создание посещения</h2>
      <div className="text-muted">
        Пациент: <strong>#{patientId}</strong>
      </div>

      {error ? <p className="text-error">{error}</p> : null}

      <form
        className="form"
        onSubmit={(e) => {
          e.preventDefault();
          void submit()
            .then(() => navigate(`/doctor/patient/${patientId}`))
            .catch(() => {
              // Ошибка уже отражается статусом/сообщением в хукe.
            });
        }}
      >
        <div className="grid grid--2">
          <TextInput label="Номер визита" value={form.visitNumber} disabled />
          <TextInput
            label="Дата визита"
            type="date"
            value={form.visitDate || getTodayDateInput()}
            onChange={(e) => update('visitDate', e.target.value)}
          />
        </div>

        <TextArea
          label="Жалобы пациента"
          value={form.complaints}
          onChange={(e) => update('complaints', e.target.value)}
          rows={5}
        />

        <TextInput label="Диагноз" value={form.diagnosis} onChange={(e) => update('diagnosis', e.target.value)} />

        <TextArea
          label="Рекомендации"
          value={form.recommendations}
          onChange={(e) => update('recommendations', e.target.value)}
          rows={5}
        />

        <div className="field">
          <span className="field__label">Загрузить документ (опционально)</span>
          <input
            className="field__input"
            type="file"
            onChange={async (e) => {
              const file = e.target.files?.[0];
              if (!file) {
                update('document', null);
                return;
              }

              const dataUrl = await readFileAsDataUrl(file);
              update('document', { fileName: file.name, mimeType: file.type || 'application/octet-stream', dataUrl });
            }}
          />
          {form.document ? (
            <div className="text-muted">Выбрано: {form.document.fileName}</div>
          ) : null}
        </div>

        <div className="spaced">
          <CheckboxField
            label="Выписать рецепт"
            checked={form.shouldPrescribe}
            onChange={(e) => update('shouldPrescribe', e.target.checked)}
          />
        </div>

        {form.shouldPrescribe ? (
          <div className="grid grid--2">
            <TextInput
              label="Название препарата"
              value={form.medicationName}
              onChange={(e) => update('medicationName', e.target.value)}
            />
            <TextInput label="Дозировка" value={form.dosage} onChange={(e) => update('dosage', e.target.value)} />
          </div>
        ) : null}

        <div className="card__actions">
          <Button variant="primary" type="submit" disabled={status === 'loading'}>
            {status === 'loading' ? 'Сохранение...' : 'Сохранить'}
          </Button>
          <Button
            variant="secondary"
            type="button"
            disabled={status === 'loading'}
            onClick={() => navigate(`/doctor/patient/${patientId}`)}
          >
            Отмена
          </Button>
        </div>
      </form>
    </section>
  );
}


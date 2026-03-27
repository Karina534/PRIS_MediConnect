# MediConnect Frontend

React приложение для управления медицинскими данными врачей и пациентов.

## 🚀 Быстрый старт

```bash
# Установка зависимостей
npm install

# Запуск в режиме разработки
npm run dev

# Build для продакшна
npm run build
```

Приложение будет доступно на `http://localhost:5173`

## 📁 Структура проекта

```
src/
├── components/ui/       # UI компоненты (Button, TextInput, etc.)
├── hooks/              # Custom React хуки для логики
├── pages/doctor/       # Страницы приложения
│   ├── DoctorProfilePage.tsx      # Управление профилем врача
│   ├── DoctorPatientsPage.tsx     # Список пациентов
│   ├── DoctorPatientCardPage.tsx  # Карта пациента
│   └── NewVisitPage.tsx           # Создание визита
├── services/           # API сервисы (работа с backend)
├── types/              # TypeScript типы (domain.ts)
└── utils/              # Утилиты (дата, поиск и т.д.)
```

## 📋 Функциональность

### Профиль врача
- ✅ Просмотр и редактирование профиля
- ✅ Управление информацией о больнице (название и номер)
- ✅ Сохранение специализации, опыта, контактов

### Работа с пациентами
- ✅ Поиск пациентов по ФИО или паспорту
- ✅ Просмотр списка зарегистрированных пациентов
- ✅ Доступ к полной медицинской карте

### История визитов
- ✅ Просмотр всех визитов пациента в хронологическом порядке
- ✅ Информация о больнице, где был визит
- ✅ Жалобы, диагноз, рекомендации для каждого визита
- ✅ История выписанных лекарств

### Результаты анализов
- ✅ Просмотр результатов анализов за последний год
- ✅ Кнопка для загрузки данных из лаборатории
- ✅ Отображение даты и значения анализов

### Создание визитов
- ✅ Форма для добавления нового визита
- ✅ Автоматическое заполнение больницы из профиля врача
- ✅ Возможность выписать рецепт
- ✅ Загрузка документов к визиту

## 🔧 API интеграция

Backend работает на `http://localhost:5000`

### Переменные окружения

Создайте `.env.local`:
```env
VITE_API_URL=http://localhost:5000
```

### Основные API endpoints

| Метод | URL | Описание |
|-------|-----|---------|
| GET | `/doctor/profile` | Профиль врача |
| PUT | `/doctor/profile` | Обновить профиль |
| GET | `/patients` | Поиск пациентов |
| GET | `/patients/:id` | Данные пациента |
| GET | `/patients/:id/visits` | История визитов |
| POST | `/patients/:id/visits` | Создать визит |
| GET | `/patients/:id/lab-results` | Результаты анализов |

## 🔌 Сервисы (Services)

### `doctorService.ts`
```typescript
getDoctorProfile() // Получить профиль врача
updateDoctorProfile(profile) // Обновить профиль
```

### `patientService.ts`
```typescript
searchPatients(query) // Поиск пациентов
getPatientById(id) // Получить пациента
```

### `visitService.ts`
```typescript
getVisitsByPatientId(id) // История визитов
createVisitForPatient(id, dto) // Создать визит
```

### `labResultService.ts`
```typescript
getLabResultsForLastYear(patientId) // Анализы за год
```

## 🎣 Custom Hooks

### `useDoctorProfile`
```typescript
const { profile, status, error, save } = useDoctorProfile();
```

### `usePatientSearch`
```typescript
const { results, status, error, search } = usePatientSearch();
```

### `usePatientCard`
```typescript
const { patient, visits, status, error } = usePatientCard(patientId);
```

### `useCreateVisitForm`
```typescript
const { form, status, error, update, submit } = useCreateVisitForm(patientId);
```

### `useLabResults`
```typescript
const { results, status, error, load } = useLabResults(patientId);
```

## 📊 Основные типы данных

```typescript
interface DoctorProfile {
  id: number;
  fullName: string;
  specialization: string;
  licenseNumber: string;
  experienceYears: number;
  phone: string;
  email: string;
  hospital: { name: string; number: string };
}

interface Patient {
  id: number;
  fullName: string;
  birthDate: string;
  gender: 'Мужской' | 'Женский';
  passport: { series: string; number: string };
}

interface Visit {
  id: number;
  patientId: number;
  visitNumber: string;
  visitDate: string;
  hospital: { name: string; number: string };
  complaints: string;
  diagnosis: string;
  recommendations: string;
  prescription?: Prescription;
  document?: VisitDocument;
}
```

## 🧪 Разработка

### Дебаг
- Откройте DevTools (F12) → Console для логов
- Network → Смотрите API запросы
- Elements → Смотрите структуру HTML

### Структурные наилучшие практики
1. **Компоненты** - Маленькие, переиспользуемые
2. **Хуки** - Вся логика в custom хуках
3. **Типизация** - Strict TypeScript типы везде
4. **Сервисы** - Все API вызовы через services
5. **Ошибки** - Всегда обрабатывайте ошибки

## 📝 Скрипты

| Скрипт | Описание |
|--------|---------|
| `npm run dev` | Запуск режима разработки |
| `npm run build` | Build для продакшна |
| `npm run preview` | Предпросмотр build |
| `npm run lint` | Проверка кода (ESLint) |

## 🔗 Зависимости

- **React 19** - UI фреймворк
- **React Router 7** - Маршрутизация
- **Axios** - HTTP клиент
- **TypeScript** - Типизация
- **Vite** - Build tool

## 📦 Полная документация

Смотрите [SETUP.md](../SETUP.md) в корне проекта для полного руководства по установке и запуску всего проекта (Frontend + Backend + PostgreSQL).

---

**Версия**: 1.0.0
**Backend**: http://localhost:5000
**Frontend**: http://localhost:5173

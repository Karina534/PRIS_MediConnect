# MediConnect - Полное руководство по запуску

Универсальная платформа для обмена медицинскими данными между пациентами, врачами и медицинскими учреждениями.

## Архитектура проекта

```
PRIS_MediConnect/
├── mediconnect-app/          # React Frontend (Vite)
└── mediconnect-backend/      # Node.js Backend (Express + Prisma + PostgreSQL)
```

## Требования

- **Node.js**: v18+
- **PostgreSQL**: v12+
- **npm** или **yarn**

## Установка и запуск

### 1️⃣ Настройка PostgreSQL

#### Локально на Windows

```bash
# Скачайте PostgreSQL: https://www.postgresql.org/download/windows/
# Установите и запомните пароль для пользователя 'postgres'

# Создайте новую базу данных
psql -U postgres
```

```sql
CREATE DATABASE mediconnect;
\q
```

#### С помощью Docker (альтернатива)

```bash
docker run --name postgres-mediconnect `
  -e POSTGRES_PASSWORD=password `
  -e POSTGRES_DB=mediconnect `
  -p 5432:5432 `
  -d postgres:15
```

### 2️⃣ Установка Backend

```bash
cd mediconnect-backend

# Установка зависимостей
npm install

# Настройка .env файла
# Отредактируйте .env и установите правильное значение DATABASE_URL
# Пример: postgresql://postgres:password@localhost:5432/mediconnect
```

#### Инициализация БД (миграции)

```bash
# Создание таблиц в БД
npm run prisma:migrate

# Заполнение тестовыми данными
npm run prisma:seed
```

#### Запуск Backend

```bash
# Режим разработки (с автоперезагрузкой)
npm run dev

# Или продакшн
npm run build
npm start
```

Backend будет доступен на `http://localhost:5000`

### 3️⃣ Установка Frontend

```bash
cd mediconnect-app

# Установка зависимостей
npm install

# Убедитесь, что .env.local содержит:
# VITE_API_URL=http://localhost:5000
```

#### Запуск Frontend

```bash
# Режим разработки
npm run dev

# Production build
npm run build
```

Frontend будет доступен на `http://localhost:5173`

## 🚀 Быстрый старт (если все уже установлено)

### Terminal 1 - Backend

```bash
cd mediconnect-backend
npm run dev
```

### Terminal 2 - Frontend

```bash
cd mediconnect-app
npm run dev
```

Откройте браузер: `http://localhost:5173`

## API Endpoints

| Метод | Endpoint | Описание |
|-------|----------|---------|
| GET | `/doctor/profile` | Получить профиль врача |
| PUT | `/doctor/profile` | Обновить профиль врача |
| GET | `/patients` | Список пациентов (с поиском) |
| GET | `/patients/:id` | Получить пациента по ID |
| GET | `/patients/:id/visits` | История визитов пациента |
| POST | `/patients/:id/visits` | Создать новый визит |
| GET | `/patients/:id/lab-results` | Результаты анализов пациента |

## Переменные окружения

### Backend (.env)

```env
DATABASE_URL="postgresql://postgres:admin@localhost:5432/mediconnect"
PORT=5000
NODE_ENV=development
```

### Frontend (.env.local)

```env
VITE_API_URL=http://localhost:5000
```

## Troubleshooting

### Ошибка подключения к БД
- Проверьте, запущена ли PostgreSQL
- Проверьте DATABASE_URL в .env
- Убедитесь, что пользователь и пароль правильные

### Frontend не подключается к Backend
- Проверьте, работает ли backend на http://localhost:5000
- Убедитесь, что VITE_API_URL указана правильно
- Проверьте консоль браузера на ошибки CORS

### CORS ошибка
Backend правильно настроен с CORS. Если ошибка все еще возникает:
- Убедитесь, что frontend делает запросы на правильный адрес backend
- Проверьте консоль backend на логи ошибок

## Разработка

### Добавление новой модели БД

1. Отредактируйте `prisma/schema.prisma`
2. Создайте миграцию: `npm run prisma:migrate`
3. Обновите типы типов (если нужно)

### Добавление новой миграции

```bash
npm run prisma:migrate -- --name your_migration_name
```

### Посмотреть БД в UI

```bash
npm run prisma:studio
```

## Структура Backend

```
mediconnect-backend/
├── src/
│   ├── index.ts           # Главный файл
│   ├── routes/            # API маршруты
│   │   ├── doctor.ts
│   │   ├── patient.ts
│   │   ├── visit.ts
│   │   └── labResult.ts
│   └── services/          # Бизнес-логика
├── prisma/
│   ├── schema.prisma      # Схема БД
│   └── seed.ts            # Тестовые данные
└── package.json
```

## Структура Frontend

```
mediconnect-app/
├── src/
│   ├── components/        # React компоненты
│   ├── hooks/             # Custom хуки
│   ├── pages/             # Страницы (маршруты)
│   ├── services/          # API сервисы
│   ├── types/             # TypeScript типы
│   └── utils/             # Утилиты
└── package.json
```

## Функциональность приложения

### Для врача
- ✅ Управление профилем (ФИО, специализация, больница)
- ✅ Просмотр списка пациентов
- ✅ Просмотр медицинских карт пациентов
- ✅ Создание и редактирование визитов
- ✅ Выписание рецептов
- ✅ Загрузка документов к визитам

### Для пациента (если добавить)
- 📋 Просмотр собственной медицинской карты
- 📋 История всех визитов
- 📋 Результаты анализов за последний год
- 📋 Выписанные рецепты

## База данных - Структура

- **DoctorProfile** - Профиль врача
- **Patient** - Данные пациента
- **Visit** - Запись о визите
- **Prescription** - Рецепт (связан с Visit)
- **VisitDocument** - Документ визита (связан с Visit)
- **LabResult** - Результат анализа

## Дополнительные команды

### Обновление Prisma клиента

```bash
npm run prisma:generate
```

### Сброс БД (удалит все данные!)

```bash
npm run prisma:migrate reset
```

## Поддержка и помощь

Если возникли проблемы:
1. Проверьте логи в консоли
2. Убедитесь, что все сервисы запущены
3. Проверьте переменные окружения
4. Перезагрузите приложение

---

**Версия**: 1.0.0
**Дата последнего обновления**: Март 2026

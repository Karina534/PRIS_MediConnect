# MediConnect Backend - Гайд по запуску

## Быстрый старт

### 1. Установите PostgreSQL

**Windows (с сайта):**
- Скачайте: https://www.postgresql.org/download/windows/
- Установите (запомните пароль для `postgres`)
- Откройте Command Prompt

**Или с Docker:**
```bash
docker run --name postgres-mediconnect -e POSTGRES_PASSWORD=password -e POSTGRES_DB=mediconnect -p 5432:5432 -d postgres:15
```

### 2. Создайте базу данных

```bash
# Подключитесь к PostgreSQL
psql -U postgres

# В PSQL консоли:
CREATE DATABASE mediconnect;
\q
```

### 3. Настройте Backend

```bash
# Установите dependencies
npm install

# Отредактируйте .env:
# DATABASE_URL="postgresql://postgres:admin@localhost:5432/mediconnect"
```

### 4. Инициализируйте БД

```bash
# Создайте таблицы
npm run prisma:migrate

# Заполните тестовыми данными
npm run prisma:seed
```

### 5. Запустите Backend

```bash
npm run dev
```

Готово! Backend работает на `http://localhost:5000`

## Команды

| Команда | Описание |
|---------|---------|
| `npm run dev` | Запуск в режиме разработки |
| `npm run build` | Сборка для продакшна |
| `npm start` | Запуск собранного приложение |
| `npm run prisma:migrate` | Создать/обновить схему БД |
| `npm run prisma:seed` | Заполнить БД тестовыми данными |
| `npm run prisma:studio` | Открыть Prisma Studio (GUI для БД) |

## Структура API

### Доктор
- `GET /doctor/profile` - Профиль врача
- `PUT /doctor/profile` - Обновить профиль

### Пациенты
- `GET /patients` - Список пациентов (с поиском)
- `GET /patients/:id` - Пациент по ID

### Визиты
- `GET /patients/:id/visits` - История визитов
- `POST /patients/:id/visits` - Создать визит

### Анализы
- `GET /patients/:id/lab-results` - Результаты анализов

## Ошибки

**"connect ECONNREFUSED"** - PostgreSQL не запущена
- Запустите PostgreSQL

**"permission denied"** - Неверный пароль БД
- Проверьте DATABASE_URL в .env

**"relation does not exist"** - Таблицы не созданы
- Выполните: `npm run prisma:migrate`

## Troubleshooting

### PostgreSQL на Windows не запускается
```bash
# Запустите через Services
# Или в Command Prompt:
pg_ctl -D "C:\Program Files\PostgreSQL\15\data" start
```

### Нужно сбросить БД
```bash
# Внимание! Удалит все данные
npm run prisma:migrate reset
```

### Хочу посмотреть на данные в БД
```bash
npm run prisma:studio
# Откроется браузер с UI админ-панелью БД
```

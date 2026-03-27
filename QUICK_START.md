# ⚡ Краткий справочник MediConnect

## 🚀 Быстрый запуск (3 терминалы)

### Terminal 1: PostgreSQL (Windows PowerShell)
```powershell
# Если установлен PostgreSQL:
pg_ctl -D "C:\Program Files\PostgreSQL\15\data" start

# Или Docker (если установлен):
docker run -p 5432:5432 --name postgres-mediconnect -e POSTGRES_PASSWORD=password -e POSTGRES_DB=mediconnect -d postgres:15
```

### Terminal 2: Backend
```bash
cd mediconnect-backend
npm install              # Первый раз
npm run prisma:migrate   # Первый раз - создать БД
npm run prisma:seed      # Первый раз - загрузить данные
npm run dev              # Запустить backend
```

Готово: `http://localhost:5000`

### Terminal 3: Frontend
```bash
cd mediconnect-app
npm install              # Первый раз
npm run dev              # Запустить frontend
```

Готово: `http://localhost:5173`

---

## 📁 Основные файлы

### Backend

| Файл | Назначение |
|------|-----------|
| `src/index.ts` | Главное Express приложение |
| `src/routes/doctor.ts` | API для управления врачом |
| `src/routes/patient.ts` | API для пациентов |
| `src/routes/visit.ts` | API для визитов |
| `src/routes/labResult.ts` | API для анализов |
| `prisma/schema.prisma` | Схема БД (модели) |
| `prisma/seed.ts` | Тестовые данные |
| `.env` | Конфигурация (DATABASE_URL, PORT) |

### Frontend

| Файл | Назначение |
|------|-----------|
| `src/main.tsx` | Точка входа |
| `src/App.tsx` | Маршруты приложения |
| `src/services/doctorService.ts` | API для врача |
| `src/services/patientService.ts` | API для пациентов |
| `src/services/visitService.ts` | API для визитов |
| `src/services/labResultService.ts` | API для анализов |
| `src/pages/doctor/` | Страницы приложения |
| `src/hooks/` | Логика управления состоянием |
| `.env.local` | Конфигурация (VITE_API_URL) |

---

## 🔗 API Endpoints

### Профиль врача
```
GET  /doctor/profile              # Получить профиль
PUT  /doctor/profile              # Обновить профиль
```

### Пациенты
```
GET  /patients                    # Список (с поиском ?search=)
GET  /patients/:id                # Один пациент
```

### Визиты
```
GET  /patients/:id/visits         # История визитов
POST /patients/:id/visits         # Создать визит
```

### Анализы
```
GET  /patients/:id/lab-results    # Результаты (?period=last-year)
```

---

## 🆘 Troubleshooting

### ❌ Backend не запускается

**Ошибка**: `connect ECONNREFUSED`
```
→ PostgreSQL не запущена
✓ Запустите PostgreSQL из Services или командной строки
```

**Ошибка**: `Database connection failed`
```
→ Неправильная DATABASE_URL в .env
✓ Проверьте пароль и адрес БД
```

**Ошибка**: `relation does not exist`
```
→ Таблицы не созданы
✓ npm run prisma:migrate
```

### ❌ Frontend не видит Backend

**Ошибка**: `CORS error` или `Cannot reach backend`
```
→ Неправильная VITE_API_URL в .env.local
✓ Проверьте что .env.local содержит: VITE_API_URL=http://localhost:5000
```

**Ошибка**: Backend не запущен
```
✓ Запустите backend: npm run dev
```

### ❌ Данные не загружаются

**Проблема**: В БД нет тестовых данных
```
✓ Запустите: npm run prisma:seed
```

**Проблема**: БД была сброшена
```
✓ npm run prisma:migrate reset  # ⚠️ Удалит все данные!
✓ npm run prisma:seed          # Загрузить заново
```

---

## 💾 Команды БД

```bash
# Backend папка

# Создать/обновить таблицы
npm run prisma:migrate

# Загрузить тестовые данные
npm run prisma:seed

# GUI для просмотра БД
npm run prisma:studio

# Сброс БД (⚠️ удалит все!)
npm run prisma:migrate reset

# Создать новую миграцию
npm run prisma:migrate -- --name name_of_migration
```

---

## 🎨 Структура страниц

```
/               (Dashboard)
├── /doctor
│   ├── profile              → DoctorProfilePage ✅
│   ├── patients             → DoctorPatientsPage ✅
│   ├── patient/:id          → DoctorPatientCardPage ✅
│   └── patient/:id/new-visit → NewVisitPage ✅
```

---

## 📊 Модели данных

### DoctorProfile
```json
{
  "id": 1,
  "fullName": "Иванов Иван Иванович",
  "specialization": "Кардиолог",
  "licenseNumber": "LIC-778899",
  "experienceYears": 12,
  "phone": "+7 (999) 123-45-67",
  "email": "ivanov@mail.ru",
  "hospital": {
    "name": "Городская клиническая больница",
    "number": "12"
  }
}
```

### Patient
```json
{
  "id": 101,
  "fullName": "Петров Петр Петрович",
  "birthDate": "1985-04-12",
  "gender": "Мужской",
  "passport": {
    "series": "4501",
    "number": "123456"
  }
}
```

### Visit
```json
{
  "id": 1,
  "patientId": 101,
  "visitNumber": "V-101-202503-1001",
  "visitDate": "2025-03-15",
  "hospital": {
    "name": "Городская клиническая больница",
    "number": "12"
  },
  "complaints": "Одышка при нагрузке",
  "diagnosis": "Ишемическая болезнь",
  "recommendations": "ЭКГ, анализы"
}
```

---

## 📚 Полная документация

- **SETUP.md** - Детальная инструкция по установке
- **MIGRATION.md** - Описание перехода с Mock на PostgreSQL
- **mediconnect-backend/README.md** - Backend документация
- **mediconnect-app/README.md** - Frontend документация

---

## ⚙️ Переменные окружения

### Backend: `mediconnect-backend/.env`
```env
DATABASE_URL="postgresql://postgres:admin@localhost:5432/mediconnect"
PORT=5000
NODE_ENV=development
```

### Frontend: `mediconnect-app/.env.local`
```env
VITE_API_URL=http://localhost:5000
```

---

## 🔍 Отладка

### Посмотреть БД в GUI
```bash
cd mediconnect-backend
npm run prisma:studio
# Откроется http://localhost:5555
```

### Логи сервера
Backend выводит логи в консоль:
```
🚀 Server running on http://localhost:5000
📊 Health check: http://localhost:5000/health
```

### DevTools браузера
- F12 → Console (логи ошибок)
- Network (HTTP запросы)
- Application → Storage (локальные данные)

---

## 🚀 Production Deploy

### Backend
```bash
npm run build
npm start
# Или через PM2: pm2 start dist/index.js
```

### Frontend
```bash
npm run build
# dist/ папка готова для деплоя на любой хостинг
```

---

## ✅ Чеклист первого запуска

- ☐ PostgreSQL установлена и запущена
- ☐ Node.js 18+ установлен
- ☐ Клонирован проект
- ☐ Backend: `npm install` + `npm run prisma:migrate` + `npm run prisma:seed`
- ☐ Backend запущен: `npm run dev`
- ☐ Frontend: `npm install`
- ☐ Frontend запущен: `npm run dev`
- ☐ Браузер: http://localhost:5173
- ☐ Тестовые данные загружены

---

**Версия**: 1.0.0
**Последнее обновление**: Март 2026

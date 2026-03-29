# 🏥 MediConnect - Платформа управления медицинскими данными

**Универсальная платформа для безопасного обмена медицинскими данными между пациентами, врачами и медицинскими учреждениями**

![Version](https://img.shields.io/badge/version-1.0.0-blue)
![Node](https://img.shields.io/badge/node-18+-green)
![PostgreSQL](https://img.shields.io/badge/postgresql-12+-blue)

## 📋 Содержание

- [Архитектура](#-архитектура)
- [Требования](#-требования)
- [Быстрый старт](#-быстрый-старт)
- [Структура проекта](#-структура-проекта)

## 🎯 Архитектура

```
MediConnect/
├── mediconnect-app/        # React Frontend (Vite)
└── mediconnect-backend/    # Express Backend (PostgreSQL)
```

## ✅ Требования

- Node.js 18+
- PostgreSQL 12+
- npm или yarn

## 🚀 Быстрый старт

### 1. Запустите Backend (Terminal 1)

```bash
cd mediconnect-backend
npm install
npm run prisma:migrate    # Создать БД
npm run prisma:seed       # Тестовые данные
npm run dev               # Запустить
```

Backend на `http://localhost:5000`

### 2. Запустите Frontend (Terminal 2)

```bash
cd mediconnect-app
npm install
npm run dev               # Запустить
```

Frontend на `http://localhost:5173`

## 📁 Структура

### Frontend (`mediconnect-app/`)
- React + TypeScript + Vite
- Pages: Профиль врача, Пациенты, Карта пациента, Новый визит
- Services: API интеграция с backend
- Hooks: Управление состоянием

### Backend (`mediconnect-backend/`)
- Express + TypeScript + Prisma ORM
- PostgreSQL база данных
- REST API endpoints
- Автоматические миграции БД

## ️ Функциональность

✅ Управление профилем врача

✅ Поиск пациентов

✅ История визитов

✅ Результаты анализов

✅ Создание новых визитов

✅ Выписание рецептов

✅ Загрузка документов

## 📚 Полная документация

Смотрите **[SETUP.md](./SETUP.md)** для детальной инструкции по установке.

- [Frontend README](./mediconnect-app/README.md)
- [Backend README](./mediconnect-backend/README.md)

## 🛠 Основные команды

```bash
# Backend
cd mediconnect-backend
npm run dev                    # Разработка
npm run prisma:migrate         # Миграции БД
npm run prisma:seed            # Тестовые данные

# Frontend
cd mediconnect-app
npm run dev                    # Разработка
npm run build                  # Production build
```

## 🔧 Переменные окружения

### Backend: `.env`
```
DATABASE_URL="postgresql://postgres:password@localhost:5432/mediconnect"
PORT=5000
```

### Frontend: `.env.local`
```
VITE_API_URL=http://localhost:5000
```

## 🚀 Технологический стек

**Frontend**: React 19, TypeScript, Vite, Axios, React Router
**Backend**: Express, Prisma, PostgreSQL, TypeScript

---

**Версия**: 1.0.0 | **Статус**: Production Ready ✅

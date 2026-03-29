import { Router, Request, Response } from 'express';
import { PrismaClient } from '@prisma/client';
import { Prisma } from '@prisma/client';

type Role = 'doctor' | 'patient';

function isNonEmptyString(value: unknown): value is string {
  return typeof value === 'string' && value.trim().length > 0;
}

function sanitizeRole(value: unknown): Role | null {
  if (value === 'doctor' || value === 'patient') return value;
  return null;
}

export function authRoutes(prisma: PrismaClient) {
  const router = Router();

  router.post('/register/doctor', async (req: Request, res: Response) => {
    try {
      const { fullName, specialization, licenseNumber, experienceYears, phone, email, password, hospital } =
        req.body;

      if (!isNonEmptyString(fullName)) return res.status(400).json({ message: 'ФИО обязательно' });
      if (!isNonEmptyString(specialization)) return res.status(400).json({ message: 'Специализация обязательна' });
      if (!isNonEmptyString(licenseNumber)) return res.status(400).json({ message: 'Номер лицензии обязателен' });
      if (typeof experienceYears !== 'number' || Number.isNaN(experienceYears) || experienceYears < 0) {
        return res.status(400).json({ message: 'Опыт работы должен быть числом и не меньше 0' });
      }
      if (!isNonEmptyString(phone)) return res.status(400).json({ message: 'Телефон обязателен' });
      if (!isNonEmptyString(email)) return res.status(400).json({ message: 'Email обязателен' });
      if (!isNonEmptyString(password)) return res.status(400).json({ message: 'Пароль обязателен' });
      if (!hospital || typeof hospital !== 'object') {
        return res.status(400).json({ message: 'Данные больницы обязательны' });
      }
      if (!isNonEmptyString(hospital.name)) {
        return res.status(400).json({ message: 'Название больницы обязательно' });
      }
      if (!isNonEmptyString(hospital.number)) {
        return res.status(400).json({ message: 'Номер больницы обязателен' });
      }

      const normalizedEmail = email.trim().toLowerCase();
      const normalizedLicenseNumber = licenseNumber.trim();

      const existingByEmail = await prisma.doctorProfile.findUnique({ where: { email: normalizedEmail } });
      if (existingByEmail) {
        return res.status(409).json({ message: 'Врач с таким email уже существует' });
      }

      const existingByLicense = await prisma.doctorProfile.findUnique({
        where: { licenseNumber: normalizedLicenseNumber },
      });
      if (existingByLicense) {
        return res.status(409).json({ message: 'Врач с таким номером лицензии уже существует' });
      }

      const created = await prisma.doctorProfile.create({
        data: {
          fullName: fullName.trim(),
          specialization: specialization.trim(),
          licenseNumber: normalizedLicenseNumber,
          experienceYears,
          phone: phone.trim(),
          email: normalizedEmail,
          password,
          hospitalName: hospital.name.trim(),
          hospitalNumber: hospital.number.trim(),
        },
      });

      return res.status(201).json({
        id: created.id,
        role: 'doctor',
        fullName: created.fullName,
        email: created.email,
      });
    } catch (error) {
      console.error('Doctor registration error:', error);

      if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2002') {
        return res.status(409).json({ message: 'Врач с такими уникальными данными уже существует' });
      }

      return res.status(500).json({ message: 'Ошибка регистрации врача' });
    }
  });

  router.post('/register/patient', async (req: Request, res: Response) => {
    try {
      const { fullName, passportSeries, passportNumber, email, password, birthDate } = req.body;

      if (!isNonEmptyString(fullName)) return res.status(400).json({ message: 'ФИО обязательно' });
      if (!isNonEmptyString(passportSeries)) return res.status(400).json({ message: 'Серия паспорта обязательна' });
      if (!isNonEmptyString(passportNumber)) return res.status(400).json({ message: 'Номер паспорта обязателен' });
      if (!isNonEmptyString(email)) return res.status(400).json({ message: 'Email обязателен' });
      if (!isNonEmptyString(password)) return res.status(400).json({ message: 'Пароль обязателен' });
      if (!isNonEmptyString(birthDate)) return res.status(400).json({ message: 'Дата рождения обязательна' });

      const normalizedEmail = email.trim().toLowerCase();

      const existingByEmail = await prisma.patient.findUnique({ where: { email: normalizedEmail } });
      if (existingByEmail) {
        return res.status(409).json({ message: 'Пользователь с таким email уже существует' });
      }

      const existingByPassport = await prisma.patient.findFirst({
        where: {
          passportSeries: passportSeries.trim(),
          passportNumber: passportNumber.trim(),
        },
      });

      if (existingByPassport) {
        return res.status(409).json({ message: 'Пользователь с такими паспортными данными уже существует' });
      }

      const created = await prisma.patient.create({
        data: {
          fullName: fullName.trim(),
          birthDate: birthDate.trim(),
          gender: 'Не указан',
          passportSeries: passportSeries.trim(),
          passportNumber: passportNumber.trim(),
          email: normalizedEmail,
          password,
        },
      });

      return res.status(201).json({
        id: created.id,
        role: 'patient',
        fullName: created.fullName,
        email: created.email,
      });
    } catch (error) {
      console.error('Patient registration error:', error);

      if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2002') {
        return res.status(409).json({ message: 'Пользователь с такими уникальными данными уже существует' });
      }

      return res.status(500).json({ message: 'Ошибка регистрации пользователя' });
    }
  });

  router.post('/login', async (req: Request, res: Response) => {
    try {
      const { email, password, role } = req.body;
      const safeRole = sanitizeRole(role);

      if (!isNonEmptyString(email)) return res.status(400).json({ message: 'Email обязателен' });
      if (!isNonEmptyString(password)) return res.status(400).json({ message: 'Пароль обязателен' });
      if (!safeRole) return res.status(400).json({ message: 'Роль должна быть doctor или patient' });

      if (safeRole === 'doctor') {
        const doctor = await prisma.doctorProfile.findFirst({
          where: {
            email: email.trim().toLowerCase(),
            password,
          },
        });

        if (!doctor) {
          return res.status(401).json({ message: 'Неверный email или пароль' });
        }

        return res.json({
          id: doctor.id,
          role: 'doctor',
          fullName: doctor.fullName,
          email: doctor.email,
        });
      }

      const patient = await prisma.patient.findFirst({
        where: {
          email: email.trim().toLowerCase(),
          password,
        },
      });

      if (!patient) {
        return res.status(401).json({ message: 'Неверный email или пароль' });
      }

      return res.json({
        id: patient.id,
        role: 'patient',
        fullName: patient.fullName,
        email: patient.email,
      });
    } catch (error) {
      console.error('Login error:', error);
      return res.status(500).json({ message: 'Ошибка авторизации' });
    }
  });

  return router;
}

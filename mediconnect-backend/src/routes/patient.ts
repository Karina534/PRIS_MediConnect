import { Router, Request, Response } from 'express';
import { PrismaClient, type Patient } from '@prisma/client';

function isNonEmptyString(value: unknown): value is string {
  return typeof value === 'string' && value.trim().length > 0;
}

export function patientRoutes(prisma: PrismaClient) {
  const router = Router();

  // GET /patients
  router.get('/', async (req: Request, res: Response) => {
    try {
      const search = (req.query.search as string) || '';

      let patients: Patient[];
      if (search) {
        const prepared = search.toLowerCase().replace(/\s+/g, '').trim();
        patients = await prisma.patient.findMany();
        patients = patients.filter((p) => {
          const fullName = p.fullName.toLowerCase().replace(/\s+/g, '');
          const passportValue = `${p.passportSeries}${p.passportNumber}`.toLowerCase();
          return fullName.includes(prepared) || passportValue.includes(prepared);
        });
      } else {
        patients = await prisma.patient.findMany();
      }

      res.json(
        patients.map((p) => ({
          id: p.id,
          fullName: p.fullName,
          birthDate: p.birthDate,
          gender: p.gender,
          email: p.email,
          passport: {
            series: p.passportSeries,
            number: p.passportNumber,
          },
        }))
      );
    } catch (error) {
      res.status(500).json({ message: 'Error fetching patients' });
    }
  });

  // GET /patients/:id
  router.get('/:id', async (req: Request, res: Response) => {
    try {
      const id = Number(req.params.id);
      const patient = await prisma.patient.findUnique({ where: { id } });

      if (!patient) {
        return res.status(404).json({ message: 'Patient not found' });
      }

      res.json({
        id: patient.id,
        fullName: patient.fullName,
        birthDate: patient.birthDate,
        gender: patient.gender,
        email: patient.email,
        passport: {
          series: patient.passportSeries,
          number: patient.passportNumber,
        },
      });
    } catch (error) {
      res.status(500).json({ message: 'Error fetching patient' });
    }
  });

  // PUT /patients/:id
  router.put('/:id', async (req: Request, res: Response) => {
    try {
      const id = Number(req.params.id);
      const { fullName, birthDate, gender, email, passport } = req.body;

      if (!isNonEmptyString(fullName)) {
        return res.status(400).json({ message: 'Поле "ФИО" не может быть пустым' });
      }
      if (!isNonEmptyString(birthDate)) {
        return res.status(400).json({ message: 'Поле "Дата рождения" не может быть пустым' });
      }
      if (!isNonEmptyString(gender)) {
        return res.status(400).json({ message: 'Поле "Пол" не может быть пустым' });
      }
      if (!isNonEmptyString(email)) {
        return res.status(400).json({ message: 'Поле "Email" не может быть пустым' });
      }
      if (!passport || typeof passport !== 'object') {
        return res.status(400).json({ message: 'Некорректные паспортные данные' });
      }
      if (!isNonEmptyString(passport.series)) {
        return res.status(400).json({ message: 'Поле "Серия паспорта" не может быть пустым' });
      }
      if (!isNonEmptyString(passport.number)) {
        return res.status(400).json({ message: 'Поле "Номер паспорта" не может быть пустым' });
      }

      const existing = await prisma.patient.findUnique({ where: { id } });
      if (!existing) {
        return res.status(404).json({ message: 'Patient not found' });
      }

      const normalizedEmail = email.trim().toLowerCase();
      const normalizedSeries = passport.series.trim();
      const normalizedNumber = passport.number.trim();

      const emailConflict = await prisma.patient.findFirst({
        where: {
          email: normalizedEmail,
          id: { not: id },
        },
      });
      if (emailConflict) {
        return res.status(409).json({ message: 'Пользователь с таким email уже существует' });
      }

      const passportConflict = await prisma.patient.findFirst({
        where: {
          passportSeries: normalizedSeries,
          passportNumber: normalizedNumber,
          id: { not: id },
        },
      });
      if (passportConflict) {
        return res.status(409).json({ message: 'Пользователь с такими паспортными данными уже существует' });
      }

      const updated = await prisma.patient.update({
        where: { id },
        data: {
          fullName: fullName.trim(),
          birthDate: birthDate.trim(),
          gender: gender.trim(),
          email: normalizedEmail,
          passportSeries: normalizedSeries,
          passportNumber: normalizedNumber,
        },
      });

      return res.json({
        id: updated.id,
        fullName: updated.fullName,
        birthDate: updated.birthDate,
        gender: updated.gender,
        email: updated.email,
        passport: {
          series: updated.passportSeries,
          number: updated.passportNumber,
        },
      });
    } catch (error) {
      return res.status(500).json({ message: 'Error updating patient' });
    }
  });

  return router;
}

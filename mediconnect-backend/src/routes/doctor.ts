import { Router, Request, Response } from 'express';
import { PrismaClient } from '@prisma/client';

function isNonEmptyString(value: unknown): value is string {
  return typeof value === 'string' && value.trim().length > 0;
}

export function doctorRoutes(prisma: PrismaClient) {
  const router = Router();

  // GET /doctor/profile
  router.get('/profile', async (req: Request, res: Response) => {
    try {
      const doctorIdParam = req.query.doctorId;
      const doctorId = typeof doctorIdParam === 'string' ? Number(doctorIdParam) : NaN;

      const doctor = Number.isNaN(doctorId)
        ? await prisma.doctorProfile.findFirst()
        : await prisma.doctorProfile.findUnique({ where: { id: doctorId } });

      if (!doctor) {
        return res.status(404).json({ message: 'Doctor profile not found' });
      }

      res.json({
        id: doctor.id,
        fullName: doctor.fullName,
        specialization: doctor.specialization,
        licenseNumber: doctor.licenseNumber,
        experienceYears: doctor.experienceYears,
        phone: doctor.phone,
        email: doctor.email,
        hospital: {
          name: doctor.hospitalName,
          number: doctor.hospitalNumber,
        },
      });
    } catch (error) {
      res.status(500).json({ message: 'Error fetching doctor profile' });
    }
  });

  // PUT /doctor/profile
  router.put('/profile', async (req: Request, res: Response) => {
    try {
      const { fullName, specialization, licenseNumber, experienceYears, phone, email, hospital } =
        req.body;
      const doctorIdParam = req.query.doctorId;
      const doctorId = typeof doctorIdParam === 'string' ? Number(doctorIdParam) : NaN;

      if (!isNonEmptyString(fullName)) {
        return res.status(400).json({ message: 'Поле "ФИО" не может быть пустым' });
      }
      if (!isNonEmptyString(specialization)) {
        return res.status(400).json({ message: 'Поле "Специализация" не может быть пустым' });
      }
      if (!isNonEmptyString(licenseNumber)) {
        return res.status(400).json({ message: 'Поле "Номер лицензии" не может быть пустым' });
      }
      if (!isNonEmptyString(phone)) {
        return res.status(400).json({ message: 'Поле "Телефон" не может быть пустым' });
      }
      if (!isNonEmptyString(email)) {
        return res.status(400).json({ message: 'Поле "Email" не может быть пустым' });
      }
      if (typeof experienceYears !== 'number' || Number.isNaN(experienceYears) || experienceYears < 0) {
        return res.status(400).json({ message: 'Опыт работы не может быть меньше 0' });
      }
      if (!hospital || typeof hospital !== 'object') {
        return res.status(400).json({ message: 'Некорректные данные больницы' });
      }
      if (!isNonEmptyString(hospital.name)) {
        return res.status(400).json({ message: 'Поле "Больница (название)" не может быть пустым' });
      }
      if (!isNonEmptyString(hospital.number)) {
        return res.status(400).json({ message: 'Поле "Больница (номер)" не может быть пустым' });
      }

      const hospitalNumber = Number(hospital.number);
      if (Number.isNaN(hospitalNumber) || hospitalNumber < 0) {
        return res.status(400).json({ message: 'Номер больницы не может быть меньше 0' });
      }

      const existingDoctor = Number.isNaN(doctorId)
        ? await prisma.doctorProfile.findFirst()
        : await prisma.doctorProfile.findUnique({ where: { id: doctorId } });

      if (!existingDoctor) {
        return res.status(404).json({ message: 'Профиль врача не найден' });
      }

      const doctor = await prisma.doctorProfile.update({
        where: { id: existingDoctor.id },
        data: {
          fullName,
          specialization,
          licenseNumber,
          experienceYears,
          phone,
          email,
          hospitalName: hospital.name,
          hospitalNumber: hospital.number,
        },
      });

      res.json({
        id: doctor.id,
        fullName: doctor.fullName,
        specialization: doctor.specialization,
        licenseNumber: doctor.licenseNumber,
        experienceYears: doctor.experienceYears,
        phone: doctor.phone,
        email: doctor.email,
        hospital: {
          name: doctor.hospitalName,
          number: doctor.hospitalNumber,
        },
      });
    } catch (error) {
      res.status(500).json({ message: 'Error updating doctor profile' });
    }
  });

  return router;
}

import { Router, Request, Response } from 'express';
import { Prisma, PrismaClient } from '@prisma/client';

function isNonEmptyString(value: unknown): value is string {
  return typeof value === 'string' && value.trim().length > 0;
}

export function appointmentsRoutes(prisma: PrismaClient) {
  const router = Router();

  // POST /appointments
  router.post('/', async (req: Request, res: Response) => {
    try {
      const { patientId, doctorId, appointmentDate, appointmentTime } = req.body;

      if (typeof patientId !== 'number' || Number.isNaN(patientId)) {
        return res.status(400).json({ message: 'Некорректный patientId' });
      }
      if (typeof doctorId !== 'number' || Number.isNaN(doctorId)) {
        return res.status(400).json({ message: 'Некорректный doctorId' });
      }
      if (!isNonEmptyString(appointmentDate)) {
        return res.status(400).json({ message: 'Дата записи обязательна' });
      }
      if (!isNonEmptyString(appointmentTime)) {
        return res.status(400).json({ message: 'Время записи обязательно' });
      }

      const patient = await prisma.patient.findUnique({ where: { id: patientId } });
      if (!patient) return res.status(404).json({ message: 'Пациент не найден' });

      const doctor = await prisma.doctorProfile.findUnique({ where: { id: doctorId } });
      if (!doctor) return res.status(404).json({ message: 'Врач не найден' });

      const created = await prisma.appointment.create({
        data: {
          patientId,
          doctorId,
          appointmentDate: appointmentDate.trim(),
          appointmentTime: appointmentTime.trim(),
          status: 'booked',
        },
      });

      return res.status(201).json({
        id: created.id,
        patientId: created.patientId,
        doctorId: created.doctorId,
        appointmentDate: created.appointmentDate,
        appointmentTime: created.appointmentTime,
        status: created.status,
      });
    } catch (error) {
      if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2002') {
        return res.status(409).json({ message: 'Этот слот уже занят, выберите другое время' });
      }
      return res.status(500).json({ message: 'Ошибка создания записи на прием' });
    }
  });

  // GET /patients/:id/appointments/upcoming
  router.get('/patients/:id/upcoming', async (req: Request, res: Response) => {
    try {
      const patientId = Number(req.params.id);
      if (Number.isNaN(patientId)) {
        return res.status(400).json({ message: 'Некорректный id пациента' });
      }

      const today = new Date().toISOString().slice(0, 10);
      const appointments = await prisma.appointment.findMany({
        where: {
          patientId,
          status: 'booked',
          appointmentDate: { gte: today },
        },
        include: {
          doctor: true,
        },
        orderBy: [{ appointmentDate: 'asc' }, { appointmentTime: 'asc' }],
      });

      return res.json(
        appointments.map((a) => ({
          id: a.id,
          appointmentDate: a.appointmentDate,
          appointmentTime: a.appointmentTime,
          status: a.status,
          doctor: {
            id: a.doctor.id,
            fullName: a.doctor.fullName,
            specialization: a.doctor.specialization,
            hospital: {
              name: a.doctor.hospitalName,
              number: a.doctor.hospitalNumber,
            },
          },
        }))
      );
    } catch {
      return res.status(500).json({ message: 'Ошибка получения предстоящих записей' });
    }
  });

  // PATCH /appointments/:id/cancel
  router.patch('/:id/cancel', async (req: Request, res: Response) => {
    try {
      const appointmentId = Number(req.params.id);
      const patientId = Number(req.body?.patientId);

      if (Number.isNaN(appointmentId)) {
        return res.status(400).json({ message: 'Некорректный id записи' });
      }

      if (Number.isNaN(patientId)) {
        return res.status(400).json({ message: 'Некорректный patientId' });
      }

      const appointment = await prisma.appointment.findUnique({ where: { id: appointmentId } });
      if (!appointment) {
        return res.status(404).json({ message: 'Запись не найдена' });
      }

      if (appointment.patientId !== patientId) {
        return res.status(403).json({ message: 'Нельзя отменить чужую запись' });
      }

      if (appointment.status === 'canceled') {
        return res.status(400).json({ message: 'Запись уже отменена' });
      }

      const updated = await prisma.appointment.update({
        where: { id: appointmentId },
        data: { status: 'canceled' },
      });

      return res.json({
        id: updated.id,
        status: updated.status,
      });
    } catch {
      return res.status(500).json({ message: 'Ошибка отмены записи на прием' });
    }
  });

  // GET /appointments/doctors/:id/today
  router.get('/doctors/:id/today', async (req: Request, res: Response) => {
    try {
      const doctorId = Number(req.params.id);
      if (Number.isNaN(doctorId)) {
        return res.status(400).json({ message: 'Некорректный id врача' });
      }

      const today = new Date().toISOString().slice(0, 10);
      const appointments = await prisma.appointment.findMany({
        where: {
          doctorId,
          status: 'booked',
          appointmentDate: today,
        },
        include: {
          patient: true,
        },
        orderBy: [{ appointmentTime: 'asc' }],
      });

      return res.json(
        appointments.map((a) => ({
          id: a.id,
          appointmentDate: a.appointmentDate,
          appointmentTime: a.appointmentTime,
          patient: {
            id: a.patient.id,
            fullName: a.patient.fullName,
            birthDate: a.patient.birthDate,
            passport: {
              series: a.patient.passportSeries,
              number: a.patient.passportNumber,
            },
          },
        }))
      );
    } catch {
      return res.status(500).json({ message: 'Ошибка получения расписания на сегодня' });
    }
  });

  return router;
}

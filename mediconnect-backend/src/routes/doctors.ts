import { Router, Request, Response } from 'express';
import { PrismaClient } from '@prisma/client';

const WORKING_SLOTS = ['09:00', '10:00', '11:00', '12:00', '14:00', '15:00', '16:00', '17:00'];

function toDateOnly(value: Date): string {
  return value.toISOString().slice(0, 10);
}

function addDays(base: Date, days: number): Date {
  const next = new Date(base);
  next.setDate(next.getDate() + days);
  return next;
}

export function doctorsRoutes(prisma: PrismaClient) {
  const router = Router();

  // GET /doctors?search=
  router.get('/', async (req: Request, res: Response) => {
    try {
      const search = String(req.query.search ?? '').trim().toLowerCase();

      const doctors = await prisma.doctorProfile.findMany({
        orderBy: { fullName: 'asc' },
      });

      const filtered = doctors.filter((d) => {
        if (!search) return true;
        return d.fullName.toLowerCase().includes(search) || d.specialization.toLowerCase().includes(search);
      });

      return res.json(
        filtered.map((d) => ({
          id: d.id,
          fullName: d.fullName,
          specialization: d.specialization,
          hospital: {
            name: d.hospitalName,
            number: d.hospitalNumber,
          },
        }))
      );
    } catch {
      return res.status(500).json({ message: 'Ошибка получения списка врачей' });
    }
  });

  // GET /doctors/:id/availability?days=30
  router.get('/:id/availability', async (req: Request, res: Response) => {
    try {
      const doctorId = Number(req.params.id);
      const days = Math.min(Math.max(Number(req.query.days ?? 30), 1), 60);

      const doctor = await prisma.doctorProfile.findUnique({ where: { id: doctorId } });
      if (!doctor) {
        return res.status(404).json({ message: 'Врач не найден' });
      }

      const today = new Date();
      today.setHours(0, 0, 0, 0);

      const end = addDays(today, days - 1);
      const endDate = toDateOnly(end);

      const appointments = await prisma.appointment.findMany({
        where: {
          doctorId,
          appointmentDate: {
            gte: toDateOnly(today),
            lte: endDate,
          },
          status: 'booked',
        },
      });

      const busyMap = new Map<string, Set<string>>();
      for (const a of appointments) {
        const key = a.appointmentDate;
        if (!busyMap.has(key)) {
          busyMap.set(key, new Set<string>());
        }
        busyMap.get(key)?.add(a.appointmentTime);
      }

      const availability = Array.from({ length: days }, (_, index) => {
        const date = toDateOnly(addDays(today, index));
        const busy = busyMap.get(date) ?? new Set<string>();
        const slots = WORKING_SLOTS.filter((slot) => !busy.has(slot));
        return {
          date,
          slots,
          isAvailable: slots.length > 0,
        };
      });

      return res.json({
        doctor: {
          id: doctor.id,
          fullName: doctor.fullName,
          specialization: doctor.specialization,
        },
        availability,
      });
    } catch {
      return res.status(500).json({ message: 'Ошибка получения доступных дат' });
    }
  });

  return router;
}

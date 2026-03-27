import { Router, Request, Response } from 'express';
import { PrismaClient } from '@prisma/client';

export function patientRoutes(prisma: PrismaClient) {
  const router = Router();

  // GET /patients
  router.get('/', async (req: Request, res: Response) => {
    try {
      const search = (req.query.search as string) || '';

      let patients;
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
        passport: {
          series: patient.passportSeries,
          number: patient.passportNumber,
        },
      });
    } catch (error) {
      res.status(500).json({ message: 'Error fetching patient' });
    }
  });

  return router;
}

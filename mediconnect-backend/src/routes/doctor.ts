import { Router, Request, Response } from 'express';
import { PrismaClient } from '@prisma/client';

export function doctorRoutes(prisma: PrismaClient) {
  const router = Router();

  // GET /doctor/profile
  router.get('/profile', async (req: Request, res: Response) => {
    try {
      const doctor = await prisma.doctorProfile.findFirst();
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

      let doctor = await prisma.doctorProfile.findFirst();

      if (!doctor) {
        doctor = await prisma.doctorProfile.create({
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
      } else {
        doctor = await prisma.doctorProfile.update({
          where: { id: doctor.id },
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
      res.status(500).json({ message: 'Error updating doctor profile' });
    }
  });

  return router;
}

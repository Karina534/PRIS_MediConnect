import { Router, Request, Response } from 'express';
import { PrismaClient } from '@prisma/client';

function isNonEmptyString(value: unknown): value is string {
  return typeof value === 'string' && value.trim().length > 0;
}

export function visitRoutes(prisma: PrismaClient) {
  const router = Router();

  // GET /patients/:id/visits
  router.get('/:id/visits', async (req: Request, res: Response) => {
    try {
      const patientId = Number(req.params.id);
      const visits = await prisma.visit.findMany({
        where: { patientId },
        include: {
          prescription: true,
          document: true,
        },
        orderBy: { visitDate: 'asc' },
      });

      res.json(
        visits.map((v) => ({
          id: v.id,
          patientId: v.patientId,
          visitNumber: v.visitNumber,
          visitDate: v.visitDate,
          hospital: {
            name: v.hospitalName,
            number: v.hospitalNumber,
          },
          complaints: v.complaints,
          diagnosis: v.diagnosis,
          recommendations: v.recommendations,
          prescription: v.prescription
            ? {
                medicationName: v.prescription.medicationName,
                dosage: v.prescription.dosage,
                prescribedAt: v.prescription.prescribedAt,
              }
            : undefined,
          document: v.document
            ? {
                fileName: v.document.fileName,
                mimeType: v.document.mimeType,
                dataUrl: v.document.dataUrl,
              }
            : undefined,
        }))
      );
    } catch (error) {
      res.status(500).json({ message: 'Error fetching visits' });
    }
  });

  // POST /patients/:id/visits
  router.post('/:id/visits', async (req: Request, res: Response) => {
    try {
      const patientId = Number(req.params.id);
      const { visitNumber, visitDate, hospital, complaints, diagnosis, recommendations, prescription, document } = req.body;

      if (!isNonEmptyString(complaints)) {
        return res.status(400).json({ message: 'Поле "Жалобы пациента" не может быть пустым' });
      }
      if (!isNonEmptyString(diagnosis)) {
        return res.status(400).json({ message: 'Поле "Диагноз" не может быть пустым' });
      }
      if (!isNonEmptyString(recommendations)) {
        return res.status(400).json({ message: 'Поле "Рекомендации" не может быть пустым' });
      }

      // Check if patient exists
      const patient = await prisma.patient.findUnique({ where: { id: patientId } });
      if (!patient) {
        return res.status(404).json({ message: 'Patient not found' });
      }

      const visit = await prisma.visit.create({
        data: {
          patientId,
          visitNumber,
          visitDate,
          hospitalName: hospital.name,
          hospitalNumber: hospital.number,
          complaints: complaints.trim(),
          diagnosis: diagnosis.trim(),
          recommendations: recommendations.trim(),
          prescription: prescription
            ? {
                create: {
                  medicationName: prescription.medicationName,
                  dosage: prescription.dosage,
                  prescribedAt: prescription.prescribedAt,
                },
              }
            : undefined,
          document: document
            ? {
                create: {
                  fileName: document.fileName,
                  mimeType: document.mimeType,
                  dataUrl: document.dataUrl,
                },
              }
            : undefined,
        },
        include: {
          prescription: true,
          document: true,
        },
      });

      res.status(201).json({
        id: visit.id,
        patientId: visit.patientId,
        visitNumber: visit.visitNumber,
        visitDate: visit.visitDate,
        hospital: {
          name: visit.hospitalName,
          number: visit.hospitalNumber,
        },
        complaints: visit.complaints,
        diagnosis: visit.diagnosis,
        recommendations: visit.recommendations,
        prescription: visit.prescription
          ? {
              medicationName: visit.prescription.medicationName,
              dosage: visit.prescription.dosage,
              prescribedAt: visit.prescription.prescribedAt,
            }
          : undefined,
        document: visit.document
          ? {
              fileName: visit.document.fileName,
              mimeType: visit.document.mimeType,
              dataUrl: visit.document.dataUrl,
            }
          : undefined,
      });
    } catch (error) {
      console.error('Error creating visit:', error);
      res.status(500).json({ message: 'Error creating visit' });
    }
  });

  return router;
}

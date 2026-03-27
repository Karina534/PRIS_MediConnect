import { Router, Request, Response } from 'express';
import { PrismaClient } from '@prisma/client';

export function labResultRoutes(prisma: PrismaClient) {
  const router = Router();

  // GET /patients/:id/lab-results
  router.get('/:id/lab-results', async (req: Request, res: Response) => {
    try {
      const patientId = Number(req.params.id);
      const period = req.query.period as string;

      let results = await prisma.labResult.findMany({
        where: { patientId },
      });

      // Filter by period if requested
      if (period === 'last-year') {
        const oneYearAgo = new Date();
        oneYearAgo.setFullYear(oneYearAgo.getFullYear() - 1);

        results = results.filter((r) => {
          const d = new Date(r.date);
          return d >= oneYearAgo;
        });
      }

      // Simulate network delay
      await new Promise((resolve) => setTimeout(resolve, 600));

      res.json(
        results.map((r) => ({
          id: r.id,
          patientId: r.patientId,
          name: r.name,
          value: r.value,
          date: r.date,
        }))
      );
    } catch (error) {
      res.status(500).json({ message: 'Error fetching lab results' });
    }
  });

  return router;
}

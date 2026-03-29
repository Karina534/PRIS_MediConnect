import express, { Request, Response, NextFunction } from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { PrismaClient } from '@prisma/client';

import { doctorRoutes } from './routes/doctor.js';
import { patientRoutes } from './routes/patient.js';
import { visitRoutes } from './routes/visit.js';
import { labResultRoutes } from './routes/labResult.js';
import { authRoutes } from './routes/auth.js';
import { doctorsRoutes } from './routes/doctors.js';
import { appointmentsRoutes } from './routes/appointments.js';

dotenv.config();

const app = express();
const prisma = new PrismaClient();

// Middleware
app.use(cors());
app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ limit: '50mb', extended: true }));

// Health check
app.get('/health', (req: Request, res: Response) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// Routes
app.use('/auth', authRoutes(prisma));
app.use('/doctor', doctorRoutes(prisma));
app.use('/doctors', doctorsRoutes(prisma));
app.use('/appointments', appointmentsRoutes(prisma));
app.use('/patients', patientRoutes(prisma));
app.use('/patients', visitRoutes(prisma));
app.use('/patients', labResultRoutes(prisma));

// Error handling middleware
app.use((err: any, req: Request, res: Response, next: NextFunction) => {
  console.error('Error:', err);
  res.status(err.status || 500).json({
    message: err.message || 'Internal Server Error',
    status: err.status || 500,
  });
});

// 404 handler
app.use((req: Request, res: Response) => {
  res.status(404).json({ message: 'Not Found', status: 404 });
});

const PORT = Number(process.env.PORT) || 5000;

app.listen(PORT, () => {
  console.log(`🚀 Server running on http://localhost:${PORT}`);
  console.log(`📊 Health check: http://localhost:${PORT}/health`);
});

// Graceful shutdown
process.on('SIGINT', async () => {
  console.log('\n\n📋 Shutting down gracefully...');
  await prisma.$disconnect();
  process.exit(0);
});

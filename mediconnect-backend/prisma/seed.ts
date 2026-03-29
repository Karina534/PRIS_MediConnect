import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function daysAgo(days: number): Promise<string> {
  const date = new Date();
  date.setDate(date.getDate() - days);
  return date.toISOString().split('T')[0];
}

async function main() {
  // Clear existing data
  await prisma.labResult.deleteMany();
  await prisma.visitDocument.deleteMany();
  await prisma.prescription.deleteMany();
  await prisma.visit.deleteMany();
  await prisma.patient.deleteMany();
  await prisma.doctorProfile.deleteMany();

  // Create doctor profile
  const doctor = await prisma.doctorProfile.create({
    data: {
      fullName: 'Иванов Иван Иванович',
      specialization: 'Кардиолог',
      licenseNumber: 'LIC-778899',
      experienceYears: 12,
      phone: '+7 (999) 123-45-67',
      email: 'ivanov.i@mediconnect.ru',
      password: 'Doctor123',
      hospitalName: 'Городская клиническая больница',
      hospitalNumber: '12',
    },
  });

  // Create patients
  const patient1 = await prisma.patient.create({
    data: {
      fullName: 'Петров Петр Петрович',
      birthDate: '1985-04-12',
      gender: 'Мужской',
      passportSeries: '4501',
      passportNumber: '123456',
      email: 'petrov.p@mediconnect.ru',
      password: 'Patient123',
    },
  });

  const patient2 = await prisma.patient.create({
    data: {
      fullName: 'Сидорова Анна Сергеевна',
      birthDate: '1990-09-03',
      gender: 'Женский',
      passportSeries: '4512',
      passportNumber: '654321',
      email: 'sidorova.a@mediconnect.ru',
      password: 'Patient123',
    },
  });

  const patient3 = await prisma.patient.create({
    data: {
      fullName: 'Кузнецов Алексей Андреевич',
      birthDate: '1978-01-22',
      gender: 'Мужской',
      passportSeries: '4000',
      passportNumber: '998877',
      email: 'kuznetsov.a@mediconnect.ru',
      password: 'Patient123',
    },
  });

  // Create visits
  const visit1 = await prisma.visit.create({
    data: {
      patientId: patient1.id,
      visitNumber: 'V-101-202503-1001',
      visitDate: '2025-03-15',
      hospitalName: 'Городская клиническая больница',
      hospitalNumber: '12',
      complaints: 'Одышка при нагрузке, периодические боли в груди.',
      diagnosis: 'Ишемическая болезнь сердца (под вопросом).',
      recommendations: 'ЭКГ, анализы крови, ограничить интенсивные нагрузки.',
      prescription: {
        create: {
          medicationName: 'Аторвастатин',
          dosage: '10 мг 1 раз/сут',
          prescribedAt: '2025-03-15',
        },
      },
    },
  });

  const visit2 = await prisma.visit.create({
    data: {
      patientId: patient1.id,
      visitNumber: 'V-101-202404-1002',
      visitDate: '2024-04-10',
      hospitalName: 'Областная клиническая больница',
      hospitalNumber: '3',
      complaints: 'Повышенное давление, слабость.',
      diagnosis: 'Гипертоническая болезнь I степени.',
      recommendations: 'Контроль АД, диета с ограничением соли.',
    },
  });

  await prisma.visit.create({
    data: {
      patientId: patient2.id,
      visitNumber: 'V-102-202405-2001',
      visitDate: '2024-05-02',
      hospitalName: 'Многопрофильный медицинский центр',
      hospitalNumber: '7',
      complaints: 'Головные боли, снижение работоспособности.',
      diagnosis: 'Мигрень.',
      recommendations: 'Сон, водный режим, обезболивающее по требованию.',
    },
  });

  // Create lab results
  await prisma.labResult.create({
    data: {
      patientId: patient1.id,
      name: 'Общий анализ крови',
      value: 'В пределах нормы',
      date: await daysAgo(45),
    },
  });

  await prisma.labResult.create({
    data: {
      patientId: patient1.id,
      name: 'Глюкоза (венозная кровь)',
      value: '5.2 ммоль/л',
      date: await daysAgo(68),
    },
  });

  await prisma.labResult.create({
    data: {
      patientId: patient2.id,
      name: 'Биохимический анализ крови',
      value: 'Незначительные отклонения АЛТ',
      date: await daysAgo(120),
    },
  });

  await prisma.labResult.create({
    data: {
      patientId: patient2.id,
      name: 'ТТГ (тиреотропный гормон)',
      value: '2.1 мкМЕ/мл',
      date: await daysAgo(59),
    },
  });

  await prisma.labResult.create({
    data: {
      patientId: patient3.id,
      name: 'Липидный профиль',
      value: 'Общий холестерин: 5.8 ммоль/л',
      date: await daysAgo(102),
    },
  });

  await prisma.labResult.create({
    data: {
      patientId: patient3.id,
      name: 'Креатинин',
      value: '97 мкмоль/л',
      date: await daysAgo(47),
    },
  });

  console.log('✓ Database seeded successfully');
  console.log(`- Doctor: ${doctor.fullName}`);
  console.log(`- Patients: 3 created`);
  console.log(`- Visits: 3 created`);
  console.log(`- Lab Results: 6 created`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });

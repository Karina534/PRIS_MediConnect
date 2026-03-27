import type { CreateVisitDto, DoctorProfile, Patient, Prescription, Visit } from '../types/domain';
import type { LabResult } from '../services/labResultService';

export let doctorProfile: DoctorProfile = {
  id: 1,
  fullName: 'Иванов Иван Иванович',
  specialization: 'Кардиолог',
  licenseNumber: 'LIC-778899',
  experienceYears: 12,
  phone: '+7 (999) 123-45-67',
  email: 'ivanov.i@mediconnect.ru',
  hospital: {
    name: 'Городская клиническая больница',
    number: '12',
  },
};

export let patients: Patient[] = [
  {
    id: 101,
    fullName: 'Петров Петр Петрович',
    birthDate: '1985-04-12',
    gender: 'Мужской',
    passport: { series: '4501', number: '123456' },
  },
  {
    id: 102,
    fullName: 'Сидорова Анна Сергеевна',
    birthDate: '1990-09-03',
    gender: 'Женский',
    passport: { series: '4512', number: '654321' },
  },
  {
    id: 103,
    fullName: 'Кузнецов Алексей Андреевич',
    birthDate: '1978-01-22',
    gender: 'Мужской',
    passport: { series: '4000', number: '998877' },
  },
];

const prescription = (p: Omit<Prescription, 'prescribedAt'> & { prescribedAt: string }): Prescription => p;

function daysAgo(days: number): string {
  const date = new Date();
  date.setDate(date.getDate() - days);
  return date.toISOString().slice(0, 10);
}

export let visits: Visit[] = [
  {
    id: 1,
    patientId: 101,
    visitNumber: 'V-101-202503-1001',
    visitDate: '2025-03-15',
    hospital: {
      name: 'Городская клиническая больница',
      number: '12',
    },
    complaints: 'Одышка при нагрузке, периодические боли в груди.',
    diagnosis: 'Ишемическая болезнь сердца (под вопросом).',
    recommendations: 'ЭКГ, анализы крови, ограничить интенсивные нагрузки.',
    prescription: prescription({
      medicationName: 'Аторвастатин',
      dosage: '10 мг 1 раз/сут',
      prescribedAt: '2025-03-15',
    }),
  },
  {
    id: 2,
    patientId: 101,
    visitNumber: 'V-101-202404-1002',
    visitDate: '2024-04-10',
    hospital: {
      name: 'Областная клиническая больница',
      number: '3',
    },
    complaints: 'Повышенное давление, слабость.',
    diagnosis: 'Гипертоническая болезнь I степени.',
    recommendations: 'Контроль АД, диета с ограничением соли.',
  },
  {
    id: 3,
    patientId: 102,
    visitNumber: 'V-102-202405-2001',
    visitDate: '2024-05-02',
    hospital: {
      name: 'Многопрофильный медицинский центр',
      number: '7',
    },
    complaints: 'Головные боли, снижение работоспособности.',
    diagnosis: 'Мигрень.',
    recommendations: 'Сон, водный режим, обезболивающее по требованию.',
  },
];

let nextVisitId = Math.max(...visits.map((v) => v.id)) + 1;

export let labResults: LabResult[] = [
  {
    id: 1,
    patientId: 101,
    name: 'Общий анализ крови',
    value: 'В пределах нормы',
    date: daysAgo(45),
  },
  {
    id: 2,
    patientId: 101,
    name: 'Глюкоза (венозная кровь)',
    value: '5.2 ммоль/л',
    date: daysAgo(68),
  },
  {
    id: 3,
    patientId: 102,
    name: 'Биохимический анализ крови',
    value: 'Незначительные отклонения АЛТ',
    date: daysAgo(120),
  },
  {
    id: 4,
    patientId: 102,
    name: 'ТТГ (тиреотропный гормон)',
    value: '2.1 мкМЕ/мл',
    date: daysAgo(59),
  },
  {
    id: 5,
    patientId: 103,
    name: 'Липидный профиль',
    value: 'Общий холестерин: 5.8 ммоль/л',
    date: daysAgo(102),
  },
  {
    id: 6,
    patientId: 103,
    name: 'Креатинин',
    value: '97 мкмоль/л',
    date: daysAgo(47),
  },
];

export function createVisitForPatient(patientId: number, dto: CreateVisitDto): Visit {
  const newVisit: Visit = {
    id: nextVisitId++,
    patientId,
    visitNumber: dto.visitNumber,
    visitDate: dto.visitDate,
    hospital: dto.hospital ?? doctorProfile.hospital,
    complaints: dto.complaints,
    diagnosis: dto.diagnosis,
    recommendations: dto.recommendations,
    prescription: dto.prescription,
    document: dto.document,
  };

  visits = [...visits, newVisit];
  return newVisit;
}


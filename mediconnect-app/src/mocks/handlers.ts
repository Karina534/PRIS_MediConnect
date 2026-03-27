import { http, HttpResponse } from 'msw';
import { createVisitForPatient, doctorProfile, labResults, patients, visits } from './store';

function normalize(value: string): string {
  return value.toLowerCase().replace(/\s+/g, '').trim();
}

function matchesPatient(patient: typeof patients[number], query: string): boolean {
  const prepared = normalize(query);
  if (!prepared) return true;

  const fullName = normalize(patient.fullName);
  const passportValue = normalize(`${patient.passport.series}${patient.passport.number}`);
  return fullName.includes(prepared) || passportValue.includes(prepared);
}

export const handlers = [
  http.get('/doctor/profile', () => {
    return HttpResponse.json(doctorProfile, { status: 200 });
  }),

  http.put('/doctor/profile', async ({ request }) => {
    const body = (await request.json()) as typeof doctorProfile;
    Object.assign(doctorProfile, body);
    return HttpResponse.json(doctorProfile, { status: 200 });
  }),

  http.get('/patients', ({ request }) => {
    const url = new URL(request.url);
    const search = url.searchParams.get('search') ?? '';
    const result = patients.filter((p) => matchesPatient(p, search));
    return HttpResponse.json(result, { status: 200 });
  }),

  http.get('/patients/:id', ({ params }) => {
    const id = Number(params.id);
    const patient = patients.find((p) => p.id === id);
    if (!patient) {
      return HttpResponse.json({ message: 'Пациент не найден' }, { status: 404 });
    }
    return HttpResponse.json(patient, { status: 200 });
  }),

  http.get('/patients/:id/visits', ({ params }) => {
    const id = Number(params.id);
    const patientVisits = visits
      .filter((v) => v.patientId === id)
      .sort((a, b) => new Date(a.visitDate).getTime() - new Date(b.visitDate).getTime());
    return HttpResponse.json(patientVisits, { status: 200 });
  }),

  http.post('/patients/:id/visits', async ({ params, request }) => {
    const id = Number(params.id);
    const body = (await request.json()) as Parameters<typeof createVisitForPatient>[1];
    if (!patients.some((p) => p.id === id)) {
      return HttpResponse.json({ message: 'Пациент не найден' }, { status: 404 });
    }
    const created = createVisitForPatient(id, body);
    return HttpResponse.json(created, { status: 201 });
  }),

  http.get('/patients/:id/lab-results', async ({ params, request }) => {
    const id = Number(params.id);
    const url = new URL(request.url);
    const period = url.searchParams.get('period');

    // Простая mock-имитация фильтра по периоду: возвращаем только за последний год.
    const oneYearAgo = new Date();
    oneYearAgo.setFullYear(oneYearAgo.getFullYear() - 1);

    const resultsForPatient = labResults.filter((r) => {
      if (r.patientId !== id) return false;
      if (period !== 'last-year') return true;
      const d = new Date(r.date);
      return d >= oneYearAgo;
    });

    // Имитируем сетевую задержку.
    await new Promise((resolve) => setTimeout(resolve, 600));

    return HttpResponse.json(resultsForPatient, { status: 200 });
  }),
];


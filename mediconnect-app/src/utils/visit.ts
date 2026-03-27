export function generateVisitNumber(patientId: number): string {
  const now = new Date();
  const dateChunk = `${now.getFullYear()}${String(now.getMonth() + 1).padStart(2, '0')}${String(
    now.getDate(),
  ).padStart(2, '0')}`;
  const randomChunk = Math.floor(1000 + Math.random() * 9000);
  return `V-${patientId}-${dateChunk}-${randomChunk}`;
}

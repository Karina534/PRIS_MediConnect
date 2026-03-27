export function formatDate(dateString: string): string {
  const date = new Date(dateString);
  if (Number.isNaN(date.getTime())) {
    return dateString;
  }

  return new Intl.DateTimeFormat('ru-RU').format(date);
}

export function getTodayDateInput(): string {
  return new Date().toISOString().split('T')[0];
}

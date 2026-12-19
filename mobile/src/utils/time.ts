const TIME_PATTERN = /^([01]\d|2[0-3]):[0-5]\d$/;

export function isValidTime(value: string): boolean {
  return TIME_PATTERN.test(value);
}

export function formatTime12(value: string): string {
  const [hourText, minuteText] = value.split(':');
  const hour = Number(hourText);
  const minute = Number(minuteText);
  const period = hour >= 12 ? 'PM' : 'AM';
  const displayHour = hour % 12 === 0 ? 12 : hour % 12;

  return `${displayHour}:${String(minute).padStart(2, '0')} ${period}`;
}

export function shiftTime(value: string, deltaMinutes: number): string {
  const [hourText, minuteText] = value.split(':');
  const total =
    (Number(hourText) * 60 + Number(minuteText) + deltaMinutes + 1440) %
    1440;
  const hour = Math.floor(total / 60);
  const minute = total % 60;

  return `${String(hour).padStart(2, '0')}:${String(minute).padStart(2, '0')}`;
}

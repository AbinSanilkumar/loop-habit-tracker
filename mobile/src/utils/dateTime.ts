import { formatTime12 } from './time';

export { toDateKey } from './calendar';

export function getGreeting(date: Date = new Date()): string {
  const hour = date.getHours();

  if (hour < 12) {
    return 'Good morning';
  }

  if (hour < 18) {
    return 'Good afternoon';
  }

  return 'Good evening';
}

export function getTaskTimeLabel(dueTime: string | null): string | null {
  return dueTime ? formatTime12(dueTime) : null;
}

export function getProgressMessage(percent: number, total: number): string {
  if (total === 0) {
    return "A fresh page. Add a task to start today's loop.";
  }

  if (percent >= 100) {
    return "All done — you're on a roll!";
  }

  if (percent >= 75) {
    return 'So close! Finish strong.';
  }

  if (percent >= 50) {
    return 'Halfway there. Keep the loop going.';
  }

  if (percent > 0) {
    return 'Nice start. One small step at a time.';
  }

  return 'Ready when you are. Pick one task to begin.';
}

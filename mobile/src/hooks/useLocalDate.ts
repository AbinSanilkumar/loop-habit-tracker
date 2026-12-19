import { useEffect, useState } from 'react';
import { AppState } from 'react-native';

import { getNextLocalDayStart } from '../utils/calendar';

const MIDNIGHT_BUFFER_MS = 1000;

function getRefreshDelay(now: Date): number {
  const nextDay = getNextLocalDayStart(now);

  return Math.max(
    MIDNIGHT_BUFFER_MS,
    nextDay.getTime() - now.getTime() + MIDNIGHT_BUFFER_MS
  );
}

export function useLocalDate(): Date {
  const [now, setNow] = useState(() => new Date());

  useEffect(() => {
    let timeout: ReturnType<typeof setTimeout> | null = null;

    const schedule = () => {
      if (timeout) {
        clearTimeout(timeout);
      }

      const current = new Date();

      timeout = setTimeout(() => {
        setNow(new Date());
        schedule();
      }, getRefreshDelay(current));
    };

    const subscription = AppState.addEventListener('change', (state) => {
      if (state === 'active') {
        setNow(new Date());
        schedule();
        return;
      }

      if (timeout) {
        clearTimeout(timeout);
        timeout = null;
      }
    });

    schedule();

    return () => {
      subscription.remove();

      if (timeout) {
        clearTimeout(timeout);
      }
    };
  }, []);

  return now;
}

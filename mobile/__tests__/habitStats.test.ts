import type { Habit } from '../src/storage/habitStorage';
import { toDateKey } from '../src/utils/calendar';
import {
  getHabitCurrentStreak,
  getHabitDayStreak,
} from '../src/utils/habitStats';

const TODAY = new Date(2026, 0, 10, 12);
const CREATED_AT = new Date(2026, 0, 1, 9).toISOString();

function dayKey(day: number): string {
  return toDateKey(new Date(2026, 0, day));
}

function makeHabit(overrides: Partial<Habit> = {}): Habit {
  return {
    id: 'habit-1',
    title: 'Read',
    description: '',
    frequency: 'daily',
    weekdays: [],
    reminderTime: null,
    category: null,
    icon: 'reading',
    completions: [],
    createdAt: CREATED_AT,
    ...overrides,
  };
}

describe('habit streaks', () => {
  it('counts consecutive completed days through today', () => {
    const habit = makeHabit({
      completions: [dayKey(8), dayKey(9), dayKey(10)],
    });

    expect(getHabitCurrentStreak(habit, TODAY)).toBe(3);
  });

  it('keeps the prior streak when today is not checked in yet', () => {
    const habit = makeHabit({
      completions: [dayKey(8), dayKey(9)],
    });

    expect(getHabitCurrentStreak(habit, TODAY)).toBe(2);
  });

  it('only counts scheduled days for weekly habits', () => {
    const habit = makeHabit({
      frequency: 'weekly',
      weekdays: [1, 3, 5],
      completions: [dayKey(5), dayKey(7), dayKey(9)],
    });

    expect(getHabitCurrentStreak(habit, TODAY)).toBe(3);
  });

  it('breaks at the first missed scheduled day', () => {
    const habit = makeHabit({
      frequency: 'weekly',
      weekdays: [1, 3, 5],
      completions: [dayKey(5), dayKey(9)],
    });

    expect(getHabitCurrentStreak(habit, TODAY)).toBe(1);
  });

  it('returns the longest current streak across habits', () => {
    const short = makeHabit({
      id: 'short',
      completions: [dayKey(10)],
    });
    const long = makeHabit({
      id: 'long',
      completions: [dayKey(8), dayKey(9), dayKey(10)],
    });

    expect(getHabitDayStreak([short, long], TODAY)).toBe(3);
  });

  it('ignores habits created after the reference day', () => {
    const habit = makeHabit({
      createdAt: new Date(2026, 0, 11, 9).toISOString(),
      completions: [dayKey(10)],
    });

    expect(getHabitCurrentStreak(habit, TODAY)).toBe(0);
  });
});

import React from 'react';

import { BookOpenIcon, DumbbellIcon } from '../components/GoalIcons';
import { BedIcon, WaterDropIcon } from '../components/HabitIcons';
import type { HabitIconKey } from '../storage/habitStorage';

export type HabitIconOption = {
  id: HabitIconKey;
  title: string;
  Icon: React.ComponentType<{ size: number }>;
};

export const HABIT_CATEGORY_OPTIONS = [
  'Health',
  'Wellness',
  'Learning',
  'Productivity',
] as const;

export const HABIT_ICON_OPTIONS: HabitIconOption[] = [
  {
    id: 'fitness',
    title: 'Workout',
    Icon: DumbbellIcon,
  },
  {
    id: 'water',
    title: 'Water',
    Icon: WaterDropIcon,
  },
  {
    id: 'reading',
    title: 'Reading',
    Icon: BookOpenIcon,
  },
  {
    id: 'sleep',
    title: 'Sleep',
    Icon: BedIcon,
  },
];

export function getHabitIconOption(id: HabitIconKey): HabitIconOption {
  return (
    HABIT_ICON_OPTIONS.find((option) => option.id === id) ??
    HABIT_ICON_OPTIONS[0]
  );
}

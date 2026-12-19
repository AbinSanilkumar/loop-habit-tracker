import React from 'react';

import {
  BookOpenIcon,
  DumbbellIcon,
  LaptopIcon,
  SparklesIcon,
  SproutIcon,
  TrendingUpIcon,
} from '../components/GoalIcons';
import { GoalId } from '../storage/onboardingStorage';

export type GoalCategory = {
  id: GoalId;
  title: string;
  shortTitle: string;
  subtitle: string;
  Icon: React.ComponentType<{ size: number }>;
};

export const GOAL_CATEGORIES: GoalCategory[] = [
  {
    id: 'study',
    title: 'Study & Learning',
    shortTitle: 'Study',
    subtitle: 'Learn something new every day.',
    Icon: BookOpenIcon,
  },
  {
    id: 'fitness',
    title: 'Fitness & Health',
    shortTitle: 'Fitness',
    subtitle: 'Build a healthier lifestyle.',
    Icon: DumbbellIcon,
  },
  {
    id: 'career',
    title: 'Career & Projects',
    shortTitle: 'Career',
    subtitle: 'Grow your career and skills.',
    Icon: LaptopIcon,
  },
  {
    id: 'growth',
    title: 'Personal Growth',
    shortTitle: 'Growth',
    subtitle: 'Become a better version of yourself.',
    Icon: SproutIcon,
  },
  {
    id: 'productivity',
    title: 'Productivity',
    shortTitle: 'Productivity',
    subtitle: 'Make better use of your time.',
    Icon: TrendingUpIcon,
  },
  {
    id: 'other',
    title: 'Other',
    shortTitle: 'Other',
    subtitle: 'Create your own path.',
    Icon: SparklesIcon,
  },
];

export function getGoalCategory(id: GoalId): GoalCategory {
  return (
    GOAL_CATEGORIES.find((category) => category.id === id) ??
    GOAL_CATEGORIES[GOAL_CATEGORIES.length - 1]
  );
}

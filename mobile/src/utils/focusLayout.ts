import type { FocusId } from '../storage/onboardingStorage';

export type HomeSectionId = 'tasks' | 'goals' | 'habits';
export type HomeStatId = 'streak' | 'goals' | 'week';

export type HomeFocusLayout = {
  sections: HomeSectionId[];
  stats: HomeStatId[];
};

const DEFAULT_LAYOUT: HomeFocusLayout = {
  sections: ['tasks', 'goals', 'habits'],
  stats: ['streak', 'goals', 'week'],
};

export function getHomeFocusLayout(
  focus: readonly FocusId[]
): HomeFocusLayout {
  const primary = focus[0] ?? null;

  if (primary === 'goals') {
    return {
      sections: ['goals', 'tasks', 'habits'],
      stats: ['goals', 'streak', 'week'],
    };
  }

  if (primary === 'habits') {
    return {
      sections: ['habits', 'tasks', 'goals'],
      stats: ['streak', 'week', 'goals'],
    };
  }

  if (primary === 'todo') {
    return {
      sections: ['tasks', 'goals', 'habits'],
      stats: ['week', 'streak', 'goals'],
    };
  }

  return {
    sections: [...DEFAULT_LAYOUT.sections],
    stats: [...DEFAULT_LAYOUT.stats],
  };
}

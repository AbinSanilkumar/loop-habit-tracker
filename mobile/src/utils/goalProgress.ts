export type GoalProgressMethod = 'manual' | 'milestones';

export type GoalStatus = 'active' | 'completed';

export type GoalMilestone = {
  id: string;
  title: string;
  completed: boolean;
};

export function clampProgress(value: number): number {
  if (!Number.isFinite(value)) {
    return 0;
  }

  return Math.min(100, Math.max(0, Math.round(value)));
}

export function calculateMilestoneProgress(
  milestones: GoalMilestone[]
): number {
  if (milestones.length === 0) {
    return 0;
  }

  const completed = milestones.filter(
    (milestone) => milestone.completed
  ).length;

  if (completed === milestones.length) {
    return 100;
  }

  return Math.min(
    99,
    Math.round((completed / milestones.length) * 100)
  );
}

export function getGoalStatus(progress: number): GoalStatus {
  return progress >= 100 ? 'completed' : 'active';
}

export function resolveGoalProgress(
  progressMethod: GoalProgressMethod,
  progress: number,
  milestones: GoalMilestone[]
): {
  progress: number;
  milestones: GoalMilestone[];
  status: GoalStatus;
} {
  const normalizedMilestones =
    progressMethod === 'milestones'
      ? milestones
          .map((milestone) => ({
            ...milestone,
            title: milestone.title.trim(),
          }))
          .filter((milestone) => milestone.title.length > 0)
      : [];

  const normalizedProgress =
    progressMethod === 'milestones'
      ? calculateMilestoneProgress(normalizedMilestones)
      : clampProgress(progress);

  return {
    progress: normalizedProgress,
    milestones: normalizedMilestones,
    status: getGoalStatus(normalizedProgress),
  };
}

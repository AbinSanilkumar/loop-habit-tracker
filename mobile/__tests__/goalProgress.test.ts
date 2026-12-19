import {
  calculateMilestoneProgress,
  clampProgress,
  getGoalStatus,
  resolveGoalProgress,
} from '../src/utils/goalProgress';
import type { GoalMilestone } from '../src/utils/goalProgress';

function milestone(
  id: string,
  title: string,
  completed: boolean
): GoalMilestone {
  return { id, title, completed };
}

describe('goal progress', () => {
  it('clamps manual progress to a rounded 0-100 range', () => {
    expect(clampProgress(-10)).toBe(0);
    expect(clampProgress(42.4)).toBe(42);
    expect(clampProgress(42.5)).toBe(43);
    expect(clampProgress(140)).toBe(100);
    expect(clampProgress(Number.NaN)).toBe(0);
  });

  it('keeps partial milestone progress below completion', () => {
    expect(
      calculateMilestoneProgress([
        milestone('1', 'One', true),
        milestone('2', 'Two', false),
      ])
    ).toBe(50);
    expect(
      calculateMilestoneProgress([
        milestone('1', 'One', true),
        milestone('2', 'Two', true),
        milestone('3', 'Three', false),
      ])
    ).toBe(67);
  });

  it('returns 0 for no milestones and 100 when all are complete', () => {
    expect(calculateMilestoneProgress([])).toBe(0);
    expect(
      calculateMilestoneProgress([
        milestone('1', 'One', true),
        milestone('2', 'Two', true),
      ])
    ).toBe(100);
  });

  it('handles a single incomplete milestone without marking it complete', () => {
    expect(
      calculateMilestoneProgress([milestone('1', 'One', false)])
    ).toBe(0);
  });

  it('marks goals complete only at 100 percent', () => {
    expect(getGoalStatus(0)).toBe('active');
    expect(getGoalStatus(99)).toBe('active');
    expect(getGoalStatus(100)).toBe('completed');
    expect(getGoalStatus(120)).toBe('completed');
  });

  it('resolves and trims milestone titles', () => {
    const result = resolveGoalProgress(
      'milestones',
      10,
      [
        milestone('1', '  Ship release  ', true),
        milestone('2', '   ', true),
        milestone('3', 'Write notes', false),
      ]
    );

    expect(result.milestones).toEqual([
      milestone('1', 'Ship release', true),
      milestone('3', 'Write notes', false),
    ]);
    expect(result.progress).toBe(50);
    expect(result.status).toBe('active');
  });

  it('ignores stale milestones for manual progress', () => {
    const result = resolveGoalProgress('manual', 72.6, [
      milestone('1', 'Done', true),
    ]);

    expect(result).toEqual({
      progress: 73,
      milestones: [],
      status: 'active',
    });
  });
});

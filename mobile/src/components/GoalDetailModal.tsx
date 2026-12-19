import React, { useState } from 'react';
import {
  Alert,
  Pressable,
  ScrollView,
  Text,
  TextInput,
  View,
} from 'react-native';

import BottomSheetModal from './BottomSheetModal';
import { CheckBadge } from './FocusIcons';
import PrimaryButton from './PrimaryButton';
import { getGoalCategory } from '../data/goals';
import { Goal } from '../storage/dashboardStorage';
import { Colors } from '../theme/colors';
import { createThemedStyles } from '../theme/themedStyles';
import { clampProgress } from '../utils/goalProgress';

type Props = {
  goal: Goal;
  onClose: () => void;
  onEdit: (goal: Goal) => void;
  onDelete: (goalId: string) => void;
  onUpdateProgress: (goalId: string, progress: number) => void;
  onToggleMilestone: (goalId: string, milestoneId: string) => void;
};

function formatCreatedAt(value: string): string {
  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return '';
  }

  return date.toLocaleDateString(undefined, {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

export default function GoalDetailModal({
  goal,
  onClose,
  onEdit,
  onDelete,
  onUpdateProgress,
  onToggleMilestone,
}: Props) {
  const category = getGoalCategory(goal.category);
  const Icon = category.Icon;
  const createdLabel = formatCreatedAt(goal.createdAt);
  const milestoneMethod = goal.progressMethod === 'milestones';
  const completed = goal.status === 'completed';
  const completedMilestones = goal.milestones.filter(
    (milestone) => milestone.completed
  ).length;
  const [manualInput, setManualInput] = useState(String(goal.progress));
  const currentManualProgress = clampProgress(Number(manualInput) || 0);

  const updateManualProgress = (value: number) => {
    const next = clampProgress(value);
    setManualInput(String(next));
    onUpdateProgress(goal.id, next);
  };

  const handleManualInput = (value: string) => {
    const digits = value.replace(/[^0-9]/g, '').slice(0, 3);

    if (!digits) {
      setManualInput('');
      return;
    }

    const next = clampProgress(Number(digits));
    setManualInput(String(next));
    onUpdateProgress(goal.id, next);
  };

  const commitManualInput = () => {
    const next = clampProgress(Number(manualInput) || 0);
    setManualInput(String(next));
    onUpdateProgress(goal.id, next);
  };

  const confirmDelete = () => {
    Alert.alert(
      'Delete goal?',
      'This goal will be removed from your list.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: () => onDelete(goal.id),
        },
      ]
    );
  };

  return (
    <BottomSheetModal visible onClose={onClose}>
      <ScrollView
        style={styles.scroll}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.headingRow}>
          <View style={styles.iconWrap}>
            <Icon size={34} />
          </View>

          <View style={styles.headingCopy}>
            <Text style={styles.title}>{goal.title}</Text>
            <View style={styles.metaRow}>
              <Text style={styles.category}>{category.title}</Text>
              <View
                style={[
                  styles.statusBadge,
                  completed
                    ? styles.statusCompleted
                    : styles.statusActive,
                ]}
              >
                <Text
                  style={[
                    styles.statusText,
                    completed
                      ? styles.statusTextCompleted
                      : styles.statusTextActive,
                  ]}
                >
                  {completed ? 'Completed' : 'In Progress'}
                </Text>
              </View>
            </View>
          </View>

          <Text style={styles.percent}>{goal.progress}%</Text>
        </View>

        <View style={styles.progressBlock}>
          <View style={styles.progressHeader}>
            <Text style={styles.progressLabel}>
              {milestoneMethod ? 'Milestone progress' : 'Manual progress'}
            </Text>
            <Text style={styles.progressValue}>{goal.progress}%</Text>
          </View>

          <View
            style={styles.track}
            accessibilityRole="progressbar"
            accessibilityLabel={`${goal.title} progress`}
            accessibilityValue={{
              min: 0,
              max: 100,
              now: goal.progress,
            }}
          >
            {goal.progress > 0 ? (
              <View
                style={[
                  styles.fill,
                  { width: `${goal.progress}%` },
                ]}
              />
            ) : null}
          </View>

          {milestoneMethod ? (
            <Text style={styles.milestoneSummary}>
              {completedMilestones} of {goal.milestones.length}{' '}
              milestones complete
            </Text>
          ) : (
            <View style={styles.manualRow}>
              <Text style={styles.stepperHint}>
                Type a percentage or adjust below.
              </Text>

              <View style={styles.manualControls}>
                <View style={styles.manualInputWrap}>
                  <TextInput
                    value={manualInput}
                    onChangeText={handleManualInput}
                    onBlur={commitManualInput}
                    keyboardType="number-pad"
                    maxLength={3}
                    selectTextOnFocus
                    accessibilityLabel="Goal progress percentage"
                    underlineColorAndroid="transparent"
                    style={styles.manualInput}
                  />
                  <Text style={styles.manualUnit}>%</Text>
                </View>

                <View style={styles.stepper}>
                  <Pressable
                    onPress={() =>
                      updateManualProgress(currentManualProgress - 10)
                    }
                    disabled={currentManualProgress === 0}
                    accessibilityRole="button"
                    accessibilityLabel="Decrease goal progress"
                    accessibilityState={{
                      disabled: currentManualProgress === 0,
                    }}
                    hitSlop={6}
                    style={({ pressed }) => [
                      styles.stepButton,
                      currentManualProgress === 0 &&
                        styles.stepButtonDisabled,
                      pressed && styles.pressed,
                    ]}
                  >
                    <Text style={styles.stepButtonText}>−</Text>
                  </Pressable>

                  <Pressable
                    onPress={() =>
                      updateManualProgress(currentManualProgress + 10)
                    }
                    disabled={currentManualProgress === 100}
                    accessibilityRole="button"
                    accessibilityLabel="Increase goal progress"
                    accessibilityState={{
                      disabled: currentManualProgress === 100,
                    }}
                    hitSlop={6}
                    style={({ pressed }) => [
                      styles.stepButton,
                      currentManualProgress === 100 &&
                        styles.stepButtonDisabled,
                      pressed && styles.pressed,
                    ]}
                  >
                    <Text style={styles.stepButtonText}>+</Text>
                  </Pressable>
                </View>
              </View>
            </View>
          )}
        </View>

        {milestoneMethod ? (
          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionLabel}>Milestones</Text>
              <Text style={styles.milestoneCount}>
                {completedMilestones}/{goal.milestones.length}
              </Text>
            </View>

            {goal.milestones.length === 0 ? (
              <Text style={styles.emptyMilestones}>
                Add milestones from Edit goal to track progress.
              </Text>
            ) : (
              goal.milestones.map((milestone, index) => (
                <Pressable
                  key={milestone.id}
                  onPress={() =>
                    onToggleMilestone(goal.id, milestone.id)
                  }
                  accessibilityRole="checkbox"
                  accessibilityState={{
                    checked: milestone.completed,
                  }}
                  accessibilityLabel={`${milestone.title}, ${
                    milestone.completed ? 'completed' : 'not completed'
                  }`}
                  style={({ pressed }) => [
                    styles.milestoneRow,
                    index > 0 && styles.milestoneDivider,
                    pressed && styles.milestoneRowPressed,
                  ]}
                >
                  {milestone.completed ? (
                    <CheckBadge size={23} />
                  ) : (
                    <View style={styles.milestoneCheckEmpty} />
                  )}

                  <Text
                    style={[
                      styles.milestoneTitle,
                      milestone.completed && styles.milestoneDone,
                    ]}
                  >
                    {milestone.title}
                  </Text>
                </Pressable>
              ))
            )}
          </View>
        ) : null}

        {goal.description ? (
          <View style={styles.section}>
            <Text style={styles.sectionLabel}>Description</Text>
            <Text style={styles.description}>{goal.description}</Text>
          </View>
        ) : null}

        {createdLabel ? (
          <View style={styles.section}>
            <Text style={styles.sectionLabel}>Created</Text>
            <Text style={styles.created}>{createdLabel}</Text>
          </View>
        ) : null}

        <PrimaryButton
          label="Edit goal"
          onPress={() => onEdit(goal)}
          height={50}
          fontSize={16}
          showArrow={false}
          accessibilityLabel="Edit goal"
          style={styles.editButton}
        />

        <Pressable
          onPress={confirmDelete}
          accessibilityRole="button"
          accessibilityLabel="Delete goal"
          style={({ pressed }) => [
            styles.deleteButton,
            pressed && styles.pressed,
          ]}
        >
          <Text style={styles.deleteText}>Delete goal</Text>
        </Pressable>

        <Pressable
          onPress={onClose}
          accessibilityRole="button"
          accessibilityLabel="Close goal details"
          hitSlop={8}
          style={({ pressed }) => [
            styles.cancel,
            pressed && styles.pressed,
          ]}
        >
          <Text style={styles.cancelText}>Close</Text>
        </Pressable>
      </ScrollView>
    </BottomSheetModal>
  );
}

const styles = createThemedStyles({
  scroll: {
    flexShrink: 1,
  },
  headingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  iconWrap: {
    width: 46,
    height: 46,
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
  },
  headingCopy: {
    flex: 1,
    minWidth: 0,
  },
  title: {
    color: Colors.ink,
    fontSize: 20,
    fontWeight: '800',
    letterSpacing: -0.3,
  },
  metaRow: {
    marginTop: 3,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  category: {
    color: Colors.textMuted,
    fontSize: 12,
    fontWeight: '600',
  },
  statusBadge: {
    borderRadius: 7,
    paddingHorizontal: 6,
    paddingVertical: 2,
  },
  statusCompleted: {
    backgroundColor: Colors.secondary,
  },
  statusActive: {
    borderWidth: 1,
    borderColor: Colors.border,
    backgroundColor: Colors.dashboardStat,
  },
  statusText: {
    fontSize: 9.5,
    fontWeight: '800',
  },
  statusTextCompleted: {
    color: Colors.navy,
  },
  statusTextActive: {
    color: Colors.textMuted,
  },
  percent: {
    color: Colors.primaryDark,
    fontSize: 19,
    fontWeight: '800',
  },
  progressBlock: {
    marginTop: 17,
    borderRadius: 16,
    borderWidth: 1.5,
    borderColor: Colors.border,
    backgroundColor: Colors.dashboardStat,
    paddingHorizontal: 13,
    paddingVertical: 12,
  },
  progressHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  progressLabel: {
    color: Colors.navy,
    fontSize: 13,
    fontWeight: '800',
  },
  progressValue: {
    color: Colors.navy,
    fontSize: 13,
    fontWeight: '800',
  },
  track: {
    height: 9,
    marginTop: 8,
    overflow: 'hidden',
    borderRadius: 5,
    backgroundColor: Colors.dashboardRingTrack,
  },
  fill: {
    height: '100%',
    borderRadius: 5,
    backgroundColor: Colors.dashboardProgressFill,
  },
  milestoneSummary: {
    marginTop: 9,
    color: Colors.textMuted,
    fontSize: 11.5,
    fontWeight: '600',
  },
  manualRow: {
    marginTop: 10,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  stepperHint: {
    flexShrink: 1,
    color: Colors.textMuted,
    fontSize: 11.5,
    fontWeight: '600',
  },
  manualControls: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  manualInputWrap: {
    height: 32,
    minWidth: 54,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 16,
    borderWidth: 1.5,
    borderColor: Colors.primary,
    backgroundColor: Colors.background,
    paddingHorizontal: 7,
  },
  manualInput: {
    minWidth: 26,
    padding: 0,
    color: Colors.navy,
    fontSize: 14,
    fontWeight: '800',
    textAlign: 'center',
  },
  manualUnit: {
    marginLeft: 1,
    color: Colors.navy,
    fontSize: 12,
    fontWeight: '800',
  },
  stepper: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  stepButton: {
    width: 32,
    height: 32,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 16,
    borderWidth: 1.5,
    borderColor: Colors.primary,
    backgroundColor: Colors.background,
  },
  stepButtonDisabled: {
    opacity: 0.35,
  },
  stepButtonText: {
    color: Colors.primaryDark,
    fontSize: 18,
    fontWeight: '700',
    lineHeight: 21,
  },
  section: {
    marginTop: 15,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  sectionLabel: {
    color: Colors.navy,
    fontSize: 12.5,
    fontWeight: '800',
  },
  milestoneCount: {
    color: Colors.primaryDark,
    fontSize: 12,
    fontWeight: '800',
  },
  emptyMilestones: {
    marginTop: 6,
    color: Colors.textMuted,
    fontSize: 12.5,
    fontWeight: '600',
  },
  milestoneRow: {
    minHeight: 38,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 9,
    paddingVertical: 8,
  },
  milestoneDivider: {
    borderTopWidth: 1,
    borderTopColor: Colors.dashboardDivider,
  },
  milestoneRowPressed: {
    opacity: 0.7,
  },
  milestoneCheckEmpty: {
    width: 22,
    height: 22,
    borderRadius: 11,
    borderWidth: 1.8,
    borderColor: Colors.primary,
  },
  milestoneTitle: {
    flex: 1,
    color: Colors.ink,
    fontSize: 13,
    fontWeight: '600',
  },
  milestoneDone: {
    color: Colors.textMuted,
    textDecorationLine: 'line-through',
  },
  description: {
    marginTop: 4,
    color: Colors.textMuted,
    fontSize: 13.5,
    lineHeight: 20,
  },
  created: {
    marginTop: 4,
    color: Colors.textMuted,
    fontSize: 13,
    fontWeight: '600',
  },
  editButton: {
    marginTop: 19,
    width: '100%',
  },
  deleteButton: {
    alignSelf: 'center',
    marginTop: 12,
    paddingVertical: 5,
  },
  deleteText: {
    color: Colors.error,
    fontSize: 13,
    fontWeight: '800',
  },
  cancel: {
    alignSelf: 'center',
    marginTop: 4,
    paddingVertical: 4,
  },
  cancelText: {
    color: Colors.textMuted,
    fontSize: 13,
    fontWeight: '700',
  },
  pressed: {
    opacity: 0.75,
  },
});

import React, { useCallback, useRef, useState } from 'react';
import {
  Keyboard,
  Pressable,
  ScrollView,
  Text,
  TextInput,
  View,
} from 'react-native';

import BottomSheetModal from './BottomSheetModal';
import { CheckBadge } from './FocusIcons';
import PrimaryButton from './PrimaryButton';
import { GOAL_CATEGORIES } from '../data/goals';
import {
  Goal,
  GoalDraft,
  GoalMilestone,
  GoalProgressMethod,
} from '../storage/dashboardStorage';
import { GoalId } from '../storage/onboardingStorage';
import { makeId } from '../storage/storageUtils';
import { Colors } from '../theme/colors';
import { createThemedStyles } from '../theme/themedStyles';
import {
  calculateMilestoneProgress,
  clampProgress,
} from '../utils/goalProgress';

type Props = {
  defaultCategory: GoalId;
  goal?: Goal | null;
  onClose: () => void;
  onSubmit: (draft: GoalDraft) => void;
};

export default function GoalFormModal({
  defaultCategory,
  goal = null,
  onClose,
  onSubmit,
}: Props) {
  const editing = Boolean(goal);
  const [title, setTitle] = useState(goal?.title ?? '');
  const [category, setCategory] = useState<GoalId>(
    goal?.category ?? defaultCategory
  );
  const [description, setDescription] = useState(goal?.description ?? '');
  const [progressMethod, setProgressMethod] =
    useState<GoalProgressMethod>(goal?.progressMethod ?? 'manual');
  const [progress, setProgress] = useState(goal?.progress ?? 0);
  const [progressInput, setProgressInput] = useState(
    String(goal?.progress ?? 0)
  );
  const [milestones, setMilestones] = useState<GoalMilestone[]>(
    goal?.milestones ?? []
  );
  const [milestoneDraft, setMilestoneDraft] = useState('');
  const [error, setError] = useState(false);
  const inputRef = useRef<React.ComponentRef<typeof TextInput> | null>(null);

  const validMilestones = milestones.filter(
    (milestone) => milestone.title.trim().length > 0
  );
  const milestoneProgress = calculateMilestoneProgress(validMilestones);
  const completedMilestones = validMilestones.filter(
    (milestone) => milestone.completed
  ).length;

  const handleChange = useCallback(
    (value: string) => {
      setTitle(value);

      if (error && value.trim().length > 0) {
        setError(false);
      }
    },
    [error]
  );

  const setManualProgress = useCallback((value: number) => {
    const next = clampProgress(value);
    setProgress(next);
    setProgressInput(String(next));
  }, []);

  const handleProgressInput = useCallback((value: string) => {
    const digits = value.replace(/[^0-9]/g, '').slice(0, 3);

    if (!digits) {
      setProgressInput('');
      setProgress(0);
      return;
    }

    const next = clampProgress(Number(digits));
    setProgress(next);
    setProgressInput(String(next));
  }, []);

  const handleProgressBlur = useCallback(() => {
    const next = clampProgress(Number(progressInput) || 0);
    setProgress(next);
    setProgressInput(String(next));
  }, [progressInput]);

  const handleMethodChange = (nextMethod: GoalProgressMethod) => {
    if (nextMethod === progressMethod) {
      return;
    }

    if (nextMethod === 'manual') {
      setManualProgress(milestoneProgress);
    }

    setProgressMethod(nextMethod);
  };

  const addMilestone = useCallback(() => {
    const trimmed = milestoneDraft.trim();

    if (!trimmed) {
      return;
    }

    setMilestones((current) => [
      ...current,
      {
        id: makeId('milestone'),
        title: trimmed,
        completed: false,
      },
    ]);
    setMilestoneDraft('');
  }, [milestoneDraft]);

  const updateMilestoneTitle = useCallback(
    (milestoneId: string, value: string) => {
      setMilestones((current) =>
        current.map((milestone) =>
          milestone.id === milestoneId
            ? { ...milestone, title: value }
            : milestone
        )
      );
    },
    []
  );

  const toggleMilestone = useCallback((milestoneId: string) => {
    setMilestones((current) =>
      current.map((milestone) =>
        milestone.id === milestoneId
          ? { ...milestone, completed: !milestone.completed }
          : milestone
      )
    );
  }, []);

  const removeMilestone = useCallback((milestoneId: string) => {
    setMilestones((current) =>
      current.filter((milestone) => milestone.id !== milestoneId)
    );
  }, []);

  const handleSubmit = useCallback(() => {
    const trimmed = title.trim();

    if (!trimmed) {
      setError(true);
      inputRef.current?.focus();
      return;
    }

    const cleanMilestones =
      progressMethod === 'milestones'
        ? milestones
            .map((milestone) => ({
              ...milestone,
              title: milestone.title.trim(),
            }))
            .filter((milestone) => milestone.title.length > 0)
        : [];
    const finalProgress =
      progressMethod === 'milestones'
        ? calculateMilestoneProgress(cleanMilestones)
        : clampProgress(progress);

    Keyboard.dismiss();
    onSubmit({
      title: trimmed,
      category,
      description: description.trim(),
      progressMethod,
      milestones: cleanMilestones,
      progress: finalProgress,
    });
  }, [
    category,
    description,
    milestones,
    onSubmit,
    progress,
    progressMethod,
    title,
  ]);

  return (
    <BottomSheetModal visible onClose={onClose}>
      <ScrollView
        style={styles.scroll}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <Text style={styles.title}>
          {editing ? 'Edit goal' : 'New goal'}
        </Text>
        <Text style={styles.subtitle}>
          {editing
            ? 'Update the details of this goal.'
            : 'What are you working toward?'}
        </Text>

        <Text style={styles.label}>Goal name</Text>
        <TextInput
          ref={inputRef}
          value={title}
          onChangeText={handleChange}
          placeholder="e.g. Read 12 books this year"
          placeholderTextColor={Colors.muted}
          autoCapitalize="sentences"
          autoCorrect
          autoFocus={!editing}
          maxLength={60}
          returnKeyType="next"
          underlineColorAndroid="transparent"
          accessibilityLabel="Goal name"
          style={[
            styles.input,
            { borderColor: error ? Colors.error : Colors.primary },
          ]}
        />
        {error ? (
          <Text accessibilityLiveRegion="polite" style={styles.error}>
            Give your goal a name first.
          </Text>
        ) : null}

        <Text style={styles.categoryLabel}>Category</Text>
        <View style={styles.grid}>
          {GOAL_CATEGORIES.map((option) => {
            const selected = option.id === category;
            const Icon = option.Icon;

            return (
              <Pressable
                key={option.id}
                onPress={() => setCategory(option.id)}
                accessibilityRole="radio"
                accessibilityState={{ selected }}
                accessibilityLabel={option.title}
                style={({ pressed }) => [
                  styles.category,
                  selected && styles.categorySelected,
                  pressed && styles.pressed,
                ]}
              >
                <Icon size={24} />
                <Text
                  numberOfLines={1}
                  style={[
                    styles.categoryText,
                    selected && styles.categoryTextSelected,
                  ]}
                >
                  {option.shortTitle}
                </Text>
              </Pressable>
            );
          })}
        </View>

        <Text style={styles.label}>Description (optional)</Text>
        <TextInput
          value={description}
          onChangeText={setDescription}
          placeholder="Add a note about what this goal means to you."
          placeholderTextColor={Colors.muted}
          autoCapitalize="sentences"
          autoCorrect
          multiline
          maxLength={180}
          textAlignVertical="top"
          underlineColorAndroid="transparent"
          accessibilityLabel="Goal description"
          style={[styles.input, styles.description]}
        />

        <Text style={styles.label}>Progress method</Text>
        <View style={styles.methodRow}>
          {(
            [
              {
                id: 'manual',
                title: 'Manual',
                helper: 'Set a percentage',
              },
              {
                id: 'milestones',
                title: 'Milestones',
                helper: 'Check off steps',
              },
            ] as const
          ).map((option) => {
            const selected = progressMethod === option.id;

            return (
              <Pressable
                key={option.id}
                onPress={() => handleMethodChange(option.id)}
                accessibilityRole="radio"
                accessibilityState={{ selected }}
                accessibilityLabel={`${option.title} progress`}
                style={({ pressed }) => [
                  styles.method,
                  selected && styles.methodSelected,
                  pressed && styles.pressed,
                ]}
              >
                <Text
                  style={[
                    styles.methodTitle,
                    selected && styles.methodTitleSelected,
                  ]}
                >
                  {option.title}
                </Text>
                <Text
                  numberOfLines={1}
                  style={[
                    styles.methodHelper,
                    selected && styles.methodHelperSelected,
                  ]}
                >
                  {option.helper}
                </Text>
              </Pressable>
            );
          })}
        </View>

        {progressMethod === 'manual' ? (
          <>
            <View style={styles.progressRow}>
              <View style={styles.progressCopy}>
                <Text style={styles.progressLabel}>
                  {editing ? 'Manual progress' : 'Starting progress'}
                </Text>
                <Text style={styles.progressHelper}>
                  Type a percentage or use the stepper.
                </Text>
              </View>

              <View style={styles.progressStepper}>
                <Pressable
                  onPress={() => setManualProgress(progress - 10)}
                  accessibilityRole="button"
                  accessibilityLabel="Decrease progress"
                  hitSlop={6}
                  style={({ pressed }) => [
                    styles.progressButton,
                    pressed && styles.pressed,
                  ]}
                >
                  <Text style={styles.progressButtonText}>−</Text>
                </Pressable>

                <View style={styles.progressInputWrap}>
                  <TextInput
                    value={progressInput}
                    onChangeText={handleProgressInput}
                    onBlur={handleProgressBlur}
                    keyboardType="number-pad"
                    maxLength={3}
                    selectTextOnFocus
                    accessibilityLabel="Goal progress percentage"
                    underlineColorAndroid="transparent"
                    style={styles.progressInput}
                  />
                  <Text style={styles.progressUnit}>%</Text>
                </View>

                <Pressable
                  onPress={() => setManualProgress(progress + 10)}
                  accessibilityRole="button"
                  accessibilityLabel="Increase progress"
                  hitSlop={6}
                  style={({ pressed }) => [
                    styles.progressButton,
                    pressed && styles.pressed,
                  ]}
                >
                  <Text style={styles.progressButtonText}>+</Text>
                </Pressable>
              </View>
            </View>
            <Text style={styles.progressNote}>
              Progress stays between 0% and 100%.
            </Text>
          </>
        ) : (
          <View style={styles.milestonesBlock}>
            <View style={styles.milestonesHeader}>
              <View style={styles.progressCopy}>
                <Text style={styles.progressLabel}>Milestones</Text>
                <Text style={styles.progressHelper}>
                  Progress is calculated from completed steps.
                </Text>
              </View>

              <Text style={styles.milestoneCount}>
                {completedMilestones}/{validMilestones.length}
              </Text>
            </View>

            {milestones.map((milestone) => (
              <View key={milestone.id} style={styles.milestoneRow}>
                <Pressable
                  onPress={() => toggleMilestone(milestone.id)}
                  accessibilityRole="checkbox"
                  accessibilityState={{ checked: milestone.completed }}
                  accessibilityLabel={`${milestone.title} complete`}
                  style={styles.milestoneCheck}
                >
                  {milestone.completed ? (
                    <CheckBadge size={22} />
                  ) : (
                    <View style={styles.milestoneCheckEmpty} />
                  )}
                </Pressable>

                <TextInput
                  value={milestone.title}
                  onChangeText={(value) =>
                    updateMilestoneTitle(milestone.id, value)
                  }
                  placeholder="Milestone"
                  placeholderTextColor={Colors.muted}
                  maxLength={80}
                  underlineColorAndroid="transparent"
                  accessibilityLabel="Milestone title"
                  style={styles.milestoneInput}
                />

                <Pressable
                  onPress={() => removeMilestone(milestone.id)}
                  accessibilityRole="button"
                  accessibilityLabel={`Remove ${milestone.title}`}
                  style={({ pressed }) => [
                    styles.removeMilestone,
                    pressed && styles.pressed,
                  ]}
                >
                  <Text style={styles.removeMilestoneText}>×</Text>
                </Pressable>
              </View>
            ))}

            {milestones.length === 0 ? (
              <Text style={styles.milestoneEmpty}>
                No milestones yet. Add the first step below.
              </Text>
            ) : null}

            <View style={styles.milestoneAddRow}>
              <TextInput
                value={milestoneDraft}
                onChangeText={setMilestoneDraft}
                onSubmitEditing={addMilestone}
                placeholder="Add a milestone"
                placeholderTextColor={Colors.muted}
                maxLength={80}
                returnKeyType="done"
                underlineColorAndroid="transparent"
                accessibilityLabel="New milestone"
                style={[styles.input, styles.milestoneDraftInput]}
              />
              <Pressable
                onPress={addMilestone}
                disabled={!milestoneDraft.trim()}
                accessibilityRole="button"
                accessibilityLabel="Add milestone"
                accessibilityState={{
                  disabled: !milestoneDraft.trim(),
                }}
                style={({ pressed }) => [
                  styles.addMilestone,
                  !milestoneDraft.trim() && styles.addMilestoneDisabled,
                  pressed && styles.pressed,
                ]}
              >
                <Text style={styles.addMilestoneText}>+</Text>
              </Pressable>
            </View>

            <View style={styles.calculatedRow}>
              <Text style={styles.progressNote}>Calculated progress</Text>
              <Text style={styles.calculatedValue}>
                {milestoneProgress}%
              </Text>
            </View>
          </View>
        )}

        <PrimaryButton
          label={editing ? 'Save changes' : 'Create goal'}
          onPress={handleSubmit}
          height={50}
          fontSize={16}
          showArrow={false}
          accessibilityLabel={editing ? 'Save goal changes' : 'Create goal'}
          style={styles.submit}
        />

        <Pressable
          onPress={onClose}
          accessibilityRole="button"
          accessibilityLabel={
            editing ? 'Cancel editing goal' : 'Cancel creating goal'
          }
          hitSlop={8}
          style={({ pressed }) => [
            styles.cancel,
            pressed && styles.pressed,
          ]}
        >
          <Text style={styles.cancelText}>Cancel</Text>
        </Pressable>
      </ScrollView>
    </BottomSheetModal>
  );
}

const styles = createThemedStyles({
  scroll: {
    flexShrink: 1,
  },
  title: {
    color: Colors.ink,
    fontSize: 21,
    fontWeight: '800',
    letterSpacing: -0.3,
  },
  subtitle: {
    marginTop: 2,
    color: Colors.primaryDark,
    fontFamily: 'KalamBold',
    fontSize: 14,
    fontStyle: 'italic',
  },
  label: {
    marginTop: 18,
    marginBottom: 7,
    color: Colors.navy,
    fontSize: 13,
    fontWeight: '700',
  },
  input: {
    height: 50,
    borderRadius: 14,
    borderWidth: 1.5,
    paddingHorizontal: 14,
    backgroundColor: Colors.background,
    color: Colors.ink,
    fontSize: 15,
    fontWeight: '600',
  },
  description: {
    height: 76,
    paddingTop: 12,
    paddingBottom: 12,
    lineHeight: 20,
  },
  error: {
    marginTop: 6,
    color: Colors.error,
    fontSize: 12.5,
    fontWeight: '600',
  },
  categoryLabel: {
    marginTop: 17,
    marginBottom: 8,
    color: Colors.navy,
    fontSize: 13,
    fontWeight: '700',
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    rowGap: 8,
  },
  category: {
    width: '48.5%',
    height: 50,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
    borderRadius: 14,
    borderWidth: 1.5,
    borderColor: Colors.border,
    backgroundColor: Colors.card,
    paddingHorizontal: 10,
  },
  categorySelected: {
    borderColor: Colors.primaryDark,
    backgroundColor: Colors.cardFillSelected,
  },
  categoryText: {
    flexShrink: 1,
    color: Colors.textMuted,
    fontSize: 12,
    fontWeight: '600',
  },
  categoryTextSelected: {
    color: Colors.navy,
    fontWeight: '800',
  },
  progressRow: {
    marginTop: 15,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
  },
  progressCopy: {
    flexShrink: 1,
  },
  progressLabel: {
    color: Colors.navy,
    fontSize: 13,
    fontWeight: '700',
  },
  progressHelper: {
    marginTop: 2,
    color: Colors.textMuted,
    fontSize: 11.5,
  },
  progressStepper: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 9,
  },
  progressButton: {
    width: 32,
    height: 32,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 16,
    borderWidth: 1.5,
    borderColor: Colors.primary,
    backgroundColor: Colors.background,
  },
  progressButtonText: {
    color: Colors.primaryDark,
    fontSize: 18,
    fontWeight: '700',
    lineHeight: 21,
  },
  methodRow: {
    flexDirection: 'row',
    gap: 8,
  },
  method: {
    flex: 1,
    minHeight: 55,
    justifyContent: 'center',
    borderRadius: 14,
    borderWidth: 1.5,
    borderColor: Colors.border,
    backgroundColor: Colors.card,
    paddingHorizontal: 11,
    paddingVertical: 8,
  },
  methodSelected: {
    borderColor: Colors.primaryDark,
    backgroundColor: Colors.cardFillSelected,
  },
  methodTitle: {
    color: Colors.textMuted,
    fontSize: 13,
    fontWeight: '800',
  },
  methodTitleSelected: {
    color: Colors.navy,
  },
  methodHelper: {
    marginTop: 2,
    color: Colors.muted,
    fontSize: 10.5,
    fontWeight: '600',
  },
  methodHelperSelected: {
    color: Colors.primaryDark,
  },
  progressInputWrap: {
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
  progressInput: {
    minWidth: 26,
    padding: 0,
    color: Colors.navy,
    fontSize: 15,
    fontWeight: '800',
    textAlign: 'center',
  },
  progressUnit: {
    marginLeft: 1,
    color: Colors.navy,
    fontSize: 13,
    fontWeight: '800',
  },
  progressNote: {
    marginTop: 7,
    color: Colors.textMuted,
    fontSize: 11.5,
    fontWeight: '600',
  },
  milestonesBlock: {
    marginTop: 15,
  },
  milestonesHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
  },
  milestoneCount: {
    color: Colors.primaryDark,
    fontSize: 12,
    fontWeight: '800',
  },
  milestoneRow: {
    marginTop: 8,
    minHeight: 44,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
    borderRadius: 12,
    borderWidth: 1.2,
    borderColor: Colors.border,
    backgroundColor: Colors.card,
    paddingHorizontal: 8,
    paddingVertical: 0,
  },
  milestoneCheck: {
    width: 44,
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
  },
  milestoneCheckEmpty: {
    width: 21,
    height: 21,
    borderRadius: 11,
    borderWidth: 1.8,
    borderColor: Colors.primary,
  },
  milestoneInput: {
    flex: 1,
    height: 32,
    paddingHorizontal: 2,
    color: Colors.ink,
    fontSize: 13,
    fontWeight: '600',
  },
  removeMilestone: {
    width: 44,
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
  },
  removeMilestoneText: {
    color: Colors.textMuted,
    fontSize: 20,
    fontWeight: '600',
    lineHeight: 22,
  },
  milestoneEmpty: {
    marginTop: 9,
    color: Colors.textMuted,
    fontSize: 12,
    fontWeight: '600',
  },
  milestoneAddRow: {
    marginTop: 9,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  milestoneDraftInput: {
    flex: 1,
    height: 44,
    fontSize: 13.5,
  },
  addMilestone: {
    width: 44,
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 14,
    backgroundColor: Colors.primaryDark,
  },
  addMilestoneDisabled: {
    opacity: 0.4,
  },
  addMilestoneText: {
    color: '#FFFFFF',
    fontSize: 24,
    fontWeight: '600',
    lineHeight: 26,
  },
  calculatedRow: {
    marginTop: 10,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  calculatedValue: {
    color: Colors.primaryDark,
    fontSize: 13,
    fontWeight: '800',
  },
  submit: {
    marginTop: 18,
    width: '100%',
  },
  cancel: {
    alignSelf: 'center',
    marginTop: 11,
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

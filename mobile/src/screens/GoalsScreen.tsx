import React, {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import {
  Pressable,
  ScrollView,
  Text,
  View,
  useWindowDimensions,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import {
  ArrowLeftIcon,
  PlusIcon,
  TargetIcon,
} from '../components/DashboardIcons';
import EmptyStateCard from '../components/EmptyStateCard';
import GoalCard from '../components/GoalCard';
import GoalDetailModal from '../components/GoalDetailModal';
import GoalFormModal from '../components/GoalFormModal';
import GoalsScene from '../components/GoalsScene';
import {
  Goal,
  GoalDraft,
  loadGoals,
  updateGoals,
} from '../storage/dashboardStorage';
import {
  GoalId,
  loadGoalSelections,
} from '../storage/onboardingStorage';
import { makeId } from '../storage/storageUtils';
import { Colors } from '../theme/colors';
import { createThemedStyles } from '../theme/themedStyles';
import { resolveGoalProgress } from '../utils/goalProgress';
import { showStorageErrorAlert } from '../utils/storageErrors';

const clamp = (value: number, min: number, max: number) =>
  Math.min(max, Math.max(min, value));

type Props = {
  onGoHome: () => void;
};

function prepareDraft(draft: GoalDraft) {
  const resolved = resolveGoalProgress(
    draft.progressMethod,
    draft.progress,
    draft.milestones
  );

  return {
    title: draft.title.trim(),
    category: draft.category,
    description: draft.description.trim(),
    progressMethod: draft.progressMethod,
    milestones: resolved.milestones,
    progress: resolved.progress,
    status: resolved.status,
  };
}

export default function GoalsScreen({ onGoHome }: Props) {
  const { width, height } = useWindowDimensions();
  const insets = useSafeAreaInsets();

  const [goals, setGoals] = useState<Goal[]>([]);
  const [preferredGoal, setPreferredGoal] = useState<GoalId>('growth');
  const [hydrated, setHydrated] = useState(false);
  const [loadAttempt, setLoadAttempt] = useState(0);
  const [formOpen, setFormOpen] = useState(false);
  const [editingGoal, setEditingGoal] = useState<Goal | null>(null);
  const [selectedGoalId, setSelectedGoalId] = useState<string | null>(null);
  const formSavingRef = useRef(false);
  const deleteSavingRef = useRef(false);

  useEffect(() => {
    let active = true;

    Promise.all([loadGoals(), loadGoalSelections()])
      .then(([storedGoals, selectedGoals]) => {
        if (!active) {
          return;
        }

        setGoals(storedGoals);

        if (selectedGoals.length > 0) {
          setPreferredGoal(selectedGoals[0]);
        }

        setHydrated(true);
      })
      .catch((error) => {
        if (!active) {
          return;
        }

        showStorageErrorAlert('Could not load your goals', error, {
          onRetry: () => setLoadAttempt((current) => current + 1),
        });
      });

    return () => {
      active = false;
    };
  }, [loadAttempt]);

  const createGoal = useCallback((draft: GoalDraft) => {
    if (formSavingRef.current) {
      return;
    }

    const prepared = prepareDraft(draft);
    const goal: Goal = {
      id: makeId('goal'),
      ...prepared,
      createdAt: new Date().toISOString(),
    };

    const persist = async () => {
      if (formSavingRef.current) {
        return;
      }

      formSavingRef.current = true;

      try {
        const next = await updateGoals((current) =>
          current.some((item) => item.id === goal.id)
            ? current
            : [goal, ...current]
        );

        setGoals(next);
        setFormOpen(false);
        setEditingGoal(null);
      } catch (error) {
        showStorageErrorAlert('Could not create goal', error, {
          onRetry: () => {
            void persist();
          },
        });
      } finally {
        formSavingRef.current = false;
      }
    };

    void persist();
  }, []);

  const saveEditedGoal = useCallback(
    (draft: GoalDraft) => {
      if (!editingGoal || formSavingRef.current) {
        return;
      }

      const prepared = prepareDraft(draft);
      const goalId = editingGoal.id;

      const persist = async () => {
        if (formSavingRef.current) {
          return;
        }

        formSavingRef.current = true;

        try {
          const next = await updateGoals((current) =>
            current.map((goal) =>
              goal.id === goalId
                ? {
                    ...goal,
                    ...prepared,
                  }
                : goal
            )
          );

          setGoals(next);
          setFormOpen(false);
          setEditingGoal(null);
          setSelectedGoalId(goalId);
        } catch (error) {
          showStorageErrorAlert('Could not save goal', error, {
            onRetry: () => {
              void persist();
            },
          });
        } finally {
          formSavingRef.current = false;
        }
      };

      void persist();
    },
    [editingGoal]
  );

  const updateProgress = useCallback(
    (goalId: string, progress: number) => {
      const persist = async () => {
        try {
          const next = await updateGoals((current) =>
            current.map((goal) => {
              if (
                goal.id !== goalId ||
                goal.progressMethod !== 'manual'
              ) {
                return goal;
              }

              const resolved = resolveGoalProgress(
                'manual',
                progress,
                []
              );

              return {
                ...goal,
                progress: resolved.progress,
                status: resolved.status,
              };
            })
          );

          setGoals(next);
        } catch (error) {
          showStorageErrorAlert(
            'Could not update goal progress',
            error
          );
        }
      };

      void persist();
    },
    []
  );

  const toggleMilestone = useCallback(
    (goalId: string, milestoneId: string) => {
      const persist = async () => {
        try {
          const next = await updateGoals((current) =>
            current.map((goal) => {
              if (
                goal.id !== goalId ||
                goal.progressMethod !== 'milestones'
              ) {
                return goal;
              }

              const milestones = goal.milestones.map((milestone) =>
                milestone.id === milestoneId
                  ? {
                      ...milestone,
                      completed: !milestone.completed,
                    }
                  : milestone
              );
              const resolved = resolveGoalProgress(
                'milestones',
                0,
                milestones
              );

              return {
                ...goal,
                milestones: resolved.milestones,
                progress: resolved.progress,
                status: resolved.status,
              };
            })
          );

          setGoals(next);
        } catch (error) {
          showStorageErrorAlert(
            'Could not update milestone',
            error
          );
        }
      };

      void persist();
    },
    []
  );

  const deleteGoal = useCallback((goalId: string) => {
    if (deleteSavingRef.current) {
      return;
    }

    const persist = async () => {
      if (deleteSavingRef.current) {
        return;
      }

      deleteSavingRef.current = true;

      try {
        const next = await updateGoals((current) =>
          current.filter((goal) => goal.id !== goalId)
        );

        setGoals(next);
        setSelectedGoalId(null);
      } catch (error) {
        showStorageErrorAlert('Could not delete goal', error, {
          onRetry: () => {
            void persist();
          },
        });
      } finally {
        deleteSavingRef.current = false;
      }
    };

    void persist();
  }, []);

  const orderedGoals = useMemo(
    () =>
      [...goals].sort((a, b) =>
        b.createdAt.localeCompare(a.createdAt)
      ),
    [goals]
  );

  const selectedGoal = useMemo(
    () =>
      goals.find((goal) => goal.id === selectedGoalId) ?? null,
    [goals, selectedGoalId]
  );

  const openCreate = () => {
    setEditingGoal(null);
    setSelectedGoalId(null);
    setFormOpen(true);
  };

  const openEdit = (goal: Goal) => {
    setSelectedGoalId(null);
    setEditingGoal(goal);
    setFormOpen(true);
  };

  if (!hydrated) {
    return <View style={styles.loading} />;
  }

  const hPad = Math.round(clamp(width * 0.048, 16, 20));
  const contentWidth = Math.min(width - hPad * 2, 520);
  const sceneHeight = Math.round(clamp(height * 0.26, 160, 220));
  const titleSize = Math.round(clamp(width * 0.06, 20, 23));
  const addSize = Math.round(clamp(width * 0.09, 33, 37));

  return (
    <View style={styles.container}>

      <View
        pointerEvents="none"
        style={[styles.sceneLayer, { height: sceneHeight }]}
      >
        <GoalsScene width={width} height={sceneHeight} />
      </View>

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={{
          paddingHorizontal: hPad,
          paddingTop: Math.max(insets.top, 10) + 20,
          paddingBottom: 24,
        }}
        showsVerticalScrollIndicator={false}
      >
        <View style={{ width: contentWidth, alignSelf: 'center' }}>
          <View style={styles.topBar}>
            <Pressable
              onPress={onGoHome}
              accessibilityRole="button"
              accessibilityLabel="Back to Home"
              hitSlop={8}
              style={({ pressed }) => [
                styles.backButton,
                pressed && styles.pressed,
              ]}
            >
              <ArrowLeftIcon size={22} color={Colors.navy} />
            </Pressable>

            <Text style={styles.logo}>Loop</Text>

            <View style={styles.backButton} />
          </View>

          <View style={styles.headingRow}>
            <Text style={[styles.heading, { fontSize: titleSize }]}>
              My Goals
            </Text>

            <Pressable
              onPress={openCreate}
              accessibilityRole="button"
              accessibilityLabel="Add a goal"
              hitSlop={8}
              style={({ pressed }) => [
                styles.addButton,
                {
                  width: addSize,
                  height: addSize,
                  borderRadius: addSize / 2,
                },
                pressed && styles.pressed,
              ]}
            >
              <PlusIcon
                size={Math.round(addSize * 0.56)}
                color="#FFFFFF"
              />
            </Pressable>
          </View>

          <View style={styles.list}>
            {orderedGoals.length === 0 ? (
              <EmptyStateCard
                icon={<TargetIcon size={22} color={Colors.primaryDark} />}
                title="No goals yet"
                message="Create your first goal and give your loop a direction."
                onPress={openCreate}
                accessibilityLabel="Create your first goal"
                action="add"
              />
            ) : (
              orderedGoals.map((goal) => (
                <GoalCard
                  key={goal.id}
                  goal={goal}
                  onPress={() => setSelectedGoalId(goal.id)}
                />
              ))
            )}
          </View>
        </View>
      </ScrollView>

      {formOpen ? (
        <GoalFormModal
          key={editingGoal?.id ?? 'new-goal'}
          defaultCategory={preferredGoal}
          goal={editingGoal}
          onClose={() => {
            setFormOpen(false);
            setEditingGoal(null);
          }}
          onSubmit={editingGoal ? saveEditedGoal : createGoal}
        />
      ) : null}

      {selectedGoal ? (
        <GoalDetailModal
          goal={selectedGoal}
          onClose={() => setSelectedGoalId(null)}
          onEdit={openEdit}
          onDelete={deleteGoal}
          onUpdateProgress={updateProgress}
          onToggleMilestone={toggleMilestone}
        />
      ) : null}
    </View>
  );
}

const styles = createThemedStyles({
  loading: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  sceneLayer: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    zIndex: 0,
  },
  scroll: {
    flex: 1,
    backgroundColor: 'transparent',
    zIndex: 1,
  },
  topBar: {
    minHeight: 38,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  backButton: {
    width: 40,
    height: 38,
    alignItems: 'center',
    justifyContent: 'center',
  },
  logo: {
    fontFamily: 'Pacifico',
    fontSize: 28,
    color: Colors.primaryDark,
  },
  headingRow: {
    marginTop: 22,
    minHeight: 38,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  heading: {
    color: Colors.navy,
    fontWeight: '800',
    letterSpacing: -0.5,
  },
  addButton: {
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Colors.primaryDark,
  },
  list: {
    marginTop: 18,
    gap: 10,
  },
  pressed: {
    opacity: 0.72,
    transform: [{ scale: 0.96 }],
  },
});

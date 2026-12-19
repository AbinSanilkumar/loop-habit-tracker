import React, {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import {
  Alert,
  Pressable,
  ScrollView,
  Text,
  View,
  useWindowDimensions,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { expressionForAvatar } from '../components/AvatarPicker';
import type { MainTab } from '../components/BottomNavigation';
import DashboardHeader from '../components/DashboardHeader';
import DashboardLandscape from '../components/DashboardLandscape';
import EmptyStateCard from '../components/EmptyStateCard';
import GoalCard from '../components/GoalCard';
import GoalFormModal from '../components/GoalFormModal';
import HabitWeekStrip from '../components/HabitWeekStrip';
import {
  PlusIcon,
  TargetIcon,
  TaskSquareIcon,
} from '../components/DashboardIcons';
import ProgressCard from '../components/ProgressCard';
import SectionHeader from '../components/SectionHeader';
import StatsRow from '../components/StatsRow';
import TaskFormModal from '../components/TaskFormModal';
import TaskRow from '../components/TaskRow';
import {
  AvatarId,
  FocusId,
  GoalId,
  loadAvatar,
  loadFocusSelections,
  loadGoalSelections,
  loadProfileName,
} from '../storage/onboardingStorage';
import {
  Goal,
  GoalDraft,
  Task,
  loadGoals,
  loadTasks,
  updateGoals,
  updateTasks,
} from '../storage/dashboardStorage';
import type { Habit } from '../storage/habitStorage';
import { loadHabits } from '../storage/habitStorage';
import { makeId } from '../storage/storageUtils';
import { Colors } from '../theme/colors';
import { createThemedStyles } from '../theme/themedStyles';
import { useLocalDate } from '../hooks/useLocalDate';
import { getGreeting, toDateKey } from '../utils/dateTime';
import { getHomeFocusLayout } from '../utils/focusLayout';
import {
  getActiveGoalPreview,
  getActiveGoals,
} from '../utils/goalStats';
import { resolveGoalProgress } from '../utils/goalProgress';
import { getHabitDayStreak, getHabitWeekDays } from '../utils/habitStats';
import { showStorageErrorAlert } from '../utils/storageErrors';
import { getCurrentWeekTaskProgress } from '../utils/taskStats';

const clamp = (value: number, min: number, max: number) =>
  Math.min(max, Math.max(min, value));

type Props = {
  onNavigate: (tab: MainTab) => void;
  onOpenFocus: () => void;
};

function sortTasksForToday(tasks: Task[]): Task[] {
  return [...tasks].sort((a, b) => {
    if (a.completed !== b.completed) {
      return a.completed ? -1 : 1;
    }

    const aTime = a.dueTime
      ? Number(a.dueTime.replace(':', ''))
      : Number.POSITIVE_INFINITY;
    const bTime = b.dueTime
      ? Number(b.dueTime.replace(':', ''))
      : Number.POSITIVE_INFINITY;

    if (aTime !== bTime) {
      return aTime - bTime;
    }

    return a.createdAt.localeCompare(b.createdAt);
  });
}

export default function HomeScreen({
  onNavigate,
  onOpenFocus,
}: Props) {
  const { width, height } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const now = useLocalDate();

  const [name, setName] = useState('');
  const [avatar, setAvatar] = useState<AvatarId>('default');
  const [preferredGoal, setPreferredGoal] = useState<GoalId>('growth');
  const [focusSelections, setFocusSelections] = useState<FocusId[]>([]);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [goals, setGoals] = useState<Goal[]>([]);
  const [habits, setHabits] = useState<Habit[]>([]);
  const [hydrated, setHydrated] = useState(false);
  const [loadAttempt, setLoadAttempt] = useState(0);
  const [taskModalOpen, setTaskModalOpen] = useState(false);
  const [goalModalOpen, setGoalModalOpen] = useState(false);
  const taskSavingRef = useRef(false);
  const goalSavingRef = useRef(false);

  useEffect(() => {
    let active = true;

    Promise.all([
      loadProfileName(),
      loadAvatar(),
      loadGoalSelections(),
      loadFocusSelections(),
      loadTasks(),
      loadGoals(),
      loadHabits(),
    ])
      .then(
        ([
          storedName,
          storedAvatar,
          selectedGoals,
          selectedFocus,
          storedTasks,
          storedGoals,
          storedHabits,
        ]) => {
          if (!active) {
            return;
          }

          setName(storedName);
          setAvatar(storedAvatar);
          setFocusSelections(selectedFocus);

          if (selectedGoals.length > 0) {
            setPreferredGoal(selectedGoals[0]);
          }

          setTasks(storedTasks);
          setGoals(storedGoals);
          setHabits(storedHabits);
          setHydrated(true);
        }
      )
      .catch((error) => {
        if (!active) {
          return;
        }

        showStorageErrorAlert('Could not load your dashboard', error, {
          onRetry: () => setLoadAttempt((current) => current + 1),
        });
      });

    return () => {
      active = false;
    };
  }, [loadAttempt]);

  const addTask = useCallback((title: string, dueTime: string | null) => {
    if (taskSavingRef.current) {
      return;
    }

    const created = new Date();
    const task: Task = {
      id: makeId('task'),
      title,
      date: toDateKey(created),
      completed: false,
      dueTime,
      createdAt: created.toISOString(),
      completedAt: null,
    };

    const persist = async () => {
      if (taskSavingRef.current) {
        return;
      }

      taskSavingRef.current = true;

      try {
        const next = await updateTasks((current) =>
          current.some((item) => item.id === task.id)
            ? current
            : [...current, task]
        );

        setTasks(next);
        setTaskModalOpen(false);
      } catch (error) {
        showStorageErrorAlert('Could not add task', error, {
          onRetry: () => {
            void persist();
          },
        });
      } finally {
        taskSavingRef.current = false;
      }
    };

    void persist();
  }, []);

  const toggleTask = useCallback((id: string) => {
    const persist = async () => {
      try {
        const next = await updateTasks((current) =>
          current.map((task) =>
            task.id === id
              ? {
                  ...task,
                  completed: !task.completed,
                  completedAt: task.completed
                    ? null
                    : new Date().toISOString(),
                }
              : task
          )
        );

        setTasks(next);
      } catch (error) {
        showStorageErrorAlert('Could not update task', error);
      }
    };

    void persist();
  }, []);

  const addGoal = useCallback((draft: GoalDraft) => {
    if (goalSavingRef.current) {
      return;
    }

    const resolved = resolveGoalProgress(
      draft.progressMethod,
      draft.progress,
      draft.milestones
    );
    const goal: Goal = {
      id: makeId('goal'),
      title: draft.title.trim(),
      category: draft.category,
      description: draft.description.trim(),
      progressMethod: draft.progressMethod,
      milestones: resolved.milestones,
      progress: resolved.progress,
      status: resolved.status,
      createdAt: new Date().toISOString(),
    };

    const persist = async () => {
      if (goalSavingRef.current) {
        return;
      }

      goalSavingRef.current = true;

      try {
        const next = await updateGoals((current) =>
          current.some((item) => item.id === goal.id)
            ? current
            : [goal, ...current]
        );

        setGoals(next);
        setGoalModalOpen(false);
      } catch (error) {
        showStorageErrorAlert('Could not add goal', error, {
          onRetry: () => {
            void persist();
          },
        });
      } finally {
        goalSavingRef.current = false;
      }
    };

    void persist();
  }, []);

  const todayKey = toDateKey(now);
  const todaysTasks = useMemo(
    () => sortTasksForToday(tasks.filter((task) => task.date === todayKey)),
    [tasks, todayKey]
  );
  const activeGoals = useMemo(() => getActiveGoals(goals), [goals]);
  const visibleGoals = useMemo(
    () => getActiveGoalPreview(goals, 3),
    [goals]
  );
  const weekProgress = useMemo(
    () => getCurrentWeekTaskProgress(tasks, now),
    [tasks, now]
  );
  const focusLayout = useMemo(
    () => getHomeFocusLayout(focusSelections),
    [focusSelections]
  );
  const habitDays = useMemo(
    () => getHabitWeekDays(habits, now),
    [habits, now]
  );
  const includeHabits = focusSelections.includes('habits');

  if (!hydrated) {
    return <View style={styles.loading} />;
  }

  const hPad = Math.round(clamp(width * 0.048, 16, 20));
  const contentWidth = Math.min(width - hPad * 2, 520);
  const sectionGap = Math.round(clamp(height * 0.02, 16, 20));
  const progressGap = Math.round(clamp(width * 0.12, 34, 50));
  const landscapeHeight = Math.round(
    clamp(height * 0.12, 84, 100)
  );
  const sectionTitleSize = Math.round(clamp(width * 0.05, 17, 19));
  const addButtonSize = Math.round(clamp(width * 0.09, 32, 36));

  const totalToday = todaysTasks.length;
  const completedToday = todaysTasks.filter((task) => task.completed).length;
  const percent =
    totalToday === 0
      ? 0
      : Math.round((completedToday / totalToday) * 100);
  const streak = getHabitDayStreak(habits, now);
  const greeting = getGreeting(now);

  const sectionViews = {
    tasks: (
      <View key="tasks" style={{ marginTop: sectionGap }}>
        <View style={styles.sectionHeader}>
          <Text
            style={[
              styles.sectionTitle,
              { fontSize: sectionTitleSize },
            ]}
          >
            Today&apos;s Tasks
          </Text>

          <Pressable
            onPress={() => setTaskModalOpen(true)}
            accessibilityRole="button"
            accessibilityLabel="Add a task"
            hitSlop={8}
            style={({ pressed }) => [
              styles.addButton,
              {
                width: addButtonSize,
                height: addButtonSize,
                borderRadius: addButtonSize / 2,
              },
              pressed && styles.pressed,
            ]}
          >
            <PlusIcon
              size={Math.round(addButtonSize * 0.55)}
              color="#FFFFFF"
            />
          </Pressable>
        </View>

        <View style={styles.taskList}>
          {todaysTasks.length === 0 ? (
            <EmptyStateCard
              icon={
                <TaskSquareIcon
                  size={22}
                  color={Colors.primaryDark}
                />
              }
              title="No tasks today"
              message="Add a task and start checking things off."
              onPress={() => setTaskModalOpen(true)}
              accessibilityLabel="Add your first task"
              action="add"
            />
          ) : (
            todaysTasks.map((task) => (
              <TaskRow
                key={task.id}
                task={task}
                onToggle={toggleTask}
              />
            ))
          )}
        </View>
      </View>
    ),
    goals: (
      <View key="goals" style={{ marginTop: sectionGap }}>
        <SectionHeader
          title="Your Goals"
          titleSize={17}
          actionLabel="View all"
          actionAccessibilityLabel="View all goals"
          onAction={() => onNavigate('goals')}
        />

        <View style={styles.goalList}>
          {visibleGoals.length === 0 ? (
            <EmptyStateCard
              icon={<TargetIcon size={22} color={Colors.primaryDark} />}
              title={
                goals.length === 0
                  ? 'No goals yet'
                  : 'All goals completed'
              }
              message={
                goals.length === 0
                  ? 'Create your first goal and give your loop a direction.'
                  : 'Create a new goal to keep your loop going.'
              }
              onPress={() => setGoalModalOpen(true)}
              accessibilityLabel={
                goals.length === 0
                  ? 'Create your first goal'
                  : 'Create a new goal'
              }
              action="add"
            />
          ) : (
            visibleGoals.map((goal) => (
              <GoalCard key={goal.id} goal={goal} />
            ))
          )}
        </View>
      </View>
    ),
    habits: includeHabits ? (
      <View key="habits" style={{ marginTop: sectionGap }}>
        <SectionHeader
          title="Habits This Week"
          titleSize={17}
          actionLabel="View all"
          actionAccessibilityLabel="View all habits"
          onAction={() => onNavigate('habits')}
        />

        <View style={styles.habitList}>
          {habits.length === 0 ? (
            <EmptyStateCard
              icon={
                <TaskSquareIcon
                  size={22}
                  color={Colors.primaryDark}
                />
              }
              title="No habits yet"
              message="Build a routine and keep it going."
              onPress={() => onNavigate('habits')}
              accessibilityLabel="Open habits"
            />
          ) : (
            <HabitWeekStrip days={habitDays} />
          )}
        </View>
      </View>
    ) : null,
  };

  const handleBell = () => {
    Alert.alert(
      'Reminders',
      'Set a daily nudge or a reminder before a task is due from your profile settings.',
      [
        { text: 'Not now', style: 'cancel' },
        {
          text: 'Open profile',
          onPress: () => onNavigate('profile'),
        },
      ]
    );
  };

  return (
    <View style={styles.container}>

      <View
        pointerEvents="none"
        style={[styles.landscapeLayer, { height: landscapeHeight }]}
      >
        <DashboardLandscape width={width} height={landscapeHeight} />
      </View>

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={{
          paddingHorizontal: hPad,
          paddingTop: Math.max(insets.top, 10) + 6,
          paddingBottom: 24,
        }}
        showsVerticalScrollIndicator={false}
      >
        <View style={{ width: contentWidth, alignSelf: 'center' }}>
          <DashboardHeader
            name={name}
            greeting={greeting}
            onBellPress={handleBell}
            onFocusPress={onOpenFocus}
            expression={expressionForAvatar(avatar)}
          />

          <View
            style={[
              styles.progressLayer,
              { marginTop: progressGap },
            ]}
          >
            <ProgressCard
              width={contentWidth}
              percent={percent}
              completed={completedToday}
              total={totalToday}
            />
          </View>

          <View style={{ marginTop: 10 }}>
            <StatsRow
              streak={streak}
              activeGoals={activeGoals.length}
              weekCompleted={weekProgress.completed}
              weekTotal={weekProgress.total}
              weekPercent={weekProgress.percent}
              order={focusLayout.stats}
            />
          </View>

          {focusLayout.sections.map((section) => sectionViews[section])}
        </View>
      </ScrollView>

      {taskModalOpen ? (
        <TaskFormModal
          onClose={() => setTaskModalOpen(false)}
          onCreate={addTask}
        />
      ) : null}

      {goalModalOpen ? (
        <GoalFormModal
          defaultCategory={preferredGoal}
          onClose={() => setGoalModalOpen(false)}
          onSubmit={addGoal}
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
  scroll: {
    flex: 1,
    backgroundColor: 'transparent',
    zIndex: 1,
  },
  progressLayer: {
    zIndex: 2,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    minHeight: 32,
  },
  sectionTitle: {
    color: Colors.navy,
    fontWeight: '800',
    letterSpacing: -0.35,
  },
  addButton: {
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Colors.primary,
  },
  pressed: {
    opacity: 0.75,
    transform: [{ scale: 0.96 }],
  },
  taskList: {
    marginTop: 7,
  },
  goalList: {
    marginTop: 10,
    gap: 8,
  },
  habitList: {
    marginTop: 10,
  },
  landscapeLayer: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    zIndex: 0,
  },
});

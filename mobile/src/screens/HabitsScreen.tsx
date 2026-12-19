import React, {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import {
  AppState,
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
  TaskSquareIcon,
} from '../components/DashboardIcons';
import EmptyStateCard from '../components/EmptyStateCard';
import HabitCard from '../components/HabitCard';
import HabitDetailModal from '../components/HabitDetailModal';
import HabitFormModal from '../components/HabitFormModal';
import HabitWeekStrip from '../components/HabitWeekStrip';
import HabitsScene from '../components/HabitsScene';
import {
  Habit,
  HabitDraft,
  loadHabits,
  updateHabits,
} from '../storage/habitStorage';
import { makeId } from '../storage/storageUtils';
import { Colors } from '../theme/colors';
import { createThemedStyles } from '../theme/themedStyles';
import { toDateKey } from '../utils/calendar';
import {
  getHabitCurrentStreak,
  getHabitWeekDays,
  getTodayHabitProgress,
  isHabitCompletedOnDate,
  isHabitScheduledOnDate,
} from '../utils/habitStats';
import { showStorageErrorAlert } from '../utils/storageErrors';

const clamp = (value: number, min: number, max: number) =>
  Math.min(max, Math.max(min, value));

type Props = {
  onGoHome: () => void;
};

function prepareDraft(draft: HabitDraft): HabitDraft {
  return {
    title: draft.title.trim(),
    description: draft.description.trim(),
    frequency: draft.frequency,
    weekdays: draft.weekdays,
    reminderTime: draft.reminderTime,
    category: draft.category,
    icon: draft.icon,
  };
}

export default function HabitsScreen({ onGoHome }: Props) {
  const { width, height } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const [habits, setHabits] = useState<Habit[]>([]);
  const [now, setNow] = useState(() => new Date());
  const [hydrated, setHydrated] = useState(false);
  const [loadAttempt, setLoadAttempt] = useState(0);
  const [formOpen, setFormOpen] = useState(false);
  const [editingHabit, setEditingHabit] = useState<Habit | null>(null);
  const [selectedHabitId, setSelectedHabitId] = useState<string | null>(
    null
  );
  const formSavingRef = useRef(false);
  const deleteSavingRef = useRef(false);

  useEffect(() => {
    let active = true;

    loadHabits()
      .then((storedHabits) => {
        if (!active) {
          return;
        }

        setHabits(storedHabits);
        setHydrated(true);
      })
      .catch((error) => {
        if (!active) {
          return;
        }

        showStorageErrorAlert('Could not load your habits', error, {
          onRetry: () => setLoadAttempt((current) => current + 1),
        });
      });

    return () => {
      active = false;
    };
  }, [loadAttempt]);

  useEffect(() => {
    const subscription = AppState.addEventListener('change', (state) => {
      if (state === 'active') {
        setNow(new Date());
      }
    });

    return () => subscription.remove();
  }, []);

  useEffect(() => {
    const interval = setInterval(() => {
      const next = new Date();

      setNow((current) =>
        toDateKey(current) === toDateKey(next) ? current : next
      );
    }, 60000);

    return () => clearInterval(interval);
  }, []);

  const createHabit = useCallback((draft: HabitDraft) => {
    if (formSavingRef.current) {
      return;
    }

    const prepared = prepareDraft(draft);
    const habit: Habit = {
      id: makeId('habit'),
      ...prepared,
      completions: [],
      createdAt: new Date().toISOString(),
    };

    const persist = async () => {
      if (formSavingRef.current) {
        return;
      }

      formSavingRef.current = true;

      try {
        const next = await updateHabits((current) =>
          current.some((item) => item.id === habit.id)
            ? current
            : [habit, ...current]
        );

        setHabits(next);
        setFormOpen(false);
        setEditingHabit(null);
      } catch (error) {
        showStorageErrorAlert('Could not create habit', error, {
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

  const saveEditedHabit = useCallback(
    (draft: HabitDraft) => {
      if (!editingHabit || formSavingRef.current) {
        return;
      }

      const prepared = prepareDraft(draft);
      const habitId = editingHabit.id;

      const persist = async () => {
        if (formSavingRef.current) {
          return;
        }

        formSavingRef.current = true;

        try {
          const next = await updateHabits((current) =>
            current.map((habit) =>
              habit.id === habitId
                ? {
                    ...habit,
                    ...prepared,
                  }
                : habit
            )
          );

          setHabits(next);
          setFormOpen(false);
          setEditingHabit(null);
          setSelectedHabitId(habitId);
        } catch (error) {
          showStorageErrorAlert('Could not save habit', error, {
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
    [editingHabit]
  );

  const toggleToday = useCallback(
    (habitId: string) => {
      const todayKey = toDateKey(now);

      const persist = async () => {
        try {
          const next = await updateHabits((current) =>
            current.map((habit) => {
              if (
                habit.id !== habitId ||
                !isHabitScheduledOnDate(habit, now)
              ) {
                return habit;
              }

              const completed = habit.completions.includes(todayKey);

              return {
                ...habit,
                completions: completed
                  ? habit.completions.filter(
                      (date) => date !== todayKey
                    )
                  : [...habit.completions, todayKey].sort(),
              };
            })
          );

          setHabits(next);
        } catch (error) {
          showStorageErrorAlert('Could not update habit', error);
        }
      };

      void persist();
    },
    [now]
  );

  const deleteHabit = useCallback((habitId: string) => {
    if (deleteSavingRef.current) {
      return;
    }

    const persist = async () => {
      if (deleteSavingRef.current) {
        return;
      }

      deleteSavingRef.current = true;

      try {
        const next = await updateHabits((current) =>
          current.filter((habit) => habit.id !== habitId)
        );

        setHabits(next);
        setSelectedHabitId(null);
      } catch (error) {
        showStorageErrorAlert('Could not delete habit', error, {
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

  const orderedHabits = useMemo(() => {
    const scheduledToday: Habit[] = [];
    const rest: Habit[] = [];

    for (const habit of habits) {
      if (isHabitScheduledOnDate(habit, now)) {
        scheduledToday.push(habit);
      } else {
        rest.push(habit);
      }
    }

    return [...scheduledToday, ...rest];
  }, [habits, now]);

  const selectedHabit = useMemo(
    () =>
      habits.find((habit) => habit.id === selectedHabitId) ?? null,
    [habits, selectedHabitId]
  );

  const todayProgress = useMemo(
    () => getTodayHabitProgress(habits, now),
    [habits, now]
  );
  const weekDays = useMemo(
    () => getHabitWeekDays(habits, now),
    [habits, now]
  );

  const openCreate = () => {
    setEditingHabit(null);
    setSelectedHabitId(null);
    setFormOpen(true);
  };

  const openEdit = (habit: Habit) => {
    setSelectedHabitId(null);
    setEditingHabit(habit);
    setFormOpen(true);
  };

  if (!hydrated) {
    return <View style={styles.loading} />;
  }

  const hPad = Math.round(clamp(width * 0.048, 16, 20));
  const contentWidth = Math.min(width - hPad * 2, 520);
  const sceneHeight = Math.round(clamp(height * 0.15, 92, 130));
  const titleSize = Math.round(clamp(width * 0.066, 22, 25));
  const addSize = Math.round(clamp(width * 0.09, 33, 37));
  const todayLabel =
    todayProgress.scheduled === 0
      ? 'No habits scheduled today'
      : `${todayProgress.completed} of ${todayProgress.scheduled} ${
          todayProgress.scheduled === 1 ? 'habit' : 'habits'
        } complete today`;

  return (
    <View style={styles.container}>

      <View
        pointerEvents="none"
        style={[styles.sceneLayer, { height: sceneHeight }]}
      >
        <HabitsScene width={width} height={sceneHeight} />
      </View>

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={{
          paddingHorizontal: hPad,
          paddingTop: Math.max(insets.top, 10) + 20,
          paddingBottom: sceneHeight + 14,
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
              Habits
            </Text>

            <Pressable
              onPress={openCreate}
              accessibilityRole="button"
              accessibilityLabel="Add a habit"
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

          <Text style={styles.todayProgress}>{todayLabel}</Text>

          <View style={styles.weekStrip}>
            <HabitWeekStrip days={weekDays} />
          </View>

          <View style={styles.list}>
            {orderedHabits.length === 0 ? (
              <EmptyStateCard
                icon={
                  <TaskSquareIcon
                    size={22}
                    color={Colors.primaryDark}
                  />
                }
                title="No habits yet"
                message="Create your first habit and start a gentle streak."
                onPress={openCreate}
                accessibilityLabel="Create your first habit"
                action="add"
              />
            ) : (
              orderedHabits.map((habit) => {
                const scheduledToday = isHabitScheduledOnDate(
                  habit,
                  now
                );
                const completedToday = isHabitCompletedOnDate(
                  habit,
                  now
                );

                return (
                  <HabitCard
                    key={habit.id}
                    habit={habit}
                    currentStreak={getHabitCurrentStreak(habit, now)}
                    scheduledToday={scheduledToday}
                    completedToday={completedToday}
                    onOpen={() => setSelectedHabitId(habit.id)}
                    onToggle={() => toggleToday(habit.id)}
                  />
                );
              })
            )}
          </View>
        </View>
      </ScrollView>

      {formOpen ? (
        <HabitFormModal
          key={editingHabit?.id ?? 'new-habit'}
          habit={editingHabit}
          onClose={() => {
            setFormOpen(false);
            setEditingHabit(null);
          }}
          onSubmit={editingHabit ? saveEditedHabit : createHabit}
        />
      ) : null}

      {selectedHabit ? (
        <HabitDetailModal
          habit={selectedHabit}
          today={now}
          onClose={() => setSelectedHabitId(null)}
          onEdit={openEdit}
          onDelete={deleteHabit}
          onToggleToday={toggleToday}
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
  todayProgress: {
    marginTop: 3,
    color: Colors.primaryDark,
    fontFamily: 'KalamBold',
    fontSize: 13,
    fontStyle: 'italic',
  },
  weekStrip: {
    marginTop: 15,
  },
  list: {
    marginTop: 16,
    gap: 10,
  },
  pressed: {
    opacity: 0.72,
    transform: [{ scale: 0.96 }],
  },
});

import React, { useEffect, useMemo, useState } from 'react';
import {
  Pressable,
  ScrollView,
  Text,
  View,
  useWindowDimensions,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import ActivityChart from '../components/ActivityChart';
import AnalyticsStatCard from '../components/AnalyticsStatCard';
import {
  ArrowLeftIcon,
  CheckCircleIcon,
  FlameIcon,
  TargetIcon,
  TrendUpIcon,
} from '../components/DashboardIcons';
import DashboardLandscape from '../components/DashboardLandscape';
import type { Habit } from '../storage/habitStorage';
import { loadHabits } from '../storage/habitStorage';
import type { Goal, Task } from '../storage/dashboardStorage';
import { loadGoals, loadTasks } from '../storage/dashboardStorage';
import { Colors } from '../theme/colors';
import { createThemedStyles } from '../theme/themedStyles';
import { useLocalDate } from '../hooks/useLocalDate';
import {
  AnalyticsPeriod,
  buildAnalyticsSummary,
} from '../utils/analytics';
import { showStorageErrorAlert } from '../utils/storageErrors';

const clamp = (value: number, min: number, max: number) =>
  Math.min(max, Math.max(min, value));

const PERIODS: { id: AnalyticsPeriod; label: string }[] = [
  { id: 'day', label: 'Day' },
  { id: 'week', label: 'Week' },
  { id: 'month', label: 'Month' },
];

type Props = {
  onGoHome: () => void;
};

export default function OverviewScreen({ onGoHome }: Props) {
  const { width, height } = useWindowDimensions();
  const insets = useSafeAreaInsets();

  const [period, setPeriod] = useState<AnalyticsPeriod>('week');
  const [tasks, setTasks] = useState<Task[]>([]);
  const [goals, setGoals] = useState<Goal[]>([]);
  const [habits, setHabits] = useState<Habit[]>([]);
  const now = useLocalDate();
  const [hydrated, setHydrated] = useState(false);
  const [loadAttempt, setLoadAttempt] = useState(0);

  useEffect(() => {
    let active = true;

    Promise.all([loadTasks(), loadGoals(), loadHabits()])
      .then(([storedTasks, storedGoals, storedHabits]) => {
        if (!active) {
          return;
        }

        setTasks(storedTasks);
        setGoals(storedGoals);
        setHabits(storedHabits);
        setHydrated(true);
      })
      .catch((error) => {
        if (!active) {
          return;
        }

        showStorageErrorAlert('Could not load your overview', error, {
          onRetry: () => setLoadAttempt((current) => current + 1),
          onGoBack: onGoHome,
        });
      });

    return () => {
      active = false;
    };
  }, [loadAttempt, onGoHome]);

  const summary = useMemo(
    () =>
      buildAnalyticsSummary({
        tasks,
        goals,
        habits,
        period,
        now,
      }),
    [tasks, goals, habits, period, now]
  );

  if (!hydrated) {
    return <View style={styles.loading} />;
  }

  const hPad = Math.round(clamp(width * 0.048, 16, 20));
  const contentWidth = Math.min(width - hPad * 2, 520);
  const headingSize = Math.round(clamp(width * 0.066, 22, 25));
  const segmentHeight = Math.round(clamp(width * 0.102, 36, 40));
  const segmentFontSize = Math.round(clamp(width * 0.034, 11.5, 13));
  const chartHeight = Math.round(
    clamp(contentWidth * 0.58, 170, 210)
  );
  const landscapeHeight = Math.round(
    clamp(height * 0.09, 66, 84)
  );
  const gridGap = 10;
  const statWidth = (contentWidth - gridGap) / 2;

  const goalsValue = String(summary.goalCount);
  const goalsAccessibility =
    summary.goalCount === 0
      ? 'Goals progress: no goals yet'
      : `Goals progress: ${summary.goalCount} ${
          summary.goalCount === 1 ? 'goal' : 'goals'
        }`;

  const stats = [
    {
      key: 'tasks',
      label: 'Tasks Done',
      value: String(summary.tasksDone),
      icon: <CheckCircleIcon size={24} />,
      accessibilityLabel: `Tasks done: ${summary.tasksDone}`,
    },
    {
      key: 'goals',
      label: 'Goals Progress',
      value: goalsValue,
      icon: <TargetIcon size={24} color={Colors.navy} />,
      accessibilityLabel: goalsAccessibility,
    },
    {
      key: 'streak',
      label: 'Day Streak',
      value: String(summary.dayStreak),
      icon: <FlameIcon size={24} />,
      accessibilityLabel: `Day streak: ${summary.dayStreak} ${
        summary.dayStreak === 1 ? 'day' : 'days'
      }`,
    },
    {
      key: 'productive',
      label: 'Productive Days',
      value: `${summary.productiveDaysPercent}%`,
      icon: <TrendUpIcon size={24} color={Colors.navy} />,
      accessibilityLabel: `Productive days: ${summary.productiveDays} of ${summary.totalDays} elapsed days, ${summary.productiveDaysPercent} percent`,
    },
  ];

  return (
    <View style={styles.container}>

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={{
          flexGrow: 1,
          paddingHorizontal: hPad,
          paddingTop: Math.max(insets.top, 10) + 20,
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
                styles.topButton,
                pressed && styles.pressed,
              ]}
            >
              <ArrowLeftIcon size={22} color={Colors.navy} />
            </Pressable>

            <Text style={styles.logo}>Loop</Text>

            <View style={styles.topButton} />
          </View>

          <Text
            accessibilityRole="header"
            style={[styles.heading, { fontSize: headingSize }]}
          >
            Overview
          </Text>

          <View
            accessibilityRole="tablist"
            style={[
              styles.segments,
              {
                height: segmentHeight,
                borderRadius: segmentHeight / 2,
              },
            ]}
          >
            {PERIODS.map((option) => {
              const selected = option.id === period;

              return (
                <Pressable
                  key={option.id}
                  onPress={() => setPeriod(option.id)}
                  accessibilityRole="tab"
                  accessibilityState={{ selected }}
                  accessibilityLabel={`Show ${option.label.toLowerCase()} analytics`}
                  style={({ pressed }) => [
                    styles.segment,
                    {
                      borderRadius: (segmentHeight - 6) / 2,
                    },
                    selected && styles.segmentSelected,
                    pressed && styles.segmentPressed,
                  ]}
                >
                  <Text
                    style={[
                      styles.segmentText,
                      {
                        fontSize: segmentFontSize,
                        lineHeight: Math.round(segmentFontSize * 1.25),
                      },
                      selected && styles.segmentTextSelected,
                    ]}
                  >
                    {option.label}
                  </Text>
                </Pressable>
              );
            })}
          </View>

          <View style={{ marginTop: 18 }}>
            <ActivityChart
              period={period}
              points={summary.activity}
              maxActivity={summary.maxActivity}
              hasActivity={summary.hasActivity}
              height={chartHeight}
            />
          </View>

          <View style={styles.grid}>
            {stats.map((stat) => (
              <AnalyticsStatCard
                key={stat.key}
                icon={stat.icon}
                value={stat.value}
                label={stat.label}
                accessibilityLabel={stat.accessibilityLabel}
                width={statWidth}
              />
            ))}
          </View>
        </View>

        <View
          pointerEvents="none"
          style={{
            height: landscapeHeight,
            marginTop: 'auto',
            marginHorizontal: -hPad,
          }}
        >
          <DashboardLandscape width={width} height={landscapeHeight} />
        </View>
      </ScrollView>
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
  },
  topBar: {
    height: 40,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  topButton: {
    width: 40,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },
  logo: {
    fontFamily: 'Pacifico',
    fontSize: 28,
    lineHeight: 40,
    color: Colors.primaryDark,
    textAlign: 'center',
    textAlignVertical: 'center',
    includeFontPadding: false,
  },
  heading: {
    marginTop: 18,
    color: Colors.navy,
    fontWeight: '800',
    letterSpacing: -0.5,
  },
  segments: {
    marginTop: 14,
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1.4,
    borderColor: Colors.border,
    backgroundColor: Colors.background,
    padding: 3,
  },
  segment: {
    flex: 1,
    height: '100%',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 3,
  },
  segmentSelected: {
    backgroundColor: Colors.primary,
  },
  segmentPressed: {
    opacity: 0.78,
  },
  segmentText: {
    color: Colors.navy,
    fontWeight: '700',
    textAlign: 'center',
    textAlignVertical: 'center',
    includeFontPadding: false,
  },
  segmentTextSelected: {
    color: '#FFFFFF',
    fontWeight: '800',
  },
  grid: {
    marginTop: 18,
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  pressed: {
    opacity: 0.7,
  },
});

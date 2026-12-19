import React from 'react';
import { Text, View } from 'react-native';

import {
  FlameIcon,
  TargetIcon,
  TrendUpIcon,
} from './DashboardIcons';
import { Colors } from '../theme/colors';
import { createThemedStyles } from '../theme/themedStyles';
import type { HomeStatId } from '../utils/focusLayout';

const DEFAULT_ORDER: HomeStatId[] = ['streak', 'goals', 'week'];

type Stat = {
  label: string;
  value: string;
  accessibilityLabel: string;
  icon: React.ReactNode;
};

type Props = {
  streak: number;
  activeGoals: number;
  weekCompleted: number;
  weekTotal: number;
  weekPercent: number;
  order?: HomeStatId[];
};

export default function StatsRow({
  streak,
  activeGoals,
  weekCompleted,
  weekTotal,
  weekPercent,
  order = DEFAULT_ORDER,
}: Props) {
  const statById: Record<HomeStatId, Stat> = {
    streak: {
      label: 'Day Streak',
      value: String(streak),
      accessibilityLabel: `Day streak: ${streak} ${
        streak === 1 ? 'day' : 'days'
      }`,
      icon: <FlameIcon size={26} />,
    },
    goals: {
      label: 'Active Goals',
      value: String(activeGoals),
      accessibilityLabel: `Active goals: ${activeGoals}`,
      icon: <TargetIcon size={26} color={Colors.navy} />,
    },
    week: {
      label: 'This Week',
      value: `${weekPercent}%`,
      accessibilityLabel:
        weekTotal === 0
          ? 'This week so far: no tasks due yet'
          : `This week so far: ${weekCompleted} of ${weekTotal} tasks completed, ${weekPercent} percent`,
      icon: <TrendUpIcon size={26} color={Colors.navy} />,
    },
  };
  const stats = order.map((id) => statById[id]);

  return (
    <View style={styles.row}>
      {stats.map((stat) => (
        <View
          key={stat.label}
          accessible
          accessibilityLabel={stat.accessibilityLabel}
          style={styles.card}
        >
          <View style={styles.icon}>{stat.icon}</View>
          <Text style={styles.value}>{stat.value}</Text>
          <Text numberOfLines={1} style={styles.label}>
            {stat.label}
          </Text>
        </View>
      ))}
    </View>
  );
}

const styles = createThemedStyles({
  row: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 9,
  },
  card: {
    flex: 1,
    maxWidth: 112,
    aspectRatio: 1,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 18,
    borderWidth: 1.5,
    borderColor: Colors.border,
    backgroundColor: Colors.dashboardStat,
    paddingHorizontal: 5,
    paddingVertical: 8,
  },
  icon: {
    height: 27,
    alignItems: 'center',
    justifyContent: 'center',
  },
  value: {
    marginTop: 1,
    color: Colors.navy,
    fontSize: 22,
    fontWeight: '800',
    letterSpacing: -0.5,
    lineHeight: 25,
  },
  label: {
    marginTop: 3,
    color: Colors.textMuted,
    fontSize: 11.5,
    fontWeight: '600',
    letterSpacing: -0.1,
    textAlign: 'center',
  },
});

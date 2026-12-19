import React from 'react';
import { Text, View } from 'react-native';

import { TrendUpIcon } from './DashboardIcons';
import { Colors } from '../theme/colors';
import { createThemedStyles } from '../theme/themedStyles';
import type {
  ActivityPoint,
  AnalyticsPeriod,
} from '../utils/analytics';

type Props = {
  period: AnalyticsPeriod;
  points: ActivityPoint[];
  maxActivity: number;
  hasActivity: boolean;
  height: number;
};

const PERIOD_COPY: Record<
  AnalyticsPeriod,
  { title: string; message: string }
> = {
  day: {
    title: 'No activity today',
    message: 'Complete a task or check in a habit to start today\u2019s chart.',
  },
  week: {
    title: 'No activity this week',
    message: 'Complete a task or check in a habit to start your weekly chart.',
  },
  month: {
    title: 'No activity this month',
    message: 'Complete a task or check in a habit to start your monthly chart.',
  },
};

function getAxisLabels(points: ActivityPoint[]): string[] {
  if (points.length === 0) {
    return [];
  }

  const indexes = [
    0,
    Math.round((points.length - 1) * 0.25),
    Math.round((points.length - 1) * 0.5),
    Math.round((points.length - 1) * 0.75),
    points.length - 1,
  ];

  return [...new Set(indexes)].map((index) => points[index].label);
}

export default function ActivityChart({
  period,
  points,
  maxActivity,
  hasActivity,
  height,
}: Props) {
  const copy = PERIOD_COPY[period];
  const maxBarWidth = period === 'day' ? 30 : period === 'month' ? 9 : 22;
  const plotHeight = Math.max(28, height - 45);

  return (
    <View style={[styles.card, { height }]}>
      {hasActivity ? (
        <>
          <View style={styles.plot}>
            {points.map((point) => {
              const barHeight =
                point.count > 0
                  ? Math.max(
                      8,
                      Math.round((point.count / maxActivity) * plotHeight)
                    )
                  : 3;

              return (
                <View key={point.dateKey} style={styles.column}>
                  <View style={styles.barArea}>
                    <View
                      accessible
                      accessibilityLabel={point.accessibilityLabel}
                      style={[
                        styles.bar,
                        {
                          height: barHeight,
                          maxWidth: maxBarWidth,
                          backgroundColor:
                            point.count > 0
                              ? Colors.dashboardProgressTrack
                              : Colors.border,
                        },
                      ]}
                    />
                  </View>

                  {period !== 'month' ? (
                    <Text
                      style={[
                        styles.label,
                        point.isFuture && styles.labelFuture,
                      ]}
                    >
                      {point.label}
                    </Text>
                  ) : null}
                </View>
              );
            })}
          </View>

          {period === 'month' ? (
            <View style={styles.axis}>
              {getAxisLabels(points).map((label) => (
                <Text key={label} style={styles.axisLabel}>
                  {label}
                </Text>
              ))}
            </View>
          ) : null}
        </>
      ) : (
        <View style={styles.empty}>
          <TrendUpIcon size={28} color={Colors.primaryDark} />
          <Text style={styles.emptyTitle}>{copy.title}</Text>
          <Text style={styles.emptyMessage}>{copy.message}</Text>
        </View>
      )}
    </View>
  );
}

const styles = createThemedStyles({
  card: {
    overflow: 'hidden',
    borderRadius: 18,
    borderWidth: 1.4,
    borderColor: Colors.border,
    backgroundColor: Colors.background,
    paddingHorizontal: 13,
    paddingTop: 13,
    paddingBottom: 9,
  },
  plot: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'stretch',
  },
  column: {
    flex: 1,
    alignItems: 'center',
  },
  barArea: {
    flex: 1,
    width: '100%',
    alignItems: 'center',
    justifyContent: 'flex-end',
  },
  bar: {
    width: '56%',
    borderRadius: 9,
  },
  label: {
    height: 16,
    marginTop: 4,
    color: Colors.navy,
    fontSize: 10,
    fontWeight: '700',
    lineHeight: 15,
    textAlign: 'center',
  },
  labelFuture: {
    color: Colors.textMuted,
    opacity: 0.72,
  },
  axis: {
    height: 16,
    marginTop: 4,
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  axisLabel: {
    color: Colors.textMuted,
    fontSize: 9.5,
    fontWeight: '700',
    lineHeight: 15,
  },
  empty: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 18,
  },
  emptyTitle: {
    marginTop: 6,
    color: Colors.navy,
    fontSize: 14,
    fontWeight: '800',
  },
  emptyMessage: {
    marginTop: 3,
    color: Colors.textMuted,
    fontSize: 11.5,
    lineHeight: 16,
    textAlign: 'center',
  },
});

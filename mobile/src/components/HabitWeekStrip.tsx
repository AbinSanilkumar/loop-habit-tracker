import React from 'react';
import { Text, View } from 'react-native';

import { CheckBadge } from './FocusIcons';
import { Colors } from '../theme/colors';
import { createThemedStyles } from '../theme/themedStyles';
import type { HabitWeekDay } from '../utils/habitStats';

type Props = {
  days: HabitWeekDay[];
};

export default function HabitWeekStrip({ days }: Props) {
  return (
    <View style={styles.strip}>
      {days.map((day) => {
        const label = day.isFuture
          ? `${day.longLabel}, upcoming`
          : day.scheduledCount === 0
            ? `${day.longLabel}, no habits scheduled`
            : `${day.longLabel}, ${day.completedCount} of ${day.scheduledCount} habits complete`;

        return (
          <View
            key={day.dateKey}
            accessible
            accessibilityLabel={label}
            style={styles.day}
          >
            <Text style={styles.label}>{day.shortLabel}</Text>

            {day.complete ? (
              <CheckBadge size={24} />
            ) : (
              <View
                style={[
                  styles.empty,
                  day.isToday && styles.emptyToday,
                ]}
              />
            )}
          </View>
        );
      })}
    </View>
  );
}

const styles = createThemedStyles({
  strip: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderRadius: 18,
    borderWidth: 1.4,
    borderColor: Colors.border,
    backgroundColor: Colors.background,
    paddingHorizontal: 9,
    paddingVertical: 10,
  },
  day: {
    flex: 1,
    alignItems: 'center',
    gap: 7,
  },
  label: {
    color: Colors.navy,
    fontFamily: 'KalamBold',
    fontSize: 11,
    lineHeight: 14,
  },
  empty: {
    width: 24,
    height: 24,
    borderRadius: 12,
    borderWidth: 1.5,
    borderColor: Colors.dotInactive,
    backgroundColor: Colors.background,
  },
  emptyToday: {
    borderColor: Colors.primary,
  },
});

import React from 'react';
import { Text, View } from 'react-native';

import { Colors } from '../theme/colors';
import { createThemedStyles } from '../theme/themedStyles';

type Props = {
  icon: React.ReactNode;
  value: string;
  label: string;
  accessibilityLabel: string;
  width: number;
};

export default function AnalyticsStatCard({
  icon,
  value,
  label,
  accessibilityLabel,
  width,
}: Props) {
  return (
    <View
      accessible
      accessibilityLabel={accessibilityLabel}
      style={[styles.card, { width }]}
    >
      <View style={styles.icon}>{icon}</View>
      <Text style={styles.value}>{value}</Text>
      <Text numberOfLines={1} style={styles.label}>
        {label}
      </Text>
    </View>
  );
}

const styles = createThemedStyles({
  card: {
    minHeight: 104,
    borderRadius: 18,
    borderWidth: 1.4,
    borderColor: Colors.border,
    backgroundColor: Colors.background,
    paddingHorizontal: 12,
    paddingVertical: 11,
  },
  icon: {
    height: 24,
    alignItems: 'flex-start',
    justifyContent: 'center',
  },
  value: {
    marginTop: 5,
    color: Colors.navy,
    fontSize: 23,
    fontWeight: '800',
    letterSpacing: -0.5,
    lineHeight: 27,
  },
  label: {
    marginTop: 2,
    color: Colors.textMuted,
    fontSize: 11.5,
    fontWeight: '600',
    lineHeight: 15,
  },
});

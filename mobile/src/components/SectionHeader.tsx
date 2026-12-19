import React from 'react';
import { Pressable, Text, View } from 'react-native';

import { Colors } from '../theme/colors';
import { createThemedStyles } from '../theme/themedStyles';

type Props = {
  title: string;
  titleSize: number;
  actionLabel?: string;
  actionSize?: number;
  actionAccessibilityLabel?: string;
  onAction?: () => void;
  actionIcon?: React.ReactNode;
  actionIconPosition?: 'before' | 'after';
};

export default function SectionHeader({
  title,
  titleSize,
  actionLabel,
  actionSize = 13,
  actionAccessibilityLabel,
  onAction,
  actionIcon,
  actionIconPosition = 'after',
}: Props) {
  return (
    <View style={styles.row}>
      <Text style={[styles.title, { fontSize: titleSize }]}>{title}</Text>

      {actionLabel && onAction ? (
        <Pressable
          onPress={onAction}
          accessibilityRole="button"
          accessibilityLabel={actionAccessibilityLabel ?? actionLabel}
          hitSlop={10}
          style={({ pressed }) => [styles.action, pressed && styles.pressed]}
        >
          {actionIcon && actionIconPosition === 'before' ? actionIcon : null}
          <Text style={[styles.actionText, { fontSize: actionSize }]}>
            {actionLabel}
          </Text>
          {actionIcon && actionIconPosition === 'after' ? actionIcon : null}
        </Pressable>
      ) : null}
    </View>
  );
}

const styles = createThemedStyles({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  title: {
    color: Colors.ink,
    fontWeight: '700',
    letterSpacing: -0.2,
  },
  action: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    paddingVertical: 2,
  },
  actionText: {
    color: Colors.primaryDark,
    fontWeight: '700',
  },
  pressed: {
    opacity: 0.65,
  },
});

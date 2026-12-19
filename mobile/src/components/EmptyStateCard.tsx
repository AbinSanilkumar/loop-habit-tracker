import React from 'react';
import { Pressable, Text, View } from 'react-native';

import { ChevronRightIcon, PlusIcon } from './DashboardIcons';
import { Colors } from '../theme/colors';
import { createThemedStyles } from '../theme/themedStyles';

type Props = {
  icon: React.ReactNode;
  title: string;
  message: string;
  onPress: () => void;
  accessibilityLabel: string;
  action?: 'chevron' | 'add';
};

export default function EmptyStateCard({
  icon,
  title,
  message,
  onPress,
  accessibilityLabel,
  action = 'chevron',
}: Props) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      style={({ pressed }) => [styles.card, pressed && styles.pressed]}
    >
      <View style={styles.iconWrap}>{icon}</View>

      <View style={styles.copy}>
        <Text style={styles.title}>{title}</Text>
        <Text style={styles.message}>{message}</Text>
      </View>

      {action === 'add' ? (
        <View style={styles.addButton}>
          <PlusIcon size={18} color={Colors.primaryDark} />
        </View>
      ) : (
        <ChevronRightIcon size={18} color={Colors.primaryDark} />
      )}
    </Pressable>
  );
}

const styles = createThemedStyles({
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    minHeight: 78,
    borderRadius: 18,
    borderWidth: 1.5,
    borderStyle: 'dashed',
    borderColor: Colors.border,
    backgroundColor: Colors.cardFill,
    paddingHorizontal: 14,
    paddingVertical: 12,
  },
  pressed: {
    opacity: 0.78,
    transform: [{ scale: 0.995 }],
  },
  iconWrap: {
    width: 40,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 20,
    backgroundColor: 'rgba(169, 208, 234, 0.36)',
  },
  copy: {
    flex: 1,
  },
  title: {
    color: Colors.ink,
    fontSize: 14,
    fontWeight: '700',
  },
  message: {
    marginTop: 2,
    color: Colors.textMuted,
    fontSize: 12.5,
    lineHeight: 17,
  },
  addButton: {
    width: 34,
    height: 34,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 17,
    backgroundColor: 'rgba(169, 208, 234, 0.6)',
  },
});

import React from 'react';
import {
  Pressable,
  Text,
  View,
  useWindowDimensions,
} from 'react-native';

import { BellIcon } from './DashboardIcons';
import { FocusTimerIcon } from './FocusTimerIcons';
import LoopMascot, { MascotExpression } from './LoopMascot';
import { Colors } from '../theme/colors';
import { createThemedStyles } from '../theme/themedStyles';

const clamp = (value: number, min: number, max: number) =>
  Math.min(max, Math.max(min, value));

type Props = {
  name: string;
  greeting: string;
  onBellPress: () => void;
  onFocusPress?: () => void;
  expression?: MascotExpression;
};

export default function DashboardHeader({
  name,
  greeting,
  onBellPress,
  onFocusPress,
  expression = 'default',
}: Props) {
  const { width } = useWindowDimensions();
  const greetingSize = Math.round(clamp(width * 0.052, 18, 21));
  const mascotSize = Math.round(clamp(width * 0.27, 96, 110));
  const displayName = name.trim();
  const greetingLine = displayName
    ? `${greeting}, ${displayName}! 👋`
    : `${greeting}! 👋`;

  return (
    <View style={styles.root}>
      <View style={styles.topBar}>
        <Text style={styles.logo}>Loop</Text>

        <View style={styles.topActions}>
          {onFocusPress ? (
            <Pressable
              onPress={onFocusPress}
              accessibilityRole="button"
              accessibilityLabel="Open focus timer"
              hitSlop={8}
              style={({ pressed }) => [
                styles.bellButton,
                pressed && styles.pressed,
              ]}
            >
              <FocusTimerIcon size={22} color={Colors.navy} />
            </Pressable>
          ) : null}

          <Pressable
            onPress={onBellPress}
            accessibilityRole="button"
            accessibilityLabel="Notifications, coming soon"
            hitSlop={8}
            style={({ pressed }) => [
              styles.bellButton,
              pressed && styles.pressed,
            ]}
          >
            <BellIcon size={23} color={Colors.navy} />
          </Pressable>
        </View>
      </View>

      <View style={styles.greetingRow}>
        <View
          style={[
            styles.greetingCopy,
            { paddingRight: Math.round(mascotSize * 0.8) },
          ]}
        >
          <Text
            numberOfLines={1}
            style={[styles.greeting, { fontSize: greetingSize }]}
          >
            {greetingLine}
          </Text>
          <Text style={styles.subtitle}>Let&apos;s keep the momentum!</Text>
        </View>
      </View>

      <View
        pointerEvents="none"
        style={[
          styles.mascotLayer,
          {
            width: mascotSize,
            height: mascotSize,
            right: 2,
            top: 52,
          },
        ]}
      >
        <LoopMascot
          size={mascotSize}
          expression={expression}
          sparkles={false}
        />
      </View>
    </View>
  );
}

const styles = createThemedStyles({
  root: {
    position: 'relative',
  },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    minHeight: 38,
  },
  logo: {
    fontFamily: 'Pacifico',
    fontSize: 28,
    color: Colors.primaryDark,
  },
  topActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 1,
  },
  bellButton: {
    width: 38,
    height: 38,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pressed: {
    opacity: 0.65,
  },
  greetingRow: {
    marginTop: 14,
    flexDirection: 'row',
    alignItems: 'flex-end',
  },
  greetingCopy: {
    flex: 1,
  },
  greeting: {
    color: Colors.navy,
    fontWeight: '800',
    letterSpacing: -0.5,
    lineHeight: 27,
  },
  subtitle: {
    marginTop: 1,
    color: Colors.textMuted,
    fontSize: 13.5,
    fontWeight: '600',
    letterSpacing: -0.1,
  },
  mascotLayer: {
    position: 'absolute',
  },
});

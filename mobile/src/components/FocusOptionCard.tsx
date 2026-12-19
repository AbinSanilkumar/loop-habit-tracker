import React, { ReactNode, useEffect, useMemo, useRef } from 'react';
import {
  Animated,
  Pressable,
  Text,
  View,
} from 'react-native';

import { CheckBadge } from './FocusIcons';
import { Colors } from '../theme/colors';
import { createThemedStyles } from '../theme/themedStyles';

export type FocusCardMetrics = {
  height: number;
  radius: number;
  horizontalPadding: number;
  iconColumnWidth: number;
  iconGap: number;
  titleSize: number;
  subtitleSize: number;
  circleSize: number;
};

type Props = {
  title: string;
  subtitle: string;
  icon: ReactNode;
  selected: boolean;
  metrics: FocusCardMetrics;
  onPress: () => void;
  selectedBorderColor?: string;
  subtitleLines?: number;
  animateSelect?: boolean;
};

export default function FocusOptionCard({
  title,
  subtitle,
  icon,
  selected,
  metrics,
  onPress,
  selectedBorderColor = Colors.cardSelectedBorder,
  subtitleLines = 1,
  animateSelect = false,
}: Props) {
  const {
    height,
    radius,
    horizontalPadding,
    iconColumnWidth,
    iconGap,
    titleSize,
    subtitleSize,
    circleSize,
  } = metrics;

  const scale = useMemo(() => new Animated.Value(1), []);
  const mountedRef = useRef(false);

  useEffect(() => {
    if (!animateSelect) {
      return;
    }

    if (!mountedRef.current) {
      mountedRef.current = true;
      return;
    }

    Animated.sequence([
      Animated.timing(scale, {
        toValue: 1.02,
        duration: 110,
        useNativeDriver: true,
      }),
      Animated.spring(scale, {
        toValue: 1,
        friction: 4,
        tension: 140,
        useNativeDriver: true,
      }),
    ]).start();
  }, [animateSelect, scale, selected]);

  return (
    <Animated.View style={[styles.wrapper, { transform: [{ scale }] }]}>
      <Pressable
        onPress={onPress}
        accessibilityRole="checkbox"
        accessibilityState={{ checked: selected }}
        accessibilityLabel={`${title}. ${subtitle}`}
        android_ripple={{ color: 'rgba(82, 123, 154, 0.08)' }}
        style={({ pressed }) => [
          styles.card,
          {
            height,
            borderRadius: radius,
            paddingHorizontal: horizontalPadding,
            borderColor: selected ? selectedBorderColor : Colors.border,
            backgroundColor: selected
              ? Colors.cardFillSelected
              : Colors.cardFill,
          },
          pressed && styles.cardPressed,
        ]}
      >
        <View style={[styles.iconColumn, { width: iconColumnWidth }]}>
          {icon}
        </View>

        <View style={[styles.copy, { marginLeft: iconGap }]}>
          <Text
            numberOfLines={1}
            style={[
              styles.title,
              {
                fontSize: titleSize,
                lineHeight: Math.round(titleSize * 1.2),
              },
            ]}
          >
            {title}
          </Text>
          <Text
            numberOfLines={subtitleLines}
            style={[
              styles.subtitle,
              {
                fontSize: subtitleSize,
                lineHeight: Math.round(subtitleSize * 1.35),
              },
            ]}
          >
            {subtitle}
          </Text>
        </View>

        <View style={styles.check}>
          {selected ? (
            <CheckBadge size={circleSize} />
          ) : (
            <View
              style={{
                width: circleSize,
                height: circleSize,
                borderRadius: circleSize / 2,
                borderWidth: 1.6,
                borderColor: Colors.border,
              }}
            />
          )}
        </View>
      </Pressable>
    </Animated.View>
  );
}

const styles = createThemedStyles({
  wrapper: {
    width: '100%',
  },
  card: {
    width: '100%',
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1.5,
    overflow: 'hidden',
  },
  cardPressed: {
    opacity: 0.95,
    transform: [{ scale: 0.995 }],
  },
  iconColumn: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  copy: {
    flex: 1,
  },
  title: {
    fontWeight: '700',
    color: Colors.ink,
  },
  subtitle: {
    fontWeight: '400',
    color: Colors.textMuted,
  },
  check: {
    marginLeft: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
});


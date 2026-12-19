import React from 'react';
import {
  Pressable,
  StyleProp,
  Text,
  ViewStyle,
} from 'react-native';

import { Colors } from '../theme/colors';
import { createThemedStyles } from '../theme/themedStyles';

type Props = {
  label: string;
  onPress: () => void;
  height: number;
  fontSize: number;
  loading?: boolean;
  loadingLabel?: string;
  disabled?: boolean;
  showArrow?: boolean;
  accessibilityLabel?: string;
  style?: StyleProp<ViewStyle>;
};

export default function PrimaryButton({
  label,
  onPress,
  height,
  fontSize,
  loading = false,
  loadingLabel,
  disabled = false,
  showArrow = true,
  accessibilityLabel,
  style,
}: Props) {
  const inactive = disabled || loading;

  return (
    <Pressable
      onPress={onPress}
      disabled={inactive}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel ?? label}
      accessibilityState={{ disabled: inactive, busy: loading }}
      android_ripple={{ color: 'rgba(255, 255, 255, 0.18)' }}
      style={({ pressed }) => [
        styles.button,
        {
          height,
          borderRadius: height / 2,
          opacity: disabled ? 0.55 : 1,
        },
        style,
        pressed && styles.pressed,
        loading && styles.loading,
      ]}
    >
      <Text style={[styles.label, { fontSize }]}>
        {loading ? loadingLabel ?? label : label}
      </Text>
      {showArrow && !loading ? (
        <Text style={[styles.arrow, { fontSize: Math.round(fontSize * 1.15) }]}>
          →
        </Text>
      ) : null}
    </Pressable>
  );
}

const styles = createThemedStyles({
  button: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    overflow: 'hidden',
    backgroundColor: Colors.primaryDark,
    elevation: 4,
    shadowColor: Colors.navy,
    shadowOpacity: 0.24,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 3 },
  },
  pressed: {
    opacity: 0.9,
    transform: [{ scale: 0.98 }],
  },
  loading: {
    opacity: 0.75,
  },
  label: {
    color: '#FFFFFF',
    fontWeight: '700',
  },
  arrow: {
    color: '#FFFFFF',
    fontWeight: '700',
  },
});

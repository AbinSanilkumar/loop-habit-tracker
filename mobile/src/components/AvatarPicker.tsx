import React from 'react';
import { Pressable, Text, View } from 'react-native';

import LoopMascot, { MascotExpression } from './LoopMascot';
import { AvatarId } from '../storage/onboardingStorage';
import { Colors } from '../theme/colors';
import { createThemedStyles } from '../theme/themedStyles';

export const AVATAR_OPTIONS: {
  id: AvatarId;
  label: string;
  expression: MascotExpression;
}[] = [
  { id: 'default', label: 'Classic', expression: 'default' },
  { id: 'happy', label: 'Cheerful', expression: 'happy' },
  { id: 'wink', label: 'Wink', expression: 'wink' },
  { id: 'sleepy', label: 'Dreamy', expression: 'sleepy' },
];

export function expressionForAvatar(id: AvatarId): MascotExpression {
  return (
    AVATAR_OPTIONS.find((option) => option.id === id)?.expression ??
    'default'
  );
}

type Props = {
  value: AvatarId;
  onChange: (id: AvatarId) => void;
  tileSize: number;
  gap: number;
};

export default function AvatarPicker({
  value,
  onChange,
  tileSize,
  gap,
}: Props) {
  return (
    <View
      accessibilityRole="radiogroup"
      accessibilityLabel="Choose your companion"
      style={[styles.row, { gap }]}
    >
      {AVATAR_OPTIONS.map((option) => {
        const selected = option.id === value;

        return (
          <Pressable
            key={option.id}
            onPress={() => onChange(option.id)}
            accessibilityRole="radio"
            accessibilityState={{ selected }}
            accessibilityLabel={option.label}
            style={({ pressed }) => [
              styles.option,
              { width: tileSize },
              pressed && styles.pressed,
            ]}
          >
            <View
              style={[
                styles.tile,
                {
                  width: tileSize,
                  height: tileSize,
                  borderRadius: tileSize / 2,
                  borderWidth: selected ? 2.5 : 1.5,
                  borderColor: selected
                    ? Colors.primaryDark
                    : Colors.border,
                  backgroundColor: selected
                    ? Colors.cardFillSelected
                    : Colors.cardFill,
                },
              ]}
            >
              <LoopMascot
                size={tileSize * 0.92}
                expression={option.expression}
                sparkles={false}
              />
            </View>
            <Text
              numberOfLines={1}
              style={[
                styles.label,
                {
                  color: selected ? Colors.navy : Colors.textMuted,
                  fontWeight: selected ? '700' : '600',
                },
              ]}
            >
              {option.label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = createThemedStyles({
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  option: {
    alignItems: 'center',
  },
  pressed: {
    opacity: 0.85,
    transform: [{ scale: 0.97 }],
  },
  tile: {
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  label: {
    marginTop: 6,
    fontSize: 11,
  },
});

import React from 'react';
import { StyleProp, View, ViewStyle } from 'react-native';

import { Colors } from '../theme/colors';

type Props = {
  activeIndex: number;
  total?: number;
  size?: number;
  gap?: number;
  activeColor?: string;
  inactiveColor?: string;
  style?: StyleProp<ViewStyle>;
};

export default function OnboardingProgressDots({
  activeIndex,
  total = 3,
  size = 9,
  gap = 6,
  activeColor = Colors.primaryDark,
  inactiveColor = Colors.dotInactive,
  style,
}: Props) {
  return (
    <View
      accessible
      accessibilityLabel={`Step ${Math.min(activeIndex + 1, total)} of ${total}`}
      style={[
        {
          flexDirection: 'row',
          alignItems: 'center',
          justifyContent: 'center',
        },
        style,
      ]}
    >
      {Array.from({ length: total }, (_, index) => (
        <View
          key={index}
          style={{
            width: size,
            height: size,
            borderRadius: size / 2,
            marginHorizontal: gap / 2,
            backgroundColor:
              index === activeIndex ? activeColor : inactiveColor,
          }}
        />
      ))}
    </View>
  );
}

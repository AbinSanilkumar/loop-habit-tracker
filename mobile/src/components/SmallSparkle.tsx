import React from 'react';
import { StyleProp, View, ViewStyle } from 'react-native';
import Svg, { Path } from 'react-native-svg';

import { Colors } from '../theme/colors';

type Props = {
  size?: number;
  color?: string;
  style?: StyleProp<ViewStyle>;
};

export default function SmallSparkle({
  size = 14,
  color = Colors.star,
  style,
}: Props) {
  return (
    <View
      pointerEvents="none"
      style={[{ width: size, height: size }, style]}
    >
      <Svg width={size} height={size} viewBox="0 0 24 24">
        <Path
          d="M 12 1 C 13.6 8 16 10.4 23 12 C 16 13.6 13.6 16 12 23 C 10.4 16 8 13.6 1 12 C 8 10.4 10.4 8 12 1 Z"
          fill={color}
        />
      </Svg>
    </View>
  );
}

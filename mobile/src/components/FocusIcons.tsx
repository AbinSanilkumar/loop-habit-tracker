import React from 'react';
import Svg, { Circle, Path, Rect } from 'react-native-svg';

import { Colors } from '../theme/colors';

type IconProps = {
  size: number;
};

export function GoalsIcon({ size }: IconProps) {
  const color = Colors.navy;

  return (
    <Svg width={size} height={size} viewBox="0 0 40 40">
      <Circle
        cx={16.5}
        cy={23}
        r={14}
        fill="none"
        stroke={color}
        strokeWidth={2.8}
      />
      <Circle
        cx={16.5}
        cy={23}
        r={7.5}
        fill="none"
        stroke={color}
        strokeWidth={2.6}
      />
      <Circle cx={16.5} cy={23} r={2.5} fill={color} />
      <Path
        d="M 17 22 L 29 10"
        stroke={color}
        strokeWidth={2.6}
        strokeLinecap="round"
      />
      <Path d="M 33 6 L 23.5 8.5 L 30.5 15.5 Z" fill={color} />
    </Svg>
  );
}

export function TodoIcon({ size }: IconProps) {
  const color = Colors.navy;

  return (
    <Svg width={size} height={size} viewBox="0 0 40 40">
      <Rect
        x={5}
        y={5}
        width={30}
        height={30}
        rx={7.5}
        fill={Colors.secondary}
        stroke={color}
        strokeWidth={2.6}
      />
      <Path
        d="M 12 20.5 L 17.5 26 L 28 13.5"
        fill="none"
        stroke={color}
        strokeWidth={3.2}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
}

export function HabitsIcon({ size }: IconProps) {
  return (
    <Svg
      width={size * 1.45}
      height={size * 0.95}
      viewBox="0 0 64 40"
    >
      <Path
        d="M 32 20
           C 27 6 8 4 5 20
           C 2 36 27 34 32 20
           C 37 6 56 4 59 20
           C 62 36 37 34 32 20 Z"
        fill="none"
        stroke={Colors.primaryDark}
        strokeWidth={6}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
}

export function CheckBadge({ size }: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 30 30">
      <Circle cx={15} cy={15} r={15} fill={Colors.primaryDark} />
      <Path
        d="M 8.5 15.5 L 13 20 L 21.5 10.5"
        fill="none"
        stroke="#FFFFFF"
        strokeWidth={3}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
}

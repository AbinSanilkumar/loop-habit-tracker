import React from 'react';
import Svg, { Circle, Path, Rect } from 'react-native-svg';

import { Colors } from '../theme/colors';

type IconProps = {
  size: number;
};

export function WaterDropIcon({ size }: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 40 40">
      <Path
        d="M 20 5
           C 20 5 9 18 9 25
           C 9 31 14 35 20 35
           C 26 35 31 31 31 25
           C 31 18 20 5 20 5 Z"
        fill={Colors.secondary}
        stroke={Colors.navy}
        strokeWidth={2.4}
        strokeLinejoin="round"
      />
      <Path
        d="M 15 24 C 15 27 17 29 19.5 29.5"
        fill="none"
        stroke="#FFFFFF"
        strokeWidth={2.4}
        strokeLinecap="round"
      />
      <Circle cx={24} cy={27} r={1.6} fill="#FFFFFF" />
    </Svg>
  );
}

export function BedIcon({ size }: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 40 40">
      <Path
        d="M 7 11 L 7 31"
        fill="none"
        stroke={Colors.navy}
        strokeWidth={2.8}
        strokeLinecap="round"
      />
      <Path
        d="M 7 21 L 33 21"
        fill="none"
        stroke={Colors.navy}
        strokeWidth={2.4}
        strokeLinecap="round"
      />
      <Path
        d="M 7 31 L 33 31"
        fill="none"
        stroke={Colors.navy}
        strokeWidth={2.8}
        strokeLinecap="round"
      />
      <Path
        d="M 33 21 L 33 31"
        fill="none"
        stroke={Colors.navy}
        strokeWidth={2.8}
        strokeLinecap="round"
      />
      <Rect
        x={9.5}
        y={16}
        width={10}
        height={5}
        rx={2.5}
        fill={Colors.secondary}
        stroke={Colors.navy}
        strokeWidth={2}
      />
      <Path
        d="M 20 21 C 20 17 23 15.5 26 15.5 H 31.5 V 21 Z"
        fill={Colors.secondary}
        stroke={Colors.navy}
        strokeWidth={2.2}
        strokeLinejoin="round"
      />
    </Svg>
  );
}

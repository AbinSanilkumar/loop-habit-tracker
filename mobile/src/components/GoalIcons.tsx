import React from 'react';
import Svg, { Circle, Path, Rect } from 'react-native-svg';

import { Colors } from '../theme/colors';

type IconProps = {
  size: number;
};

export function BookOpenIcon({ size }: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 40 40">
      <Path
        d="M 5 11 C 10 9 15 9 19.5 12 L 19.5 30 C 15 27 10 27 5 29 Z"
        fill={Colors.secondary}
        stroke={Colors.navy}
        strokeWidth={2.4}
        strokeLinejoin="round"
      />
      <Path
        d="M 35 11 C 30 9 25 9 20.5 12 L 20.5 30 C 25 27 30 27 35 29 Z"
        fill={Colors.secondary}
        stroke={Colors.navy}
        strokeWidth={2.4}
        strokeLinejoin="round"
      />
      <Path
        d="M 20 12 L 20 30"
        stroke={Colors.navy}
        strokeWidth={2.2}
        strokeLinecap="round"
      />
    </Svg>
  );
}

export function DumbbellIcon({ size }: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 40 40">
      <Path
        d="M 12 20 L 28 20"
        stroke={Colors.navy}
        strokeWidth={3}
        strokeLinecap="round"
      />
      <Rect
        x={6}
        y={13}
        width={5}
        height={14}
        rx={2.4}
        fill={Colors.secondary}
        stroke={Colors.navy}
        strokeWidth={2.4}
      />
      <Rect
        x={29}
        y={13}
        width={5}
        height={14}
        rx={2.4}
        fill={Colors.secondary}
        stroke={Colors.navy}
        strokeWidth={2.4}
      />
      <Rect
        x={11.5}
        y={16}
        width={3.4}
        height={8}
        rx={1.4}
        fill={Colors.secondary}
        stroke={Colors.navy}
        strokeWidth={2.2}
      />
      <Rect
        x={25.1}
        y={16}
        width={3.4}
        height={8}
        rx={1.4}
        fill={Colors.secondary}
        stroke={Colors.navy}
        strokeWidth={2.2}
      />
    </Svg>
  );
}

export function LaptopIcon({ size }: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 40 40">
      <Rect
        x={10}
        y={10}
        width={20}
        height={14}
        rx={2.5}
        fill={Colors.secondary}
        stroke={Colors.navy}
        strokeWidth={2.4}
      />
      <Path
        d="M 6.5 28 L 33.5 28 L 30.5 24.5 L 9.5 24.5 Z"
        fill={Colors.secondary}
        stroke={Colors.navy}
        strokeWidth={2.4}
        strokeLinejoin="round"
      />
      <Circle cx={20} cy={20.5} r={2} fill={Colors.navy} />
    </Svg>
  );
}

export function SproutIcon({ size }: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 40 40">
      <Path
        d="M 20 32 L 20 20"
        stroke={Colors.navy}
        strokeWidth={2.6}
        strokeLinecap="round"
      />
      <Path
        d="M 20 25 C 14.5 25 10.5 21 10.5 15 C 16 15 20 19 20 25 Z"
        fill={Colors.secondary}
        stroke={Colors.navy}
        strokeWidth={2.4}
        strokeLinejoin="round"
      />
      <Path
        d="M 20 21 C 25.5 21 29.5 17 29.5 11 C 24 11 20 15 20 21 Z"
        fill={Colors.secondary}
        stroke={Colors.navy}
        strokeWidth={2.4}
        strokeLinejoin="round"
      />
      <Path
        d="M 14 32 L 26 32"
        stroke={Colors.navy}
        strokeWidth={2.4}
        strokeLinecap="round"
      />
    </Svg>
  );
}

export function TrendingUpIcon({ size }: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 40 40">
      <Path
        d="M 7 29 L 15 21 L 21 25 L 32 13"
        fill="none"
        stroke={Colors.navy}
        strokeWidth={2.8}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <Path
        d="M 24.5 13 L 32 13 L 32 20.5"
        fill="none"
        stroke={Colors.navy}
        strokeWidth={2.8}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <Circle cx={7} cy={29} r={2.4} fill={Colors.navy} />
    </Svg>
  );
}

export function SparklesIcon({ size }: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 40 40">
      <Path
        d="M 17 6 C 18.6 13 20.6 15 27.5 16.5 C 20.6 18 18.6 20 17 27 C 15.4 20 13.4 18 6.5 16.5 C 13.4 15 15.4 13 17 6 Z"
        fill={Colors.secondary}
        stroke={Colors.navy}
        strokeWidth={2.4}
        strokeLinejoin="round"
      />
      <Path
        d="M 30 22 C 30.9 26 32 27.1 36 28 C 32 28.9 30.9 30 30 34 C 29.1 30 28 28.9 24 28 C 28 27.1 29.1 26 30 22 Z"
        fill={Colors.star}
        stroke={Colors.navy}
        strokeWidth={2}
        strokeLinejoin="round"
      />
    </Svg>
  );
}

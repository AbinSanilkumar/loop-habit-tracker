import React from 'react';
import Svg, { Circle, Path, Rect } from 'react-native-svg';

import { Colors } from '../theme/colors';

type IconProps = {
  size?: number;
  color?: string;
};

export function SettingsGearIcon({
  size = 24,
  color = Colors.navy,
}: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24">
      <Circle
        cx={12}
        cy={12}
        r={5.1}
        fill="none"
        stroke={color}
        strokeWidth={1.9}
      />
      <Circle
        cx={12}
        cy={12}
        r={1.8}
        fill="none"
        stroke={color}
        strokeWidth={1.7}
      />
      {[0, 45, 90, 135, 180, 225, 270, 315].map((angle) => (
        <Path
          key={angle}
          d="M12 2.8V6"
          fill="none"
          stroke={color}
          strokeWidth={2.4}
          strokeLinecap="round"
          transform={`rotate(${angle} 12 12)`}
        />
      ))}
    </Svg>
  );
}

export function PaletteIcon({
  size = 22,
  color = Colors.navy,
}: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24">
      <Path
        d="M12 3.2c5 0 8.8 3.4 8.8 7.7 0 2.5 -1.8 4.1 -4.2 4.1h-1.4c-1.2 0 -2 0.8 -2 1.8 0 0.5 0.2 0.9 0.5 1.3 0.3 0.4 0.5 0.8 0.5 1.3 0 1 -0.8 1.6 -1.8 1.6 -5.1 0 -9.2 -4 -9.2 -8.9 0 -4.9 3.8 -8.9 8.8 -8.9Z"
        fill="none"
        stroke={color}
        strokeWidth={1.8}
        strokeLinejoin="round"
      />
      <Circle cx={7.7} cy={10} r={1.2} fill={Colors.accent} />
      <Circle cx={10.4} cy={6.9} r={1.2} fill={Colors.secondary} />
      <Circle cx={14.3} cy={6.8} r={1.2} fill={Colors.primary} />
      <Circle cx={16.8} cy={9.7} r={1.2} fill={Colors.cheek} />
      <Circle cx={7.9} cy={14} r={1.1} fill={color} />
    </Svg>
  );
}

export function BackupCloudIcon({
  size = 22,
  color = Colors.navy,
}: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24">
      <Path
        d="M7.5 18.4h9.2c2.6 0 4.4-1.7 4.4-4 0-2.2-1.7-3.8-3.9-4-.4-2.7-2.5-4.6-5.3-4.6-2.5 0-4.5 1.5-5.2 3.8-2.1.3-3.7 1.8-3.7 3.8 0 2.2 1.7 3.9 4.5 4Z"
        fill="none"
        stroke={color}
        strokeWidth={1.8}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
}

export function PencilIcon({
  size = 18,
  color = Colors.navy,
}: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24">
      <Path
        d="M15.8 4.6l3.6 3.6-9.7 9.7-4.5.9.9-4.5Z"
        fill="none"
        stroke={color}
        strokeWidth={1.8}
        strokeLinejoin="round"
      />
      <Path
        d="M13.9 6.5l3.6 3.6"
        fill="none"
        stroke={color}
        strokeWidth={1.8}
        strokeLinecap="round"
      />
    </Svg>
  );
}

export function ThemeSwatch({
  size = 12,
  filled = false,
}: {
  size?: number;
  filled?: boolean;
}) {
  return (
    <Svg width={size} height={size} viewBox="0 0 12 12">
      <Circle
        cx={6}
        cy={6}
        r={4.6}
        fill={filled ? Colors.primaryDark : Colors.background}
        stroke={Colors.navy}
        strokeWidth={1.5}
      />
      {filled ? (
        <Circle cx={6} cy={6} r={1.8} fill={Colors.secondary} />
      ) : null}
    </Svg>
  );
}

export function FocusRowIcon({
  size = 22,
  color = Colors.navy,
}: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24">
      <Rect
        x={4}
        y={4}
        width={16}
        height={16}
        rx={4.2}
        fill="none"
        stroke={color}
        strokeWidth={1.8}
      />
      <Path
        d="M12 8v4.3l2.8 1.6"
        fill="none"
        stroke={color}
        strokeWidth={1.7}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
}

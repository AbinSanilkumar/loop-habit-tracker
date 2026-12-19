import React from 'react';
import Svg, {
  Circle,
  Ellipse,
  G,
  Path,
  Rect,
} from 'react-native-svg';

import { Colors } from '../theme/colors';

type IconProps = {
  size?: number;
  color?: string;
};

export function FocusTimerIcon({
  size = 22,
  color = Colors.navy,
}: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24">
      <Circle
        cx={12}
        cy={13}
        r={7.6}
        fill="none"
        stroke={color}
        strokeWidth={1.9}
      />
      <Path
        d="M12 9.2v4.2l2.6 1.5"
        fill="none"
        stroke={color}
        strokeWidth={1.8}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <Path
        d="M9.2 2.8h5.6"
        fill="none"
        stroke={color}
        strokeWidth={2}
        strokeLinecap="round"
      />
      <Path
        d="M12 2.8v2.6"
        fill="none"
        stroke={color}
        strokeWidth={1.8}
        strokeLinecap="round"
      />
    </Svg>
  );
}

export function SettingsSlidersIcon({
  size = 22,
  color = Colors.navy,
}: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24">
      <G stroke={color} strokeWidth={1.9} strokeLinecap="round">
        <Path d="M4 6.5h16" />
        <Path d="M4 12h16" />
        <Path d="M4 17.5h16" />
      </G>
      <Circle
        cx={9}
        cy={6.5}
        r={2.3}
        fill={Colors.background}
        stroke={color}
        strokeWidth={1.8}
      />
      <Circle
        cx={15.5}
        cy={12}
        r={2.3}
        fill={Colors.background}
        stroke={color}
        strokeWidth={1.8}
      />
      <Circle
        cx={8}
        cy={17.5}
        r={2.3}
        fill={Colors.background}
        stroke={color}
        strokeWidth={1.8}
      />
    </Svg>
  );
}

export function PlayIcon({
  size = 22,
  color = '#FFFFFF',
}: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24">
      <Path
        d="M9 6.2 18 12l-9 5.8Z"
        fill={color}
        stroke={color}
        strokeWidth={1.2}
        strokeLinejoin="round"
      />
    </Svg>
  );
}

export function PauseIcon({
  size = 22,
  color = '#FFFFFF',
}: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24">
      <Rect x={7.3} y={5.5} width={3.4} height={13} rx={1.5} fill={color} />
      <Rect x={13.3} y={5.5} width={3.4} height={13} rx={1.5} fill={color} />
    </Svg>
  );
}

export function ReplayIcon({
  size = 22,
  color = '#FFFFFF',
}: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24">
      <Path
        d="M19 8.2A8 8 0 1 0 20 14"
        fill="none"
        stroke={color}
        strokeWidth={2.1}
        strokeLinecap="round"
      />
      <Path
        d="M19 3.8v4.8h-4.8"
        fill="none"
        stroke={color}
        strokeWidth={2.1}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
}

export function MusicNotesIcon({
  size = 46,
  color = Colors.navy,
}: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 54 54">
      <G fill={color}>
        <Ellipse cx={13} cy={39} rx={6.5} ry={4.8} transform="rotate(-18 13 39)" />
        <Ellipse cx={37} cy={31} rx={6.5} ry={4.8} transform="rotate(-18 37 31)" />
        <Path d="M18 37V15.5l24-6.5v19" fill="none" stroke={color} strokeWidth={3.4} strokeLinecap="round" strokeLinejoin="round" />
        <Path d="M19 12.5 41 6.5" fill="none" stroke={color} strokeWidth={3.4} strokeLinecap="round" />
      </G>
    </Svg>
  );
}

export function MugIcon({
  size = 42,
  color = Colors.navy,
}: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 48 48">
      <Path
        d="M9 16h23v13.5C32 34.5 28 38 23.5 38H17c-4.5 0-8-3.5-8-8.5Z"
        fill={Colors.background}
        stroke={color}
        strokeWidth={2.2}
        strokeLinejoin="round"
      />
      <Path
        d="M32 20h4.5c4 0 6.5 2.6 6.5 6s-2.5 6-6.5 6H32"
        fill="none"
        stroke={color}
        strokeWidth={2.2}
        strokeLinecap="round"
      />
      <Path
        d="M15 12.5c1.8-1.8 1.8-4.2 0-6M22 12.5c1.8-1.8 1.8-4.2 0-6"
        fill="none"
        stroke={color}
        strokeWidth={1.9}
        strokeLinecap="round"
      />
    </Svg>
  );
}

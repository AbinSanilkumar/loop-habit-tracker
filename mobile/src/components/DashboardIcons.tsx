import React from 'react';
import Svg, {
  Circle,
  Defs,
  LinearGradient,
  Path,
  Rect,
  Stop,
} from 'react-native-svg';

import { Colors } from '../theme/colors';

type IconProps = {
  size?: number;
  color?: string;
};

export function BellIcon({ size = 22, color = Colors.navy }: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24">
      <Path
        d="M18 8.5a6 6 0 0 0-12 0c0 6-2.5 6.8-2.5 8.5h17c0-1.7-2.5-2.5-2.5-8.5Z"
        fill="none"
        stroke={color}
        strokeWidth={2}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <Path
        d="M9.7 20.5a2.6 2.6 0 0 0 4.6 0"
        fill="none"
        stroke={color}
        strokeWidth={2}
        strokeLinecap="round"
      />
    </Svg>
  );
}

export function FlameIcon({ size = 22 }: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24">
      <Defs>
        <LinearGradient id="flameOuter" x1="0.5" y1="1" x2="0.5" y2="0">
          <Stop offset="0" stopColor="#D9632F" />
          <Stop offset="0.62" stopColor="#F09A3F" />
          <Stop offset="1" stopColor="#F7B85C" />
        </LinearGradient>
        <LinearGradient id="flameInner" x1="0.5" y1="1" x2="0.5" y2="0">
          <Stop offset="0" stopColor="#F9C86E" />
          <Stop offset="1" stopColor="#FFEDB2" />
        </LinearGradient>
      </Defs>
      <Path
        d="M12 22c4.3 0 7.2-2.8 7.2-6.6 0-2.7-1.5-4.7-3.1-6.4-1.4-1.5-2.7-3-3.3-4.9-.6 2-1.9 3.6-3.2 5.1-1.5 1.7-3 3.6-3 6.2C6.6 19.2 8.7 22 12 22Z"
        fill="url(#flameOuter)"
      />
      <Path
        d="M12 22c2.1 0 3.6-1.4 3.6-3.4 0-1.2-.6-2-1.5-2.9-.7-.7-1.3-1.4-1.7-2.5-.4 1.1-1 1.8-1.6 2.5-.9.9-1.5 1.7-1.5 2.9 0 2 1.5 3.4 2.7 3.4Z"
        fill="url(#flameInner)"
      />
    </Svg>
  );
}

export function TargetIcon({ size = 22, color = Colors.navy }: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24">
      <Circle
        cx={12}
        cy={12}
        r={8.3}
        fill="none"
        stroke={color}
        strokeWidth={1.9}
      />
      <Circle
        cx={12}
        cy={12}
        r={4.6}
        fill="none"
        stroke={color}
        strokeWidth={1.8}
      />
      <Circle cx={12} cy={12} r={1.5} fill={color} />
      <Path
        d="M21.8 2.2 14.3 9.7"
        fill="none"
        stroke={color}
        strokeWidth={2}
        strokeLinecap="round"
      />
      <Path d="m12.4 11.6 3.4-1.1-2.3-2.3Z" fill={color} />
      <Path
        d="M19.8 1 22.9 4.1"
        fill="none"
        stroke={color}
        strokeWidth={2.1}
        strokeLinecap="round"
      />
    </Svg>
  );
}

export function TrendUpIcon({ size = 22, color = Colors.navy }: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24">
      <Rect
        x={3}
        y={15}
        width={4}
        height={6}
        rx={1.3}
        fill={Colors.secondary}
      />
      <Rect
        x={10}
        y={11}
        width={4}
        height={10}
        rx={1.3}
        fill={Colors.secondary}
      />
      <Rect
        x={17}
        y={7}
        width={4}
        height={14}
        rx={1.3}
        fill={Colors.secondary}
      />
      <Path
        d="M3.8 17 9.2 11.8l4.2 2.5 6.9-7.3"
        fill="none"
        stroke={color}
        strokeWidth={2}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <Path
        d="M16.5 6.8h3.9v3.9"
        fill="none"
        stroke={color}
        strokeWidth={2}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
}

export function CheckCircleIcon({ size = 22 }: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24">
      <Circle
        cx={12}
        cy={12}
        r={9.5}
        fill={Colors.secondary}
        stroke={Colors.navy}
        strokeWidth={1.6}
      />
      <Path
        d="M7.8 12.3 10.5 15 16.3 9"
        fill="none"
        stroke={Colors.navy}
        strokeWidth={2.2}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
}

export function PlusIcon({ size = 20, color = Colors.primaryDark }: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24">
      <Path
        d="M12 5v14M5 12h14"
        fill="none"
        stroke={color}
        strokeWidth={2.4}
        strokeLinecap="round"
      />
    </Svg>
  );
}

export function ArrowLeftIcon({
  size = 22,
  color = Colors.navy,
}: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24">
      <Path
        d="M20 12H4.5"
        fill="none"
        stroke={color}
        strokeWidth={2}
        strokeLinecap="round"
      />
      <Path
        d="m10 5.5-6 6.5 6 6.5"
        fill="none"
        stroke={color}
        strokeWidth={2}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
}

export function ChevronRightIcon({
  size = 16,
  color = Colors.primaryDark,
}: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24">
      <Path
        d="M9.5 6.5 15 12l-5.5 5.5"
        fill="none"
        stroke={color}
        strokeWidth={2.2}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
}

export function ClockIcon({ size = 14, color = Colors.textMuted }: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24">
      <Circle
        cx={12}
        cy={12}
        r={8.5}
        fill="none"
        stroke={color}
        strokeWidth={2}
      />
      <Path
        d="M12 7.5v5l3 1.8"
        fill="none"
        stroke={color}
        strokeWidth={1.8}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
}

export function HomeIcon({ size = 22, color = Colors.navy }: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24">
      <Path
        d="M4 11.3 12 4.5l8 6.8"
        fill="none"
        stroke={color}
        strokeWidth={2}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <Path
        d="M6.2 10v9.5h11.6V10"
        fill="none"
        stroke={color}
        strokeWidth={2}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <Path
        d="M10 19.5v-5h4v5"
        fill="none"
        stroke={color}
        strokeWidth={1.8}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
}

export function HomeFilledIcon({ size = 22, color = Colors.navy }: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24">
      <Path
        d="M3.1 10.7 12 3.4l8.9 7.3v9.1c0 .7-.6 1.2-1.2 1.2h-5.2v-5.2H9.5V21H4.3c-.7 0-1.2-.5-1.2-1.2Z"
        fill={color}
      />
      <Path
        d="M9.8 21v-4.9h4.4V21"
        fill={Colors.dashboardNav}
      />
    </Svg>
  );
}

export function TaskSquareIcon({ size = 22, color = Colors.navy }: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24">
      <Rect
        x={4.2}
        y={4.2}
        width={15.6}
        height={15.6}
        rx={4.2}
        fill="none"
        stroke={color}
        strokeWidth={1.9}
      />
      <Path
        d="m8.2 12.2 2.6 2.6 5.1-5.5"
        fill="none"
        stroke={color}
        strokeWidth={2}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
}

export function ChecklistIcon({ size = 22, color = Colors.navy }: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24">
      <Path
        d="M3.5 6.2 4.9 7.6 7.6 4.8"
        fill="none"
        stroke={color}
        strokeWidth={1.9}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <Path
        d="M11 6.2h9.5"
        fill="none"
        stroke={color}
        strokeWidth={2}
        strokeLinecap="round"
      />
      <Path
        d="M3.5 12.2 4.9 13.6 7.6 10.8"
        fill="none"
        stroke={color}
        strokeWidth={1.9}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <Path
        d="M11 12.2h9.5"
        fill="none"
        stroke={color}
        strokeWidth={2}
        strokeLinecap="round"
      />
      <Path
        d="M3.5 18.2 4.9 19.6 7.6 16.8"
        fill="none"
        stroke={color}
        strokeWidth={1.9}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <Path
        d="M11 18.2h9.5"
        fill="none"
        stroke={color}
        strokeWidth={2}
        strokeLinecap="round"
      />
    </Svg>
  );
}

export function OverviewIcon({ size = 22, color = Colors.navy }: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24">
      <Rect x={3.5} y={11} width={3.8} height={9} rx={1.6} fill={color} />
      <Rect x={10.1} y={5.5} width={3.8} height={14.5} rx={1.6} fill={color} />
      <Rect x={16.7} y={14} width={3.8} height={6} rx={1.6} fill={color} />
    </Svg>
  );
}

export function ProfileIcon({ size = 22, color = Colors.navy }: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24">
      <Circle
        cx={12}
        cy={8}
        r={4}
        fill="none"
        stroke={color}
        strokeWidth={2}
      />
      <Path
        d="M4.5 20c.9-3.6 3.9-5.6 7.5-5.6s6.6 2 7.5 5.6"
        fill="none"
        stroke={color}
        strokeWidth={2}
        strokeLinecap="round"
      />
    </Svg>
  );
}

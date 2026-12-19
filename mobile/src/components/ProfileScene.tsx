import React from 'react';
import { View } from 'react-native';
import Svg, { Circle, Ellipse, G, Path } from 'react-native-svg';

import DashboardLandscape from './DashboardLandscape';
import LoopMascot, { MascotExpression } from './LoopMascot';
import { Colors } from '../theme/colors';
import { createThemedStyles } from '../theme/themedStyles';

const clamp = (value: number, min: number, max: number) =>
  Math.min(max, Math.max(min, value));

type Props = {
  width: number;
  height: number;
  expression?: MascotExpression;
};

function Cloud({ width, height }: { width: number; height: number }) {
  return (
    <Svg width={width} height={height} viewBox="0 0 70 34">
      <Path
        d="M14 30C6 30 2 24 7 19C4 12 10 7 17 9C19 2 30 0 35 6C40 0 52 3 54 9C63 7 69 14 66 20C72 24 69 30 61 30Z"
        fill={Colors.background}
        stroke={Colors.navy}
        strokeWidth={1.8}
        strokeLinejoin="round"
      />
      <Path
        d="M16 24C21 21 28 21 34 24"
        fill="none"
        stroke={Colors.secondary}
        strokeWidth={1.4}
        strokeLinecap="round"
      />
    </Svg>
  );
}

function Sun({ size }: { size: number }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 80 80">
      <G
        stroke={Colors.accent}
        strokeWidth={3}
        strokeLinecap="round"
      >
        <Path d="M40 4V13" />
        <Path d="M70 15L63 22" />
        <Path d="M75 45H66" />
        <Path d="M61 69L55 62" />
        <Path d="M17 68L24 61" />
        <Path d="M4 44H13" />
        <Path d="M10 14L18 21" />
      </G>
      <Circle cx={40} cy={43} r={18} fill={Colors.accent} />
    </Svg>
  );
}

function Signpost({
  width,
  height,
}: {
  width: number;
  height: number;
}) {
  return (
    <Svg width={width} height={height} viewBox="0 0 80 92">
      <Path
        d="M39 18V86"
        fill="none"
        stroke={Colors.navy}
        strokeWidth={4}
        strokeLinecap="round"
      />
      <Path
        d="M9 20H61V36H9L2 28Z"
        fill={Colors.cardFill}
        stroke={Colors.navy}
        strokeWidth={2.2}
        strokeLinejoin="round"
      />
      <Path
        d="M24 40H70L77 48H24Z"
        fill={Colors.cardFill}
        stroke={Colors.navy}
        strokeWidth={2.2}
        strokeLinejoin="round"
      />
      <Path
        d="M14 27H48"
        fill="none"
        stroke={Colors.hillMid}
        strokeWidth={1.6}
        strokeLinecap="round"
      />
      <Path
        d="M33 48H58"
        fill="none"
        stroke={Colors.hillMid}
        strokeWidth={1.6}
        strokeLinecap="round"
      />
    </Svg>
  );
}

function Sprig({
  width,
  height,
}: {
  width: number;
  height: number;
}) {
  return (
    <Svg width={width} height={height} viewBox="0 0 44 52">
      <Path
        d="M22 50C21 38 22 28 23 17"
        fill="none"
        stroke={Colors.dashboardSprig}
        strokeWidth={2.2}
        strokeLinecap="round"
      />
      <Path
        d="M23 34C13 35 7 29 5 21C14 19 21 25 23 34Z"
        fill={Colors.secondary}
        stroke={Colors.navy}
        strokeWidth={1.5}
        strokeLinejoin="round"
      />
      <Path
        d="M23 26C31 26 38 20 40 13C32 12 25 18 23 26Z"
        fill={Colors.hillBack}
        stroke={Colors.navy}
        strokeWidth={1.5}
        strokeLinejoin="round"
      />
      <Path
        d="M23 18C18 12 20 6 25 2C29 7 28 13 23 18Z"
        fill={Colors.secondary}
        stroke={Colors.navy}
        strokeWidth={1.5}
        strokeLinejoin="round"
      />
      <Ellipse cx={13} cy={27} rx={1.1} ry={1.1} fill={Colors.navy} />
      <Ellipse cx={33} cy={20} rx={1} ry={1} fill={Colors.navy} />
    </Svg>
  );
}

export default function ProfileScene({
  width,
  height,
  expression = 'default',
}: Props) {
  if (!width || !height) {
    return null;
  }

  const cloudWidth = Math.round(clamp(width * 0.19, 58, 78));
  const sunSize = Math.round(clamp(width * 0.23, 68, 88));
  const signWidth = Math.round(clamp(width * 0.19, 60, 78));
  const signHeight = Math.round(clamp(height * 0.34, 54, 76));
  const sprigWidth = Math.round(clamp(width * 0.12, 38, 48));
  const sprigHeight = Math.round(clamp(height * 0.3, 42, 56));
  const mascotSize = Math.round(clamp(width * 0.29, 88, 112));

  return (
    <View pointerEvents="none" style={styles.scene}>
      <View
        style={{
          position: 'absolute',
          right: width * 0.12,
          top: height * 0.22,
        }}
      >
        <Sun size={sunSize} />
      </View>

      <View
        style={{
          position: 'absolute',
          left: width * 0.05,
          top: height * 0.15,
        }}
      >
        <Cloud
          width={cloudWidth}
          height={Math.round(cloudWidth * 0.49)}
        />
      </View>

      <DashboardLandscape width={width} height={height} />

      <View
        style={{
          position: 'absolute',
          left: width * 0.045,
          bottom: height * 0.16,
        }}
      >
        <Signpost width={signWidth} height={signHeight} />
      </View>

      <View
        style={{
          position: 'absolute',
          right: width * 0.24,
          bottom: height * 0.055,
        }}
      >
        <Sprig width={sprigWidth} height={sprigHeight} />
      </View>

      <View
        style={{
          position: 'absolute',
          left: width * 0.33,
          bottom: height * 0.015,
        }}
      >
        <LoopMascot
          size={mascotSize}
          expression={expression}
          sparkles={false}
        />
      </View>
    </View>
  );
}

const styles = createThemedStyles({
  scene: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
  },
});

import React from 'react';
import { View } from 'react-native';
import Svg, { Circle, Ellipse, Path, Rect } from 'react-native-svg';

import DashboardLandscape from './DashboardLandscape';
import LoopMascot from './LoopMascot';
import { Colors } from '../theme/colors';
import { createThemedStyles } from '../theme/themedStyles';

const clamp = (value: number, min: number, max: number) =>
  Math.min(max, Math.max(min, value));

type Props = {
  width: number;
  height: number;
};

function Plant({ width, height }: { width: number; height: number }) {
  return (
    <Svg width={width} height={height} viewBox="0 0 60 70">
      <Path
        d="M 12 63 Q 30 56 49 63"
        fill="none"
        stroke={Colors.dashboardSprig}
        strokeWidth={2.2}
        strokeLinecap="round"
      />
      <Path
        d="M 30 62 C 27 51 27 44 29 33"
        fill="none"
        stroke={Colors.dashboardSprig}
        strokeWidth={2.4}
        strokeLinecap="round"
      />
      <Path
        d="M 29 48 C 19 49 12 43 10 34 C 19 32 27 38 29 48 Z"
        fill={Colors.secondary}
        stroke={Colors.navy}
        strokeWidth={1.7}
        strokeLinejoin="round"
      />
      <Path
        d="M 29 40 C 38 40 46 33 48 24 C 38 23 30 30 29 40 Z"
        fill={Colors.secondary}
        stroke={Colors.navy}
        strokeWidth={1.7}
        strokeLinejoin="round"
      />
      <Path
        d="M 29 33 C 23 25 25 16 31 10 C 37 17 36 26 29 33 Z"
        fill={Colors.hillBack}
        stroke={Colors.navy}
        strokeWidth={1.7}
        strokeLinejoin="round"
      />
      <Circle cx={17} cy={39} r={1.6} fill={Colors.navy} opacity={0.55} />
      <Circle cx={39} cy={31} r={1.5} fill={Colors.navy} opacity={0.45} />
    </Svg>
  );
}

function WateringCan({
  width,
  height,
}: {
  width: number;
  height: number;
}) {
  return (
    <Svg width={width} height={height} viewBox="0 0 80 60">
      <Path
        d="M 28 22 H 57 C 62 22 65 25 65 30 V 43 C 65 48 61 51 56 51 H 35 C 30 51 26 48 26 43 V 30 C 26 25 24 22 28 22 Z"
        fill={Colors.secondary}
        stroke={Colors.navy}
        strokeWidth={2.2}
        strokeLinejoin="round"
      />
      <Path
        d="M 31 22 C 31 11 48 11 49 22"
        fill="none"
        stroke={Colors.navy}
        strokeWidth={2.2}
        strokeLinecap="round"
      />
      <Path
        d="M 26 31 L 8 20 L 4 27 L 24 41 Z"
        fill={Colors.secondary}
        stroke={Colors.navy}
        strokeWidth={2.1}
        strokeLinejoin="round"
      />
      <Path
        d="M 8 20 L 4 27"
        fill="none"
        stroke={Colors.navy}
        strokeWidth={2.1}
        strokeLinecap="round"
      />
      <Rect
        x={31}
        y={36}
        width={9}
        height={10}
        rx={3}
        fill={Colors.hillBack}
        stroke={Colors.navy}
        strokeWidth={1.5}
      />
      <Circle cx={34} cy={30} r={1.4} fill="#FFFFFF" opacity={0.8} />
    </Svg>
  );
}

function WaterStream({
  width,
  height,
}: {
  width: number;
  height: number;
}) {
  return (
    <Svg width={width} height={height} viewBox="0 0 80 46">
      <Path
        d="M 76 6 C 63 8 44 15 8 35"
        fill="none"
        stroke={Colors.secondary}
        strokeWidth={2.6}
        strokeLinecap="round"
        strokeDasharray="5 7"
      />
      <Ellipse cx={6} cy={38} rx={2.8} ry={4.2} fill={Colors.primary} />
      <Ellipse cx={17} cy={28} rx={2.2} ry={3.4} fill={Colors.primary} />
    </Svg>
  );
}

export default function HabitsScene({ width, height }: Props) {
  if (!width || !height) {
    return null;
  }

  const mascotSize = Math.round(clamp(width * 0.28, 82, 108));
  const plantHeight = Math.round(clamp(height * 0.42, 44, 62));
  const plantWidth = Math.round(plantHeight * 0.86);
  const canHeight = Math.round(clamp(height * 0.35, 40, 55));
  const canWidth = Math.round(canHeight * 1.45);
  const plantLeft = width * 0.26;
  const canLeft = width - width * 0.38 - canWidth;
  const streamLeft = plantLeft + plantWidth * 0.78;
  const streamWidth = Math.max(
    canLeft + canWidth * 0.08 - streamLeft + 4,
    30
  );
  const streamHeight = Math.round(clamp(height * 0.25, 28, 44));

  return (
    <View pointerEvents="none" style={styles.scene}>
      <DashboardLandscape width={width} height={height} />

      <View
        style={{
          position: 'absolute',
          left: plantLeft,
          bottom: height * 0.08,
        }}
      >
        <Plant width={plantWidth} height={plantHeight} />
      </View>

      <View
        style={{
          position: 'absolute',
          left: streamLeft,
          bottom: height * 0.18,
        }}
      >
        <WaterStream width={streamWidth} height={streamHeight} />
      </View>

      <View
        style={{
          position: 'absolute',
          left: canLeft,
          bottom: height * 0.15,
        }}
      >
        <WateringCan width={canWidth} height={canHeight} />
      </View>

      <View
        style={{
          position: 'absolute',
          right: width * 0.16,
          bottom: height * 0.01,
        }}
      >
        <LoopMascot
          size={mascotSize}
          expression="happy"
          sparkles={false}
          backpack={false}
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

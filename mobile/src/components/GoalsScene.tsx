import React from 'react';
import { View } from 'react-native';
import Svg, { Path } from 'react-native-svg';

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

function Cloud({
  width,
  height,
  style,
}: {
  width: number;
  height: number;
  style?: object;
}) {
  return (
    <View style={[{ width, height }, style]}>
      <Svg width={width} height={height} viewBox="0 0 64 32">
        <Path
          d="M 12 28 C 4 28 1 22 5 17 C 2 11 7 6 13 8 C 15 2 24 0 29 5 C 33 0 42 2 44 8 C 52 6 58 12 56 18 C 62 21 60 28 53 28 Z"
          fill={Colors.background}
          stroke={Colors.navy}
          strokeWidth={1.8}
          strokeLinejoin="round"
        />
        <Path
          d="M 14 23 C 19 20 25 20 30 23"
          fill="none"
          stroke={Colors.secondary}
          strokeWidth={1.5}
          strokeLinecap="round"
        />
      </Svg>
    </View>
  );
}

export default function GoalsScene({ width, height }: Props) {
  if (!width || !height) {
    return null;
  }

  const mascotSize = Math.round(clamp(width * 0.3, 96, 118));
  const cloudWidth = Math.round(clamp(width * 0.2, 58, 80));
  const cloudHeight = Math.round(cloudWidth * 0.5);

  return (
    <View pointerEvents="none" style={styles.scene}>
      <DashboardLandscape width={width} height={height} />

      <Cloud
        width={cloudWidth}
        height={cloudHeight}
        style={{
          position: 'absolute',
          left: width * 0.12,
          top: height * 0.2,
        }}
      />
      <Cloud
        width={Math.round(cloudWidth * 0.72)}
        height={Math.round(cloudWidth * 0.36)}
        style={{
          position: 'absolute',
          right: width * 0.11,
          top: height * 0.13,
        }}
      />

      <View
        style={{
          position: 'absolute',
          right: width * 0.16,
          bottom: Math.round(height * 0.03),
        }}
      >
        <LoopMascot
          size={mascotSize}
          expression="happy"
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

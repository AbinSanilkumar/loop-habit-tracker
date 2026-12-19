import React from 'react';
import { View } from 'react-native';
import Svg, { Circle, Path } from 'react-native-svg';

import DashboardLandscape from './DashboardLandscape';
import {
  MugIcon,
  MusicNotesIcon,
} from './FocusTimerIcons';
import LoopMascot from './LoopMascot';
import { Colors } from '../theme/colors';
import { createThemedStyles } from '../theme/themedStyles';

const clamp = (value: number, min: number, max: number) =>
  Math.min(max, Math.max(min, value));

type Props = {
  width: number;
  height: number;
};

function FocusPlant({
  width,
  height,
}: {
  width: number;
  height: number;
}) {
  return (
    <Svg width={width} height={height} viewBox="0 0 58 70">
      <Path
        d="M 10 64 Q 29 57 50 64"
        fill="none"
        stroke={Colors.dashboardSprig}
        strokeWidth={2}
        strokeLinecap="round"
      />
      <Path
        d="M 30 63 C 28 51 28 43 30 32"
        fill="none"
        stroke={Colors.dashboardSprig}
        strokeWidth={2.4}
        strokeLinecap="round"
      />
      <Path
        d="M 30 48 C 20 49 13 43 11 34 C 20 32 28 38 30 48 Z"
        fill={Colors.secondary}
        stroke={Colors.navy}
        strokeWidth={1.7}
        strokeLinejoin="round"
      />
      <Path
        d="M 30 40 C 39 40 47 33 49 24 C 39 23 31 30 30 40 Z"
        fill={Colors.secondary}
        stroke={Colors.navy}
        strokeWidth={1.7}
        strokeLinejoin="round"
      />
      <Path
        d="M 30 33 C 24 25 26 16 32 10 C 38 17 37 26 30 33 Z"
        fill={Colors.hillBack}
        stroke={Colors.navy}
        strokeWidth={1.7}
        strokeLinejoin="round"
      />
      <Circle cx={18} cy={39} r={1.5} fill={Colors.navy} opacity={0.5} />
    </Svg>
  );
}

export default function FocusScene({ width, height }: Props) {
  if (!width || !height) {
    return null;
  }

  const mascotSize = Math.round(clamp(width * 0.32, 100, 126));
  const center = width * 0.5;
  const mugWidth = Math.round(clamp(width * 0.085, 26, 34));
  const notesSize = Math.round(clamp(width * 0.13, 36, 50));
  const plantHeight = Math.round(clamp(height * 0.36, 36, 52));
  const plantWidth = Math.round(plantHeight * 0.83);

  return (
    <View pointerEvents="none" style={styles.scene}>
      <DashboardLandscape width={width} height={height} />

      <View
        style={{
          position: 'absolute',
          left: width * 0.13,
          bottom: height * 0.06,
        }}
      >
        <FocusPlant width={plantWidth} height={plantHeight} />
      </View>

      <View
        style={{
          position: 'absolute',
          left: center - mascotSize / 2,
          bottom: height * 0.01,
        }}
      >
        <LoopMascot
          size={mascotSize}
          expression="sleepy"
          sparkles={false}
          backpack={false}
          headphones
        />
      </View>

      <View
        style={{
          position: 'absolute',
          left: center + mascotSize * 0.36,
          bottom: height * 0.09,
        }}
      >
        <MugIcon size={mugWidth} color={Colors.navy} />
      </View>

      <View
        style={{
          position: 'absolute',
          left: center + mascotSize * 0.32,
          bottom: height * 0.46,
          width: notesSize,
          height: notesSize,
        }}
      >
        <MusicNotesIcon size={notesSize} color={Colors.navy} />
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

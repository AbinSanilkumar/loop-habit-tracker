import React from 'react';
import {
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import Svg, {
  Ellipse,
  G,
  Path,
  Rect,
} from 'react-native-svg';

import {
  PauseIcon,
  PlayIcon,
  ReplayIcon,
} from './FocusTimerIcons';
import { Colors } from '../theme/colors';
import { createThemedStyles } from '../theme/themedStyles';
import {
  FocusTimer,
  formatCountdown,
  getTimerButtonLabel,
} from '../utils/focusTimer';

type Props = {
  size: number;
  timer: FocusTimer;
  onToggle: () => void;
};

const CLOUD_PATH = [
  'M 12 22',
  'C 7 21 5 17 8 14',
  'C 6 9 11 6 15 8',
  'C 17 3 23 2 26 6',
  'C 31 4 36 7 36 11',
  'C 41 11 43 15 41 18',
  'C 44 21 42 24 38 24',
  'C 30 25 20 24 12 22 Z',
].join(' ');

function DialBackground({ size }: { size: number }) {
  return (
    <Svg
      width={size}
      height={size}
      viewBox="0 0 100 100"
      style={StyleSheet.absoluteFill}
      pointerEvents="none"
    >
      <Rect width={100} height={100} fill={Colors.background} />
      <Path
        d="M 0 0 H 100 V 56 C 86 52 76 47 62 51 C 46 56 37 47 23 49 C 14 50 6 54 0 58 Z"
        fill={Colors.dialSky}
      />
      <Path
        d="M 0 57 C 13 48 24 56 38 53 C 53 50 64 41 79 46 C 89 49 96 54 100 53 V 100 H 0 Z"
        fill={Colors.hillBack}
      />
      <Path
        d="M 0 70 C 14 61 28 68 42 67 C 58 65 68 57 84 63 C 92 66 97 69 100 68 V 100 H 0 Z"
        fill={Colors.hillFront}
      />
      <Path
        d="M 0 88 C 18 82 32 88 48 86 C 64 84 80 82 100 87 V 100 H 0 Z"
        fill={Colors.background}
        opacity={0.58}
      />

      <G transform="translate(18 18) scale(0.62)">
        <Path
          d={CLOUD_PATH}
          fill={Colors.background}
          stroke={Colors.primary}
          strokeWidth={2.2}
          strokeLinejoin="round"
          strokeLinecap="round"
        />
      </G>
      <G transform="translate(61 27) scale(0.5)">
        <Path
          d={CLOUD_PATH}
          fill={Colors.background}
          stroke={Colors.primary}
          strokeWidth={2.2}
          strokeLinejoin="round"
          strokeLinecap="round"
        />
      </G>

      <G stroke={Colors.hillMidEdge} strokeWidth={1.4}>
        <Path
          d="M 14 76 C 13 70 15 66 17 62"
          fill="none"
          strokeLinecap="round"
        />
        <Ellipse
          cx={16}
          cy={65}
          rx={3.6}
          ry={1.9}
          fill={Colors.dashboardSprig}
          transform="rotate(-35 16 65)"
        />
        <Ellipse
          cx={12}
          cy={69}
          rx={3.4}
          ry={1.8}
          fill={Colors.dashboardSprig}
          transform="rotate(25 12 69)"
        />
      </G>
      <G stroke={Colors.hillMidEdge} strokeWidth={1.4}>
        <Path
          d="M 86 75 C 87 69 85 65 83 61"
          fill="none"
          strokeLinecap="round"
        />
        <Ellipse
          cx={84}
          cy={64}
          rx={3.6}
          ry={1.9}
          fill={Colors.dashboardSprig}
          transform="rotate(35 84 64)"
        />
        <Ellipse
          cx={88}
          cy={68}
          rx={3.4}
          ry={1.8}
          fill={Colors.dashboardSprig}
          transform="rotate(-25 88 68)"
        />
      </G>

    </Svg>
  );
}

export default function FocusTimerDial({
  size,
  timer,
  onToggle,
}: Props) {
  const buttonSize = Math.round(size * 0.22);
  const timeSize = Math.round(size * 0.145);
  const iconSize = Math.round(buttonSize * 0.44);
  const timeText = formatCountdown(timer.remainingSeconds);
  const buttonLabel = getTimerButtonLabel(timer);
  const icon =
    timer.status === 'running' ? (
      <PauseIcon size={iconSize} />
    ) : timer.status === 'completed' ? (
      <ReplayIcon size={iconSize} />
    ) : (
      <PlayIcon size={iconSize} />
    );

  return (
    <View
      accessible={false}
      style={[
        styles.dial,
        {
          width: size,
          height: size,
          borderRadius: size / 2,
        },
      ]}
    >
      <DialBackground size={size} />

      <View style={styles.timeBlock}>
        <Text
          accessibilityLabel={`${timeText} remaining`}
          style={[
            styles.time,
            {
              fontSize: timeSize,
              lineHeight: Math.round(timeSize * 1.1),
            },
          ]}
        >
          {timeText}
        </Text>
      </View>

      <Pressable
        onPress={onToggle}
        accessibilityRole="button"
        accessibilityLabel={buttonLabel}
        hitSlop={8}
        style={({ pressed }) => [
          styles.button,
          {
            width: buttonSize,
            height: buttonSize,
            borderRadius: buttonSize / 2,
            top: size * 0.75 - buttonSize / 2,
            left: (size - buttonSize) / 2,
          },
          pressed && styles.pressed,
        ]}
      >
        {icon}
      </Pressable>
    </View>
  );
}

const styles = createThemedStyles({
  dial: {
    overflow: 'hidden',
    borderWidth: 2,
    borderColor: Colors.navy,
    backgroundColor: Colors.background,
    alignSelf: 'center',
  },
  timeBlock: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    alignItems: 'center',
    justifyContent: 'center',
  },
  time: {
    color: Colors.navy,
    fontWeight: '800',
    letterSpacing: 1.1,
    textAlign: 'center',
    textAlignVertical: 'center',
    includeFontPadding: false,
    fontVariant: ['tabular-nums'],
  },
  button: {
    position: 'absolute',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Colors.primary,
    borderWidth: 1.4,
    borderColor: Colors.navy,
    elevation: 3,
    shadowColor: Colors.navy,
    shadowOpacity: 0.18,
    shadowRadius: 5,
    shadowOffset: { width: 0, height: 2 },
  },
  pressed: {
    opacity: 0.84,
    transform: [{ scale: 0.96 }],
  },
});

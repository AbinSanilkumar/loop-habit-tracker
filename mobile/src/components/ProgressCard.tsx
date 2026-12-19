import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Svg, {
  Circle,
  Defs,
  LinearGradient,
  Path,
  Stop,
} from 'react-native-svg';

import { Colors } from '../theme/colors';
import { createThemedStyles } from '../theme/themedStyles';

const clamp = (value: number, min: number, max: number) =>
  Math.min(max, Math.max(min, value));

type Props = {
  width: number;
  percent: number;
  completed: number;
  total: number;
};

export default function ProgressCard({
  width,
  percent,
  completed,
  total,
}: Props) {
  const height = Math.round(clamp(width * 0.39, 120, 142));
  const padX = Math.round(clamp(width * 0.068, 18, 28));
  const ringSize = Math.round(clamp(height * 0.6, 74, 102));
  const ringStroke = Math.round(clamp(ringSize * 0.105, 8, 11));
  const ringRadius = (ringSize - ringStroke) / 2;
  const ringCenter = ringSize / 2;
  const circumference = 2 * Math.PI * ringRadius;
  const dashOffset = circumference * (1 - clamp(percent, 0, 100) / 100);
  const titleSize = Math.round(clamp(width * 0.05, 16, 19));
  const metaSize = Math.round(clamp(width * 0.036, 12, 14));

  const wave = [
    `M 0 ${height * 0.23}`,
    `C 0 ${height * 0.1}, ${width * 0.03} ${height * 0.04}, ${
      width * 0.09
    } ${height * 0.06}`,
    `C ${width * 0.2} ${height * 0.09}, ${width * 0.28} ${
      height * 0.25
    }, ${width * 0.43} ${height * 0.23}`,
    `C ${width * 0.57} ${height * 0.21}, ${width * 0.61} ${
      height * 0.01
    }, ${width * 0.74} ${height * 0.02}`,
    `C ${width * 0.85} ${height * 0.03}, ${width * 0.88} ${
      height * 0.13
    }, ${width - width * 0.07} ${height * 0.12}`,
    `C ${width - width * 0.025} ${height * 0.115}, ${width} ${
      height * 0.16
    }, ${width} ${height * 0.25}`,
  ].join(' ');

  const fillPath = [
    wave,
    `L ${width} ${height - 24}`,
    `Q ${width} ${height} ${width - 24} ${height}`,
    `L 24 ${height}`,
    `Q 0 ${height} 0 ${height - 24}`,
    'Z',
  ].join(' ');

  return (
    <View style={[styles.wrap, { height, width }]}>
      <Svg
        width={width}
        height={height}
        viewBox={`0 0 ${width} ${height}`}
        style={StyleSheet.absoluteFill}
        pointerEvents="none"
      >
        <Defs>
          <LinearGradient
            id="progressSurface"
            x1="0.5"
            y1="0"
            x2="0.5"
            y2="1"
          >
            <Stop offset="0" stopColor="#C5DDEF" />
            <Stop offset="1" stopColor="#D4E5F2" />
          </LinearGradient>
        </Defs>
        <Path d={fillPath} fill="url(#progressSurface)" />
        <Path
          d={wave}
          fill="none"
          stroke={Colors.dashboardProgressLine}
          strokeWidth={2.2}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </Svg>

      <View
        style={[
          styles.content,
          {
            paddingHorizontal: padX,
            paddingTop: Math.round(height * 0.26),
            paddingBottom: Math.round(height * 0.1),
          },
        ]}
      >
        <View style={styles.copy}>
          <Text style={[styles.title, { fontSize: titleSize }]}>
            Today&apos;s Progress
          </Text>
          <Text style={[styles.meta, { fontSize: metaSize }]}>
            {total === 0
              ? 'No tasks added yet'
              : `${completed} of ${total} ${
                  total === 1 ? 'task' : 'tasks'
                }`}
          </Text>

          <View
            accessibilityRole="progressbar"
            accessibilityLabel="Today's progress"
            accessibilityValue={{ min: 0, max: 100, now: percent }}
            style={styles.track}
          >
            {percent > 0 ? (
              <View style={[styles.fill, { width: `${percent}%` }]} />
            ) : null}
          </View>
        </View>

        <View
          style={[
            styles.ringWrap,
            { width: ringSize, height: ringSize },
          ]}
        >
          <Svg width={ringSize} height={ringSize}>
            <Circle
              cx={ringCenter}
              cy={ringCenter}
              r={ringRadius}
              fill={Colors.dashboardRingCenter}
              stroke={Colors.dashboardRingTrack}
              strokeWidth={ringStroke}
            />
            <Circle
              cx={ringCenter}
              cy={ringCenter}
              r={ringRadius}
              fill="none"
              stroke={Colors.dashboardProgressFill}
              strokeWidth={ringStroke}
              strokeLinecap="round"
              strokeDasharray={`${circumference} ${circumference}`}
              strokeDashoffset={dashOffset}
              transform={`rotate(-90 ${ringCenter} ${ringCenter})`}
            />
          </Svg>
          <Text
            accessibilityLabel={`${percent} percent of today's tasks completed`}
            style={[
              styles.ringText,
              { fontSize: Math.round(clamp(ringSize * 0.22, 16, 22)) },
            ]}
          >
            {percent}%
          </Text>
        </View>
      </View>
    </View>
  );
}

const styles = createThemedStyles({
  wrap: {
    position: 'relative',
  },
  content: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  copy: {
    flex: 1,
    minWidth: 0,
  },
  title: {
    color: Colors.navy,
    fontWeight: '800',
    letterSpacing: -0.3,
  },
  meta: {
    marginTop: 5,
    color: Colors.navy,
    fontWeight: '600',
    letterSpacing: -0.1,
  },
  track: {
    height: 9,
    marginTop: 14,
    overflow: 'hidden',
    borderRadius: 5,
    backgroundColor: Colors.dashboardProgressTrack,
  },
  fill: {
    height: '100%',
    borderRadius: 5,
    backgroundColor: Colors.dashboardProgressFill,
  },
  ringWrap: {
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
  },
  ringText: {
    position: 'absolute',
    color: Colors.navy,
    fontWeight: '800',
    letterSpacing: -0.4,
  },
});

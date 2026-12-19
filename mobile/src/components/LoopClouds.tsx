import React from 'react';
import Svg, { G, Path } from 'react-native-svg';

import { Colors } from '../theme/colors';

type Props = {
  width: number;
  height: number;
};

const CLOUD_PATH = [
  'M 11 37',
  'C 3 36 0 29 5 24',
  'C 1 16 8 8 17 10',
  'C 19 2 30 -2 38 3',
  'C 43 -4 55 -3 60 4',
  'C 69 1 78 5 81 13',
  'C 90 11 98 18 96 26',
  'C 101 31 97 38 90 39',
  'C 81 41 71 38 62 40',
  'C 53 42 44 39 35 41',
  'C 26 43 17 40 11 37 Z',
].join(' ');

export default function LoopClouds({ width, height }: Props) {
  const scale = width * 0.0032;
  const localCenterX = 50;
  const localCenterY = 20;

  const leftX = width * 0.165 - localCenterX * scale;
  const leftY = height * 0.335 - localCenterY * scale;
  const rightX = width * 0.85 - localCenterX * scale;
  const rightY = height * 0.305 - localCenterY * scale;

  return (
    <Svg
      width={width}
      height={height}
      viewBox={`0 0 ${width} ${height}`}
      style={{ position: 'absolute', top: 0, left: 0 }}
      pointerEvents="none"
    >
      <G transform={`translate(${leftX} ${leftY}) scale(${scale})`}>
        <Path
          d={CLOUD_PATH}
          fill={Colors.background}
          stroke={Colors.primary}
          strokeWidth={2.2}
          strokeLinejoin="round"
          strokeLinecap="round"
        />
      </G>

      <G transform={`translate(${rightX} ${rightY}) scale(${scale})`}>
        <Path
          d={CLOUD_PATH}
          fill={Colors.background}
          stroke={Colors.primary}
          strokeWidth={2.2}
          strokeLinejoin="round"
          strokeLinecap="round"
        />
      </G>
    </Svg>
  );
}

import React from 'react';
import Svg, { Path } from 'react-native-svg';

import { Colors } from '../theme/colors';

type Props = {
  width: number;
  height: number;
  hillTopY: number;
};

export default function OnboardingLandscape({
  width,
  height,
  hillTopY,
}: Props) {
  if (!width || !height) {
    return null;
  }

  const crest = [
    `M 0 ${hillTopY + 8}`,
    `C ${width * 0.18} ${hillTopY + 5} ${width * 0.32} ${hillTopY + 2} ${width * 0.5} ${hillTopY}`,
    `C ${width * 0.66} ${hillTopY} ${width * 0.78} ${hillTopY - 16} ${width * 0.88} ${hillTopY - 30}`,
    `C ${width * 0.94} ${hillTopY - 38} ${width * 0.98} ${hillTopY - 40} ${width} ${hillTopY - 42}`,
  ].join(' ');

  const hillPath = [`${crest}`, `L ${width} ${height}`, `L 0 ${height}`, 'Z'].join(
    ' '
  );

  return (
    <Svg
      width={width}
      height={height}
      viewBox={`0 0 ${width} ${height}`}
      style={{ position: 'absolute', top: 0, left: 0 }}
      pointerEvents="none"
    >
      <Path d={hillPath} fill={Colors.hillMid} />
      <Path
        d={crest}
        fill="none"
        stroke={Colors.hillMidEdge}
        strokeWidth={1.5}
        strokeLinecap="round"
        strokeOpacity={0.7}
      />
    </Svg>
  );
}

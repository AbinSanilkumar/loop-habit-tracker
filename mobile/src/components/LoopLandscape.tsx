import React from 'react';
import Svg, { G, Path } from 'react-native-svg';

import { Colors } from '../theme/colors';

type Props = {
  width: number;
  height: number;
};

const PLANT_PATH = [
  'M 23 46 L 23 22',
  'M 23 34 C 14 35 6 30 5 22 C 14 21 22 26 23 34 Z',
  'M 23 29 C 31 30 40 25 41 17 C 32 16 23 21 23 29 Z',
  'M 23 27 C 19 17 21 8 28 3 C 32 11 29 21 23 27 Z',
].join(' ');

function Plant({
  x,
  y,
  scale,
}: {
  x: number;
  y: number;
  scale: number;
}) {
  return (
    <G transform={`translate(${x} ${y}) scale(${scale})`}>
      <Path
        d={PLANT_PATH}
        fill={Colors.primary}
        stroke={Colors.primary}
        strokeWidth={3}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </G>
  );
}

export default function LoopLandscape({ width, height }: Props) {
  if (!width || !height) {
    return null;
  }

  const hillLine = [
    `M 0 ${height * 0.652}`,
    `C ${width * 0.1} ${height * 0.634} ${width * 0.2} ${height * 0.612} ${width * 0.32} ${height * 0.61}`,
    `C ${width * 0.42} ${height * 0.607} ${width * 0.5} ${height * 0.598} ${width * 0.6} ${height * 0.602}`,
    `C ${width * 0.7} ${height * 0.606} ${width * 0.8} ${height * 0.612} ${width * 0.88} ${height * 0.632}`,
    `C ${width * 0.94} ${height * 0.646} ${width * 0.98} ${height * 0.652} ${width} ${height * 0.652}`,
  ].join(' ');

  const backHillPath = [
    `M 0 ${height * 0.935}`,
    `C ${width * 0.2} ${height * 0.9} ${width * 0.38} ${height * 0.965} ${width * 0.58} ${height * 0.925}`,
    `C ${width * 0.76} ${height * 0.89} ${width * 0.9} ${height * 0.95} ${width} ${height * 0.918}`,
    `L ${width} ${height}`,
    `L 0 ${height}`,
    'Z',
  ].join(' ');

  const backHillLine = [
    `M 0 ${height * 0.935}`,
    `C ${width * 0.2} ${height * 0.9} ${width * 0.38} ${height * 0.965} ${width * 0.58} ${height * 0.925}`,
    `C ${width * 0.76} ${height * 0.89} ${width * 0.9} ${height * 0.95} ${width} ${height * 0.918}`,
  ].join(' ');

  const frontHillPath = [
    `M 0 ${height * 0.968}`,
    `C ${width * 0.2} ${height * 0.935} ${width * 0.4} ${height * 0.995} ${width * 0.6} ${height * 0.955}`,
    `C ${width * 0.78} ${height * 0.922} ${width * 0.92} ${height * 0.975} ${width} ${height * 0.948}`,
    `L ${width} ${height}`,
    `L 0 ${height}`,
    'Z',
  ].join(' ');

  const frontHillLine = [
    `M 0 ${height * 0.968}`,
    `C ${width * 0.2} ${height * 0.935} ${width * 0.4} ${height * 0.995} ${width * 0.6} ${height * 0.955}`,
    `C ${width * 0.78} ${height * 0.922} ${width * 0.92} ${height * 0.975} ${width} ${height * 0.948}`,
  ].join(' ');

  const leftPlantScale = width * 0.003;
  const rightPlantScale = width * 0.0027;

  return (
    <Svg
      width={width}
      height={height}
      viewBox={`0 0 ${width} ${height}`}
      style={{ position: 'absolute', top: 0, left: 0 }}
      pointerEvents="none"
    >
      <Path
        d={hillLine}
        fill="none"
        stroke={Colors.primary}
        strokeWidth={3}
        strokeLinecap="round"
      />

      <Path d={backHillPath} fill={Colors.hillBack} />
      <Path
        d={backHillLine}
        fill="none"
        stroke={Colors.primary}
        strokeWidth={2}
        strokeLinecap="round"
        strokeOpacity={0.45}
      />

      <Path d={frontHillPath} fill={Colors.hillFront} />
      <Path
        d={frontHillLine}
        fill="none"
        stroke={Colors.primary}
        strokeWidth={2}
        strokeLinecap="round"
      />

      <Plant
        x={width * 0.17 - 23 * leftPlantScale}
        y={height * 0.623 - 46 * leftPlantScale}
        scale={leftPlantScale}
      />
      <Plant
        x={width * 0.85 - 23 * rightPlantScale}
        y={height * 0.643 - 46 * rightPlantScale}
        scale={rightPlantScale}
      />
    </Svg>
  );
}

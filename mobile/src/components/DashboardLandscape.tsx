import React from 'react';
import Svg, { Ellipse, G, Path } from 'react-native-svg';

import { Colors } from '../theme/colors';

type Props = {
  width: number;
  height: number;
};

export default function DashboardLandscape({ width, height }: Props) {
  if (!width || !height) {
    return null;
  }

  const backCrest = [
    `M 0 ${height * 0.62}`,
    `C ${width * 0.12} ${height * 0.34} ${width * 0.22} ${
      height * 0.32
    } ${width * 0.34} ${height * 0.48}`,
    `C ${width * 0.46} ${height * 0.62} ${width * 0.55} ${
      height * 0.34
    } ${width * 0.68} ${height * 0.3}`,
    `C ${width * 0.8} ${height * 0.26} ${width * 0.9} ${
      height * 0.42
    } ${width} ${height * 0.5}`,
  ].join(' ');

  const frontCrest = [
    `M 0 ${height * 0.76}`,
    `C ${width * 0.1} ${height * 0.6} ${width * 0.2} ${
      height * 0.58
    } ${width * 0.32} ${height * 0.7}`,
    `C ${width * 0.44} ${height * 0.8} ${width * 0.54} ${
      height * 0.58
    } ${width * 0.68} ${height * 0.55}`,
    `C ${width * 0.8} ${height * 0.52} ${width * 0.9} ${
      height * 0.62
    } ${width} ${height * 0.68}`,
  ].join(' ');

  const backHill = `${backCrest} L ${width} ${height} L 0 ${height} Z`;
  const frontHill = `${frontCrest} L ${width} ${height} L 0 ${height} Z`;

  const leftSprigX = width * 0.13;
  const rightSprigX = width * 0.87;
  const leftBase = height * 0.61;
  const rightBase = height * 0.57;

  return (
    <Svg
      width={width}
      height={height}
      viewBox={`0 0 ${width} ${height}`}
      pointerEvents="none"
    >
      <Path d={backHill} fill={Colors.dashboardLandscapeBack} />
      <Path d={frontHill} fill={Colors.dashboardLandscapeFront} />
      <Path
        d={frontCrest}
        fill="none"
        stroke={Colors.hillMidEdge}
        strokeWidth={1.4}
        strokeLinecap="round"
        strokeOpacity={0.55}
      />

      <G stroke={Colors.dashboardSprig} strokeWidth={1.5}>
        <Path
          d={`M ${leftSprigX} ${leftBase} C ${leftSprigX - 2} ${
            leftBase - 10
          } ${leftSprigX + 5} ${leftBase - 20} ${leftSprigX + 2} ${
            leftBase - 28
          }`}
          fill="none"
          strokeLinecap="round"
        />
        <Path
          d={`M ${leftSprigX + 1} ${leftBase - 10} C ${
            leftSprigX + 9
          } ${leftBase - 14} ${leftSprigX + 11} ${leftBase - 20} ${
            leftSprigX + 10
          } ${leftBase - 24
          }`}
          fill="none"
          strokeLinecap="round"
        />
        <Ellipse
          cx={leftSprigX - 2}
          cy={leftBase - 20}
          rx={4.2}
          ry={2.2}
          fill={Colors.dashboardSprig}
          transform={`rotate(-28 ${leftSprigX - 2} ${leftBase - 20})`}
        />
        <Ellipse
          cx={leftSprigX + 4}
          cy={leftBase - 27}
          rx={4}
          ry={2}
          fill={Colors.dashboardSprig}
          transform={`rotate(20 ${leftSprigX + 4} ${leftBase - 27})`}
        />
        <Ellipse
          cx={leftSprigX + 11}
          cy={leftBase - 23}
          rx={4}
          ry={2}
          fill={Colors.dashboardSprig}
          transform={`rotate(30 ${leftSprigX + 11} ${leftBase - 23})`}
        />
      </G>

      <G stroke={Colors.dashboardSprig} strokeWidth={1.6}>
        <Path
          d={`M ${rightSprigX} ${rightBase} C ${rightSprigX - 2} ${
            rightBase - 12
          } ${rightSprigX + 5} ${rightBase - 26} ${rightSprigX + 2} ${
            rightBase - 38
          }`}
          fill="none"
          strokeLinecap="round"
        />
        <Path
          d={`M ${rightSprigX + 1} ${rightBase - 16} C ${
            rightSprigX + 12
          } ${rightBase - 20} ${rightSprigX + 15} ${rightBase - 28} ${
            rightSprigX + 13
          } ${rightBase - 32
          }`}
          fill="none"
          strokeLinecap="round"
        />
        <Ellipse
          cx={rightSprigX - 2}
          cy={rightBase - 28}
          rx={5}
          ry={2.4}
          fill={Colors.dashboardSprig}
          transform={`rotate(-28 ${rightSprigX - 2} ${rightBase - 28})`}
        />
        <Ellipse
          cx={rightSprigX + 5}
          cy={rightBase - 38}
          rx={4.8}
          ry={2.3}
          fill={Colors.dashboardSprig}
          transform={`rotate(18 ${rightSprigX + 5} ${rightBase - 38})`}
        />
        <Ellipse
          cx={rightSprigX + 14}
          cy={rightBase - 31}
          rx={4.5}
          ry={2.2}
          fill={Colors.dashboardSprig}
          transform={`rotate(32 ${rightSprigX + 14} ${rightBase - 31})`}
        />
      </G>
    </Svg>
  );
}

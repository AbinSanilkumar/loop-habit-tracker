import React from 'react';
import Svg, { Ellipse, G, Path } from 'react-native-svg';

import { Colors } from '../theme/colors';

export type MascotExpression = 'default' | 'happy' | 'wink' | 'sleepy';

type Props = {
  size?: number;
  expression?: MascotExpression;
  star?: boolean;
  sparkles?: boolean;
  sparkleColor?: string;
  backpack?: boolean;
  headphones?: boolean;
};

const HEADBAND = [
  'M 64 70',
  'C 64 51 92 47 120 70',
  'C 148 93 176 89 176 70',
  'C 176 51 148 47 120 70',
  'C 92 93 64 89 64 70 Z',
].join(' ');

const STAR_CENTER = { x: 205, y: 108 };
const STAR_OUTER_RADIUS = 28;
const STAR_INNER_RADIUS = 13;

function buildStarPath(cx: number, cy: number, outer: number, inner: number) {
  const points: string[] = [];

  for (let index = 0; index < 10; index += 1) {
    const radius = index % 2 === 0 ? outer : inner;
    const angle = (Math.PI / 5) * index - Math.PI / 2;

    points.push(
      `${cx + radius * Math.cos(angle)} ${cy + radius * Math.sin(angle)}`
    );
  }

  return `M ${points.join(' L ')} Z`;
}

export default function LoopMascot({
  size = 200,
  expression = 'default',
  star = false,
  sparkles = true,
  sparkleColor = Colors.navy,
  backpack = true,
  headphones = false,
}: Props) {
  const happy = expression === 'happy';
  const starPath = buildStarPath(
    STAR_CENTER.x,
    STAR_CENTER.y,
    STAR_OUTER_RADIUS,
    STAR_INNER_RADIUS
  );

  return (
    <Svg width={size} height={size} viewBox="0 0 240 240">
      {/* Sparkles */}
      {sparkles ? (
        <G
          stroke={sparkleColor}
          strokeWidth={4.5}
          strokeLinecap="round"
          fill="none"
        >
        <Path d="M 28 100 L 19 92" />
        <Path d="M 23 116 L 12 113" />
        <Path d="M 33 129 L 24 136" />
        {star ? (
          <>
            <Path d="M 214 78 L 222 68" />
            <Path d="M 228 88 L 236 84" />
          </>
        ) : (
          <>
            <Path d="M 211 95 L 220 86" />
            <Path d="M 217 111 L 228 109" />
            <Path d="M 208 127 L 217 133" />
          </>
        )}
        </G>
      ) : null}

      {/* Backpack */}
      {backpack ? (
        <G transform="translate(56 140) scale(0.9) translate(-56 -140)">
          <Path
            d="M 66 104
               C 46 98 28 108 25 130
               C 22 152 32 171 52 175
               C 63 177 72 170 76 158
               L 81 126
               C 82 115 76 108 66 104 Z"
            fill={Colors.backpack}
            stroke={Colors.navy}
            strokeWidth={6}
            strokeLinejoin="round"
          />
          <Path
            d="M 35 141
               C 28 153 34 167 48 169
               C 56 170 62 164 64 154
               C 66 145 60 139 51 138
               C 44 137 38 138 35 141 Z"
            fill={Colors.backpackLight}
            stroke={Colors.navy}
            strokeWidth={5}
            strokeLinejoin="round"
          />
          <Path
            d="M 37 130 C 43 120 57 118 69 127"
            fill="none"
            stroke={Colors.navy}
            strokeWidth={5}
            strokeLinecap="round"
          />
          <Path
            d="M 57 106 C 61 97 73 96 83 102"
            fill="none"
            stroke={Colors.navy}
            strokeWidth={5}
            strokeLinecap="round"
          />
        </G>
      ) : null}

      {/* Legs */}
      <Path
        d="M 100 191 C 92 201 86 211 90 219
           C 94 227 106 225 111 216
           C 115 208 111 198 107 192 Z"
        fill={Colors.navy}
        stroke={Colors.navy}
        strokeWidth={3}
        strokeLinejoin="round"
      />
      <Path
        d="M 132 193 C 139 205 147 218 157 222
           C 169 227 174 216 167 206
           C 160 197 145 189 137 191 Z"
        fill={Colors.navy}
        stroke={Colors.navy}
        strokeWidth={3}
        strokeLinejoin="round"
      />

      {/* Body */}
      <Path
        d="M 120 67
           C 145 66 167 79 176 103
           C 184 126 180 153 165 175
           C 151 193 129 200 113 198
           C 92 195 71 183 63 162
           C 55 141 58 114 71 98
           C 83 81 103 69 120 67 Z"
        fill={Colors.background}
        stroke={Colors.navy}
        strokeWidth={6}
      />

      {headphones ? (
        <G>
          <Path
            d="M 72 108 C 72 62 92 43 120 43 C 148 43 168 62 168 108"
            fill="none"
            stroke={Colors.navy}
            strokeWidth={15}
            strokeLinecap="round"
          />
          <Path
            d="M 72 108 C 72 62 92 43 120 43 C 148 43 168 62 168 108"
            fill="none"
            stroke={Colors.secondary}
            strokeWidth={7}
            strokeLinecap="round"
          />
          <Ellipse
            cx={64}
            cy={139}
            rx={19}
            ry={28}
            fill={Colors.secondary}
            stroke={Colors.navy}
            strokeWidth={5}
          />
          <Ellipse
            cx={64}
            cy={139}
            rx={9}
            ry={16}
            fill={Colors.primary}
          />
          <Ellipse
            cx={176}
            cy={139}
            rx={19}
            ry={28}
            fill={Colors.secondary}
            stroke={Colors.navy}
            strokeWidth={5}
          />
          <Ellipse
            cx={176}
            cy={139}
            rx={9}
            ry={16}
            fill={Colors.primary}
          />
        </G>
      ) : (
        <G transform="rotate(-5 120 70)">
          <Path
            d={HEADBAND}
            fill="none"
            stroke={Colors.navy}
            strokeWidth={18}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <Path
            d={HEADBAND}
            fill="none"
            stroke={Colors.background}
            strokeWidth={7}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <Ellipse
            cx={102}
            cy={78}
            rx={10}
            ry={7}
            transform="rotate(15 102 78)"
            fill={Colors.navy}
          />
          <Ellipse
            cx={138}
            cy={78}
            rx={10}
            ry={7}
            transform="rotate(-15 138 78)"
            fill={Colors.navy}
          />
        </G>
      )}

      {/* Face */}
      <Ellipse cx={84} cy={143} rx={10} ry={6} fill={Colors.cheek} />
      <Ellipse cx={156} cy={143} rx={10} ry={6} fill={Colors.cheek} />
      {happy ? (
        <>
          <Path
            d="M 98 124 C 99 116 109 116 111 124"
            fill="none"
            stroke={Colors.navy}
            strokeWidth={3.4}
            strokeLinecap="round"
          />
          <Path
            d="M 130 124 C 131 116 141 116 143 124"
            fill="none"
            stroke={Colors.navy}
            strokeWidth={3.4}
            strokeLinecap="round"
          />
          <Path
            d="M 111 146 C 113 152 117 152 120 147 C 123 152 127 152 129 146"
            fill="none"
            stroke={Colors.navy}
            strokeWidth={3.2}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </>
      ) : expression === 'wink' ? (
        <>
          <Path
            d="M 98 124 C 99 116 109 116 111 124"
            fill="none"
            stroke={Colors.navy}
            strokeWidth={3.4}
            strokeLinecap="round"
          />
          <Ellipse
            cx={136}
            cy={123}
            rx={3.8}
            ry={8.4}
            transform="rotate(5 136 123)"
            fill={Colors.navy}
          />
          <Path
            d="M 108 146 C 114 153 124 153 131 146"
            fill="none"
            stroke={Colors.navy}
            strokeWidth={3.2}
            strokeLinecap="round"
          />
        </>
      ) : expression === 'sleepy' ? (
        <>
          <Path
            d="M 97 121 C 100 127 109 127 112 121"
            fill="none"
            stroke={Colors.navy}
            strokeWidth={3.4}
            strokeLinecap="round"
          />
          <Path
            d="M 129 121 C 132 127 141 127 144 121"
            fill="none"
            stroke={Colors.navy}
            strokeWidth={3.4}
            strokeLinecap="round"
          />
          <Ellipse
            cx={120}
            cy={148}
            rx={4.6}
            ry={5.6}
            fill="none"
            stroke={Colors.navy}
            strokeWidth={2.8}
          />
        </>
      ) : (
        <>
          <Ellipse
            cx={105}
            cy={123}
            rx={3.4}
            ry={7.6}
            transform="rotate(-5 105 123)"
            fill={Colors.navy}
          />
          <Ellipse
            cx={136}
            cy={123}
            rx={3.8}
            ry={8.4}
            transform="rotate(5 136 123)"
            fill={Colors.navy}
          />
          <Path
            d="M 111 146 C 116 152 124 152 129 146"
            fill="none"
            stroke={Colors.navy}
            strokeWidth={3.2}
            strokeLinecap="round"
          />
        </>
      )}

      {/* Left arm */}
      <Path
        d="M 64 137 C 68 151 78 160 87 159"
        fill="none"
        stroke={Colors.navy}
        strokeWidth={6.5}
        strokeLinecap="round"
      />
      <Ellipse
        cx={89}
        cy={158}
        rx={8}
        ry={7}
        transform="rotate(15 89 158)"
        fill={Colors.navy}
      />

      {/* Star, held in the right hand */}
      {star ? (
        <Path
          d={starPath}
          fill={Colors.star}
          stroke={Colors.navy}
          strokeWidth={5}
          strokeLinejoin="round"
          transform="rotate(-8 205 108)"
        />
      ) : null}

      {/* Right arm */}
      <Path
        d="M 172 134 C 181 132 189 127 193 121"
        fill="none"
        stroke={Colors.navy}
        strokeWidth={6.5}
        strokeLinecap="round"
      />
      <Ellipse
        cx={196}
        cy={119}
        rx={8}
        ry={7}
        transform="rotate(25 196 119)"
        fill={Colors.navy}
      />
    </Svg>
  );
}

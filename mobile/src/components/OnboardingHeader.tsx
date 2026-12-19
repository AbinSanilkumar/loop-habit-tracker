import React from 'react';
import {
  Pressable,
  Text,
  View,
  useWindowDimensions,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Path } from 'react-native-svg';

import OnboardingProgressDots from './OnboardingProgressDots';
import { Colors } from '../theme/colors';
import { createThemedStyles } from '../theme/themedStyles';

const clamp = (value: number, min: number, max: number) =>
  Math.min(max, Math.max(min, value));

type Props = {
  step: number;
  title: string;
  subtitle?: string;
  onBack?: () => void;
  activeColor?: string;
};

export default function OnboardingHeader({
  step,
  title,
  subtitle,
  onBack,
  activeColor = Colors.primaryDark,
}: Props) {
  const { width, height } = useWindowDimensions();
  const insets = useSafeAreaInsets();

  const horizontalPadding = clamp(width * 0.05, 16, 24);
  const topPadding = Math.max(
    Math.round(clamp(height * 0.038, 20, 34)),
    insets.top + 10
  );
  const dotSize = Math.round(clamp(width * 0.028, 8, 11));
  const dotGap = Math.round(clamp(width * 0.018, 5, 7));
  const backSize = Math.round(clamp(width * 0.1, 36, 42));
  const headingSize = Math.round(clamp(width * 0.072, 22, 30));
  const headingLineHeight = Math.round(headingSize * 1.18);
  const subtitleSize = Math.round(clamp(width * 0.037, 13, 16));

  return (
    <View>
      {onBack ? (
        <Pressable
          onPress={onBack}
          accessibilityRole="button"
          accessibilityLabel="Go back"
          hitSlop={10}
          android_ripple={{ color: 'rgba(82, 123, 154, 0.14)' }}
          style={({ pressed }) => [
            styles.backButton,
            {
              width: backSize,
              height: backSize,
              borderRadius: backSize / 2,
              left: horizontalPadding,
              top: topPadding + dotSize / 2 - backSize / 2,
            },
            pressed && styles.pressed,
          ]}
        >
          <Svg width={18} height={18} viewBox="0 0 18 18">
            <Path
              d="M 11.5 4.5 L 6 10 L 11.5 15.5"
              fill="none"
              stroke={Colors.navy}
              strokeWidth={2.4}
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </Svg>
        </Pressable>
      ) : null}

      <View
        style={{
          paddingTop: topPadding,
          paddingHorizontal: horizontalPadding,
        }}
      >
        <OnboardingProgressDots
          activeIndex={step - 1}
          size={dotSize}
          gap={dotGap}
          activeColor={activeColor}
          style={{ alignSelf: 'center' }}
        />

        <Text
          accessibilityRole="header"
          style={[
            styles.title,
            {
              marginTop: Math.round(clamp(height * 0.026, 14, 26)),
              fontSize: headingSize,
              lineHeight: headingLineHeight,
            },
          ]}
        >
          {title}
        </Text>

        {subtitle ? (
          <Text
            style={[
              styles.subtitle,
              {
                fontSize: subtitleSize,
                lineHeight: Math.round(subtitleSize * 1.35),
              },
            ]}
          >
            {subtitle}
          </Text>
        ) : null}
      </View>
    </View>
  );
}

const styles = createThemedStyles({
  backButton: {
    position: 'absolute',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Colors.background,
    borderWidth: 1.5,
    borderColor: Colors.border,
    elevation: 1,
  },
  pressed: {
    opacity: 0.8,
    transform: [{ scale: 0.96 }],
  },
  title: {
    fontWeight: '700',
    color: Colors.ink,
    textAlign: 'center',
    letterSpacing: -0.3,
  },
  subtitle: {
    marginTop: 6,
    fontWeight: '400',
    color: Colors.textMuted,
    textAlign: 'center',
  },
});

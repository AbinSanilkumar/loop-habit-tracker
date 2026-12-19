import React, { useCallback, useState } from 'react';
import {
  View,
  Text,
  Pressable,
  useWindowDimensions,
  LayoutChangeEvent,
} from 'react-native';
import { useFonts } from 'expo-font';
import { Pacifico_400Regular } from '@expo-google-fonts/pacifico/400Regular';
import { Kalam_700Bold } from '@expo-google-fonts/kalam/700Bold';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import LoopClouds from '../components/LoopClouds';
import LoopLandscape from '../components/LoopLandscape';
import LoopMascot from '../components/LoopMascot';
import { Colors } from '../theme/colors';
import { createThemedStyles } from '../theme/themedStyles';

const clamp = (value: number, min: number, max: number) =>
  Math.min(max, Math.max(min, value));

type Props = {
  onStart: () => void;
};

export default function WelcomeScreen({ onStart }: Props) {
  const [fontsLoaded, fontError] = useFonts({
    Pacifico: Pacifico_400Regular,
    KalamBold: Kalam_700Bold,
  });
  const insets = useSafeAreaInsets();
  const customFontsReady = fontsLoaded && !fontError;

  const window = useWindowDimensions();
  const [layout, setLayout] = useState({
    width: window.width,
    height: window.height,
  });

  const handleLayout = useCallback((event: LayoutChangeEvent) => {
    const { width, height } = event.nativeEvent.layout;
    setLayout((previous) =>
      previous.width === width && previous.height === height
        ? previous
        : { width, height }
    );
  }, []);

  const { width, height } = layout;

  const logoSize = Math.round(clamp(width * 0.165, 44, 70));
  const mascotSize = Math.min(width * 0.6, height * 0.3);
  const messageFontSize = Math.round(clamp(width * 0.051, 19, 21));
  const messageLineHeight = Math.round(messageFontSize * 1.3);
  const messageTextStyle = {
    fontSize: messageFontSize,
    lineHeight: messageLineHeight,
  };
  const buttonWidth = Math.min(width * 0.68, 320);
  const buttonHeight = Math.round(clamp(height * 0.058, 44, 50));
  const buttonTextSize = Math.round(clamp(width * 0.047, 15, 19));
  const buttonBottomGap = Math.round(clamp(height * 0.04, 16, 32));
  const buttonTop = Math.min(
    height * 0.82,
    height - buttonHeight - buttonBottomGap
  );

  const handleStart = () => {
    onStart();
  };

  const logoStyles = [
    styles.logo,
    { fontSize: logoSize },
    customFontsReady ? styles.logoFont : styles.logoFallback,
  ];
  const messageStyles = [
    styles.message,
    messageTextStyle,
    customFontsReady ? styles.messageFont : styles.messageFallback,
  ];

  return (
    <View style={styles.safeArea}>

      <View
        style={[
          styles.safeFrame,
          {
            paddingTop: insets.top,
            paddingBottom: insets.bottom,
          },
        ]}
      >
        <View style={styles.container} onLayout={handleLayout}>
        <LoopClouds width={width} height={height} />
        <LoopLandscape width={width} height={height} />

        {/* Logo */}
        <View style={[styles.logoContainer, { top: height * 0.1 }]}>
          <Text style={logoStyles}>Loop</Text>
        </View>

        {/* Mascot, standing on the crest of the hill */}
        <View
          style={[
            styles.mascotContainer,
            { top: height * 0.6 - mascotSize * 0.93 },
          ]}
        >
          <LoopMascot size={mascotSize} />
        </View>

        {/* Welcome text */}
        <View style={[styles.messageContainer, { top: height * 0.665 }]}>
          <Text numberOfLines={1} style={messageStyles}>
            Your goals,
          </Text>
          <Text numberOfLines={1} style={messageStyles}>
            habits & tasks
          </Text>
          <Text numberOfLines={1} style={messageStyles}>
            in a loop{' '}
            <Text
              style={[
                styles.infinity,
                { fontSize: Math.round(messageFontSize * 1.1) },
              ]}
            >
              ∞
            </Text>
          </Text>
        </View>

        {/* Get Started */}
        <Pressable
          onPress={handleStart}
          accessibilityRole="button"
          accessibilityLabel="Get started with Loop"
          android_ripple={{ color: 'rgba(255, 255, 255, 0.18)' }}
          style={({ pressed }) => [
            styles.button,
            {
              top: buttonTop,
              left: (width - buttonWidth) / 2,
              width: buttonWidth,
              height: buttonHeight,
              borderRadius: buttonHeight / 2,
            },
            pressed && styles.buttonPressed,
          ]}
        >
          <Text style={[styles.buttonText, { fontSize: buttonTextSize }]}>
            {"Let's Get Started"}
          </Text>
          <Text style={[styles.arrow, { fontSize: Math.round(buttonTextSize * 1.2) }]}>
            →
          </Text>
        </Pressable>
        </View>
      </View>
    </View>
  );
}

const styles = createThemedStyles({
  safeArea: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  safeFrame: {
    flex: 1,
  },
  container: {
    flex: 1,
    backgroundColor: Colors.background,
    overflow: 'hidden',
  },
  logoContainer: {
    position: 'absolute',
    left: 0,
    right: 0,
    alignItems: 'center',
    zIndex: 2,
  },
  logo: {
    color: Colors.primaryDark,
    letterSpacing: 0,
  },
  logoFont: {
    fontFamily: 'Pacifico',
  },
  logoFallback: {
    fontWeight: '800',
  },
  mascotContainer: {
    position: 'absolute',
    left: 0,
    right: 0,
    alignItems: 'center',
    zIndex: 2,
  },
  messageContainer: {
    position: 'absolute',
    left: 0,
    right: 0,
    alignItems: 'center',
    paddingHorizontal: 24,
    zIndex: 2,
  },
  message: {
    fontStyle: 'italic',
    color: Colors.ink,
    textAlign: 'center',
  },
  messageFont: {
    fontFamily: 'KalamBold',
  },
  messageFallback: {
    fontWeight: '700',
  },
  infinity: {
    color: Colors.primaryDark,
    fontWeight: 'bold',
  },
  button: {
    position: 'absolute',
    backgroundColor: Colors.primaryDark,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 12,
    overflow: 'hidden',
    elevation: 4,
    shadowColor: Colors.navy,
    shadowOpacity: 0.25,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 3 },
    zIndex: 3,
  },
  buttonPressed: {
    opacity: 0.9,
    transform: [{ scale: 0.97 }],
  },
  buttonText: {
    color: '#FFFFFF',
    fontWeight: 'bold',
  },
  arrow: {
    color: '#FFFFFF',
    fontWeight: 'bold',
  },
});

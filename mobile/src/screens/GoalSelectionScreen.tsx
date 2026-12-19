import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  LayoutChangeEvent,
  ScrollView,
  Text,
  View,
  useWindowDimensions,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import FocusOptionCard, {
  FocusCardMetrics,
} from '../components/FocusOptionCard';
import LoopMascot from '../components/LoopMascot';
import OnboardingHeader from '../components/OnboardingHeader';
import OnboardingLandscape from '../components/OnboardingLandscape';
import PrimaryButton from '../components/PrimaryButton';
import SmallSparkle from '../components/SmallSparkle';
import { GOAL_CATEGORIES } from '../data/goals';
import {
  GoalId,
  loadGoalSelections,
  saveGoalSelections,
  saveOnboardingProgress,
} from '../storage/onboardingStorage';
import { Colors } from '../theme/colors';
import { createThemedStyles } from '../theme/themedStyles';
import { showStorageErrorAlert } from '../utils/storageErrors';

const clamp = (value: number, min: number, max: number) =>
  Math.min(max, Math.max(min, value));

const MASCOT_FEET_RATIO = 0.9375;

type Props = {
  onContinue: () => void;
  onBack: () => void;
};

export default function GoalSelectionScreen({ onContinue, onBack }: Props) {
  const window = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const [layout, setLayout] = useState({
    width: window.width,
    height: window.height,
  });
  const [selected, setSelected] = useState<GoalId[]>([]);
  const [showError, setShowError] = useState(false);
  const [saving, setSaving] = useState(false);
  const [loadAttempt, setLoadAttempt] = useState(0);
  const interactedRef = useRef(false);
  const savingRef = useRef(false);
  const mountedRef = useRef(true);

  useEffect(() => {
    mountedRef.current = true;

    return () => {
      mountedRef.current = false;
    };
  }, []);

  const handleLayout = useCallback((event: LayoutChangeEvent) => {
    const { width, height } = event.nativeEvent.layout;
    setLayout((previous) =>
      previous.width === width && previous.height === height
        ? previous
        : { width, height }
    );
  }, []);

  useEffect(() => {
    let active = true;

    loadGoalSelections()
      .then((stored) => {
        if (active && !interactedRef.current && stored.length > 0) {
          setSelected(stored);
        }
      })
      .catch((error) => {
        if (!active) {
          return;
        }

        showStorageErrorAlert(
          'Could not load your goal choices',
          error,
          {
            onRetry: () =>
              setLoadAttempt((current) => current + 1),
            onGoBack: onBack,
          }
        );
      });

    return () => {
      active = false;
    };
  }, [loadAttempt, onBack]);

  const toggle = useCallback((id: GoalId) => {
    interactedRef.current = true;
    setShowError(false);
    setSelected((current) =>
      current.includes(id)
        ? current.filter((item) => item !== id)
        : [...current, id]
    );
  }, []);

  const handleContinue = useCallback(async () => {
    if (selected.length === 0) {
      setShowError(true);
      return;
    }

    if (savingRef.current) {
      return;
    }

    savingRef.current = true;
    setSaving(true);

    try {
      await saveGoalSelections(selected);
      await saveOnboardingProgress('personalize');

      if (!mountedRef.current) {
        return;
      }

      setSaving(false);
      onContinue();
    } catch (error) {
      if (!mountedRef.current) {
        return;
      }

      setSaving(false);
      showStorageErrorAlert('Could not save your choices', error);
    } finally {
      savingRef.current = false;
    }
  }, [onContinue, selected]);

  const { width, height } = layout;

  if (!width || !height) {
    return null;
  }

  const hPad = Math.round(clamp(width * 0.05, 16, 24));
  const scrollTop = Math.round(clamp(height * 0.016, 10, 18));
  const cardHeight = Math.round(clamp(height * 0.09, 58, 78));
  const cardGap = Math.round(clamp(height * 0.012, 8, 12));
  const cardRadius = Math.round(clamp(cardHeight * 0.24, 16, 22));
  const iconSize = Math.round(clamp(cardHeight * 0.48, 28, 38));
  const iconColumnWidth = Math.round(iconSize * 1.5);
  const iconGap = Math.round(clamp(cardHeight * 0.12, 8, 12));
  const cardHorizontalPadding = Math.round(
    clamp(cardHeight * 0.2, 12, 18)
  );
  const titleSize = Math.round(clamp(cardHeight * 0.24, 15, 19));
  const subtitleSize = Math.round(clamp(titleSize * 0.68, 11, 13));
  const circleSize = Math.round(clamp(cardHeight * 0.3, 22, 28));

  const cardMetrics: FocusCardMetrics = {
    height: cardHeight,
    radius: cardRadius,
    horizontalPadding: cardHorizontalPadding,
    iconColumnWidth,
    iconGap,
    titleSize,
    subtitleSize,
    circleSize,
  };

  const bottomMargin = Math.max(
    Math.round(clamp(height * 0.04, 18, 32)),
    insets.bottom + 10
  );
  const buttonHeight = Math.round(clamp(height * 0.058, 46, 54));
  const buttonWidth = Math.min(width - hPad * 2, 360);
  const buttonTextSize = Math.round(clamp(width * 0.045, 15, 18));
  const mascotSize = Math.round(clamp(width * 0.25, 74, 108));
  const mascotFeet = Math.round(mascotSize * MASCOT_FEET_RATIO);
  const mascotGap = 4;
  const footerHeight = mascotFeet + mascotGap + buttonHeight + bottomMargin;
  const hillTopY = height - footerHeight + mascotFeet;
  const sparkleLarge = Math.round(clamp(width * 0.036, 12, 18));
  const sparkleSmall = Math.round(clamp(width * 0.026, 9, 13));

  return (
    <View style={styles.container} onLayout={handleLayout}>

      <OnboardingLandscape
        width={width}
        height={height}
        hillTopY={hillTopY}
      />

      <OnboardingHeader
        step={2}
        title="What's your main goal?"
        subtitle="Choose what you'd like to improve."
        onBack={onBack}
      />

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={{
          paddingTop: scrollTop,
          paddingHorizontal: hPad,
          paddingBottom: 6,
          gap: cardGap,
        }}
        showsVerticalScrollIndicator={false}
      >
        {GOAL_CATEGORIES.map((option) => {
          const Icon = option.Icon;

          return (
            <FocusOptionCard
              key={option.id}
              title={option.title}
              subtitle={option.subtitle}
              icon={<Icon size={iconSize} />}
              selected={selected.includes(option.id)}
              metrics={cardMetrics}
              onPress={() => toggle(option.id)}
              selectedBorderColor={Colors.primaryDark}
              subtitleLines={2}
              animateSelect
            />
          );
        })}
      </ScrollView>

      {showError ? (
        <View
          pointerEvents="none"
          style={[styles.errorWrap, { bottom: footerHeight + 8 }]}
        >
          <Text accessibilityLiveRegion="polite" style={styles.errorText}>
            Choose at least one goal to continue
          </Text>
        </View>
      ) : null}

      <View style={[styles.footer, { paddingBottom: bottomMargin }]}>
        <View
          style={[
            styles.mascotWrap,
            { width: mascotSize * 1.8, height: mascotFeet },
          ]}
        >
          <SmallSparkle
            size={sparkleLarge}
            color={Colors.star}
            style={{ position: 'absolute', left: 0, top: mascotFeet * 0.16 }}
          />
          <SmallSparkle
            size={sparkleSmall}
            color={Colors.secondary}
            style={{ position: 'absolute', right: 2, top: mascotFeet * 0.42 }}
          />
          <View
            style={{
              width: mascotSize,
              height: mascotFeet,
              overflow: 'hidden',
            }}
          >
            <LoopMascot
              size={mascotSize}
              expression="happy"
              sparkleColor={Colors.accent}
            />
          </View>
        </View>

        <PrimaryButton
          label="Continue"
          onPress={handleContinue}
          loading={saving}
          loadingLabel="Saving..."
          height={buttonHeight}
          fontSize={buttonTextSize}
          accessibilityLabel="Continue to personalization"
          style={{
            marginTop: mascotGap,
            width: buttonWidth,
            alignSelf: 'center',
          }}
        />
      </View>
    </View>
  );
}

const styles = createThemedStyles({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  scroll: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  errorWrap: {
    position: 'absolute',
    left: 0,
    right: 0,
    alignItems: 'center',
    paddingHorizontal: 24,
  },
  errorText: {
    backgroundColor: Colors.background,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: Colors.border,
    paddingHorizontal: 12,
    paddingVertical: 6,
    overflow: 'hidden',
    color: Colors.error,
    fontSize: 13,
    fontWeight: '600',
    textAlign: 'center',
    elevation: 2,
  },
  footer: {
    alignItems: 'center',
  },
  mascotWrap: {
    alignItems: 'center',
    justifyContent: 'flex-end',
  },
});

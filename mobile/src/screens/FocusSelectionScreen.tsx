import React, {
  useCallback,
  useEffect,
  useRef,
  useState,
} from 'react';
import {
  LayoutChangeEvent,
  Pressable,
  Text,
  View,
  useWindowDimensions,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import FocusOptionCard, {
  FocusCardMetrics,
} from '../components/FocusOptionCard';
import { GoalsIcon, HabitsIcon, TodoIcon } from '../components/FocusIcons';
import LoopMascot from '../components/LoopMascot';
import OnboardingLandscape from '../components/OnboardingLandscape';
import {
  FocusId,
  loadFocusSelections,
  saveFocusSelections,
  saveOnboardingProgress,
} from '../storage/onboardingStorage';
import { Colors } from '../theme/colors';
import { createThemedStyles } from '../theme/themedStyles';
import { showStorageErrorAlert } from '../utils/storageErrors';

const clamp = (value: number, min: number, max: number) =>
  Math.min(max, Math.max(min, value));

const OPTIONS: { id: FocusId; title: string; subtitle: string }[] = [
  { id: 'goals', title: 'Goals', subtitle: 'Set and track big goals' },
  { id: 'todo', title: 'To-do', subtitle: 'Manage your daily tasks' },
  { id: 'habits', title: 'Habits', subtitle: 'Build better routines' },
];

const DOTS = [0, 1, 2];

const MASCOT_VISIBLE_TOP_RATIO = 0.158;
const MASCOT_FEET_RATIO = 0.9375;
const MASCOT_VISIBLE_HEIGHT_RATIO =
  MASCOT_FEET_RATIO - MASCOT_VISIBLE_TOP_RATIO;

type Props = {
  onContinue: (selected: FocusId[]) => void;
};

export default function FocusSelectionScreen({ onContinue }: Props) {
  const window = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const [layout, setLayout] = useState({
    width: window.width,
    height: window.height,
  });
  const [selected, setSelected] = useState<FocusId[]>(['goals']);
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

    loadFocusSelections()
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
          'Could not load your focus choices',
          error,
          {
            onRetry: () =>
              setLoadAttempt((current) => current + 1),
          }
        );
      });

    return () => {
      active = false;
    };
  }, [loadAttempt]);

  const toggle = useCallback((id: FocusId) => {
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
      await saveFocusSelections(selected);
      await saveOnboardingProgress('goals');

      if (!mountedRef.current) {
        return;
      }

      setSaving(false);
      onContinue(selected);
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

  const hPad = Math.round(clamp(width * 0.045, 14, 20));
  const topPad = Math.max(
    Math.round(clamp(height * 0.045, 24, 40)),
    insets.top + 10
  );
  const dotSize = Math.round(clamp(width * 0.028, 8, 11));
  const dotGap = Math.round(clamp(width * 0.018, 5, 7));
  const headingMarginTop = Math.round(clamp(height * 0.075, 40, 64));
  const headingFontSize = Math.round(clamp(width * 0.082, 24, 32));
  const headingLineHeight = Math.round(headingFontSize * 1.18);
  const headingBlockHeight = headingLineHeight * 2;
  const cardsMarginTop = Math.round(clamp(height * 0.032, 16, 28));
  const cardHeight = Math.round(clamp(height * 0.115, 64, 98));
  const cardGap = Math.round(clamp(height * 0.025, 10, 22));
  const cardsBlockHeight = cardHeight * 3 + cardGap * 2;
  const cardsTop =
    topPad +
    dotSize +
    headingMarginTop +
    headingBlockHeight +
    cardsMarginTop;
  const cardsBottom = cardsTop + cardsBlockHeight;

  const buttonBottomMargin = Math.max(
    Math.round(clamp(height * 0.045, 20, 40)),
    insets.bottom + 12
  );
  const buttonHeight = Math.round(clamp(height * 0.062, 44, 54));
  const buttonTop = height - buttonBottomMargin - buttonHeight;
  const buttonWidth = Math.round(width * 0.76);
  const buttonTextSize = Math.round(clamp(width * 0.047, 15, 19));

  const feetGap = Math.round(clamp(height * 0.016, 8, 16));
  const feetY = buttonTop - feetGap;
  const mascotGap = Math.round(clamp(height * 0.02, 10, 24));
  const availableMascotHeight = feetY - cardsBottom - mascotGap;
  const mascotSize = Math.round(
    clamp(
      availableMascotHeight / MASCOT_VISIBLE_HEIGHT_RATIO,
      96,
      width * 0.56
    )
  );
  const mascotTop = Math.round(feetY - mascotSize * MASCOT_FEET_RATIO);
  const hillTopY = feetY + 2;

  const cardRadius = Math.round(clamp(cardHeight * 0.22, 16, 24));
  const iconSize = Math.round(clamp(cardHeight * 0.5, 34, 48));
  const iconColumnWidth = Math.round(iconSize * 1.45);
  const iconGap = Math.round(clamp(cardHeight * 0.13, 10, 14));
  const cardHorizontalPadding = Math.round(
    clamp(cardHeight * 0.22, 14, 22)
  );
  const titleSize = Math.round(clamp(cardHeight * 0.225, 16, 22));
  const subtitleSize = Math.round(clamp(titleSize * 0.74, 12, 16));
  const circleSize = Math.round(clamp(cardHeight * 0.3, 24, 30));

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

  const iconFor = (id: FocusId) => {
    if (id === 'goals') {
      return <GoalsIcon size={iconSize} />;
    }

    if (id === 'todo') {
      return <TodoIcon size={iconSize} />;
    }

    return <HabitsIcon size={iconSize} />;
  };

  return (
    <View style={styles.container} onLayout={handleLayout}>

      <OnboardingLandscape
          width={width}
          height={height}
          hillTopY={hillTopY}
        />

        <View style={styles.topContent}>
          <View
            accessible
            accessibilityLabel="Step 1 of 3"
            style={[styles.dotsRow, { marginTop: topPad }]}
          >
            {DOTS.map((dot) => (
              <View
                key={dot}
                style={{
                  width: dotSize,
                  height: dotSize,
                  borderRadius: dotSize / 2,
                  marginHorizontal: dotGap / 2,
                  backgroundColor:
                    dot === 0 ? Colors.ink : Colors.dotInactive,
                }}
              />
            ))}
          </View>

          <Text
            accessibilityRole="header"
            style={[
              styles.heading,
              {
                marginTop: headingMarginTop,
                paddingHorizontal: hPad,
                fontSize: headingFontSize,
                lineHeight: headingLineHeight,
              },
            ]}
          >
            {'What do you want\nto focus on?'}
          </Text>

          <View
            style={[
              styles.cards,
              {
                marginTop: cardsMarginTop,
                paddingHorizontal: hPad,
                gap: cardGap,
              },
            ]}
          >
            {OPTIONS.map((option) => (
              <FocusOptionCard
                key={option.id}
                title={option.title}
                subtitle={option.subtitle}
                icon={iconFor(option.id)}
                selected={selected.includes(option.id)}
                metrics={cardMetrics}
                onPress={() => toggle(option.id)}
              />
            ))}
          </View>
        </View>

        <View
          pointerEvents="none"
          style={[
            styles.mascot,
            { top: mascotTop, left: (width - mascotSize) / 2 },
          ]}
        >
          <LoopMascot
            size={mascotSize}
            expression="happy"
            star
            sparkleColor={Colors.accent}
          />
        </View>

        {showError ? (
          <View
            pointerEvents="none"
            style={[
              styles.errorWrap,
              { bottom: buttonBottomMargin + buttonHeight + 10 },
            ]}
          >
            <Text
              accessibilityLiveRegion="polite"
              style={styles.errorText}
            >
              Pick at least one focus to continue
            </Text>
          </View>
        ) : null}

        <Pressable
          onPress={handleContinue}
          disabled={saving}
          accessibilityRole="button"
          accessibilityLabel="Continue to the next step"
          android_ripple={{ color: 'rgba(82, 123, 154, 0.14)' }}
          style={({ pressed }) => [
            styles.button,
            {
              left: (width - buttonWidth) / 2,
              top: buttonTop,
              width: buttonWidth,
              height: buttonHeight,
              borderRadius: buttonHeight / 2,
            },
            pressed && styles.buttonPressed,
            saving && styles.buttonSaving,
          ]}
        >
          <Text
            style={[styles.buttonText, { fontSize: buttonTextSize }]}
          >
            {saving ? 'Saving...' : 'Continue'}
          </Text>
          {saving ? null : (
            <Text
              style={[
                styles.buttonArrow,
                { fontSize: Math.round(buttonTextSize * 1.15) },
              ]}
            >
              →
            </Text>
          )}
        </Pressable>
    </View>
  );
}

const styles = createThemedStyles({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
    overflow: 'hidden',
  },
  topContent: {
    width: '100%',
  },
  dotsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  heading: {
    fontWeight: '700',
    color: Colors.ink,
    textAlign: 'center',
    letterSpacing: -0.4,
  },
  cards: {
    width: '100%',
  },
  mascot: {
    position: 'absolute',
    alignItems: 'center',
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
    paddingHorizontal: 12,
    paddingVertical: 6,
    overflow: 'hidden',
    color: Colors.error,
    fontSize: 13,
    fontWeight: '600',
    textAlign: 'center',
  },
  button: {
    position: 'absolute',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    overflow: 'hidden',
    backgroundColor: Colors.background,
    borderWidth: 1.5,
    borderColor: Colors.primaryDark,
    elevation: 3,
    shadowColor: Colors.navy,
    shadowOpacity: 0.2,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 3 },
  },
  buttonPressed: {
    opacity: 0.9,
    transform: [{ scale: 0.98 }],
  },
  buttonSaving: {
    opacity: 0.7,
  },
  buttonText: {
    color: Colors.navy,
    fontWeight: '700',
  },
  buttonArrow: {
    color: Colors.navy,
    fontWeight: '700',
  },
});

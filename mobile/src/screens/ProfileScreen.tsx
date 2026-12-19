import React, { useEffect, useRef, useState } from 'react';
import {
  Pressable,
  ScrollView,
  Text,
  View,
  useWindowDimensions,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import appConfig from '../../app.json';
import { expressionForAvatar } from '../components/AvatarPicker';
import type { MainTab } from '../components/BottomNavigation';
import DataBackupModal from '../components/DataBackupModal';
import {
  ArrowLeftIcon,
  BellIcon,
  ChevronRightIcon,
} from '../components/DashboardIcons';
import EditProfileModal from '../components/EditProfileModal';
import { GoalsIcon, HabitsIcon, TodoIcon } from '../components/FocusIcons';
import FocusAlarmSettingsModal from '../components/FocusAlarmSettingsModal';
import FocusSettingsModal from '../components/FocusSettingsModal';
import LoopMascot from '../components/LoopMascot';
import {
  BackupCloudIcon,
  PaletteIcon,
  SettingsGearIcon,
  ThemeSwatch,
} from '../components/ProfileIcons';
import ProfileScene from '../components/ProfileScene';
import ProfileSettingsModal from '../components/ProfileSettingsModal';
import ReminderSettingsModal from '../components/ReminderSettingsModal';
import ThemeSettingsModal from '../components/ThemeSettingsModal';
import { syncTaskReminders } from '../services/taskReminderService';
import {
  AvatarId,
  DEFAULT_REMINDER,
  ReminderSettings,
  loadAvatar,
  loadProfileName,
  loadReminder,
  saveAvatar,
  saveProfileName,
  saveReminder,
} from '../storage/onboardingStorage';
import {
  FocusStore,
  loadFocusStore,
  subscribeFocusStore,
  updateFocusSettings,
} from '../storage/focusStorage';
import {
  FocusAlarmStore,
  loadFocusAlarmStore,
  saveFocusAlarmSettings,
} from '../storage/focusAlarmStorage';
import type { FocusAlarmSettings } from '../utils/focusAlarm';
import { FocusSettings } from '../utils/focusTimer';
import { Colors } from '../theme/colors';
import { createThemedStyles } from '../theme/themedStyles';
import { showStorageErrorAlert } from '../utils/storageErrors';

const clamp = (value: number, min: number, max: number) =>
  Math.min(max, Math.max(min, value));

const APP_VERSION = appConfig.expo.version;

type Props = {
  onGoHome: () => void;
  onNavigate: (tab: MainTab) => void;
};

type SettingsRowProps = {
  icon: React.ReactNode;
  title: string;
  onPress: () => void;
  accessibilityLabel: string;
  last?: boolean;
  trailing?: React.ReactNode;
};

function SettingsRow({
  icon,
  title,
  onPress,
  accessibilityLabel,
  last = false,
  trailing,
}: SettingsRowProps) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      style={({ pressed }) => [
        styles.row,
        !last && styles.rowDivider,
        pressed && styles.rowPressed,
      ]}
    >
      <View style={styles.rowIcon}>{icon}</View>
      <Text style={styles.rowTitle}>{title}</Text>
      <View style={styles.rowTrailing}>
        {trailing}
        <ChevronRightIcon size={18} color={Colors.navy} />
      </View>
    </Pressable>
  );
}

export default function ProfileScreen({ onGoHome, onNavigate }: Props) {
  const { width, height } = useWindowDimensions();
  const insets = useSafeAreaInsets();

  const [name, setName] = useState('');
  const [avatar, setAvatar] = useState<AvatarId>('default');
  const [reminder, setReminder] =
    useState<ReminderSettings>(DEFAULT_REMINDER);
  const [focusStore, setFocusStore] = useState<FocusStore | null>(null);
  const [focusAlarmStore, setFocusAlarmStore] =
    useState<FocusAlarmStore | null>(null);
  const [hydrated, setHydrated] = useState(false);
  const [loadAttempt, setLoadAttempt] = useState(0);
  const focusSavingRef = useRef(false);
  const focusRevisionRef = useRef(0);
  const mountedRef = useRef(true);

  const [editOpen, setEditOpen] = useState(false);
  const [reminderOpen, setReminderOpen] = useState(false);
  const [themeOpen, setThemeOpen] = useState(false);
  const [dataOpen, setDataOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [focusSettingsOpen, setFocusSettingsOpen] = useState(false);
  const [focusAlarmOpen, setFocusAlarmOpen] = useState(false);

  useEffect(() => {
    mountedRef.current = true;

    return () => {
      mountedRef.current = false;
    };
  }, []);

  useEffect(() => {
    let active = true;

    Promise.all([loadProfileName(), loadAvatar(), loadReminder()])
      .then(([storedName, storedAvatar, storedReminder]) => {
        if (!active) {
          return;
        }

        setName(storedName);
        setAvatar(storedAvatar);
        setReminder(storedReminder);
        setHydrated(true);
      })
      .catch((error) => {
        if (!active) {
          return;
        }

        showStorageErrorAlert('Could not load your profile', error, {
          onRetry: () => {
            if (mountedRef.current) {
              setLoadAttempt((current) => current + 1);
            }
          },
        });
      });

    return () => {
      active = false;
    };
  }, [loadAttempt]);

  useEffect(() => {
    let active = true;

    const unsubscribe = subscribeFocusStore((store) => {
      if (!active) {
        return;
      }

      focusRevisionRef.current += 1;
      setFocusStore(store);
    });

    const requestRevision = focusRevisionRef.current;

    loadFocusStore()
      .then((stored) => {
        if (
          !active ||
          focusRevisionRef.current !== requestRevision
        ) {
          return;
        }

        setFocusStore(stored);
      })
      .catch((error) => {
        if (
          !active ||
          focusRevisionRef.current !== requestRevision
        ) {
          return;
        }

        showStorageErrorAlert('Could not load focus history', error, {
          onRetry: () => {
            if (mountedRef.current) {
              setLoadAttempt((current) => current + 1);
            }
          },
        });
      });

    return () => {
      active = false;
      unsubscribe();
    };
  }, [loadAttempt]);

  const saveProfile = async (
    nextName: string,
    nextAvatar: AvatarId
  ) => {
    try {
      await Promise.all([
        saveProfileName(nextName),
        saveAvatar(nextAvatar),
      ]);

      if (!mountedRef.current) {
        return;
      }

      setName(nextName.trim());
      setAvatar(nextAvatar);
      setEditOpen(false);
    } catch (error) {
      if (mountedRef.current) {
        showStorageErrorAlert('Could not save your profile', error);
      }
    }
  };

  const saveReminderPrefs = async (
    nextReminder: ReminderSettings
  ) => {
    try {
      await saveReminder(nextReminder);

      if (!mountedRef.current) {
        return;
      }

      setReminder(nextReminder);
      setReminderOpen(false);
      void syncTaskReminders().catch(() => undefined);
    } catch (error) {
      if (mountedRef.current) {
        showStorageErrorAlert('Could not save reminder', error);
      }
    }
  };

  const openFocusAlarmSettings = async () => {
    setSettingsOpen(false);

    try {
      const stored = await loadFocusAlarmStore();

      if (!mountedRef.current) {
        return;
      }

      setFocusAlarmStore(stored);
      setFocusAlarmOpen(true);
    } catch (error) {
      if (mountedRef.current) {
        showStorageErrorAlert('Could not load alarm settings', error);
      }
    }
  };

  const saveAlarmSettings = async (settings: FocusAlarmSettings) => {
    try {
      const next = await saveFocusAlarmSettings(settings);

      if (!mountedRef.current) {
        return;
      }

      setFocusAlarmStore(next);
      setFocusAlarmOpen(false);
      void syncTaskReminders().catch(() => undefined);
    } catch (error) {
      if (mountedRef.current) {
        showStorageErrorAlert('Could not save alarm settings', error);
      }
    }
  };

  const openFocusSettings = async () => {
    setSettingsOpen(false);
    const requestRevision = focusRevisionRef.current;

    try {
      const stored = await loadFocusStore();

      if (!mountedRef.current) {
        return;
      }

      if (focusRevisionRef.current === requestRevision) {
        setFocusStore(stored);
      }

      setFocusSettingsOpen(true);
    } catch (error) {
      if (mountedRef.current) {
        showStorageErrorAlert('Could not load timer settings', error);
      }
    }
  };

  const saveFocusSettings = async (settings: FocusSettings) => {
    if (focusSavingRef.current) {
      return;
    }

    focusSavingRef.current = true;

    try {
      const next = await updateFocusSettings(settings);

      if (!mountedRef.current) {
        return;
      }

      setFocusStore(next);
      setFocusSettingsOpen(false);
    } catch (error) {
      if (mountedRef.current) {
        showStorageErrorAlert('Could not save timer settings', error);
      }
    } finally {
      focusSavingRef.current = false;
    }
  };

  if (!hydrated) {
    return <View style={styles.loading} />;
  }

  const hPad = Math.round(clamp(width * 0.048, 16, 20));
  const contentWidth = Math.min(width - hPad * 2, 520);
  const avatarSize = Math.round(clamp(width * 0.27, 84, 108));
  const nameSize = Math.round(clamp(width * 0.056, 20, 24));
  const sceneHeight = Math.round(clamp(height * 0.21, 140, 170));
  const displayName = name.trim() || 'Friend';
  const expression = expressionForAvatar(avatar);

  return (
    <View style={styles.container}>

      <View
        pointerEvents="none"
        style={[styles.sceneLayer, { height: sceneHeight }]}
      >
        <ProfileScene
          width={width}
          height={sceneHeight}
          expression={expression}
        />
      </View>

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={{
          paddingHorizontal: hPad,
          paddingTop: Math.max(insets.top, 10) + 20,
          paddingBottom: sceneHeight + 16,
        }}
        showsVerticalScrollIndicator={false}
      >
        <View style={{ width: contentWidth, alignSelf: 'center' }}>
          <View style={styles.topBar}>
            <Pressable
              onPress={onGoHome}
              accessibilityRole="button"
              accessibilityLabel="Back to Home"
              hitSlop={8}
              style={({ pressed }) => [
                styles.topButton,
                pressed && styles.pressed,
              ]}
            >
              <ArrowLeftIcon size={22} color={Colors.navy} />
            </Pressable>

            <Text style={styles.logo}>Loop</Text>

            <Pressable
              onPress={() => setSettingsOpen(true)}
              accessibilityRole="button"
              accessibilityLabel="Open profile settings"
              hitSlop={8}
              style={({ pressed }) => [
                styles.topButton,
                pressed && styles.pressed,
              ]}
            >
              <SettingsGearIcon size={24} color={Colors.navy} />
            </Pressable>
          </View>

          <Pressable
            onPress={() => setEditOpen(true)}
            accessibilityRole="button"
            accessibilityLabel="Edit profile name and companion"
            style={({ pressed }) => [
              styles.avatarPressable,
              pressed && styles.avatarPressed,
            ]}
          >
            <View
              style={[
                styles.avatarOuter,
                {
                  width: avatarSize,
                  height: avatarSize,
                  borderRadius: avatarSize / 2,
                },
              ]}
            >
              <View
                style={[
                  styles.avatarInner,
                  {
                    width: avatarSize - 10,
                    height: avatarSize - 10,
                    borderRadius: (avatarSize - 10) / 2,
                  },
                ]}
              >
                <LoopMascot
                  size={avatarSize - 12}
                  expression={expression}
                  sparkles={false}
                  backpack={false}
                />
              </View>
            </View>
          </Pressable>

          <Text style={[styles.name, { fontSize: nameSize }]}>
            {displayName}
          </Text>
          <Text style={styles.tagline}>Keep looping! ∞</Text>

          <View style={styles.settingsCard}>
            <SettingsRow
              icon={<GoalsIcon size={19} />}
              title="My Goals"
              onPress={() => onNavigate('goals')}
              accessibilityLabel="Open My Goals"
            />
            <SettingsRow
              icon={<HabitsIcon size={15} />}
              title="My Habits"
              onPress={() => onNavigate('habits')}
              accessibilityLabel="Open My Habits"
            />
            <SettingsRow
              icon={<TodoIcon size={20} />}
              title="My Tasks"
              onPress={() => onNavigate('home')}
              accessibilityLabel="Open My Tasks on Home"
            />
            <SettingsRow
              icon={<BellIcon size={21} color={Colors.navy} />}
              title="Reminders"
              onPress={() => setReminderOpen(true)}
              accessibilityLabel="Open reminder preferences"
            />
            <SettingsRow
              icon={<PaletteIcon size={21} color={Colors.navy} />}
              title="Theme"
              onPress={() => setThemeOpen(true)}
              accessibilityLabel="Open appearance settings"
              trailing={
                <View style={styles.swatches}>
                  <ThemeSwatch size={14} />
                  <ThemeSwatch size={14} filled />
                </View>
              }
            />
            <SettingsRow
              icon={<BackupCloudIcon size={21} color={Colors.navy} />}
              title="Data & Backup"
              onPress={() => setDataOpen(true)}
              accessibilityLabel="Open data and backup information"
              last
            />
          </View>
        </View>
      </ScrollView>

      {editOpen ? (
        <EditProfileModal
          name={name}
          avatar={avatar}
          onClose={() => setEditOpen(false)}
          onSave={saveProfile}
        />
      ) : null}

      {reminderOpen ? (
        <ReminderSettingsModal
          reminder={reminder}
          onClose={() => setReminderOpen(false)}
          onSave={saveReminderPrefs}
        />
      ) : null}

      {themeOpen ? (
        <ThemeSettingsModal onClose={() => setThemeOpen(false)} />
      ) : null}

      {dataOpen ? (
        <DataBackupModal onClose={() => setDataOpen(false)} />
      ) : null}

      {settingsOpen ? (
        <ProfileSettingsModal
          version={APP_VERSION}
          onClose={() => setSettingsOpen(false)}
          onEditProfile={() => {
            setSettingsOpen(false);
            setEditOpen(true);
          }}
          onOpenFocusSettings={openFocusSettings}
          onOpenFocusAlarmSettings={openFocusAlarmSettings}
        />
      ) : null}

      {focusAlarmOpen && focusAlarmStore ? (
        <FocusAlarmSettingsModal
          settings={focusAlarmStore.settings}
          onClose={() => setFocusAlarmOpen(false)}
          onSave={saveAlarmSettings}
        />
      ) : null}

      {focusSettingsOpen && focusStore ? (
        <FocusSettingsModal
          settings={focusStore.settings}
          history={focusStore.history}
          onClose={() => setFocusSettingsOpen(false)}
          onSave={saveFocusSettings}
        />
      ) : null}
    </View>
  );
}

const styles = createThemedStyles({
  loading: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  sceneLayer: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    zIndex: 0,
  },
  scroll: {
    flex: 1,
    backgroundColor: 'transparent',
    zIndex: 1,
  },
  topBar: {
    height: 40,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  topButton: {
    width: 40,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },
  logo: {
    fontFamily: 'Pacifico',
    fontSize: 28,
    lineHeight: 40,
    color: Colors.primaryDark,
    textAlign: 'center',
    textAlignVertical: 'center',
    includeFontPadding: false,
  },
  avatarPressable: {
    alignSelf: 'center',
    marginTop: 16,
  },
  avatarPressed: {
    opacity: 0.82,
    transform: [{ scale: 0.98 }],
  },
  avatarOuter: {
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2.5,
    borderColor: Colors.navy,
    backgroundColor: Colors.secondary,
  },
  avatarInner: {
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
    backgroundColor: Colors.dashboardProgress,
  },
  name: {
    marginTop: 10,
    color: Colors.navy,
    fontWeight: '800',
    letterSpacing: -0.45,
    textAlign: 'center',
  },
  tagline: {
    marginTop: 1,
    color: Colors.textMuted,
    fontSize: 12.5,
    fontWeight: '600',
    textAlign: 'center',
  },
  settingsCard: {
    marginTop: 16,
    overflow: 'hidden',
    borderRadius: 19,
    borderWidth: 1.4,
    borderColor: Colors.border,
    backgroundColor: Colors.background,
  },
  row: {
    minHeight: 45,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 14,
  },
  rowDivider: {
    borderBottomWidth: 1,
    borderBottomColor: Colors.dashboardDivider,
  },
  rowPressed: {
    backgroundColor: Colors.cardFill,
  },
  rowIcon: {
    width: 27,
    height: 27,
    alignItems: 'center',
    justifyContent: 'center',
  },
  rowTitle: {
    flex: 1,
    marginLeft: 11,
    color: Colors.navy,
    fontSize: 14,
    fontWeight: '700',
    letterSpacing: -0.1,
  },
  rowTrailing: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
  },
  swatches: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  pressed: {
    opacity: 0.68,
  },
});

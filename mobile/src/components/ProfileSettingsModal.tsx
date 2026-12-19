import React from 'react';
import {
  Pressable,
  ScrollView,
  Text,
  View,
} from 'react-native';

import BottomSheetModal from './BottomSheetModal';
import {
  BellIcon,
  ChevronRightIcon,
} from './DashboardIcons';
import LoopMascot from './LoopMascot';
import {
  FocusRowIcon,
  PencilIcon,
} from './ProfileIcons';
import { Colors } from '../theme/colors';
import { createThemedStyles } from '../theme/themedStyles';

type Props = {
  version: string;
  onClose: () => void;
  onEditProfile: () => void;
  onOpenFocusSettings: () => void;
  onOpenFocusAlarmSettings: () => void;
};

export default function ProfileSettingsModal({
  version,
  onClose,
  onEditProfile,
  onOpenFocusSettings,
  onOpenFocusAlarmSettings,
}: Props) {
  return (
    <BottomSheetModal visible onClose={onClose}>
      <ScrollView showsVerticalScrollIndicator={false}>
        <Text style={styles.title}>Settings</Text>
        <Text style={styles.subtitle}>
          The little details behind your loop.
        </Text>

        <View style={styles.rows}>
          <Pressable
            onPress={onEditProfile}
            accessibilityRole="button"
            accessibilityLabel="Edit profile name and avatar"
            style={({ pressed }) => [
              styles.row,
              pressed && styles.rowPressed,
            ]}
          >
            <View style={styles.iconWrap}>
              <PencilIcon size={20} color={Colors.navy} />
            </View>
            <View style={styles.rowCopy}>
              <Text style={styles.rowTitle}>Edit profile</Text>
              <Text style={styles.rowHelper}>Name and companion</Text>
            </View>
            <ChevronRightIcon size={18} color={Colors.navy} />
          </Pressable>

          <Pressable
            onPress={onOpenFocusSettings}
            accessibilityRole="button"
            accessibilityLabel="Open focus timer preferences"
            style={({ pressed }) => [
              styles.row,
              pressed && styles.rowPressed,
            ]}
          >
            <View style={styles.iconWrap}>
              <FocusRowIcon size={21} color={Colors.navy} />
            </View>
            <View style={styles.rowCopy}>
              <Text style={styles.rowTitle}>Focus timer</Text>
              <Text style={styles.rowHelper}>Session and break lengths</Text>
            </View>
            <ChevronRightIcon size={18} color={Colors.navy} />
          </Pressable>

          <Pressable
            onPress={onOpenFocusAlarmSettings}
            accessibilityRole="button"
            accessibilityLabel="Open focus alarm settings"
            style={({ pressed }) => [
              styles.row,
              pressed && styles.rowPressed,
            ]}
          >
            <View style={styles.iconWrap}>
              <BellIcon size={20} color={Colors.navy} />
            </View>
            <View style={styles.rowCopy}>
              <Text style={styles.rowTitle}>Focus alarm</Text>
              <Text style={styles.rowHelper}>Sound, vibration, and test</Text>
            </View>
            <ChevronRightIcon size={18} color={Colors.navy} />
          </Pressable>
        </View>

        <View style={styles.about}>
          <LoopMascot
            size={64}
            expression="happy"
            sparkles={false}
            backpack={false}
          />
          <View style={styles.aboutCopy}>
            <Text style={styles.aboutTitle}>About Loop</Text>
            <Text style={styles.aboutText}>
              A gentle home for your tasks, goals, habits, and focus time.
            </Text>
            <Text style={styles.version}>Version {version}</Text>
            <Text style={styles.developer}>Developed by Abin</Text>
          </View>
        </View>

        <Pressable
          onPress={onClose}
          accessibilityRole="button"
          accessibilityLabel="Close settings"
          style={({ pressed }) => [
            styles.close,
            pressed && styles.pressed,
          ]}
        >
          <Text style={styles.closeText}>Close</Text>
        </Pressable>
      </ScrollView>
    </BottomSheetModal>
  );
}

const styles = createThemedStyles({
  title: {
    color: Colors.ink,
    fontSize: 21,
    fontWeight: '800',
    letterSpacing: -0.3,
  },
  subtitle: {
    marginTop: 2,
    color: Colors.primaryDark,
    fontFamily: 'KalamBold',
    fontSize: 14,
    fontStyle: 'italic',
  },
  rows: {
    marginTop: 17,
    gap: 9,
  },
  row: {
    minHeight: 60,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    borderRadius: 17,
    borderWidth: 1.4,
    borderColor: Colors.border,
    backgroundColor: Colors.cardFill,
    paddingHorizontal: 13,
    paddingVertical: 9,
  },
  rowPressed: {
    backgroundColor: Colors.cardFillSelected,
  },
  iconWrap: {
    width: 34,
    height: 34,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 17,
    backgroundColor: Colors.dashboardNavActive,
  },
  rowCopy: {
    flex: 1,
    minWidth: 0,
  },
  rowTitle: {
    color: Colors.navy,
    fontSize: 14.5,
    fontWeight: '800',
  },
  rowHelper: {
    marginTop: 2,
    color: Colors.textMuted,
    fontSize: 11.5,
  },
  about: {
    marginTop: 18,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    borderTopWidth: 1,
    borderTopColor: Colors.border,
    paddingTop: 16,
  },
  aboutCopy: {
    flex: 1,
    minWidth: 0,
  },
  aboutTitle: {
    color: Colors.navy,
    fontSize: 15,
    fontWeight: '800',
  },
  aboutText: {
    marginTop: 3,
    color: Colors.textMuted,
    fontSize: 11.5,
    lineHeight: 16,
  },
  version: {
    marginTop: 5,
    color: Colors.primaryDark,
    fontSize: 11,
    fontWeight: '700',
  },
  developer: {
    marginTop: 2,
    color: Colors.textMuted,
    fontSize: 11.5,
    fontWeight: '600',
  },
  close: {
    alignSelf: 'center',
    marginTop: 14,
    paddingVertical: 6,
    paddingHorizontal: 18,
  },
  closeText: {
    color: Colors.primaryDark,
    fontSize: 14,
    fontWeight: '800',
  },
  pressed: {
    opacity: 0.7,
  },
});

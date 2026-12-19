import React from 'react';
import { Pressable, Text, View } from 'react-native';

import { BackupCloudIcon } from './ProfileIcons';
import BottomSheetModal from './BottomSheetModal';
import { Colors } from '../theme/colors';
import { createThemedStyles } from '../theme/themedStyles';

type Props = {
  onClose: () => void;
};

const DETAILS = [
  'Tasks, goals, habits, focus sessions, and reminders are saved on this device.',
  'Loop does not use a cloud account, so your data is not uploaded anywhere.',
  'Export and cloud backup are not available yet.',
];

export default function DataBackupModal({ onClose }: Props) {
  return (
    <BottomSheetModal visible onClose={onClose}>
      <View style={styles.iconWrap}>
        <BackupCloudIcon size={30} color={Colors.primaryDark} />
      </View>

      <Text style={styles.title}>Data &amp; backup</Text>
      <Text style={styles.subtitle}>
        Your loop lives locally, right here.
      </Text>

      <View style={styles.card}>
        {DETAILS.map((detail) => (
          <View key={detail} style={styles.row}>
            <View style={styles.dot} />
            <Text style={styles.rowText}>{detail}</Text>
          </View>
        ))}
      </View>

      <Text style={styles.note}>
        Deleting the app may remove this local data. Keep that in mind before
        reinstalling Loop.
      </Text>

      <Pressable
        onPress={onClose}
        accessibilityRole="button"
        accessibilityLabel="Close data and backup information"
        style={({ pressed }) => [
          styles.close,
          pressed && styles.pressed,
        ]}
      >
        <Text style={styles.closeText}>Close</Text>
      </Pressable>
    </BottomSheetModal>
  );
}

const styles = createThemedStyles({
  iconWrap: {
    width: 54,
    height: 54,
    marginBottom: 11,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 27,
    backgroundColor: Colors.dashboardNavActive,
  },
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
  card: {
    marginTop: 18,
    gap: 11,
    borderRadius: 19,
    borderWidth: 1.4,
    borderColor: Colors.border,
    backgroundColor: Colors.cardFill,
    padding: 15,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 9,
  },
  dot: {
    width: 6,
    height: 6,
    marginTop: 6,
    borderRadius: 3,
    backgroundColor: Colors.primaryDark,
  },
  rowText: {
    flex: 1,
    color: Colors.navy,
    fontSize: 12.5,
    lineHeight: 18,
  },
  note: {
    marginTop: 13,
    color: Colors.textMuted,
    fontSize: 11.5,
    lineHeight: 17,
  },
  close: {
    alignSelf: 'center',
    marginTop: 15,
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

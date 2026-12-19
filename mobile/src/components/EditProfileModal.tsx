import React, { useRef, useState } from 'react';
import {
  Keyboard,
  Pressable,
  ScrollView,
  Text,
  TextInput,
  useWindowDimensions,
} from 'react-native';

import AvatarPicker from './AvatarPicker';
import BottomSheetModal from './BottomSheetModal';
import PrimaryButton from './PrimaryButton';
import { AvatarId } from '../storage/onboardingStorage';
import { Colors } from '../theme/colors';
import { createThemedStyles } from '../theme/themedStyles';

const clamp = (value: number, min: number, max: number) =>
  Math.min(max, Math.max(min, value));

type Props = {
  name: string;
  avatar: AvatarId;
  onClose: () => void;
  onSave: (name: string, avatar: AvatarId) => Promise<void>;
};

export default function EditProfileModal({
  name,
  avatar,
  onClose,
  onSave,
}: Props) {
  const { width } = useWindowDimensions();
  const [draftName, setDraftName] = useState(name);
  const [draftAvatar, setDraftAvatar] = useState<AvatarId>(avatar);
  const [nameError, setNameError] = useState(false);
  const [saving, setSaving] = useState(false);
  const inputRef = useRef<React.ComponentRef<typeof TextInput> | null>(null);

  const sheetWidth = Math.min(width, 560) - 40;
  const avatarGap = Math.round(clamp(sheetWidth * 0.03, 8, 12));
  const avatarTile = Math.round(
    clamp(
      Math.floor((sheetWidth - avatarGap * 3) / 4),
      48,
      64
    )
  );

  const handleSave = async () => {
    const trimmed = draftName.trim();

    if (!trimmed) {
      setNameError(true);
      inputRef.current?.focus();
      return;
    }

    if (saving) {
      return;
    }

    setSaving(true);
    Keyboard.dismiss();
    await onSave(trimmed, draftAvatar);
    setSaving(false);
  };

  return (
    <BottomSheetModal visible onClose={onClose}>
      <ScrollView
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
          <Text style={styles.title}>Edit profile</Text>
          <Text style={styles.subtitle}>
            Make Loop feel a little more like you.
          </Text>

          <Text style={styles.label}>Your name</Text>
          <TextInput
            ref={inputRef}
            value={draftName}
            onChangeText={(value) => {
              setDraftName(value);

              if (nameError && value.trim().length > 0) {
                setNameError(false);
              }
            }}
            placeholder="Enter your name"
            placeholderTextColor={Colors.muted}
            autoCapitalize="words"
            autoCorrect={false}
            returnKeyType="done"
            maxLength={40}
            onSubmitEditing={Keyboard.dismiss}
            underlineColorAndroid="transparent"
            accessibilityLabel="Your name"
            style={[
              styles.input,
              nameError && styles.inputError,
            ]}
          />
          {nameError ? (
            <Text
              accessibilityLiveRegion="polite"
              style={styles.error}
            >
              Please enter a name.
            </Text>
          ) : null}

          <Text style={[styles.label, styles.avatarLabel]}>
            Your companion
          </Text>
          <AvatarPicker
            value={draftAvatar}
            onChange={setDraftAvatar}
            tileSize={avatarTile}
            gap={avatarGap}
          />

          <PrimaryButton
            label="Save profile"
            onPress={handleSave}
            loading={saving}
            loadingLabel="Saving..."
            height={50}
            fontSize={16}
            showArrow={false}
            accessibilityLabel="Save profile changes"
            style={styles.save}
          />

          <Pressable
            onPress={onClose}
            accessibilityRole="button"
            accessibilityLabel="Cancel profile editing"
            hitSlop={8}
            style={({ pressed }) => [
              styles.cancel,
              pressed && styles.pressed,
            ]}
          >
            <Text style={styles.cancelText}>Cancel</Text>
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
  label: {
    marginTop: 18,
    color: Colors.navy,
    fontSize: 13,
    fontWeight: '800',
  },
  input: {
    height: 50,
    marginTop: 7,
    borderRadius: 15,
    borderWidth: 1.5,
    borderColor: Colors.primary,
    backgroundColor: Colors.background,
    paddingHorizontal: 15,
    color: Colors.ink,
    fontSize: 16,
    fontWeight: '600',
  },
  inputError: {
    borderColor: Colors.error,
  },
  error: {
    marginTop: 5,
    color: Colors.error,
    fontSize: 12,
    fontWeight: '600',
  },
  avatarLabel: {
    marginTop: 18,
  },
  save: {
    width: '100%',
    marginTop: 22,
  },
  cancel: {
    alignSelf: 'center',
    marginTop: 10,
    paddingVertical: 4,
  },
  cancelText: {
    color: Colors.textMuted,
    fontSize: 13,
    fontWeight: '700',
  },
  pressed: {
    opacity: 0.7,
  },
});

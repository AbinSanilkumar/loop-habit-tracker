import {
  readJson,
  runSerializedStorageOperation,
  saveJson,
  StorageError,
} from './storageUtils';

export const THEME_PREFERENCES = ['light', 'dark', 'system'] as const;
export type ThemePreference = (typeof THEME_PREFERENCES)[number];

export const DEFAULT_THEME_PREFERENCE: ThemePreference = 'system';

const THEME_KEY = '@loop/profile/theme';
const THEME_PREFERENCE_SET = new Set<string>(THEME_PREFERENCES);

function invalidTheme(): StorageError {
  return new StorageError(
    'validation',
    THEME_KEY,
    'Stored theme preference is not valid.'
  );
}

export function saveThemePreference(
  preference: ThemePreference
): Promise<void> {
  return runSerializedStorageOperation(THEME_KEY, () => {
    if (!THEME_PREFERENCE_SET.has(preference)) {
      throw invalidTheme();
    }

    return saveJson(THEME_KEY, preference);
  });
}

export async function loadThemePreference(): Promise<ThemePreference> {
  const stored = await readJson(THEME_KEY);

  if (!stored.found) {
    return DEFAULT_THEME_PREFERENCE;
  }

  if (
    typeof stored.value !== 'string' ||
    !THEME_PREFERENCE_SET.has(stored.value)
  ) {
    throw invalidTheme();
  }

  return stored.value as ThemePreference;
}

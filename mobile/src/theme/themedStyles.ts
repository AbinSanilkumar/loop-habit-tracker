import { StyleSheet } from 'react-native';
import type { ImageStyle, TextStyle, ViewStyle } from 'react-native';

import {
  getThemeVersion,
  resolveThemeColor,
} from './colors';

type NamedStyles<T> = {
  [Key in keyof T]: ViewStyle | TextStyle | ImageStyle;
};

function isPlainObject(value: unknown): value is Record<string, unknown> {
  return (
    typeof value === 'object' &&
    value !== null &&
    !Array.isArray(value)
  );
}

function resolveValue(value: unknown, property?: string): unknown {
  if (typeof value === 'string') {
    return resolveThemeColor(value, property);
  }

  if (Array.isArray(value)) {
    return value.map((item) => resolveValue(item, property));
  }

  if (isPlainObject(value)) {
    const resolved: Record<string, unknown> = {};

    for (const key of Object.keys(value)) {
      resolved[key] = resolveValue(value[key], key);
    }

    return resolved;
  }

  return value;
}

export function createThemedStyles<T extends NamedStyles<T>>(
  definitions: T
): T {
  const resolvedCache = new Map<keyof T, T[keyof T]>();
  let resolvedVersion = -1;

  const styles = {} as T;

  for (const key of Object.keys(definitions) as (keyof T)[]) {
    Object.defineProperty(styles, key, {
      enumerable: true,
      configurable: false,
      get: () => {
        const version = getThemeVersion();

        if (resolvedVersion !== version) {
          resolvedCache.clear();
          resolvedVersion = version;
        }

        const cached = resolvedCache.get(key);

        if (cached) {
          return cached;
        }

        const resolved = resolveValue(definitions[key]) as T[keyof T];
        resolvedCache.set(key, resolved);

        return resolved;
      },
    });
  }

  return styles;
}

export { StyleSheet };

import AsyncStorage from '@react-native-async-storage/async-storage';

export type StorageErrorKind = 'read' | 'parse' | 'validation' | 'write';

export class StorageError extends Error {
  readonly kind: StorageErrorKind;
  readonly key: string;
  readonly cause?: unknown;

  constructor(
    kind: StorageErrorKind,
    key: string,
    message: string,
    cause?: unknown
  ) {
    super(message);
    this.name = 'StorageError';
    this.kind = kind;
    this.key = key;
    this.cause = cause;
  }
}

export type StoredJsonResult =
  | { found: false }
  | { found: true; value: unknown };

const storageQueues = new Map<string, Promise<unknown>>();

export function isStorageError(error: unknown): error is StorageError {
  return error instanceof StorageError;
}

export async function readJson(key: string): Promise<StoredJsonResult> {
  let stored: string | null;

  try {
    stored = await AsyncStorage.getItem(key);
  } catch (error) {
    throw new StorageError(
      'read',
      key,
      `Could not read ${key} from device storage.`,
      error
    );
  }

  if (stored === null || stored === undefined) {
    return { found: false };
  }

  try {
    return { found: true, value: JSON.parse(stored) };
  } catch (error) {
    throw new StorageError(
      'parse',
      key,
      `Stored data for ${key} is not valid JSON.`,
      error
    );
  }
}

export async function saveJson(key: string, value: unknown): Promise<void> {
  let serialized: string | undefined;

  try {
    serialized = JSON.stringify(value);
  } catch (error) {
    throw new StorageError(
      'validation',
      key,
      `Could not prepare ${key} for saving.`,
      error
    );
  }

  if (serialized === undefined) {
    throw new StorageError(
      'validation',
      key,
      `Could not prepare ${key} for saving.`
    );
  }

  try {
    await AsyncStorage.setItem(key, serialized);
  } catch (error) {
    throw new StorageError(
      'write',
      key,
      `Could not save ${key} to device storage.`,
      error
    );
  }
}

export function runSerializedStorageOperation<T>(
  key: string,
  operation: () => Promise<T> | T
): Promise<T> {
  const previous = storageQueues.get(key) ?? Promise.resolve();

  const next = previous
    .catch(() => undefined)
    .then(() => operation());

  storageQueues.set(key, next);

  const clearQueue = () => {
    if (storageQueues.get(key) === next) {
      storageQueues.delete(key);
    }
  };

  void next.then(clearQueue, clearQueue);

  return next;
}

export function makeId(prefix: string): string {
  return `${prefix}_${Date.now().toString(36)}_${Math.random()
    .toString(36)
    .slice(2, 8)}`;
}

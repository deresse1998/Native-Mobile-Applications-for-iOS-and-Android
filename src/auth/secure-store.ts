import * as SecureStore from 'expo-secure-store';

import type { RefreshTokenStore } from '@/api/client';

// "This device only": the token is never copied to iCloud/Google backups or a new phone,
// and can only be read while the phone is unlocked.
const OPTIONS: SecureStore.SecureStoreOptions = {
  keychainAccessible: SecureStore.WHEN_UNLOCKED_THIS_DEVICE_ONLY,
};

const REFRESH_KEY = 'chms.refreshToken';
const BIOMETRIC_KEY = 'chms.biometricUnlock';

export const secureRefreshStore: RefreshTokenStore = {
  get: () => SecureStore.getItemAsync(REFRESH_KEY, OPTIONS),
  set: (token) => SecureStore.setItemAsync(REFRESH_KEY, token, OPTIONS),
  clear: () => SecureStore.deleteItemAsync(REFRESH_KEY, OPTIONS),
};

export async function getBiometricPref(): Promise<boolean> {
  return (await SecureStore.getItemAsync(BIOMETRIC_KEY, OPTIONS)) === 'on';
}

export async function setBiometricPref(on: boolean): Promise<void> {
  await SecureStore.setItemAsync(BIOMETRIC_KEY, on ? 'on' : 'off', OPTIONS);
}

import Constants from 'expo-constants';

/** This app's version, sent to the CHMS on every request as X-App-Version. */
export const APP_VERSION = Constants.expoConfig?.version ?? '1.0.0';

/**
 * Address of the CHMS website, e.g. https://chms.example.org or, for testing on the same
 * Wi-Fi, http://192.168.1.20:3000. Set EXPO_PUBLIC_CHMS_URL in `.env`.
 * When it is empty, only the preview with sample placeholders is available.
 */
export const CHMS_URL = (process.env.EXPO_PUBLIC_CHMS_URL ?? '').trim();

import * as Device from 'expo-device';
import * as LocalAuthentication from 'expo-local-authentication';
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { Platform } from 'react-native';

import { ApiError, MobileApi } from '@/api/client';
import type { DeviceInfo, Me, SignInResult } from '@/api/types';
import { getBiometricPref, secureRefreshStore, setBiometricPref } from '@/auth/secure-store';
import { APP_VERSION, CHMS_URL } from '@/config';
import { createPreviewData, liveData, type ChurchData } from '@/data/church-data';
import { t } from '@/i18n';
import { sampleMe } from '@/preview/sample';

export type AuthStatus = 'loading' | 'signedOut' | 'mfa' | 'locked' | 'signedIn';

type SignInOutcome = { kind: 'done' } | { kind: 'mfa' } | { kind: 'message'; message: string };

type AuthState = {
  status: AuthStatus;
  /** true while showing sample placeholders instead of real data */
  preview: boolean;
  /** false when no CHMS address is configured in this build */
  connected: boolean;
  me: Me | null;
  api: MobileApi | null;
  /** Church information for the screens: live from the CHMS, or placeholders in preview. */
  data: ChurchData | null;
  biometric: boolean;
  signIn(email: string, password: string): Promise<SignInOutcome>;
  verifyMfa(code: string): Promise<SignInOutcome>;
  cancelMfa(): void;
  forgotPassword(email: string): Promise<string>;
  unlock(): Promise<void>;
  startPreview(): void;
  signOut(): Promise<void>;
  signOutEverywhere(): Promise<void>;
  setBiometric(on: boolean): Promise<string | null>;
};

const AuthContext = createContext<AuthState | null>(null);

function deviceInfo(): DeviceInfo {
  return {
    platform: Platform.OS === 'ios' ? 'IOS' : 'ANDROID',
    deviceName: Device.deviceName ?? undefined,
    appVersion: APP_VERSION,
    osVersion: Device.osVersion ?? undefined,
    language: 'en',
  };
}

function messageOf(e: unknown): string {
  return e instanceof ApiError ? e.message : t('error.generic');
}

async function biometricReady(): Promise<boolean> {
  return (await LocalAuthentication.hasHardwareAsync()) && (await LocalAuthentication.isEnrolledAsync());
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [status, setStatus] = useState<AuthStatus>('loading');
  const [preview, setPreview] = useState(false);
  const [me, setMe] = useState<Me | null>(null);
  const [biometric, setBiometricState] = useState(false);
  const mfaToken = useRef<string | null>(null);

  const api = useMemo(
    () =>
      CHMS_URL
        ? new MobileApi({
            baseUrl: CHMS_URL,
            appVersion: APP_VERSION,
            store: secureRefreshStore,
            onSessionEnded: () => {
              setMe(null);
              setStatus('signedOut');
            },
          })
        : null,
    [],
  );

  const live = useMemo(() => (api ? liveData(api) : null), [api]);
  // A fresh preview each time, so taps tried in one preview do not carry into the next.
  const [previewData, setPreviewData] = useState<ChurchData | null>(null);

  const loadProfile = useCallback(async () => {
    if (!api) return;
    setMe(await api.me());
    setStatus('signedIn');
  }, [api]);

  // On launch: a phone that was signed in before resumes its session,
  // behind Face ID / fingerprint if the person turned that on.
  useEffect(() => {
    (async () => {
      try {
        const bio = await getBiometricPref();
        setBiometricState(bio);
        if (!api || !(await api.hasStoredSession())) {
          setStatus('signedOut');
          return;
        }
        if (bio) {
          setStatus('locked');
          return;
        }
        await api.refresh();
        await loadProfile();
      } catch {
        setStatus('signedOut');
      }
    })();
  }, [api, loadProfile]);

  const handleResult = useCallback(
    async (res: SignInResult): Promise<SignInOutcome> => {
      if (res.status === 'mfa_required') {
        mfaToken.current = res.mfaToken;
        setStatus('mfa');
        return { kind: 'mfa' };
      }
      if (res.status === 'action_required') {
        return { kind: 'message', message: res.message };
      }
      mfaToken.current = null;
      await loadProfile();
      return { kind: 'done' };
    },
    [loadProfile],
  );

  const value: AuthState = {
    status,
    preview,
    connected: api !== null,
    me,
    api,
    data: preview ? previewData : live,
    biometric,

    async signIn(email, password) {
      if (!api) return { kind: 'message', message: t('signIn.notConnected') };
      try {
        return await handleResult(await api.login(email.trim(), password, deviceInfo()));
      } catch (e) {
        return { kind: 'message', message: messageOf(e) };
      }
    },

    async verifyMfa(code) {
      if (!api || !mfaToken.current) {
        setStatus('signedOut');
        return { kind: 'message', message: t('error.generic') };
      }
      try {
        return await handleResult(await api.verifyMfa(mfaToken.current, code.trim(), deviceInfo()));
      } catch (e) {
        if (e instanceof ApiError && e.code === 'mfa_token_invalid') {
          mfaToken.current = null;
          setStatus('signedOut');
        }
        return { kind: 'message', message: messageOf(e) };
      }
    },

    cancelMfa() {
      mfaToken.current = null;
      setStatus('signedOut');
    },

    async forgotPassword(email) {
      if (!api) return t('signIn.notConnected');
      if (!email.trim()) return t('signIn.forgotNeedsEmail');
      try {
        await api.forgotPassword(email.trim());
        return t('signIn.forgotSent');
      } catch (e) {
        return messageOf(e);
      }
    },

    async unlock() {
      const result = await LocalAuthentication.authenticateAsync({
        promptMessage: t('unlock.prompt'),
      });
      if (!result.success || !api) return;
      try {
        await api.refresh();
        await loadProfile();
      } catch {
        setStatus('signedOut');
      }
    },

    startPreview() {
      setPreviewData(createPreviewData());
      setPreview(true);
      setMe(sampleMe);
      setStatus('signedIn');
    },

    async signOut() {
      if (preview) {
        setPreview(false);
      } else if (api) {
        await api.logout().catch(() => undefined);
      }
      setMe(null);
      setStatus('signedOut');
    },

    async signOutEverywhere() {
      if (api && !preview) await api.logoutEverywhere();
      await value.signOut();
    },

    async setBiometric(on) {
      if (on && !(await biometricReady())) return t('profile.biometricUnavailable');
      await setBiometricPref(on);
      setBiometricState(on);
      return null;
    },
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthState {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}

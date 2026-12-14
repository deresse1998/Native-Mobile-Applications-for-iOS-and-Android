// Shapes returned by the CHMS mobile API, /api/mobile/v1.
// Source of truth: docs/api/mobile-v1.openapi.yaml in the CHMS repository.

export type Platform = 'IOS' | 'ANDROID';

export type DeviceInfo = {
  platform: Platform;
  deviceName?: string;
  appVersion: string;
  osVersion?: string;
  language?: string;
};

export type Tokens = {
  tokenType: 'Bearer';
  accessToken: string;
  accessTokenExpiresAt: string;
  refreshToken: string;
  refreshTokenExpiresAt: string;
  sessionExpiresAt: string;
};

export type SignInOk = { status: 'ok'; deviceId: string; tokens: Tokens };
export type SignInMfa = { status: 'mfa_required'; mfaToken: string; mfaTokenExpiresAt: string };
export type SignInAction = {
  status: 'action_required';
  action: string;
  url: string;
  message: string;
};
export type SignInResult = SignInOk | SignInMfa | SignInAction;

export type AppConfig = {
  enabled: boolean;
  minAppVersion: string;
  churchName?: string;
  [key: string]: unknown;
};

export type Me = {
  user: { id: string; displayName: string; email: string };
  member: {
    id: string;
    memberNumber: string;
    firstName: string;
    lastName: string;
    preferredName: string | null;
    membershipStatus: string;
  } | null;
  roles: string[];
  capabilities: string[];
  staffAccount: boolean;
};

export type Device = {
  id: string;
  platform: Platform;
  deviceName: string | null;
  appVersion: string | null;
  osVersion: string | null;
  signedInAt: string;
  lastSeenAt: string;
  active: boolean;
  current: boolean;
};

export type ApiErrorBody = {
  error: { code: string; message: string; fields?: { path: string; message: string }[] };
};

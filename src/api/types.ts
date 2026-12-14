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
  minimumAppVersion: string;
  church: { name: string; nameAmharic: string | null; timezone: string; website: string | null };
  languages: string[];
  defaultLanguage: string;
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

// ---- M2: read-only church information ------------------------------------

export type Announcement = {
  id: string;
  title: string;
  summary: string;
  body: string;
  important: boolean;
  audience: 'PUBLIC' | 'MEMBERS' | 'MINISTRY' | 'STAFF';
  ministryName: string | null;
  publishedAt: string | null;
  expiresAt: string | null;
};

export type NewsArticle = {
  id: string;
  slug: string;
  title: string;
  summary: string;
  body: string;
  author: string | null;
  publishedAt: string | null;
};

export type NewsPage = { page: number; pages: number; articles: NewsArticle[] };

export type CalendarItem = {
  id: string;
  kind: 'service' | 'event';
  title: string;
  category: string | null;
  description: string;
  startsAt: string;
  endsAt: string;
  location: string | null;
  registrationRequired: boolean;
};

export type Calendar = { timezone: string; from: string; to: string; items: CalendarItem[] };

export type Family = {
  linked: boolean;
  families: {
    id: string;
    name: string;
    members: { id: string; name: string; householdRole: string; isMe: boolean }[];
  }[];
};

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

// ---- M3: member services ---------------------------------------------------

export type AppEvent = {
  id: string;
  title: string;
  description: string;
  startsAt: string;
  endsAt: string;
  location: string | null;
  registrationRequired: boolean;
  maxPartySize: number;
  seatsLeft: number | null;
  waitlistEnabled: boolean;
  /** Why registration is closed right now, written for members; null when open. */
  closedReason: string | null;
  myRegistration: { id: string; status: 'REGISTERED' | 'WAITLISTED'; partySize: number; waitPosition: number | null } | null;
};

export type RegistrationStatus = 'REGISTERED' | 'WAITLISTED';

export type Ministry = {
  id: string;
  name: string;
  description: string;
  meetingSchedule: string | null;
  requiresApproval: boolean;
};

export type Ministries = {
  mine: (Ministry & { status: 'PENDING' | 'APPROVED'; role: string })[];
  open: Ministry[];
};

export type MemberCard = { linked: false } | { linked: true; memberNumber: string; svg: string };

export type PrayerPrivacy = 'CLERGY_ONLY' | 'CLERGY_AND_CARE_TEAM' | 'CONGREGATION' | 'PUBLIC';

export type PrayerOverview = {
  /** Choices and the exact permission wording, as written in the CHMS. */
  privacyOptions: { value: PrayerPrivacy; label: string; consent: string | null }[];
  mine: {
    id: string;
    subject: string;
    body: string;
    requestedFor: string | null;
    privacy: PrayerPrivacy;
    status: string;
    waitingForApproval: boolean;
    answerNote: string | null;
    createdAt: string | null;
    activeConsents: { id: string; purpose: string; givenAt: string | null }[];
  }[];
  shared: {
    id: string;
    subject: string;
    body: string;
    requestedFor: string | null;
    status: string;
    answerNote: string | null;
    name: string;
    createdAt: string | null;
  }[];
};

export type NewPrayer = {
  subject: string;
  body: string;
  requestedFor?: string | null;
  privacy: PrayerPrivacy;
  consent: boolean;
  showName: boolean;
};

export type Giving = {
  year: number;
  totalThisYear: string;
  /** The church website's giving page; null while online giving is off. */
  giveUrl: string | null;
  gifts: {
    id: string;
    receivedOn: string;
    fund: string;
    method: string;
    amount: string;
    refunded: string | null;
    status: string;
    receiptNumbers: string[];
  }[];
  statements: { id: string; year: number; donorName: string; total: string }[];
};

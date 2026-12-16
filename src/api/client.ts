import type {
  Announcement,
  ApiErrorBody,
  AppConfig,
  AppEvent,
  Calendar,
  Device,
  DeviceInfo,
  Family,
  Giving,
  Me,
  MemberCard,
  Ministries,
  NewPrayer,
  NewsPage,
  PrayerOverview,
  RegistrationStatus,
  SignInResult,
  Tokens,
} from './types';

/** An error from the CHMS API. `message` is written for members and can be shown as is. */
export class ApiError extends Error {
  constructor(
    readonly status: number,
    readonly code: string,
    message: string,
  ) {
    super(message);
    this.name = 'ApiError';
  }
}

/** Where the refresh token lives. The real one is the iOS Keychain / Android Keystore. */
export interface RefreshTokenStore {
  get(): Promise<string | null>;
  set(token: string): Promise<void>;
  clear(): Promise<void>;
}

type Options = {
  baseUrl: string;
  appVersion: string;
  store: RefreshTokenStore;
  /** Called when the server ends this phone's session (revoked, expired, reused token). */
  onSessionEnded?: () => void;
  fetchImpl?: typeof fetch;
  now?: () => number;
};

const enc = encodeURIComponent;
const NETWORK_MESSAGE = "Can't reach the church system. Check your internet connection and try again.";
// Refresh a little before the access token runs out, so a request never races the expiry.
const EXPIRY_MARGIN_MS = 30_000;

/**
 * Client for /api/mobile/v1.
 *
 * - The access token is kept in memory only; the refresh token goes to `store`.
 * - Refreshes run one at a time: concurrent callers share one refresh request, because
 *   the server treats a second use of the same refresh token as theft and signs the phone out.
 * - Every request sends X-App-Version.
 */
export class MobileApi {
  private accessToken: string | null = null;
  private accessExpiresAt = 0;
  private refreshing: Promise<void> | null = null;
  private readonly fetchImpl: typeof fetch;
  private readonly now: () => number;

  constructor(private readonly opts: Options) {
    this.fetchImpl = opts.fetchImpl ?? ((...args) => fetch(...args));
    this.now = opts.now ?? Date.now;
  }

  // ---- signed-out routes -------------------------------------------------

  config(): Promise<AppConfig> {
    return this.request<AppConfig>('GET', '/app/config');
  }

  async login(email: string, password: string, device: DeviceInfo): Promise<SignInResult> {
    const res = await this.request<SignInResult>('POST', '/auth/login', { email, password, device });
    if (res.status === 'ok') await this.acceptTokens(res.tokens);
    return res;
  }

  async verifyMfa(mfaToken: string, code: string, device: DeviceInfo): Promise<SignInResult> {
    const res = await this.request<SignInResult>('POST', '/auth/mfa', { mfaToken, code, device });
    if (res.status === 'ok') await this.acceptTokens(res.tokens);
    return res;
  }

  async forgotPassword(email: string): Promise<void> {
    await this.request('POST', '/auth/forgot-password', { email });
  }

  /** True if a refresh token is stored, i.e. this phone was signed in before. */
  async hasStoredSession(): Promise<boolean> {
    return (await this.opts.store.get()) !== null;
  }

  /** Swap the stored refresh token for new tokens. Safe to call from many places at once. */
  refresh(): Promise<void> {
    if (!this.refreshing) {
      this.refreshing = this.doRefresh().finally(() => {
        this.refreshing = null;
      });
    }
    return this.refreshing;
  }

  // ---- signed-in routes --------------------------------------------------

  me(): Promise<Me> {
    return this.authed<Me>('GET', '/me');
  }

  async devices(): Promise<Device[]> {
    const res = await this.authed<{ devices: Device[] }>('GET', '/devices');
    return res.devices;
  }

  async announcements(): Promise<Announcement[]> {
    const res = await this.authed<{ announcements: Announcement[] }>('GET', '/announcements');
    return res.announcements;
  }

  news(page = 1): Promise<NewsPage> {
    return this.authed<NewsPage>('GET', `/news?page=${page}`);
  }

  /** `from` is YYYY-MM-DD in the church's time zone; the server allows 1 to 62 days. */
  calendar(opts: { from?: string; days?: number } = {}): Promise<Calendar> {
    const q = new URLSearchParams();
    if (opts.from) q.set('from', opts.from);
    if (opts.days) q.set('days', String(opts.days));
    const qs = q.toString();
    return this.authed<Calendar>('GET', `/calendar${qs ? `?${qs}` : ''}`);
  }

  family(): Promise<Family> {
    return this.authed<Family>('GET', '/family');
  }

  // ---- M3: member services ----------------------------------------------

  async events(): Promise<AppEvent[]> {
    const res = await this.authed<{ events: AppEvent[] }>('GET', '/events');
    return res.events;
  }

  async register(eventId: string, partySize = 1): Promise<RegistrationStatus> {
    const res = await this.authed<{ status: RegistrationStatus }>('POST', `/events/${enc(eventId)}/register`, { partySize });
    return res.status;
  }

  async cancelRegistration(registrationId: string): Promise<void> {
    await this.authed('DELETE', `/registrations/${enc(registrationId)}`);
  }

  ministries(): Promise<Ministries> {
    return this.authed<Ministries>('GET', '/ministries');
  }

  async joinMinistry(ministryId: string, note?: string): Promise<'PENDING' | 'APPROVED'> {
    const res = await this.authed<{ status: 'PENDING' | 'APPROVED' }>('POST', `/ministries/${enc(ministryId)}/join`, { note: note || null });
    return res.status;
  }

  async leaveMinistry(ministryId: string): Promise<void> {
    await this.authed('POST', `/ministries/${enc(ministryId)}/leave`);
  }

  card(): Promise<MemberCard> {
    return this.authed<MemberCard>('GET', '/card');
  }

  prayer(): Promise<PrayerOverview> {
    return this.authed<PrayerOverview>('GET', '/prayer');
  }

  async submitPrayer(input: NewPrayer): Promise<string> {
    const res = await this.authed<{ id: string }>('POST', '/prayer', input);
    return res.id;
  }

  async withdrawPrayerConsent(consentId: string): Promise<void> {
    await this.authed('POST', `/prayer/consents/${enc(consentId)}/withdraw`);
  }

  giving(): Promise<Giving> {
    return this.authed<Giving>('GET', '/giving');
  }

  async removeDevice(id: string): Promise<void> {
    await this.authed('DELETE', `/devices/${enc(id)}`);
  }

  async logout(): Promise<void> {
    try {
      await this.authed('POST', '/auth/logout');
    } finally {
      await this.forget();
    }
  }

  async logoutEverywhere(): Promise<void> {
    await this.authed('POST', '/auth/logout-all');
    await this.forget();
  }

  /** Drop tokens from this phone without telling the server. */
  async forget(): Promise<void> {
    this.accessToken = null;
    this.accessExpiresAt = 0;
    await this.opts.store.clear();
  }

  // ---- internals ---------------------------------------------------------

  private async acceptTokens(t: Tokens): Promise<void> {
    this.accessToken = t.accessToken;
    this.accessExpiresAt = Date.parse(t.accessTokenExpiresAt) || 0;
    await this.opts.store.set(t.refreshToken);
  }

  private async doRefresh(): Promise<void> {
    const refreshToken = await this.opts.store.get();
    if (!refreshToken) {
      throw new ApiError(401, 'refresh_invalid', 'Please sign in again.');
    }
    try {
      const res = await this.request<{ tokens: Tokens }>('POST', '/auth/refresh', {
        refreshToken,
        appVersion: this.opts.appVersion,
      });
      await this.acceptTokens(res.tokens);
    } catch (e) {
      if (e instanceof ApiError && e.status === 401) {
        await this.forget();
        this.opts.onSessionEnded?.();
      }
      throw e;
    }
  }

  private accessValid(): boolean {
    return this.accessToken !== null && this.now() < this.accessExpiresAt - EXPIRY_MARGIN_MS;
  }

  private async authed<T>(method: string, path: string, body?: unknown): Promise<T> {
    if (!this.accessValid()) await this.refresh();
    try {
      return await this.request<T>(method, path, body, this.accessToken);
    } catch (e) {
      // The access token was revoked or expired early: one refresh, then one retry.
      if (e instanceof ApiError && e.status === 401 && e.code === 'token_invalid') {
        this.accessToken = null;
        await this.refresh();
        try {
          return await this.request<T>(method, path, body, this.accessToken);
        } catch (e2) {
          if (e2 instanceof ApiError && e2.status === 401) {
            await this.forget();
            this.opts.onSessionEnded?.();
          }
          throw e2;
        }
      }
      throw e;
    }
  }

  private async request<T = unknown>(
    method: string,
    path: string,
    body?: unknown,
    accessToken?: string | null,
  ): Promise<T> {
    const headers: Record<string, string> = {
      Accept: 'application/json',
      'X-App-Version': this.opts.appVersion,
    };
    if (body !== undefined) headers['Content-Type'] = 'application/json';
    if (accessToken) headers.Authorization = `Bearer ${accessToken}`;

    let res: Response;
    try {
      res = await this.fetchImpl(`${this.opts.baseUrl.replace(/\/+$/, '')}/api/mobile/v1${path}`, {
        method,
        headers,
        body: body === undefined ? undefined : JSON.stringify(body),
      });
    } catch {
      throw new ApiError(0, 'network', NETWORK_MESSAGE);
    }

    if (res.status === 204) return undefined as T;
    let data: unknown = null;
    try {
      data = await res.json();
    } catch {
      data = null;
    }
    if (!res.ok) {
      const err = (data as ApiErrorBody | null)?.error;
      throw new ApiError(
        res.status,
        err?.code ?? 'server_error',
        err?.message ?? 'Something went wrong. Please try again.',
      );
    }
    return data as T;
  }
}

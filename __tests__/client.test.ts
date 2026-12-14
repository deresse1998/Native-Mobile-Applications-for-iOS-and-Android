import { ApiError, MobileApi, type RefreshTokenStore } from '@/api/client';
import type { DeviceInfo } from '@/api/types';

const device: DeviceInfo = { platform: 'IOS', appVersion: '1.0.0' };
const NOW = Date.parse('2026-12-14T12:00:00Z');

function tokens(n: number, accessMinutes = 15) {
  return {
    tokenType: 'Bearer',
    accessToken: `access-${n}`,
    accessTokenExpiresAt: new Date(NOW + accessMinutes * 60_000).toISOString(),
    refreshToken: `refresh-${n}`,
    refreshTokenExpiresAt: new Date(NOW + 30 * 86_400_000).toISOString(),
    sessionExpiresAt: new Date(NOW + 90 * 86_400_000).toISOString(),
  };
}

function memoryStore(initial: string | null = null): RefreshTokenStore & { value: string | null } {
  const s = {
    value: initial,
    get: async () => s.value,
    set: async (t: string) => {
      s.value = t;
    },
    clear: async () => {
      s.value = null;
    },
  };
  return s;
}

type Call = { url: string; init: RequestInit };

function reply(status: number, body?: unknown): Response {
  return {
    ok: status >= 200 && status < 300,
    status,
    json: async () => body,
  } as Response;
}

function setup(handler: (call: Call) => Response | Promise<Response>, store = memoryStore()) {
  const calls: Call[] = [];
  const fetchImpl = (async (url: string, init: RequestInit) => {
    const call = { url, init };
    calls.push(call);
    return handler(call);
  }) as unknown as typeof fetch;
  const onSessionEnded = jest.fn();
  const api = new MobileApi({
    baseUrl: 'https://chms.example.org/',
    appVersion: '1.0.0',
    store,
    fetchImpl,
    now: () => NOW,
    onSessionEnded,
  });
  return { api, calls, store, onSessionEnded };
}

const header = (c: Call, name: string) => (c.init.headers as Record<string, string>)[name];

describe('MobileApi', () => {
  it('signs in, keeps the refresh token in the store and the access token in memory', async () => {
    const { api, calls, store } = setup((c) =>
      c.url.endsWith('/auth/login')
        ? reply(200, { status: 'ok', deviceId: 'd1', tokens: tokens(1) })
        : reply(200, { user: { displayName: 'x' } }),
    );
    const res = await api.login('a@b.org', 'pw', device);
    expect(res.status).toBe('ok');
    expect(store.value).toBe('refresh-1');
    expect(calls[0].url).toBe('https://chms.example.org/api/mobile/v1/auth/login');

    await api.me();
    expect(header(calls[1], 'Authorization')).toBe('Bearer access-1');
  });

  it('sends X-App-Version on every request, signed in or not', async () => {
    const { api, calls } = setup(() => reply(200, { enabled: true, minimumAppVersion: '1.0.0' }));
    await api.config();
    expect(header(calls[0], 'X-App-Version')).toBe('1.0.0');
  });

  it('does not store anything when two-step verification is needed', async () => {
    const { api, store } = setup(() =>
      reply(200, { status: 'mfa_required', mfaToken: 'm', mfaTokenExpiresAt: '' }),
    );
    const res = await api.login('a@b.org', 'pw', device);
    expect(res.status).toBe('mfa_required');
    expect(store.value).toBeNull();
  });

  it('runs concurrent refreshes as one request, so the single-use token is never sent twice', async () => {
    let refreshes = 0;
    const { api, calls } = setup(
      async (c) => {
        if (c.url.endsWith('/auth/refresh')) {
          refreshes += 1;
          await new Promise((r) => setTimeout(r, 5));
          return reply(200, { tokens: tokens(2) });
        }
        return reply(200, { devices: [] });
      },
      memoryStore('refresh-1'),
    );
    await Promise.all([api.me(), api.devices(), api.me()]);
    expect(refreshes).toBe(1);
    const sent = calls.filter((c) => c.url.endsWith('/auth/refresh')).map((c) => JSON.parse(String(c.init.body)));
    expect(sent).toEqual([{ refreshToken: 'refresh-1', appVersion: '1.0.0' }]);
  });

  it('refreshes once and retries when the server rejects the access token', async () => {
    let meCalls = 0;
    const { api } = setup(
      (c) => {
        if (c.url.endsWith('/auth/refresh')) return reply(200, { tokens: tokens(3) });
        meCalls += 1;
        return meCalls === 1
          ? reply(401, { error: { code: 'token_invalid', message: 'Please sign in again.' } })
          : reply(200, { user: { displayName: 'ok' } });
      },
      memoryStore('refresh-2'),
    );
    await api.refresh();
    await expect(api.me()).resolves.toEqual({ user: { displayName: 'ok' } });
    expect(meCalls).toBe(2);
  });

  it('forgets the session when the refresh token is rejected (expired, revoked or reused)', async () => {
    const { api, store, onSessionEnded } = setup(
      () => reply(401, { error: { code: 'refresh_invalid', message: 'Please sign in again.' } }),
      memoryStore('refresh-old'),
    );
    await expect(api.me()).rejects.toMatchObject({ status: 401, code: 'refresh_invalid' });
    expect(store.value).toBeNull();
    expect(onSessionEnded).toHaveBeenCalledTimes(1);
  });

  it('clears tokens on sign out even if the server cannot be reached', async () => {
    const { api, store } = setup(
      (c) => {
        if (c.url.endsWith('/auth/refresh')) return reply(200, { tokens: tokens(4) });
        throw new Error('offline');
      },
      memoryStore('refresh-3'),
    );
    await expect(api.logout()).rejects.toBeInstanceOf(ApiError);
    expect(store.value).toBeNull();
  });

  it('turns server errors into messages that can be shown to members', async () => {
    const { api } = setup(() =>
      reply(503, { error: { code: 'mobile_disabled', message: 'The church app is not switched on yet.' } }),
    );
    await expect(api.config()).rejects.toMatchObject({
      status: 503,
      code: 'mobile_disabled',
      message: 'The church app is not switched on yet.',
    });
  });

  it('reports a friendly message when the network is down', async () => {
    const { api } = setup(() => {
      throw new TypeError('Network request failed');
    });
    await expect(api.config()).rejects.toMatchObject({ code: 'network' });
  });

  it('never sends a token to signed-out routes', async () => {
    const { api, calls } = setup(() => reply(204), memoryStore('refresh-9'));
    await api.forgotPassword('a@b.org');
    expect(header(calls[0], 'Authorization')).toBeUndefined();
  });
});

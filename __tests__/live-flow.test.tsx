import { act, fireEvent, screen } from '@testing-library/react-native';
import { router } from 'expo-router';
import { renderRouter } from 'expo-router/testing-library';
import path from 'path';

// The app connected to a (fake) CHMS: sign in, then Home, Calendar, Alerts and Profile show
// what the server sends, and the refresh token goes to secure storage.

jest.mock('@/config', () => ({ APP_VERSION: '1.0.0', CHMS_URL: 'https://chms.test' }));

const mockStored = new Map<string, string>();
jest.mock('expo-secure-store', () => ({
  WHEN_UNLOCKED_THIS_DEVICE_ONLY: 'WHEN_UNLOCKED_THIS_DEVICE_ONLY',
  getItemAsync: jest.fn(async (k: string) => mockStored.get(k) ?? null),
  setItemAsync: jest.fn(async (k: string, v: string) => void mockStored.set(k, v)),
  deleteItemAsync: jest.fn(async (k: string) => void mockStored.delete(k)),
}));
jest.mock('expo-local-authentication', () => ({
  hasHardwareAsync: jest.fn(async () => false),
  isEnrolledAsync: jest.fn(async () => false),
  authenticateAsync: jest.fn(async () => ({ success: false })),
}));

const soon = (h: number) => new Date(Date.now() + h * 3_600_000).toISOString();
const ROUTES: Record<string, unknown> = {
  '/app/config': { enabled: true, minimumAppVersion: '1.0.0', church: { name: 'Test Church', nameAmharic: null, timezone: 'America/New_York', website: null }, languages: ['en'], defaultLanguage: 'en' },
  '/auth/login': {
    status: 'ok',
    deviceId: 'd1',
    tokens: { tokenType: 'Bearer', accessToken: 'access-1', accessTokenExpiresAt: soon(0.25), refreshToken: 'refresh-1', refreshTokenExpiresAt: soon(700), sessionExpiresAt: soon(2000) },
  },
  '/me': { user: { id: 'u1', displayName: 'Martha T', email: 'm@test' }, member: { id: 'm1', memberNumber: 'CH-1', firstName: 'Martha', lastName: 'Tesfaye', preferredName: null, membershipStatus: 'ACTIVE' }, roles: ['Regular Member'], capabilities: ['self.profile'], staffAccount: false },
  '/calendar': {
    timezone: 'America/New_York', from: soon(0), to: soon(744),
    items: [
      { id: 's1', kind: 'service', title: 'Server service title', category: 'Server type', description: '', startsAt: soon(30), endsAt: soon(32), location: 'Main hall', registrationRequired: false },
      { id: 'e1', kind: 'event', title: 'Server event title', category: null, description: 'Details', startsAt: soon(50), endsAt: soon(52), location: null, registrationRequired: true },
    ],
  },
  '/announcements': { announcements: [{ id: 'a1', title: 'Server announcement', summary: 'Short', body: 'Full text', important: true, audience: 'MEMBERS', ministryName: null, publishedAt: soon(-5), expiresAt: null }] },
  '/news': { page: 1, pages: 1, articles: [{ id: 'n1', slug: 'x', title: 'Server news', summary: 'S', body: 'B', author: null, publishedAt: soon(-10) }] },
  '/family': { linked: true, families: [{ id: 'f1', name: 'Tesfaye Family', members: [{ id: 'm1', name: 'Martha Tesfaye', householdRole: 'Head of household', isMe: true }, { id: 'm2', name: 'Dawit Tesfaye', householdRole: 'Dependent', isMe: false }] }] },
  '/devices': { devices: [] },
};

const calls: { url: string; auth?: string }[] = [];
beforeEach(() => {
  mockStored.clear();
  calls.length = 0;
  global.fetch = jest.fn(async (url: string, init?: RequestInit) => {
    const headers = (init?.headers ?? {}) as Record<string, string>;
    calls.push({ url, auth: headers.Authorization });
    const p = url.replace('https://chms.test/api/mobile/v1', '').split('?')[0];
    const body = ROUTES[p];
    return { ok: !!body, status: body ? 200 : 404, json: async () => body ?? { error: { code: 'not_found', message: 'Not found' } } } as Response;
  }) as unknown as typeof fetch;
});

it('signs in and shows the church information the server sends', async () => {
  await renderRouter(path.join(__dirname, '../src/app'));
  expect(await screen.findByText('Test Church')).toBeTruthy();

  await fireEvent.changeText(screen.getByPlaceholderText('you@example.com'), 'martha@test');
  await fireEvent.changeText(screen.getByPlaceholderText('Your password'), 'secret');
  await act(async () => {
    fireEvent.press(screen.getByText('Sign in'));
  });

  expect(await screen.findByText('Welcome, Martha')).toBeTruthy();
  expect(await screen.findByText('Server service title')).toBeTruthy();
  expect(screen.getByText('Server announcement')).toBeTruthy();
  expect(screen.getByText('Server news')).toBeTruthy();
  expect(screen.queryByText(/not real church data/)).toBeNull();
  expect(mockStored.get('chms.refreshToken')).toBe('refresh-1');

  // Signed-in requests carry the access token; sign-in itself does not.
  expect(calls.find((c) => c.url.includes('/calendar'))?.auth).toBe('Bearer access-1');
  expect(calls.find((c) => c.url.includes('/auth/login'))?.auth).toBeUndefined();

  await act(async () => {
    router.navigate('/calendar');
  });
  expect(await screen.findByText('Server event title')).toBeTruthy();

  await act(async () => {
    router.navigate('/profile');
  });
  expect(await screen.findByText('Martha Tesfaye (you)')).toBeTruthy();
  expect(screen.getByText('Dawit Tesfaye')).toBeTruthy();
  expect(screen.getByText('Dependent')).toBeTruthy();
});

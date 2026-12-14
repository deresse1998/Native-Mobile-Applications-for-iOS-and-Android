import { act, fireEvent, screen } from '@testing-library/react-native';
import { router } from 'expo-router';
import { renderRouter } from 'expo-router/testing-library';
import path from 'path';

jest.mock('expo-secure-store', () => {
  const data = new Map<string, string>();
  return {
    WHEN_UNLOCKED_THIS_DEVICE_ONLY: 'WHEN_UNLOCKED_THIS_DEVICE_ONLY',
    getItemAsync: jest.fn(async (k: string) => data.get(k) ?? null),
    setItemAsync: jest.fn(async (k: string, v: string) => void data.set(k, v)),
    deleteItemAsync: jest.fn(async (k: string) => void data.delete(k)),
  };
});

jest.mock('expo-local-authentication', () => ({
  hasHardwareAsync: jest.fn(async () => false),
  isEnrolledAsync: jest.fn(async () => false),
  authenticateAsync: jest.fn(async () => ({ success: false })),
}));

// No EXPO_PUBLIC_CHMS_URL in tests: the app is "not connected", as on a phone with no hosted CHMS.

describe('app flow without a church system', () => {
  it('starts on Sign in, explains it is not connected, and offers the preview', async () => {
    await renderRouter(path.join(__dirname, '../src/app'));
    expect(await screen.findByText('Sign in to your church account')).toBeTruthy();
    expect(screen.getByText(/not connected to a church system yet/)).toBeTruthy();
  });

  it('opens the preview with placeholders, a clear banner, and signs out back to Sign in', async () => {
    await renderRouter(path.join(__dirname, '../src/app'));
    const preview = await screen.findByText('Try the preview');
    await act(async () => {
      fireEvent.press(preview);
    });

    expect(await screen.findByText('Welcome, [FIRST NAME]')).toBeTruthy();
    expect(screen.getByText(/not real church data/)).toBeTruthy();
    expect(screen.getByText('[SERVICE NAME]')).toBeTruthy();

    await act(async () => {
      router.navigate('/profile');
    });
    expect(await screen.findByText('Member no. [NUMBER]')).toBeTruthy();
    expect(await screen.findByText('[FULL NAME] (you)')).toBeTruthy();
    expect(screen.getAllByText('[FAMILY MEMBER]')).toHaveLength(2);

    await act(async () => {
      router.navigate('/calendar');
    });
    expect((await screen.findAllByText('[SERVICE NAME]')).length).toBeGreaterThan(0);
    expect(screen.getAllByText('[EVENT NAME]').length).toBeGreaterThan(0);

    await act(async () => {
      router.navigate('/alerts');
    });
    expect((await screen.findAllByText('[ANNOUNCEMENT TITLE]')).length).toBe(3);
    expect(screen.getByText('[NEWS HEADLINE]')).toBeTruthy();

    await act(async () => {
      router.navigate('/profile');
    });

    await act(async () => {
      fireEvent.press(screen.getByText('Sign out'));
    });
    expect(await screen.findByText('Sign in to your church account')).toBeTruthy();
  });
});

import { act, fireEvent, screen } from '@testing-library/react-native';
import { router } from 'expo-router';
import { renderRouter } from 'expo-router/testing-library';
import path from 'path';
import { Alert } from 'react-native';

// M3 in the preview: every member service can be tried with placeholders, and the rules the
// CHMS enforces (consent before sharing a prayer request) are shown on the phone as well.

jest.mock('expo-secure-store', () => ({
  WHEN_UNLOCKED_THIS_DEVICE_ONLY: 'WHEN_UNLOCKED_THIS_DEVICE_ONLY',
  getItemAsync: jest.fn(async () => null),
  setItemAsync: jest.fn(async () => undefined),
  deleteItemAsync: jest.fn(async () => undefined),
}));
jest.mock('expo-local-authentication', () => ({
  hasHardwareAsync: jest.fn(async () => false),
  isEnrolledAsync: jest.fn(async () => false),
  authenticateAsync: jest.fn(async () => ({ success: false })),
}));

async function openPreview() {
  await renderRouter(path.join(__dirname, '../src/app'));
  const preview = await screen.findByText('Try the preview');
  await act(async () => {
    fireEvent.press(preview);
  });
  await screen.findByText('Welcome, [FIRST NAME]');
}

async function go(href: string) {
  await act(async () => {
    router.navigate(href as never);
  });
}

async function press(text: string | RegExp) {
  await act(async () => {
    fireEvent.press(screen.getByText(text));
  });
}

/** Presses the destructive button of the confirmation dialog the app shows. */
function confirmDialogs() {
  return jest.spyOn(Alert, 'alert').mockImplementation((_title, _msg, buttons) => {
    const go = buttons?.find((b) => b.style === 'destructive');
    go?.onPress?.();
  });
}

afterEach(() => jest.restoreAllMocks());

it('joins and leaves ministries', async () => {
  await openPreview();
  await go('/ministries');
  expect(await screen.findByText('My ministries')).toBeTruthy();
  expect(screen.getByText('Ask to join')).toBeTruthy();
  expect(screen.getByText('Join')).toBeTruthy();

  await press('Ask to join');
  expect(await screen.findByText('Waiting for the leader to approve')).toBeTruthy();

  confirmDialogs();
  await press('Withdraw request');
  expect(await screen.findByText('Ask to join')).toBeTruthy();
});

it('registers for an event from the calendar and cancels', async () => {
  await openPreview();
  await go('/calendar');
  const events = await screen.findAllByText('[EVENT NAME]');
  await act(async () => {
    fireEvent.press(events[0]);
  });
  expect(screen.getByText('20 places left')).toBeTruthy();
  await act(async () => {
    fireEvent.press(screen.getByLabelText('More people'));
  });
  await press('Register');
  expect(await screen.findByText('You are registered (2 people).')).toBeTruthy();

  confirmDialogs();
  await press('Cancel my registration');
  expect(await screen.findByText('Register')).toBeTruthy();
});

it('shows the member card and opens prayer requests and giving from Profile', async () => {
  await openPreview();
  await go('/profile');
  expect(await screen.findByText(/Staff scan the code/)).toBeTruthy();
  expect(screen.getByText('Prayer requests')).toBeTruthy();
  expect(screen.getByText('My giving')).toBeTruthy();

  await press('Prayer requests');
  expect(await screen.findByText('Send a prayer request')).toBeTruthy();
  expect(screen.getByText('[SHARED REQUEST SUBJECT]')).toBeTruthy();

  await fireEvent.changeText(screen.getByLabelText('Subject'), 'For my family');
  await fireEvent.changeText(screen.getByLabelText('Your request'), 'Please pray for us.');
  await press('[PRIVACY CHOICE 3]');
  expect(screen.getByText('[Permission wording from the CHMS]')).toBeTruthy();
  await press('Send request');
  expect(screen.getByText(/tick "I agree"/)).toBeTruthy();

  await act(async () => {
    fireEvent(screen.getByLabelText('I agree'), 'valueChange', true);
  });
  await press('Send request');
  expect(await screen.findByText('Your prayer request was sent.')).toBeTruthy();
  expect(await screen.findByText('For my family')).toBeTruthy();
  expect(screen.getByText('Stop sharing')).toBeTruthy();

  confirmDialogs();
  await press('Stop sharing');
  expect(screen.queryByText('Stop sharing')).toBeNull();

  await go('/giving');
  expect(await screen.findByText(/Given in/)).toBeTruthy();
  expect(screen.getAllByText('[AMOUNT]')).toHaveLength(2);
  expect(screen.getByText(/Online giving is not available yet/)).toBeTruthy();
});

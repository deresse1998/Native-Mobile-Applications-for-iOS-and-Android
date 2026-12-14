// All words the app shows live here, so Amharic can be added as one more table.
// Only English ships for now: Amharic waits until church leadership approves the terms
// (CHMS plan, phase 7F). Do not add translations of church terms without that approval.

const en = {
  'app.preview.banner': 'Preview with sample placeholders. This is not real church data.',
  'signIn.title': 'Sign in to your church account',
  'signIn.email': 'Email',
  'signIn.password': 'Password',
  'signIn.submit': 'Sign in',
  'signIn.forgot': 'Forgot password?',
  'signIn.forgotSent': 'If that email belongs to an account, the church website has sent a link to reset the password.',
  'signIn.forgotNeedsEmail': 'Type your email first, then tap "Forgot password?" again.',
  'signIn.help': 'Use the same email and password as the church website. After you sign in once, you can unlock the app with Face ID or your fingerprint.',
  'signIn.office': 'Need help? Contact the church office.',
  'signIn.preview': 'Try the preview',
  'signIn.notConnected': 'This copy of the app is not connected to a church system yet. You can try the preview.',
  'signIn.missing': 'Enter your email and password.',
  'mfa.title': 'Enter your code',
  'mfa.body': 'Open your authenticator app and type the 6-digit code for your church account.',
  'mfa.code': 'Code',
  'mfa.submit': 'Verify',
  'mfa.recovery': 'Use a recovery code instead',
  'mfa.recoveryHint': 'Type one of your recovery codes in the box above.',
  'mfa.back': 'Back',
  'unlock.title': 'Unlock the church app',
  'unlock.button': 'Unlock',
  'unlock.prompt': 'Unlock the church app',
  'unlock.signOut': 'Sign out instead',
  'tabs.home': 'Home',
  'tabs.calendar': 'Calendar',
  'tabs.ministries': 'Ministries',
  'tabs.alerts': 'Alerts',
  'tabs.profile': 'Profile',
  'home.welcome': 'Welcome, {name}',
  'home.nextService': 'Next service',
  'home.seeCalendar': 'See the calendar',
  'home.announcements': 'Announcements',
  'home.allAnnouncements': 'All announcements',
  'home.news': 'Church news',
  'home.notYet': 'Announcements, services and news will appear here in the next update, once the church system shares them with the app.',
  'soon.title': 'Coming in the next update',
  'soon.calendar': 'Upcoming services and events from the church calendar.',
  'soon.ministries': 'The church’s ministries and groups, with their leaders and meeting times.',
  'soon.alerts': 'New announcements and calendar changes. Lock-screen alerts come later (M4).',
  'profile.title': 'Profile',
  'profile.card': 'Member card',
  'profile.memberNo': 'Member no. {number}',
  'profile.qr': 'QR code',
  'profile.family': 'My family',
  'profile.familyLater': 'Your family will appear here in the next update.',
  'profile.biometric': 'Unlock with Face ID or fingerprint',
  'profile.biometricUnavailable': 'Set up Face ID, Touch ID or a fingerprint on this phone to use this.',
  'profile.language': 'Language',
  'profile.english': 'English',
  'profile.devices': 'Signed-in devices',
  'profile.thisDevice': 'This phone',
  'profile.signOut': 'Sign out',
  'profile.signOutAll': 'Sign out everywhere',
  'profile.signOutAllConfirm': 'This signs you out of the app on every phone and of the church website on every computer.',
  'profile.cancel': 'Cancel',
  'profile.version': 'App version {version}',
  'error.generic': 'Something went wrong. Please try again.',
} as const;

export type MessageKey = keyof typeof en;

export function t(key: MessageKey, vars?: Record<string, string | number>): string {
  let s: string = en[key];
  if (vars) {
    for (const [k, v] of Object.entries(vars)) s = s.replace(`{${k}}`, String(v));
  }
  return s;
}

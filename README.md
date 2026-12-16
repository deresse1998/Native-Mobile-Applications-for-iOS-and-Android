# Church app for iOS and Android

The member app for the Ethiopian Orthodox Tewahedo Church Management System (CHMS).
One Expo (React Native) app builds for both iPhone and Android. All data, sign-in rules and
permissions stay in the CHMS; this app only talks to its mobile API, `/api/mobile/v1`
(see `docs/25-mobile-api-m1.md` in the CHMS repository).

**Status: phase M3, in development. Not published to any app store.**

## What works today

| Screen | Status |
|---|---|
| Sign in, two-step code, forgot password | Built, uses the CHMS mobile API |
| Unlock with Face ID or fingerprint | Built (needs a development build; Expo Go on iPhone cannot use Face ID) |
| Home | Next service, latest announcements and news from the CHMS |
| Calendar | Services and events for the next 31 days, filter and details; register for events, join the waiting list, cancel |
| Alerts | Announcements and news (lock-screen alerts come later) |
| Profile and member card | The church's member card with its QR code (tap to show it large), own household (names and roles only) |
| Ministries | Own ministries; join, ask to join, leave |
| Prayer requests (from Profile) | Send a request with the CHMS's privacy choices and permission wording; own requests; requests shared with members; stop sharing |
| My giving (from Profile) | Gifts, receipts and statements; giving opens the church website in the browser (the app takes no payments) |
| Preview mode | Sample `[PLACEHOLDERS]` with a banner saying it is not real church data |

The screens follow the approved M2 wireframes. Each feature shows only if the person's CHMS account allows it; the CHMS checks every request again.

## Try it on your phone (Expo Go)

You need a computer (Windows, Mac or Linux) and a phone on the **same Wi-Fi**.

1. On the phone, install **Expo Go** from the App Store or Google Play.
2. On the computer, install **Node.js LTS** from https://nodejs.org and **Git** from https://git-scm.com.
3. Open a terminal (Windows: "Command Prompt") and run:
   ```bash
   git clone https://github.com/deresse1998/Native-Mobile-Applications-for-iOS-and-Android.git church-app
   cd church-app
   npm install
   npx expo start
   ```
4. A QR code appears in the terminal.
   - **iPhone:** open the Camera app, point it at the QR code, tap the banner.
   - **Android:** open Expo Go and tap "Scan QR code".
5. The app opens on the Sign in screen. Tap **Try the preview**.

If the phone cannot connect (for example on a school or church network), stop with Ctrl+C and run
`npx expo start --tunnel` instead.

### Signing in with a real account

Real sign-in needs a running CHMS that includes the mobile API (M2 church information and M3 member services), with **Admin → Settings → Mobile App → Mobile app sign-in** turned on.
Create a file named `.env` next to `package.json` with the CHMS address, then restart `npx expo start`:

```
EXPO_PUBLIC_CHMS_URL=https://your-chms-address
```

For a CHMS running on your own computer, use the computer's Wi-Fi address, such as
`http://192.168.1.20:3000`. Use HTTPS for anything other than testing on your own network.

## For developers

```bash
npm run lint        # ESLint
npm run typecheck   # TypeScript
npm test            # Jest (API client, content rules, app flow)
```

Layout:

- `src/app/` screens (Expo Router). `(tabs)/` is the signed-in area.
- `src/api/client.ts` CHMS mobile API client: access token in memory, refresh token in the
  Keychain/Keystore ("this device only"), one refresh at a time, `X-App-Version` on every request.
- `src/auth/` sign-in state, secure storage, biometric unlock.
- `src/i18n/` every word the app shows. English only until church leadership approves Amharic terms.
- `src/preview/sample.ts` placeholders for the preview. Never replace them with invented names,
  services, feasts, prayers or other religious wording.

## Rules for this project

- Security checks happen on the CHMS server. The app never decides who may see what.
- No church logo, icons, imagery or church terms without clergy approval.
- Nothing is merged, published to an app store, or sent as an over-the-air update without the
  project lead's explicit approval.

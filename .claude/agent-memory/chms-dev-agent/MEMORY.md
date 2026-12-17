# chms-dev-agent memory (church app)

Short lessons for future sessions. Notes, not facts: check each against the code before relying on it.
Project knowledge: docs/agent/README.md in this repo, which points to the shared documents in the website repo. Keep this file under 150 lines.

## Environment
- Expo SDK 58, React Native 0.88, Expo Router (routes in src/app/). Read the versioned Expo docs before using an API (AGENTS.md).
- Add packages with `npx expo install`, never plain npm install.
- Checks: npm run lint, npm run typecheck, npm test (Jest, jest-expo).
- Face ID and other native modules need a development build; Expo Go on iPhone cannot use Face ID.
- Usually cloned as church-app/, often inside the website folder. Run this repo's checks from here; the website's checks ignore church-app/.

## Traps
- The app has no business rules: anything about who may see what belongs in the CHMS server.
- src/preview/sample.ts placeholders must never be replaced with invented names, services, feasts or prayers.
- Two refreshes at once can look like token theft and sign the phone out; src/api/client.ts allows one refresh at a time.

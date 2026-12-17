# Development agent: knowledge index (church app)

> **Read this first.** This page is the map that the **CHMS & Mobile Application Development Agent** (`.claude/agents/chms-dev-agent.md`) reads when it works in the iOS and Android app repository. The app and the CHMS website share one backend, one database and one set of rules, so most project knowledge lives in the website repository and is linked from here rather than copied.
> **Last reviewed:** 2026-12-17. **Maintainer:** the project lead, Deresse T. Dube, with the agent.

## 1. How to use the agent

Open a terminal in the top folder of this repository (usually `church-app/`) and start Claude Code.

| Goal | Command or prompt |
|---|---|
| Work with the agent for the whole session (recommended) | `claude --agent chms-dev-agent` |
| Call it from an ordinary Claude Code session | `@agent-chms-dev-agent` followed by the request, or "Use the chms-dev-agent to …" |
| Independent security review of a branch | "Use the chms-security-reviewer to review the changes on this branch against main" |
| See which agents are loaded | Ask "Which subagents are available?" inside Claude Code |

Answer yes when Claude Code asks whether you trust the folder; the agent's safety guard (`.claude/hooks/chms-guard.mjs`) runs only in a trusted folder. The agent files here are the same as in the website repository; change both together.

If this folder sits inside the website folder (`Church-Management-System-Project/church-app/`), start Claude Code **inside `church-app/`** for app work and in the website folder for website work. Claude Code uses the agent files of the repository you start in.

## 2. Where project knowledge lives

### In this repository

| Topic | Source |
|---|---|
| What the app does today, how to run it, layout, project rules | `README.md` |
| Expo, Expo Router and EAS rules for this SDK version | `AGENTS.md` |
| API client, token handling, one refresh at a time | `src/api/client.ts`, `src/api/types.ts` |
| Sign-in state, secure storage, biometric unlock, display-only permission helper | `src/auth/` |
| Every word the app shows (English only until Amharic terms are approved) | `src/i18n/` |
| Preview placeholders (never replace with invented church content) | `src/preview/sample.ts` |
| Design tokens and shared components | `src/ui/` |
| Approved M2 wireframe screenshots | `docs/screenshots/m2/` |
| Tests | `__tests__/` |
| The agent's own short notes | `.claude/agent-memory/chms-dev-agent/MEMORY.md` |

### In the website repository (`deresse1998/Church-Management-System-Project`)

Read these locally if the website is cloned next to or around this folder, or with `gh api repos/deresse1998/Church-Management-System-Project/contents/<path>`.

| Topic | Path in the website repository |
|---|---|
| Full knowledge index for both projects | `docs/agent/README.md` |
| Workflow, commands, branch, report and pull-request formats | `docs/agent/development-workflow.md` |
| Security and privacy checklist | `docs/agent/security-checklist.md` |
| EOTC terminology, calendar and language rules | `docs/agent/eotc-context.md` |
| Status of both projects: completed, in progress, known issues, pending decisions | `docs/agent/project-status.md` (one status board for both repositories) |
| Mobile API design, security and decision register | `docs/25-mobile-api-m1.md`, `docs/26-mobile-api-m2-church-info.md`, `docs/api/mobile-v1.openapi.yaml` (M3 in website PR #56) |
| Architecture, database, roles and permissions | `docs/01-architecture.md`, `docs/02-database.md`, `docs/03-roles-and-permissions.md` |

The `docs/agent/` files arrive in the website repository with the pull request that added this agent. Until it is merged, read them from that pull request's branch.

## 3. Rules specific to the app

1. **No business logic or data of its own.** The CHMS server decides who may see what; the app only shows it. No local database of members; cache only what a screen needs and clear it on sign-out.
2. **API contract first.** A screen that needs new data starts with a change to the CHMS mobile API (in the website repository, approved and reviewed), then the app. Keep `/api/mobile/v1` compatible; update the OpenAPI file and `src/api/types.ts` together.
3. **Tokens:** access token in memory; refresh token in `expo-secure-store`, this device only; one refresh at a time; sign-out clears everything.
4. **Nothing is published** to an app store and no over-the-air update is sent without the project lead, who does it themselves.
5. **No church logo, icons, imagery or church terms without clergy approval.**
6. **Accessibility:** screen-reader labels on every control, 44-point touch targets, font scaling, contrast, no information by colour alone (WCAG 2.2 AA as the target).

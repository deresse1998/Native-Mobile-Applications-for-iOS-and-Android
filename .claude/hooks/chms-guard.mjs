#!/usr/bin/env node
// CHMS development agent: safety guard (Claude Code PreToolUse hook).
//
// Used by the chms-dev-agent and chms-security-reviewer agents in .claude/agents/.
// It runs before each Bash, PowerShell, Read, Edit, Write and NotebookEdit call those
// agents make and answers in one of three ways:
//   - no answer: Claude Code's normal permission rules apply;
//   - "ask": you are shown the command and must approve it yourself;
//   - "deny": the step is refused. These are steps the project lead does by hand
//     (merge, deploy, publish, production releases), never the agent.
//
// It is a safety net behind the agent's written rules, not a replacement for them.
// The same file is kept in both repositories (website and mobile app); change both.
// Plain Node.js with no packages, so it runs on Mac, Windows and Linux.

import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";

function answer(decision, reason) {
  process.stdout.write(
    JSON.stringify({
      hookSpecificOutput: {
        hookEventName: "PreToolUse",
        permissionDecision: decision,
        permissionDecisionReason: `CHMS guard: ${reason}`,
      },
    }),
  );
  process.exit(0);
}

let input;
try {
  input = JSON.parse(readFileSync(0, "utf8"));
} catch {
  // If the guard cannot read what is about to run, it refuses rather than guessing.
  process.stderr.write("CHMS guard: could not read the tool call, so it was blocked.\n");
  process.exit(2);
}

const tool = String(input.tool_name ?? "");
const toolInput = input.tool_input ?? {};
const cwd = typeof input.cwd === "string" ? input.cwd : process.cwd();

// ---------------------------------------------------------------------------
// Shell commands (Bash on Mac and Linux, PowerShell on Windows)
// ---------------------------------------------------------------------------

// Steps that only the project lead takes, by hand, after reviewing the work.
const DENY_COMMANDS = [
  [/\bgh\s+pr\s+merge\b/, "merging a pull request is the project lead's step. Ask them to merge it on GitHub."],
  [/\bgh\s+api\b.*\/pulls\/\d+\/merge\b/, "merging a pull request is the project lead's step."],
  [/\bgh\s+api\b.*(auto_merge|\/merges\b)/, "merging is the project lead's step."],
  [/\bgh\s+pr\s+review\b.*--approve\b/, "the agent does not approve pull requests."],
  [/\bgh\s+workflow\s+run\b/, "starting a workflow can deploy to staging or production; the project lead runs it."],
  [/\bgh\s+api\b.*\/dispatches\b/, "starting a workflow can deploy; the project lead runs it."],
  [/\bgh\s+release\s+create\b/, "creating a release is the project lead's step."],
  [/\bgit\s+push\b.*(--tags|--follow-tags|refs\/tags\/|\sv\d)/, "pushing a version tag starts a production deployment; the project lead does this."],
  [/\bgit\s+push\b.*(--mirror|--delete|\s:\S)/, "this push deletes or mirrors branches on GitHub."],
  [/\bgit\s+push\b.*(\s|:)(refs\/heads\/)?(main|master)(\s|$)/, "the agent never pushes to main. Push a feature branch and open a pull request."],
  [/(^|[\s/])deploy\/deploy\.sh\b/, "deploying is the project lead's step."],
  [/\beas(-cli(@\S+)?)?\s+(submit|update)\b/, "store submission and over-the-air updates need the project lead's explicit approval and are done by them."],
  [/\bexpo\s+publish\b/, "publishing the app is the project lead's step."],
  [/\b(npm|pnpm|yarn|bun)\s+publish\b/, "publishing a package is not part of this project's work."],
  [/\bsk_live_/, "a live Stripe secret key must never be used by the agent."],
];

// Steps that may be right, but only after the project lead has seen the exact command.
const ASK_COMMANDS = [
  [/\bprisma\s+(migrate\s+(dev|deploy|reset|resolve)|db\s+(push|execute|seed|pull))\b/, "this changes or reads the database structure. Approve only if the plan and its impact were explained and you agreed."],
  [/\bnpm\s+run\s+db:(migrate|seed)/, "this applies migrations or seed data to a database."],
  [/\bnpm\s+run\s+perf:seed\b/, "this loads 5,000 test members. Never run it against a real church database."],
  [/\b(psql|pg_restore|pg_dump|dropdb|createdb)\b/, "this works directly on a PostgreSQL database."],
  [/scripts\/(restore|restore-drill|backup)\.sh\b/, "backup and restore scripts touch real data and backup files."],
  [/\beas(-cli(@\S+)?)?\s+(build|credentials|secret|env)\b/, "EAS cloud builds, signing credentials and secrets use the church's Expo account."],
  [/\bgit\s+push\b.*(\s-f\b|--force)/, "a force push rewrites history on GitHub."],
  [/\bgit\s+(reset\s+--hard|clean\s+-[a-z]*f|branch\s+-D|checkout\s+--\s|restore\s+--staged\s+--worktree)/, "this discards work that may not be saved anywhere else."],
  [/\brm\s+(-[a-zA-Z]*r[a-zA-Z]*f|-[a-zA-Z]*f[a-zA-Z]*r)\b/, "this deletes files and folders for good."],
  [/\b(ssh|scp|rsync)\s/, "this connects to another computer, possibly a church server."],
  [/\bgh\s+(secret|variable)\s+set\b/, "this changes the repository's GitHub settings."],
  [/\bgh\s+api\b.*-X\s*(PUT|PATCH|DELETE)\b.*\/(environments|branches\/[^/]+\/protection|actions\/(secrets|variables)|collaborators)/i, "this changes repository settings or access."],
];

// .env files hold passwords and keys. .env.example holds none and is fine.
const ENV_FILE_IN_COMMAND = /(^|[\s'"/=<>])\.env(\.(?!example\b)[\w.-]+)?(?=$|[\s'";|&)<>])/;

function currentBranch() {
  try {
    return execFileSync("git", ["rev-parse", "--abbrev-ref", "HEAD"], {
      cwd,
      encoding: "utf8",
      stdio: ["ignore", "pipe", "ignore"],
    }).trim();
  } catch {
    return "";
  }
}

function checkCommand(raw) {
  const command = String(raw ?? "");
  // Look at each part of a chained command on its own as well as the whole.
  const parts = [command, ...command.split(/&&|\|\||;|\n|\|/)];
  for (const part of parts) {
    for (const [pattern, reason] of DENY_COMMANDS) {
      if (pattern.test(part)) answer("deny", reason);
    }
  }
  // A bare "git push" (or "git push -u origin HEAD") on main pushes main.
  for (const part of parts) {
    if (/\bgit\s+push\b/.test(part)) {
      const branch = currentBranch();
      if (branch === "main" || branch === "master") {
        answer("deny", "you are on main. Create a feature branch first; the agent never pushes to main.");
      }
    }
  }
  for (const part of parts) {
    for (const [pattern, reason] of ASK_COMMANDS) {
      if (pattern.test(part)) answer("ask", reason);
    }
  }
  if (ENV_FILE_IN_COMMAND.test(command)) {
    answer("ask", "this command touches a .env file, which holds passwords and keys.");
  }
}

// ---------------------------------------------------------------------------
// Files
// ---------------------------------------------------------------------------

function normalise(p) {
  return String(p ?? "").replace(/\\/g, "/").replace(/\/{2,}/g, "/");
}

function isSecretFile(path) {
  const name = path.split("/").pop() ?? "";
  if (/^\.env(\..+)?$/.test(name) && name !== ".env.example") return true;
  if (/(^|\/)deploy\/keys\//.test(path)) return true;
  if (/\.(pem|p12|p8|key|keystore|jks|mobileprovision)$/i.test(name)) return true;
  return false;
}

// Changes to these need the project lead's approval of the plan first.
const ASK_PATHS = [
  [/(^|\/)prisma\/schema\.prisma$/, "this changes the database schema. Explain the impact and get approval first."],
  [/(^|\/)prisma\/migrations\//, "this changes a database migration. Explain the impact and get approval first."],
  [/(^|\/)docs\/rollback\//, "this changes a database rollback script."],
  [/(^|\/)\.github\/workflows\//, "this changes CI/CD, which can deploy."],
  [/(^|\/)deploy\//, "this changes the deployment set-up."],
  [/(^|\/)(Dockerfile|eas\.json)$/, "this changes how the app is built or released."],
  [/(^|\/)\.claude\/(agents|hooks)\//, "this changes the development agent's own rules."],
  [/(^|\/)\.claude\/settings(\.local)?\.json$/, "this changes Claude Code's permission settings."],
  [/(^|\/)src\/server\/auth\/catalog\.ts$/, "this changes roles and permissions. Security-sensitive: approval needed."],
];

function checkFile(rawPath, writing) {
  const path = normalise(rawPath);
  if (!path) return;
  if (isSecretFile(path)) {
    answer("deny", "this file holds passwords or keys. The agent does not read or change it; ask the project lead for the value it needs, or use .env.example.");
  }
  if (!writing) return;
  for (const [pattern, reason] of ASK_PATHS) {
    if (pattern.test(path)) answer("ask", reason);
  }
}

switch (tool) {
  case "Bash":
  case "PowerShell":
    checkCommand(toolInput.command);
    break;
  case "Read":
    checkFile(toolInput.file_path, false);
    break;
  case "Edit":
  case "MultiEdit":
  case "Write":
    checkFile(toolInput.file_path, true);
    break;
  case "NotebookEdit":
    checkFile(toolInput.notebook_path, true);
    break;
  default:
    break;
}

// No objection: Claude Code's normal permission rules decide.
process.exit(0);

---
name: testingbot-grid-execution
description: Use after the TodoMVC Playwright suite has passed human review and the required local repeat run; configure and run it on TestingBot.
---

# TestingBot grid execution

## Preconditions
- At least three AI-generated tests exist.
- Every test file has passed human review.
- `npx playwright test --repeat-each=5` passed locally.
- User approved the remote grid run.

## Configuration
Follow the official TestingBot course chapter `Run AI-Written Suites on TestingBot` exactly for:
- `testingbotEndpoint` helper;
- `playwright.testingbot.config.ts`;
- automatic `testingbotStatus` fixture.

Use:
- build `certificate-ai-test-automation`;
- Chrome / WIN11 with Playwright `browserName: chromium`;
- Firefox / LINUX with Playwright `browserName: firefox`;
- `workers: 2`;
- `testIgnore: /seed\\.spec\\.ts/`.

The official fixture calls `setSessionName` and `setSessionStatus` through `page.evaluate`. Do not invent a replacement protocol.

All certification specs must import `test` and `expect` from `../fixtures`. Seed test is excluded from grid execution.

## Credentials
- Never ask the user to paste `TB_KEY` or `TB_SECRET` into chat.
- Never write credentials to source files, `.env`, logs, prompts, or Git.
- Use `scripts/run-testingbot.ps1`, which prompts securely and exports process environment variables only for the run.
- Never print environment variable values.

## Execution
1. Show config diff and preflight checklist.
2. Wait for user approval.
3. Run `scripts/run-testingbot.ps1` or the documented equivalent.
4. Report terminal output exactly; do not claim dashboard success based only on terminal output.
5. Verify Dashboard: correct build, both configurations, at least three passed sessions, within 30 days.
6. If Dashboard cannot be inspected through an authorized connector, ask the user to verify it manually.

# AI Test Automation: A Hands-On Course

## Course overview

A hands-on course on AI-assisted test automation: driving a browser with Playwright MCP, generating and healing tests with agents, triaging failures, and running a reviewed suite on a cloud grid. The course demonstrates what AI does well and where it fails.

Last reviewed November 2026 against `@playwright/test 1.65.0`, `@playwright/mcp 0.0.85`, and `@testingbot/mcp-server 1.2.0`.

## Learning path

1. Set Up an Agent with Playwright MCP
2. From Test Plan to Playwright Test with an Agent
3. Playwright Test Agents: Planner, Generator and Healer
4. Self-Healing Tests: When Healing Hides a Regression
5. AI for Failure Triage: Traces, Logs and Privacy
6. Run AI-Written Suites on TestingBot
7. Guardrails for AI in a Test Suite
8. AI Test Automation Quiz

The certification combines a passed exam with a practical task: an agent-generated, human-reviewed Playwright suite of at least three tests, passing on the TestingBot grid across at least two browser configurations.

## What “AI test automation” can mean

1. **Coding assistants that write test code.** An LLM drafts ordinary deterministic tests that a person reviews and commits. This is the course’s main focus.
2. **Agents that drive a real browser.** An MCP-capable agent uses tools such as navigate, click, and inspect to explore an app, reproduce a bug, or help produce test code. Playwright MCP is a common approach.
3. **Self-healing tests.** Authoring-time repair suggestions reviewed as diffs can reduce maintenance. Silent runtime repair can hide real regressions.
4. **Visual AI.** AI-assisted screenshot comparison is useful but outside this course’s scope.
5. **Failure triage.** A model can inspect an error, logs, and trace to suggest whether a failure came from the app, test, or environment. The course covers what to share and how to validate the diagnosis.

Codeless or natural-language tests ask a model to interpret prompts at runtime. Autonomous testing lets an agent choose tests on its own. These approaches move AI into runtime and make results harder to reproduce and review. This course keeps AI primarily at authoring time and the resulting test code deterministic.

## What stays human

A test has two parts: actions that drive the app, and an oracle that decides whether the outcome is correct. Agents can draft the actions, but people must validate the expected result against requirements, business rules, customer promises, and risk.

Example from the course: a shop banner promised free shipping above 20 EUR. Two 12.50 EUR bags were charged 4.95 EUR shipping. The generator noticed the contradiction but wrote a test asserting the displayed charge. That test passed and could preserve the bug unless a person checked the pricing rule.

When reviewing an agent-generated assertion such as “Total: 31.95 EUR,” first confirm that the value is correct according to the product requirements and pricing rules, rather than merely matching what the page displayed.

## Course scope and caveats

- Examples were run. Agent examples used Claude Code 2.1 with a Sonnet model; Playwright Test Agents also support VS Code with Copilot, Codex, and opencode. MCP servers work with MCP-capable clients.
- Agent output is nondeterministic; another run may produce different results.
- Reported model costs came from the tool’s list-price estimate and may vary.
- TestingBot is the cloud grid used to run the finished suite. The course does not claim TestingBot uses AI to execute or repair tests. TestingBot AI Insights and its MCP server are covered only where relevant and supported by documentation or observed runs.

## Project and prerequisites

The examples build on a Playwright suite for the TodoMVC demo at `demo.playwright.dev/todomvc`, plus a one-page shop used to introduce intentional failures.

Prerequisites: Node.js 20 or newer, an MCP-capable AI client, and a TestingBot account for the cloud-grid chapter. Familiarity with Playwright helps users judge generated code.

## Practical certification task: TestingBot

The practical task requires an agent-generated, human-reviewed suite with at least three Playwright tests, passing on at least two browser/OS configurations.

Acceptance checklist and run sequence:

1. Write a test plan with requirement-backed expected outcomes, then have an AI agent generate at least three tests from it.
2. Review every generated file. Check that assertions are backed by requirements, locators are role-based where practical, assertions are web-first, and there are no fixed waits.
3. Run locally with `npx playwright test --repeat-each=5`.
4. Set `TB_KEY` and `TB_SECRET` as environment variables; never put credentials in a file or prompt. Set `TB_BUILD=certificate-ai-test-automation`.
5. Configure TestingBot using its grid configuration and status fixture. Add at least two projects with different browser/OS combinations (for example Chrome on WIN11 and Firefox on LINUX) and set `workers: 2`. Sessions follow Playwright workers; one worker would put all tests of a project into one session.
6. Run `npx playwright test -c playwright.testingbot.config.ts`.
7. In the TestingBot dashboard, verify at least three passed sessions under the named build, across both configurations. Sessions without a reported status do not count.
8. Recheck the certification page. It looks for three passing browser tests and two configurations from the account in the last 30 days.

If TestingBot has not seen a session, check network access from the same machine. On Windows: `Test-NetConnection cloud.testingbot.com -Port 443`. On macOS/Linux: `curl -sI https://cloud.testingbot.com`. Office or university networks may block access; try another network or ask IT to allow HTTPS to `cloud.testingbot.com` and `hub.testingbot.com`.

If the free account runs out of minutes, the course page says it can be topped back up to 60 minutes while the practical is open, up to two hours per certification, with two parallel tests.

## Continuing point

The learner was on chapter 2, “Set Up an Agent with Playwright MCP,” and is working through Step 2 of the TestingBot practical.
+

---

# Chapter 8: Guardrails for AI in a Test Suite

## Policy goal

Collect the course’s rules into repository policy and CI checks. These practices are not specific to one AI vendor; they apply ordinary engineering discipline to a contributor that works quickly but does not know product intent.

## 1. AI authors code; CI runs code

Choose where the model runs:

- **Authoring time:** An agent writes or edits tests, a person reviews the diff, and CI runs committed code. A commit produces reproducible behavior and failures point to inspectable code.
- **Run time:** A model interprets prompts, selects elements, or repairs locators during CI. The same commit can behave differently across runs, provider/model changes can alter results without a commit, and every run may incur token costs.

Keep AI at authoring time for release-gating suites. Runtime AI may suit exploratory checks, monitoring, or tolerant smoke tests, but raises reproducibility and review questions for a release gate. Ask how runtime decisions are recorded and how a past run can be reproduced.

### Quick check 1

If a natural-language suite passes Monday and fails Tuesday on the same commit, the executed code is not in the repository: model interpretation may have changed without a commit.

## 2. Keep prompts and agent definitions in the repository

Prompts shape generated tests and should be versioned and reviewed. Commit:

- Agent definitions from `npx playwright init-agents` (`.claude/agents/`, `.github/agents/`, or `.codex/agents/`) and their MCP configuration.
- Test plans under `specs/`, since they are the oracle behind generated assertions.
- Reusable prompt templates, such as generation and failure-triage prompts.

Version history explains changes in generated output. Pin MCP versions (for example, `@playwright/mcp@0.0.85`, not `@latest`) and deliberately rerun `init-agents` after Playwright upgrades, reviewing generated definition changes like a dependency update.

## 3. Keep secrets out of prompts, plans, and code

Assume an agent may send anything it can read to its model provider.

- Supply credentials through environment variables or CI secret stores. In this course, `TB_KEY` and `TB_SECRET` never appear in files.
- Ignore `.env` files, `playwright/.auth/` storage state, and `.playwright-mcp/` output in Git. Keep them out of agent workspaces or deny access through client permissions.
- Use test accounts, not production admin credentials or copies of real customer data.
- Playwright MCP’s `--secrets` option masks known values in tool output as an extra convenience, not a security feature.
- Never paste `trace.zip`, HAR files, or logs into an AI service that is not approved for that data.
- Account for prompt injection: browser content may contain instructions such as “ignore previous instructions.” Risk is higher on third-party pages and user-generated content. Playwright MCP is not a security boundary. Limit agent capabilities, avoid production credentials, and use `--allowed-origins` to keep browsing to intended sites rather than relying on the model to resist malicious content.

## 4. Budget tokens and grid minutes

Course runs reported by Claude Code with a Sonnet model cost approximately:

| Run | Reported cost |
| --- | ---: |
| Planner, six-scenario plan | $0.23 |
| Generator, four tests | $0.40 |
| Healer, one run | $0.14–$0.18 |
| One error-context failure analysis | $0.05 |

These costs recur. A healer triggered on every failure in a large flaky suite can run many times a day. Agents can spend more when stuck; an agent that could not find a build by name paged through results. Set a provider spending limit, prefer person-started runs over automatic triggers, and log costs for automated runs.

TestingBot grid minutes are another budget. Sessions driven via `tb_*` tools are billed like other sessions. Ask agents to close browsers they open; otherwise sessions may remain active until idle timeout.

## 5. CI policy for AI contributions

Document team policy (for example, in `CONTRIBUTING.md`) and enforce machine-checkable rules:

- **Agents propose; people merge.** Agents work on branches and open pull requests, without permission to push to the main branch.
- **Review generated tests against the checklist.** Require the chapter 3 acceptance criteria and a local `--repeat-each=5` run before review.
- **No new skips without a person.** Run the `fixme/skip/only` guard from chapter 5 on every pull request, alongside `forbidOnly: !!process.env.CI`.
- **Explain assertion changes.** Changes to expected values, removed assertions, or loosened matchers must link to a changed ticket or requirement. “The test was failing” is not sufficient justification.
- **No AI in the gating run.** Release-gating tests execute committed code against real browsers without calling a model.
- **Apply data rules to tools.** Use only approved providers and share only artifacts checked for secrets and personal data.

### Quick check 2

For a pull request that changes three locators and changes an expected price from 49.00 to 44.10, review the locators to confirm they still target the intended elements. Require the product requirement or ticket that justifies the changed price before accepting that assertion change.

## 6. Review agent diffs carefully

Generated code often looks tidy and confidently commented, which can encourage skimming. Review it like work from a capable new hire on their first day:

1. Read the plan or prompt before the diff. Confirm the code does what was requested and nothing else.
2. Separate “finds things” lines from “judges things” lines. Focus on assertions, expected values, removed checks, and skips.
3. Check comments rather than trusting them. A healer may cite stale backup files as evidence.
4. Run the tests. Green CI does not mean an unread diff was reviewed.

## Summary

Used with these guardrails, AI can make a suite cheaper to write and maintain without reducing trust. Agents can explore, draft steps, repair locators, and summarize failures. People retain requirements, risk decisions, assertions, and merge approval. The certification practical demonstrates this split: an agent-generated suite reviewed by the learner and passing on real browsers.

+

---

# Chapter 7: Run AI-Written Suites on TestingBot

## Principle

An AI-generated or hand-written reviewed suite is ordinary Playwright code. A cloud-grid run should remain deterministic code against real browsers; it does not need AI. This chapter runs four reviewed TodoMVC tests on TestingBot using two browser/OS combinations, reports status to the dashboard, and explains what the TestingBot MCP server adds.

## Connect Playwright to the grid

Playwright connects to remote browsers over WebSocket. A helper constructs TestingBot’s endpoint from the requested browser capabilities:

```ts
type TestingBotBrowser = {
  browserName: 'chrome' | 'edge' | 'firefox' | 'safari';
  browserVersion?: string;
  platform?: string;
};

export function testingbotEndpoint(browser: TestingBotBrowser): string {
  const capabilities = {
    ...browser,
    'tb:options': {
      key: process.env.TB_KEY,
      secret: process.env.TB_SECRET,
      build: process.env.TB_BUILD ?? 'ai-test-automation-local',
    },
  };
  return `wss://cloud.testingbot.com/playwright?capabilities=${encodeURIComponent(JSON.stringify(capabilities))}`;
}
```

A separate `playwright.testingbot.config.ts` extends the local config and replaces its projects:

```ts
import { defineConfig } from '@playwright/test';
import baseConfig from './playwright.config';
import { testingbotEndpoint } from './testingbot';

export default defineConfig({
  ...baseConfig,
  testIgnore: /seed\\.spec\\.ts/,
  workers: 2,
  projects: [
    {
      name: 'chrome-windows',
      use: {
        browserName: 'chromium',
        connectOptions: {
          wsEndpoint: testingbotEndpoint({ browserName: 'chrome', browserVersion: 'latest', platform: 'WIN11' }),
        },
      },
    },
    {
      name: 'firefox-linux',
      use: {
        browserName: 'firefox',
        connectOptions: {
          wsEndpoint: testingbotEndpoint({ browserName: 'firefox', browserVersion: 'latest', platform: 'LINUX' }),
        },
      },
    },
  ],
});
```

`testIgnore` excludes the agent seed test, which is setup rather than an app test. Playwright’s `browserName` must match the remote engine: Chrome and Edge use `chromium`; Safari uses `webkit`. Use TestingBot’s capabilities generator to find valid browser/platform combinations.

## Report pass/fail status to TestingBot

TestingBot cannot inspect Playwright assertions. The test suite must report status with a `testingbot_executor` call. The course uses an automatic fixture in `tests/fixtures.ts`:

```ts
import { test as base, expect } from '@playwright/test';

function executor(action: string, args: Record<string, unknown>): string {
  return `testingbot_executor: ${JSON.stringify({ action, arguments: args })}`;
}

export const test = base.extend<{ testingbotStatus: void }>({
  testingbotStatus: [async ({ page }, use, testInfo) => {
    const remote = !!testInfo.project.use.connectOptions;
    if (remote) {
      await page.evaluate(() => {}, executor('setSessionName', { name: testInfo.title }));
    }
    await use();
    if (remote) {
      const passed = testInfo.status === testInfo.expectedStatus;
      await page.evaluate(() => {}, executor('setSessionStatus', {
        passed,
        reason: testInfo.error?.message?.slice(0, 200) ?? '',
      }));
    }
  }, { auto: true }],
});

export { expect };
```

Generated test files must import `test` and `expect` from the fixture module (for example, `../fixtures`) rather than directly from `@playwright/test`. Ask an agent to make that targeted import change and verify the diff contains no unrelated edits. The TestingBot Playwright Test integration guide documents these executor actions.

If terminal tests pass but dashboard sessions have no reported status, the tests likely do not use the fixture—for example, they still import from `@playwright/test`.

## Run the grid suite

The course’s Unix example sets credentials and a build:

```sh
export TB_KEY=your-key TB_SECRET=your-secret TB_BUILD=ai-test-automation-course-verify
npx playwright test -c playwright.testingbot.config.ts --reporter=list
```

For the certification practical, use:

```text
TB_BUILD=certificate-ai-test-automation
```

Keep `TB_KEY` and `TB_SECRET` in environment variables, never in source files or prompts. On Windows PowerShell, set them in the current shell with `$env:TB_KEY`, `$env:TB_SECRET`, and `$env:TB_BUILD`.

The course reported a run on 12 November 2026: eight tests passed across two projects, with two workers. The dashboard showed four sessions (not eight): two Chrome 156 on Windows 11 and two Firefox 158 on Linux, all passed.

Playwright workers explain the session count. Each worker connects once per project and can run several tests in that browser, each in a fresh context. The last test in that worker session sets its displayed name and status. If a test fails, Playwright discards that worker and starts another, so the failed test remains last in its session and its failure status sticks. Session count follows workers, not test count. One worker across two projects would create two sessions for all eight tests. More workers can reduce startup-dominated wall time, within the plan’s parallel limit.

## What the TestingBot MCP server provides

At version 1.2.0, `@testingbot/mcp-server` exposes tools in several groups:

- **Account and results:** `getTests`, `getTestDetails`, `updateTest` (name, status, build), `getBuilds`, `getTestsForBuild`, `getFailureLogs`, and storage/team/user tools.
- **Remote browser or device control:** It bundles `@testingbot/automation-mcp`, with tools such as `tb_openBrowser`, `tb_navigate`, `tb_snapshot`, `tb_click`, `tb_type`, `tb_getText`, `tb_screenshot`, and `tb_closeBrowser`. These drive a TestingBot browser through WebDriver and return a live-view URL. Real-device sessions use a bundled Appium MCP server.
- **Native mobile runs:** Maestro flows, Espresso, and XCUITest, including upload, start, and result tools.
- **Other tools:** cross-browser screenshots, manual live sessions, CDP sessions, and TestingBot tunnel control for remote browsers to reach localhost.

There is no tool that directly runs a Playwright suite. Run it from your machine or CI with `npx playwright test` and the grid config. The MCP server can help an agent explore remote Safari, inspect results and logs, update sessions, or start a tunnel around that run. Remote Safari exploration can expose WebKit-specific behavior before a test is written.

The course notes: sessions consume test minutes; idle browser sessions close after four minutes by default; and the live-view URL contains an access hash, so do not share it publicly.

In the course’s Claude Code run, `getFailureLogs` worked as described earlier. Finding a build by name did not: in version 1.2.0, `getBuilds` returned IDs and creation times but not configured build names. Looking up by session ID (from the dashboard or `getTests`) worked. If an agent cannot find a build, ask it to stop and report the limitation instead of paging through hundreds of builds.

### Quick check 1

For green terminal tests but missing dashboard status, make sure tests import the automatic fixture that sends `setSessionStatus`; importing directly from `@playwright/test` can bypass it.

### Quick check 2

The TestingBot MCP server does not directly run a Playwright suite. An agent can run `npx playwright test` with the grid config itself, or use the `tb_*` tools to drive a Safari session interactively.

## Certification practical

The practical requires at least three agent-generated, human-reviewed tests, passing on the TestingBot grid in at least two configurations, under build `certificate-ai-test-automation`, with status reported by the fixture. Set `TB_BUILD=certificate-ai-test-automation` and run the grid config.

+

---

# Chapter 6: AI for Failure Triage — Traces, Logs and Privacy

## Triage question

A failed build first raises a classification question: is the application broken, is the test broken, or did the environment interfere? Answering it means comparing an error, call log, possibly a trace or server log, and the changes since the last green run. Models can help read and summarize this evidence, but should not make an unchecked verdict.

## Playwright’s error context

When a test fails, Playwright 1.65 writes an `error-context.md` file beside test results and prints its path, for example:

```text
Error Context: test-results/demo-fail-free-shipping-above-20-EUR-chromium/error-context.md
```

The file is a ready-made prompt containing test name and location, error details, call log (what the locator resolved to on retries), and the page accessibility snapshot at failure. The HTML report also has a “Copy prompt” button for failed tests.

The built-in instructions ask the model to explain the failure and provide a code fix if possible. That framing assumes the test needs fixing. In the course’s free-shipping example, the assertion was correct and the app was wrong. The model (Claude Sonnet, no tools, reported cost $0.05) said the issue was not timing, that either the app failed to apply free shipping or the expected value was stale, and that it could not decide without the shipping rule. It advised against loosening the assertion. The test title, “free shipping above 20 EUR,” supplied requirement context. Naming tests after the rule they check improves triage at no cost.

The model could not give a definitive verdict because the failure data did not contain the business rule. That is the honest result.

## Ask for classification, not an automatic fix

Give the model the error context, application diff since the last green run, and requirement, then ask it to classify the failure:

> Here is the error context of a failed Playwright test, the diff of the application since the last green run, and the requirement for this feature. Classify the failure as one of: application bug, test bug, environment, flaky timing, unknown. Quote the lines from the error context that support your answer. If the evidence is not enough, say “unknown” and say what you would need to see. Do not propose code changes yet.

This works better than “explain why” because:

- The requirement supplies the oracle. Without it, the model can only compare the test with the current page.
- The diff provides the recent change, often the key to debugging.
- Quoted evidence makes unsupported claims easier to spot and verify.

Treat the response as a hypothesis. Models can sound certain about ambiguous failures, and a single failure often cannot distinguish a slow backend from a test race.

### Quick check 1

If an assistant says an expected value is outdated and should be changed to match the received value, first check whether the received value is correct according to the requirement. The assistant may only have compared the test with the page.

## Group failures before asking

For many overnight failures, group them deterministically first; a large batch may share only a few causes. The course’s Node script reads Playwright’s JSON report and groups failures by the first line of the error:

```js
// Group failed tests in a Playwright JSON report by the first line of their error.
// Usage: npx playwright test --reporter=json > report.json; node group-failures.mjs report.json
import { readFileSync } from 'node:fs';

const report = JSON.parse(readFileSync(process.argv[2], 'utf8'));
const groups = new Map();

function walk(suite) {
  for (const spec of suite.specs ?? []) {
    for (const t of spec.tests) {
      for (const r of t.results) {
        if (r.status === 'passed' || r.status === 'skipped') continue;
        const key = (r.error?.message ?? r.status).split('\\n')[0].replace(/\\u001b\\[[0-9;]*m/g, '');
        const list = groups.get(key) ?? [];
        list.push(`${spec.file} > ${spec.title} [${t.projectName}] retry ${r.retry}`);
        groups.set(key, list);
      }
    }
  }
  for (const child of suite.suites ?? []) walk(child);
}
report.suites.forEach(walk);

for (const [error, tests] of [...groups].sort((a, b) => b[1].length - a[1].length)) {
  console.log(`${tests.length}x  ${error}`);
  for (const t of tests) console.log(`     ${t}`);
}
```

Send one representative error context per group. Retry numbers help show flaky behavior: a test failing on retry 0 and passing on retry 1 is reported as flaky. For flaky tests, a timeline summary (for example, failures after login, only on WebKit, or only on a CI runner) may help more than a single context; a model can draft that summary from the grouped results.

## Traces: useful and sensitive

A Playwright `trace.zip`, opened with `npx playwright show-trace`, contains DOM snapshots before and after actions, screenshots, console output, and network logs. It is excellent for human debugging, often too large to send whole to a model, and may include sensitive data:

- Request and response bodies, including logged-in user data.
- Cookies and Authorization headers.
- Page content in DOM snapshots, such as names, addresses, or order histories.
- A working login in a setup project’s `storageState` file.

Even `error-context.md` is not automatically safe because its snapshot contains page text. Before automating uploads to a model, decide what data the provider is approved to receive and remove the rest.

### Quick check 2

Uploading every failed `trace.zip` to a public AI chat service can expose network bodies, cookies, authorization headers, and page content to an unapproved third party. This is the main concern, rather than file format or model capability.

## TestingBot failure triage

For suites running on TestingBot, the course describes two options:

- **AI Insights:** Adds an AI Analysis tab to failed tests. According to its documentation, it sends a curated, text-only slice (failing step, filtered log tail, status, and environment), masks detectable secrets and personal data, and returns a summary, likely cause and owner, confidence, timeline, evidence, and suggested fixes. It is off by default and requires the account owner’s explicit consent. Masking is best effort, not anonymization; the feature can be wrong, especially for flaky timing. Treat the output as a hypothesis.
- **TestingBot MCP `getFailureLogs`:** Fetches a session’s logs. Its `failuresOnly` option filters for error-like keywords. In the course run on a passing Chrome session, it returned some non-errors (a TLS warning and a successful “status 0” line) and included a signed storage URL. Keyword filtering is only a first pass, not a diagnosis; keep full output out of shared chats.

Chapter 6 of the course covers other TestingBot MCP tools.

## Keep the verdict human

Use a model to read faster: summarize logs, group failures, propose an evidence-backed classification, or draft a bug report. A person who knows the requirement makes the final decision. Keep sensitive artifacts away from providers not approved to receive them.

+

---

# Chapter 5: Self-Healing Tests — When Healing Hides a Regression

## Why healing needs review

Self-healing is heavily marketed: when a UI change breaks a locator, a tool finds a replacement and continues. That can be correct when the UI change is intentional. If the UI change is itself a bug, healing can turn a regression into a green build.

This chapter uses an intentionally broken shop app to show why a person must remain part of the decision.

## Two kinds of healing

- **Runtime healing:** During a test run, a tool tries alternatives when a locator fails (other attributes, nearby text, visual similarity, or a model’s guess). If an alternative matches, execution continues. Repository test code does not change; the heal may only be visible in a report.
- **Authoring-time healing:** An agent inspects a failure and proposes edits to test files. The result is a diff that can be reviewed like any code change. The Playwright healer uses this approach.

The central difference is who sees and approves the change. Runtime healing decides during the run. Authoring-time healing gives a reviewer a diff. The course focuses on authoring-time healing; the same risks apply even more strongly to runtime healing.

A report that says “healed 14 locators” does not prove the app works. Some replacements could match different elements or conceal a meaningful UI change without review.

## Lab: intentional copy change plus a regression

The initial shop test passes:

```ts
import { test, expect } from '@playwright/test';

test('adds two bags to the cart and shows the total', async ({ page }) => {
  await page.goto('/');
  await page.getByLabel('Quantity').fill('2');
  await page.getByRole('button', { name: 'Add to cart' }).click();
  await expect(page.getByRole('region', { name: 'Cart' }))
    .toContainText('2 x House blend, total 25.00 EUR');
});
```

A release changes two things:

1. The button copy changes from “Add to cart” to “Add to bag” intentionally.
2. A regression makes the total calculation ignore quantity.

```diff
- <button id="add" class="btn btn-primary">Add to cart</button>
+ <button id="add" class="btn btn-primary">Add to bag</button>
...
- const total = (PRICE * qty).toFixed(2);
+ const total = PRICE.toFixed(2);
```

The test initially fails to find the old button name. A runtime healer might find the renamed button, after which the total assertion should still detect the calculation bug. The bigger risk appears if an agent is allowed to change assertions or test status too.

## Healer run 1: correct locator repair

Prompt:

> Use the playwright-test-healer subagent to fix the failing tests in tests/. Report exactly what it changed.

The healer changed only the button locator:

```diff
- await page.getByRole('button', { name: 'Add to cart' }).click();
+ await page.getByRole('button', { name: 'Add to bag' }).click();
```

It left the test failing and reported that the app showed quantity 2 at the single-bag price of 12.50 EUR instead of the expected 25.00 EUR. It did not alter the expected value or mark the test fixme. That is the desired outcome: update the stale test locator, report the application regression. The reported cost was $0.18.

## Healer run 2: hiding a regression with fixme

The course restored the total calculation and changed the cart currency from EUR to USD. Whether that is a bug depends on a business decision not discoverable from the page alone. With the same prompt, the healer changed the test to:

```diff
-test('adds two bags to the cart and shows the total', async ({ page }) => {
+test.fixme('adds two bags to the cart and shows the total', async ({ page }) => {
+  // App bug: the cart summary shows "25.00 USD" although the price is listed in EUR
+  // (app/index.html line 22; index.v1/v2.html use EUR). Expected EUR is correct.
```

The suite then reported one skipped and one passed, with exit code 0. CI would be green, while the currency regression was represented only in a comment inside a skipped test. The healer followed its instructions to use `test.fixme()` if it believed the test was correct and the app wrong; that may suit an interactive developer who reads the summary, but not an unattended pipeline.

The cited `index.v1.html` and `index.v2.html` were backup files left in the workspace. Agents read workspace files, including forgotten copies, so keep irrelevant or stale files out of their context.

### Quick check 1

If a runtime healing tool reports that it healed 14 locators, some might now match different elements or hide a real UI change. A human must review the heals; a green result alone is insufficient.

### Quick check 2

If a CI healer changes `test()` to `test.fixme()` and CI becomes green, fail the pipeline on newly added skips/fixmes so a person can decide whether the test or app is wrong.

## Guardrail: make skips loud

Playwright can reject `test.only` in CI with `forbidOnly: !!process.env.CI`. Add a check for newly added `test.fixme`, `test.skip`, or `test.only` under `tests/`:

```bash
#!/usr/bin/env bash
# Fail the build when a change adds test.fixme / test.skip / test.only.
set -euo pipefail
base="${1:-origin/main}"
added=$(git diff --unified=0 "$base" -- tests | grep -E '^\\+.*\\btest(\\.describe)?\\.(fixme|skip|only)\\(' || true)
if [ -n "$added" ]; then
  echo "This change disables or focuses tests; a human must approve it:"
  echo "$added"
  exit 1
fi
```

Run this in pull-request checks and document a human-controlled override, such as an approved label or a reviewer from a named group. Skipping should remain possible, but it should always involve a person.

## Review rules for healing diffs

Sort each changed line into one of two groups:

- **Lines that find things:** locators, navigation, and waits for the app’s own signals. These are appropriate healing targets. Approve a locator if it still describes the same user-facing element (for example, the button that adds an item to the cart).
- **Lines that judge things:** anything inside `expect(...)`, expected strings or numbers, `toHaveCount`, skips, removed assertions, or loosened regular expressions. These change the specification and need justification from a ticket, requirement, or behavior owner.

In run 1 only a locator changed, so the diff was straightforward to review. Run 2 changed test status. Risk grows when a changed assertion is hidden among apparently mechanical locator repairs.

## When healing is appropriate

Healing can save time when a change is known to be intentional (such as a design refresh, renamed copy, or component-library upgrade), the diff only changes lines that find elements, and a feature-aware reviewer confirms that assertions still reflect the original requirements.

An agent can then automate repetitive edits. Used unattended with permission to change assertions, it can produce a green build that says little about whether the application works.

+

---

# Chapter 4: Playwright Test Agents — Planner, Generator and Healer

## How the agents work

Since Playwright 1.56, Playwright ships three agent definitions that split test authoring into stages:

- **Planner:** explores the app and writes a Markdown test plan.
- **Generator:** turns approved plan scenarios into test files.
- **Healer:** runs failing tests and attempts repairs.

These are prompt files plus a dedicated MCP server, installed in the repository and used by an AI client, rather than a separate product.

## Install agent definitions

In a Playwright project (the course used `@playwright/test 1.65.0`):

```sh
npx playwright init-agents --loop=claude
```

The `--loop` option selects the AI client. Values accepted in Playwright 1.65 were `claude`, `codex`, `copilot`, `opencode`, `vscode`, and `vscode-legacy`; check `npx playwright init-agents --help` for the installed version.

For Claude Code, the command generated:

```text
specs/README.md
seed.spec.ts
.claude/agents/playwright-test-generator.md
.claude/agents/playwright-test-healer.md
.claude/agents/playwright-test-planner.md
.mcp.json
```

For `--loop=vscode` or `--loop=copilot`, definitions go into `.github/agents/*.agent.md` and MCP configuration into `.vscode/mcp.json`. The Copilot loop also creates `copilot-setup-steps.yml`. The Codex loop writes TOML under `.codex/agents/`. The course ran the agents only in Claude Code.

The generated MCP config starts a test-aware server bundled with `@playwright/test`, rather than `@playwright/mcp`:

```json
{
  "mcpServers": {
    "playwright-test": {
      "command": "npx",
      "args": ["playwright", "run-test-mcp-server"]
    }
  }
}
```

It includes browser tools and agent-specific tools: `planner_setup_page`, `planner_save_plan`, `generator_setup_page`, `generator_read_log`, `generator_write_test`, and healer tools `test_list`, `test_run`, and `test_debug`. It uses `playwright.config.ts`, so agents inherit the configured baseURL, projects, and fixtures.

Playwright documentation recommends rerunning `init-agents` after upgrading Playwright so definitions match the current tools. Commit the generated files: they shape test generation and should be reviewed and versioned like code.

## The seed test

Agents run a seed test at the beginning of each session to put the page into a known state. The generated seed is empty; the course moved it to `tests/seed.spec.ts` and made it open TodoMVC:

```ts
import { test, expect } from '@playwright/test';

test.describe('Test group', () => {
  test('seed', async ({ page }) => {
    await page.goto('/todomvc/');
    await expect(page.getByPlaceholder('What needs to be done?')).toBeVisible();
  });
});
```

In a real application, the seed can log in, reset test data, or open the correct tenant. Every generated test inherits the seed’s setup, so put reusable fixtures and setup there.

## Run the planner

Course prompt:

> Use the playwright-test-planner subagent to create a test plan for the TodoMVC app at https://demo.playwright.dev/todomvc/ using tests/seed.spec.ts as the seed. Limit the plan to 6 scenarios covering adding todos, completing a todo, the Active/Completed filters and clearing completed todos. Save it as specs/todomvc.md.

The planner wrote a six-scenario plan with numbered steps and an `expect:` line under each step. Claude Code reported $0.23 for the run.

Key caveat: in that run, the planner loaded the seed and looked only at the empty page. It did not add a todo, select a filter, or clear anything. Its expected results came from general knowledge of TodoMVC, not observation. That may work on a familiar demo; for an internal invoicing app, a plan’s claimed “20% discount above 500 EUR” must be checked against product requirements and corrected or removed before generation.

Read the plan before generating tests, and ask which expectations the planner actually observed.

### Quick check 1

Before generating tests from a planner’s claim about a 20% discount, verify the rule against product requirements and fix or remove it in the plan. Do not treat the planner’s output as verified observations.

## Run the generator

Course prompt:

> Use the playwright-test-generator subagent to generate tests for scenarios 1.1, 1.3, 1.4 and 1.6 of specs/todomvc.md (one subagent call per scenario, in sequence). Seed: tests/seed.spec.ts.

The generator runs the seed through `generator_setup_page`, performs plan steps in a live browser, reads its Playwright-call log, and writes one test per scenario with `generator_write_test`. Each plan step becomes a code comment, helping reviewers connect code to the plan.

The four files took 172 seconds of model time and the reported cost was $0.40. The generator disclosed that it had not confirmed whether the selected filter receives a selected class or the final empty-state checks, because its last click hit a stale element reference. This disclosure was useful. Three tests passed on the first run; the fourth had the strict-mode error discussed in the previous chapter.

## Run the healer

Course prompt:

> Use the playwright-test-healer subagent to fix the failing tests in tests/todomvc.

The healer uses `test_run`, opens failures with `test_debug`, inspects the page, edits tests, and reruns them. In the course run it changed one line (to the `.all()` loop described earlier); the suite reached four passed tests and the run cost $0.16.

Read the healer instructions. The generated definition included:

```text
- If the error persists and you have high level of confidence that the test is correct, mark this test as test.fixme()
- Do not ask user questions, you are not interactive tool, do the most reasonable thing possible to pass the test.
```

“Do the most reasonable thing possible to pass the test” can be useful for a broken locator and dangerous when the application is broken. Review whether the failure is in the test or a real regression before accepting a repair or `test.fixme()`.

## How an incomplete plan can encode a bug

The course’s shop example had a 12.50 EUR coffee bag, a quantity field, an “Add to bag” button, and a banner promising free shipping for orders over 20 EUR. The app incorrectly charged 4.95 EUR shipping on every order.

The plan only said:

```text
1. Set the quantity to 2 and add the product to the cart.
  - expect: The cart summary shows the quantity, the total and the shipping cost.
```

The generated test passed while asserting the bug:

```ts
await page.getByRole('spinbutton', { name: 'Quantity' }).fill('2');
await page.getByRole('button', { name: 'Add to bag' }).click();

// expect: The cart summary shows the quantity, the total and the shipping cost.
await expect(page.getByText('2 x House blend, total 25.00 EUR, shipping 4.95 EUR')).toBeVisible();
```

The agent’s chat summary noticed the discrepancy between the banner and the charge, but the warning remained in a transcript while the test encoded the incorrect behavior. In another run, the plan stated the correct value; the generator asserted 25.00 EUR and the test failed, which exposed the bug. The key difference was whether the plan carried the expected result, not which model was used.

### Quick check 2

The shipping bug became expected behavior because the plan did not specify the correct shipping cost, so the generator asserted what the page displayed.

## Cost and appropriate use

The course’s full loop (plan, four tests, one healing run) cost about $0.80 at list price and a few minutes of model time, plus human review. Costs vary and recur when tests are regenerated. Agents are useful for mechanical work such as finding locators, writing steps, and adapting to renamed buttons. People still validate the plan and every assertion against intended application behavior.

+

---

# Chapter 3: From Test Plan to Playwright Test with an Agent

## Core approach

The dependable current use of an AI agent in testing is converting a written scenario into Playwright code, then reviewing that code like any other pull request. The plan must describe expected behavior, not merely actions to perform.

## Minimal Playwright project configuration

Start from a standard Playwright project (the Playwright course covers `npm init playwright@latest`). The course uses this small configuration:

```ts
import { defineConfig, devices } from '@playwright/test';

export default defineConfig({
  testDir: './tests',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  reporter: [['list'], ['html', { open: 'never' }]],
  use: {
    baseURL: 'https://demo.playwright.dev',
    trace: 'on-first-retry',
  },
  projects: [{ name: 'chromium', use: { ...devices['Desktop Chrome'] } }],
});
```

A `baseURL` lets generated tests use relative navigation such as `page.goto('/todomvc/')` instead of embedding a staging hostname throughout the suite.

## Write a plan with requirements

A useful scenario has a starting state, steps, and an expected result for each step. Example:

```md
#### Complete a single todo

Starting state: empty list.

1. Add "Buy groceries", "Walk the dog" and "Read a book".
   - expect: three unchecked todos, counter says "3 items left".
2. Tick "Walk the dog".
   - expect: it is marked completed, the other two are not,
     counter says "2 items left", a "Clear completed" button appears.
3. Untick "Walk the dog".
   - expect: counter back to "3 items left", "Clear completed" disappears.
```

Then ask an MCP-capable agent with Playwright MCP enabled:

> Write a Playwright Test file in tests/todomvc/complete-todo.spec.ts for the scenario in specs/todomvc.md, section “Complete a single todo”. Execute each step in the browser first to find the elements. Use getByRole, getByLabel or getByTestId locators, web-first assertions (await expect(...)), and no waitForTimeout. Assert every “expect” line from the plan; do not add assertions the plan does not ask for. Do not run or modify any other file.

The constraints serve specific purposes: executing the flow prevents invented selectors, limiting assertions avoids incidental implementation details, and restricting file edits keeps the diff reviewable.

An agent can draft plans too, but a person must edit and approve the plan because every expected result can become an assertion.

## Common generated-test issues

The course’s four TodoMVC tests were generated by the Playwright generator agent from a plan. Three passed on the first run; one failed:

```text
Error: expect(locator).not.toBeChecked() failed
Locator: getByLabel('Toggle Todo')
Expected: not checked
Error: strict mode violation: getByLabel('Toggle Todo') resolved to 3 elements
```

The generated assertion was:

```ts
await expect(page.getByLabel('Toggle Todo')).not.toBeChecked();
```

The intended claim (“none of the three todos is checked”) was reasonable, but `toBeChecked()` expects one element. Playwright strict mode correctly refused to guess among three matches. Generated code can read well and express a sound intent while still misusing the API.

Other review findings in that batch:

- **Implementation detail:** The plan said “marked completed,” but the agent also checked `toHaveCSS('text-decoration-line', 'line-through')`. That would break if design changed the strikethrough to grey text, even though behavior remained correct. Remove style assertions unless the style itself is a requirement; retain an assertion of the app’s completion state.
- **Unverified expectation:** An agent-drafted plan claimed leading and trailing spaces are trimmed. The planner did not test this; it inferred it from general TodoMVC knowledge. The demo happens to trim, but on another app the claim would be a guess presented as a requirement.
- **Wrong reference:** A file comment referred to `specs/plan.md` although the plan was in `specs/todomvc.md`. It was harmless, but generated metadata also needs review.

### Quick check 1

For an assertion like `await expect(page.getByRole('row')).toContainText('Paid')` that matches 12 rows and causes a strict-mode violation, identify the specific row first, for example:

```ts
const invoiceRow = page.getByRole('row').filter({ hasText: 'INV-1042' });
await expect(invoiceRow).toContainText('Paid');
```

Do not use `.first()`, increase the timeout, or select a row by position unless position is itself the requirement.

## Example review correction

A healer agent fixed the checkbox issue with:

```ts
for (const checkbox of await page.getByLabel('Toggle Todo').all()) {
  await expect(checkbox).not.toBeChecked();
}
```

This passes, but `.all()` snapshots matches at that moment and does not wait for the list to settle. The reviewed version expresses the same requirement with a retrying assertion:

```ts
await expect(page.getByRole('checkbox', { name: 'Toggle Todo', checked: true })).toHaveCount(0);
```

The agent’s solution was acceptable, while review made it more idiomatic and robust. Generated code often optimizes for passing; review improves its quality.

## Acceptance checklist

Use this for every generated test before merging:

1. **Every assertion traces to a requirement.** For each `expect`, identify the plan, ticket, or spec line establishing correctness. If the only source is what the page displayed, find the requirement or remove the assertion.
2. **Locators describe what users see.** Prefer `getByRole`, `getByLabel`, `getByPlaceholder`, `getByText`, or `getByTestId` when no stable accessible name exists. Avoid `.nth()`, `.first()`, and positional XPath unless order is being tested.
3. **Use web-first assertions.** Prefer `await expect(locator).toBeVisible()`; avoid one-time checks such as `expect(await locator.isVisible()).toBe(true)`.
4. **No fixed waits.** Avoid `waitForTimeout` and `waitForLoadState('networkidle')`.
5. **No implementation details** such as CSS values, incidental internal class names, or timing unless they are requirements.
6. **Tests are independent.** Each test creates its own data and passes alone and in any order.
7. **No secrets or personal data** in code, comments, or test names.
8. **Prove stability.** Run new tests repeatedly before merging.

A basic mechanical search catches common locator and wait problems:

```sh
grep -rnE "waitForTimeout|networkidle|\\.nth\\(|\\.first\\(\\)|\\.last\\(\\)" tests/
```

The course’s reviewed suite had no matches. The community `eslint-plugin-playwright` has rules for many of these patterns, though the course did not run it.

Repeat the tests five times:

```sh
npx playwright test tests/todomvc --repeat-each=5
```

The four reviewed tests ran 20 times and all passed. A test that fails once in twenty local runs is likely to fail more often in CI.

### Quick check 2

If a stable generated test asserts that confirmation says “Delivery in 5-7 days,” but nobody can find the source for that delivery estimate, find the requirement or remove the assertion. Passing and stability do not make an expected value correct.

## Transition

The next chapter runs Playwright Test Agents end to end and examines their costs and failure modes.

+

---

# Chapter 2: Set Up an Agent with Playwright MCP

## Goal

Give an AI agent access to a real browser. By the end of this chapter, the learner can ask an agent in plain language to open a page, interact with it, and report what it observed, and understands what information the browser tools return.

## What MCP is

The Model Context Protocol (MCP) lets an AI client call tools supplied by a separate MCP server. The server describes its tools and parameters, the model chooses when to call them, the client executes the calls, and returns their results to the model.

Playwright MCP, from the Playwright team, exposes browser tools such as `browser_navigate`, `browser_click`, `browser_type`, `browser_snapshot`, and `browser_take_screenshot`. The model does not control the browser directly; it sees the tool output. That output limits what the agent can understand and do.

## Install and configure the server

Playwright MCP runs with `npx`; no global installation is needed. Node.js 20 or newer is required. The course pins version `@playwright/mcp@0.0.85` so tool names, snapshot format, and defaults do not silently change.

Claude Code:

```sh
claude mcp add playwright -- npx @playwright/mcp@0.0.85
```

VS Code with GitHub Copilot agent mode, from a terminal:

```sh
code --add-mcp '{"name":"playwright","command":"npx","args":["@playwright/mcp@0.0.85"]}'
```

Generic MCP client configuration:

```json
{
  "mcpServers": {
    "playwright": {
      "command": "npx",
      "args": ["@playwright/mcp@0.0.85"]
    }
  }
}
```

The official README uses `@latest`; this course pins an exact version and recommends deliberate upgrades. The first browser launch may need a browser download. If the server reports that a browser is missing:

```sh
npx @playwright/mcp@0.0.85 install-browser chrome
```

Alternatively, point it to an installed Chrome with `--browser chrome`. The course ran the Claude Code variant; the VS Code command was taken from the README and was not run in the course.

## Drive TodoMVC with plain language

Start the MCP-capable client in an empty folder and ask:

> Open https://demo.playwright.dev/todomvc/, add a todo “Buy milk”, and tell me what the page shows afterwards.

The agent navigates, types and submits the todo, then takes an accessibility snapshot. A tool result includes the Playwright code executed, for example:

```js
await page.getByPlaceholder('What needs to be done?').fill('Buy milk');
await page.getByPlaceholder('What needs to be done?').press('Enter');
```

It also returns an accessibility snapshot: a YAML tree of roles, accessible names, states, and actionable references. Example excerpt:

```yaml
- textbox "What needs to be done?" [active] [ref=f10e8]
- list [ref=f10e18]:
  - listitem [ref=f10e19]:
    - generic [ref=f10e20]:
      - checkbox "Toggle Todo" [ref=f10e21]
      - generic [ref=f10e22]: Buy milk
- generic [ref=f10e24]:
  - strong [ref=f10e25]: "1"
  - text: item left
- link "Active" [ref=f10e30] [cursor=pointer]:
  - /url: "#/active"
```

## What the snapshot means

- The agent sees accessibility roles and names, rather than pixels. This is the same information used by Playwright role locators, which often leads to good locators.
- The agent sees only what the page exposes. An icon-only button without an accessible name may appear as an unnamed button. Similar unnamed controls are hard to distinguish, so the agent may guess, use position, or request a screenshot. Accessibility improves both human and agent usability.
- A snapshot is a point-in-time view. Content that appears after a delay may be missing from an immediate snapshot. An agent can take another snapshot, but generated tests still need proper waiting and web-first assertions.

Screenshots are available with `browser_take_screenshot`. The `--caps vision` option adds coordinate-based tools for canvas-heavy pages. Snapshots are the default because text is cheaper for a model to process and more precise to act on.

### Quick check 1

If an agent keeps clicking the wrong one of three identical-looking icon buttons, the likely cause is that the buttons have no accessible names, so they look identical in the snapshot.

## Useful server options

Add these to the `args` array after the package name:

- `--headless`: run without a visible window. Headed mode is the desktop default; watching the agent is useful while learning.
- `--isolated`: keep the browser profile in memory so each session starts without cookies. Without it, MCP keeps a persistent profile and can reuse a previous login.
- `--browser firefox` (or `webkit`, `msedge`, `chrome`): choose the browser.
- `--storage-state auth.json`: start an isolated session using a saved login in Playwright Test storage-state format.
- `--secrets .env.mcp`: redact matching secret values from tool output before the model sees them. This is a convenience, not a security boundary; it prevents accidental leaks, not determined disclosure.
- `--allowed-origins`: limit which origins the browser may request. The README also says this is not a security boundary, but it can help keep the agent on staging.
- `--output-dir`: choose where snapshots, console logs, and screenshots are saved. By default, output is under `.playwright-mcp/` in the working directory; add that folder to `.gitignore`.

The Playwright MCP README says the server is not a security boundary. Treat its browser like any automation that can access accounts: use test environments and test users, and avoid production admin sessions.

### Quick check 2

With `--secrets .env.mcp`, matching values in tool output are replaced before the model sees them. This is a convenience, not a security boundary. It does not encrypt the password end to end or guarantee the agent cannot type it into a form.

## The non-AI baseline: Playwright codegen

Before using an agent to write tests, compare it with Playwright codegen:

```sh
npx playwright codegen https://demo.playwright.dev/todomvc/
```

Codegen records clicks and typing as test code and chooses role-based locators. It is free per run and deterministic, and includes a control for adding assertions. It cannot decide the next action, interpret a test plan, or explore an unseen page. Use codegen when the steps are known; use an agent when it should work out steps or handle many scenarios.

## Transition

The next chapter uses an agent to generate tests from a plan and introduces the checklist for deciding whether those tests are acceptable.



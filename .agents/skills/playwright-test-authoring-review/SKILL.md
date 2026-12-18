---
name: playwright-test-authoring-review
description: Use when generating or reviewing Playwright tests from an approved written test plan, including the TestingBot certification acceptance checklist.
---

# Playwright test authoring and review

## Generation
1. Read the approved `specs/todomvc-test-plan.md`.
2. Use Playwright Test Agents Generator to create at least three independent spec tests.
3. Store specs under `tests/todomvc/`.
4. Each assertion must map to an expected result in the plan.
5. Use semantic locators (`getByRole`, `getByLabel`, `getByPlaceholder`) where supported by the observed DOM.
6. Use web-first assertions with `await expect(locator)...`.
7. Avoid fixed waits, arbitrary sleeps, and brittle selectors.
8. Use unique test data and ensure tests do not depend on execution order.
9. Do not weaken assertions to make a test pass.

## Human review checklist
For every test file, inspect:
- requirement-backed assertions;
- role-based locators;
- web-first assertions;
- no `waitForTimeout` or fixed waits;
- no unexplained CSS/XPath selectors;
- no `test.skip` / `test.fixme` used to hide failures;
- no order dependency;
- expected results match the approved plan;
- test cleanup and state isolation are adequate.

## Review behavior
- Report findings per file.
- Explain why a locator or assertion is weak.
- Do not silently rewrite ambiguous requirements.
- Run `node scripts/check-suite.mjs` as a supplementary static check in this repository.
- Static checks do not replace manual review.
- Before local execution, show the diff and request human approval.

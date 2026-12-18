---
name: todomvc-test-planning
description: Use when exploring the TodoMVC demo and producing a fact-based written test plan before any Playwright test generation.
---

# TodoMVC test planning

## Goal
Produce a verifiable test plan for `https://demo.playwright.dev/todomvc/`. The plan is the source of truth for test generation.

## Procedure
1. Inspect the repository before changing files.
2. Open the demo in a real browser and inspect its current UI and behavior.
3. Verify accessible roles, names, labels, and placeholders before recording locator candidates.
4. Explore only the behaviors needed for the planned scenarios.
5. Write `specs/todomvc-test-plan.md`.

## Required scenarios
Aim for these independent scenarios, but include one only if the current app behavior is confirmed:
- Add todo.
- Complete todo.
- Filter Active and Completed todos.
- Clear completed todos.

## Required fields per scenario
- ID and title.
- Requirement / behavior under test.
- Preconditions.
- Test data.
- Steps.
- Expected result for each meaningful step.
- Evidence of observed UI behavior.
- Candidate semantic locators.
- Isolation / cleanup strategy.

## Rules
- Distinguish observed facts from assumptions.
- Never infer behavior from familiarity with TodoMVC.
- Unknown behavior must be marked `UNVERIFIED`; do not create assertions for it.
- Do not write Playwright specs in this skill.
- Stop for human approval of the plan before generation.

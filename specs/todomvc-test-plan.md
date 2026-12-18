# TodoMVC test plan

Target: <https://demo.playwright.dev/todomvc/>

This plan records behavior inspected in Chromium on 18 December 2026. Each scenario uses a fresh browser page, so the in-memory TodoMVC state starts empty. The demo also states that it is a testing demo rather than the real TodoMVC app.

## TDM-01 — Add a todo

- **Requirement / behavior under test:** A submitted todo is added to the list and increments the remaining-item count.
- **Preconditions:** Fresh page; no todos.
- **Test data:** `Buy groceries`.
- **Steps and expected results:**
  1. Open the demo. The textbox named by placeholder `What needs to be done?` is visible.
  2. Fill the textbox with `Buy groceries` and press Enter. A list item containing `Buy groceries` is visible; the remaining count reads `1 item left`.
- **Observed evidence:** In Chromium, adding two probe todos showed both todo texts, `2 items left`, and a textbox with placeholder `What needs to be done?`.
- **Candidate semantic locators:** `getByPlaceholder('What needs to be done?')`; `getByRole('listitem')`; text locator scoped to the list item.
- **Isolation / cleanup:** New page per test; no persisted state was observed or relied upon.

## TDM-02 — Complete a todo

- **Requirement / behavior under test:** Marking a todo complete reduces the remaining-item count.
- **Preconditions:** Fresh page; no todos.
- **Test data:** `Pay rent`.
- **Steps and expected results:**
  1. Add `Pay rent` and `Save receipt` using the todo textbox and Enter. Both items appear and the count reads `2 items left`.
  2. Check the checkbox scoped to `Pay rent`. The count reads `1 item left`, and that checkbox is checked.
- **Observed evidence:** In Chromium, checking one of two active probe todos changed the count from `2 items left` to `1 item left`, the checkbox became checked, and the `Clear completed` button appeared.
- **Candidate semantic locators:** `getByRole('checkbox', { name: 'Toggle Todo' })` scoped to the todo list item; remaining count located by its observed text.
- **Isolation / cleanup:** New page per test.

## TDM-03 — Filter active and completed todos

- **Requirement / behavior under test:** Active and Completed filters show only todos in the matching state.
- **Preconditions:** Fresh page; no todos.
- **Test data:** `Write report` (active), `Send invoice` (completed).
- **Steps and expected results:**
  1. Add both todos, then mark `Send invoice` complete.
  2. Select the Active link. `Write report` is visible and `Send invoice` is not visible.
  3. Select the Completed link. `Send invoice` is visible and `Write report` is not visible.
- **Observed evidence:** In Chromium, the page exposed links named `All`, `Active`, and `Completed`, with corresponding `#/`, `#/active`, and `#/completed` destinations. With one active and one completed probe todo, selecting Active showed only the active todo; selecting Completed showed only the completed todo.
- **Candidate semantic locators:** `getByRole('link', { name: 'Active' })`; `getByRole('link', { name: 'Completed' })`; `getByRole('listitem')` scoped by todo text.
- **Isolation / cleanup:** New page per test.

## TDM-04 — Clear completed todos

- **Requirement / behavior under test:** Clear completed removes completed todos while retaining active todos.
- **Preconditions:** Fresh page; no todos.
- **Test data:** `Read book` (completed), `Walk dog` (active).
- **Steps and expected results:**
  1. Add both todos and mark `Read book` complete. The `Clear completed` button becomes visible.
  2. Activate `Clear completed`. `Read book` is removed and `Walk dog` remains visible.
- **Observed evidence:** In Chromium, completing one of two probe todos displayed a button named `Clear completed`. Clicking it removed the completed item while retaining the active item.
- **Candidate semantic locators:** `getByRole('button', { name: 'Clear completed' })`; `getByRole('listitem')` scoped by todo text.
- **Isolation / cleanup:** New page per test.

## Human review notes

- The browser observation confirmed the add flow, count for two active items, completion counter change, accessible checkbox name, filter links, Active/Completed filtering, and appearance of the clear button.
- The scenarios use the observed singular/plural remaining count values (`1 item left`, `2 items left`) and avoid asserting an unobserved zero-count phrase.
- Before generating specs, approve this plan.

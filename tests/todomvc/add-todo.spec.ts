import { test, expect } from '../fixtures';

// spec: specs/todomvc-test-plan.md
// seed: tests/todomvc/seed.spec.ts
test.describe('Add a todo', () => {
  test('submitted todo appears and increments the remaining count', async ({ page }) => {
    // 1. Open the demo and confirm the todo textbox is available.
    await page.goto('./');
    const todoInput = page.getByPlaceholder('What needs to be done?');
    await expect(todoInput).toBeVisible();

    // 2. Submit a todo and verify it appears with the expected remaining count.
    await todoInput.fill('Buy groceries');
    await todoInput.press('Enter');

    const todo = page.getByRole('listitem').filter({ hasText: 'Buy groceries' });
    await expect(todo).toBeVisible();
    await expect(page.getByText('1 item left', { exact: true })).toBeVisible();
  });
});

import { test, expect } from '../fixtures';

// spec: specs/todomvc-test-plan.md
// seed: tests/todomvc/seed.spec.ts
test.describe('Clear completed todos', () => {
  test('removes completed todo and retains active todo', async ({ page }) => {
    // 1. Add completed and active todos, then complete the first one.
    await page.goto('./');
    const todoInput = page.getByPlaceholder('What needs to be done?');
    await expect(todoInput).toBeVisible();
    await todoInput.fill('Read book');
    await todoInput.press('Enter');
    await todoInput.fill('Walk dog');
    await todoInput.press('Enter');
    const readBook = page.getByRole('listitem').filter({ hasText: 'Read book' });
    const walkDog = page.getByRole('listitem').filter({ hasText: 'Walk dog' });
    await readBook.getByRole('checkbox', { name: 'Toggle Todo' }).check();
    const clearCompleted = page.getByRole('button', { name: 'Clear completed' });
    await expect(clearCompleted).toBeVisible();

    // 2. Clear completed todos and verify only the active todo remains.
    await clearCompleted.click();
    await expect(readBook).toBeHidden();
    await expect(walkDog).toBeVisible();
  });
});

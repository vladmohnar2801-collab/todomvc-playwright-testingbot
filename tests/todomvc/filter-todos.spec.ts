import { test, expect } from '../fixtures';

// spec: specs/todomvc-test-plan.md
// seed: tests/todomvc/seed.spec.ts
test.describe('Filter active and completed todos', () => {
  test('Active and Completed filters show matching todos', async ({ page }) => {
    // 1. Add one active and one completed todo.
    await page.goto('./');
    const todoInput = page.getByPlaceholder('What needs to be done?');
    await expect(todoInput).toBeVisible();
    await todoInput.fill('Write report');
    await todoInput.press('Enter');
    await todoInput.fill('Send invoice');
    await todoInput.press('Enter');
    const writeReport = page.getByRole('listitem').filter({ hasText: 'Write report' });
    const sendInvoice = page.getByRole('listitem').filter({ hasText: 'Send invoice' });
    await sendInvoice.getByRole('checkbox', { name: 'Toggle Todo' }).check();

    // 2. Select Active and verify only the active todo is visible.
    await page.getByRole('link', { name: 'Active' }).click();
    await expect(writeReport).toBeVisible();
    await expect(sendInvoice).toBeHidden();

    // 3. Select Completed and verify only the completed todo is visible.
    await page.getByRole('link', { name: 'Completed' }).click();
    await expect(sendInvoice).toBeVisible();
    await expect(writeReport).toBeHidden();
  });
});

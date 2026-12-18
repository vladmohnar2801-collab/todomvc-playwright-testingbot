import { test, expect } from '../fixtures';

// spec: specs/todomvc-test-plan.md
// seed: tests/todomvc/seed.spec.ts
test.describe('Complete a todo', () => {
  test('checking a todo decreases the remaining count', async ({ page }) => {
    // 1. Add two todos and verify both are listed with the observed count.
    await page.goto('./');
    const todoInput = page.getByPlaceholder('What needs to be done?');
    await expect(todoInput).toBeVisible();
    await todoInput.fill('Pay rent');
    await todoInput.press('Enter');
    await todoInput.fill('Save receipt');
    await todoInput.press('Enter');

    const payRent = page.getByRole('listitem').filter({ hasText: 'Pay rent' });
    await expect(payRent).toBeVisible();
    await expect(page.getByRole('listitem').filter({ hasText: 'Save receipt' })).toBeVisible();
    await expect(page.getByText('2 items left', { exact: true })).toBeVisible();

    // 2. Complete Pay rent and verify its state and the updated count.
    const completionCheckbox = payRent.getByRole('checkbox', { name: 'Toggle Todo' });
    await completionCheckbox.check();
    await expect(completionCheckbox).toBeChecked();
    await expect(page.getByText('1 item left', { exact: true })).toBeVisible();
  });
});

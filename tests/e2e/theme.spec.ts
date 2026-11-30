import type { Locator, Page } from '@playwright/test';
import { annotateRequirements, expect, openPortfolio, test } from '../helpers/fixtures';

async function exposeThemeControl(page: Page): Promise<Locator> {
  const toggle = page.getByTestId('theme-toggle');
  if (await toggle.isHidden()) {
    await page.locator('button[aria-controls="primary-navigation"]').click();
  }
  await expect(toggle).toBeVisible();
  return toggle;
}

test('THEME-001 saved theme changes in another tab synchronize native UI and controls', async ({ context, page }) => {
  await page.emulateMedia({ colorScheme: 'light' });
  await openPortfolio(page);
  const toggle = await exposeThemeControl(page);
  const otherTab = await context.newPage();
  await openPortfolio(otherTab);

  for (const theme of ['dark', 'light'] as const) {
    await otherTab.evaluate((value) => localStorage.setItem('theme', value), theme);
    await expect(page.locator('html')).toHaveAttribute('data-theme', theme);
    await expect(page.locator('meta[name="color-scheme"]')).toHaveAttribute('content', theme);
    await expect(toggle).toHaveAccessibleName(`Switch to ${theme === 'dark' ? 'light' : 'dark'} theme`);
    await expect(page.locator('meta[name="theme-color"]')).toHaveAttribute('content', theme === 'dark' ? '#08111f' : '#f7f9fc');
  }

  await otherTab.evaluate(() => localStorage.setItem('theme', 'dark'));
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
  await otherTab.evaluate(() => localStorage.removeItem('theme'));
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
  await otherTab.close();
});

test('THEME-001 theme state, accessible action, focus, and persistence stay aligned', async ({ browserName, page }, testInfo) => {
  annotateRequirements(testInfo, 'THEME-001');

  await test.step('Start from a deterministic dark preference', async () => {
    await page.emulateMedia({ colorScheme: 'light' });
    await openPortfolio(page);
    await page.evaluate(() => localStorage.setItem('theme', 'dark'));
    await page.reload();
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
    const toggle = await exposeThemeControl(page);
    await expect(toggle).toHaveAccessibleName('Switch to light theme');
    await expect(toggle).toHaveAttribute('aria-pressed', 'true');
  });

  await test.step('Activate the light theme and expose the next action', async () => {
    const toggle = await exposeThemeControl(page);
    await toggle.click();
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
    await expect(toggle).toHaveAccessibleName('Switch to dark theme');
    await expect(toggle).toHaveAttribute('aria-pressed', 'false');
  });

  await test.step('Verify preference persistence after reload', async () => {
    await page.reload();
    await expect(page.locator('html')).toHaveAttribute('data-js', 'enabled');
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
    await expect(await exposeThemeControl(page)).toHaveAccessibleName('Switch to dark theme');
  });

  await test.step('Verify the theme control has a visible focus indicator', async () => {
    const toggle = await exposeThemeControl(page);
    if (browserName === 'webkit') {
      // WebKit follows the macOS preference that may omit controls from the Tab sequence.
      await toggle.focus();
    } else {
      const resumeLink = page.getByRole('navigation', { name: 'Primary navigation' }).getByRole('link', { name: 'View Resume' });
      await resumeLink.focus();
      await page.keyboard.press('Tab');
    }
    await expect(toggle).toBeFocused();
    const focusStyle = await toggle.evaluate((element) => {
      const style = getComputedStyle(element);
      return { width: style.outlineWidth, style: style.outlineStyle };
    });
    expect(Number.parseFloat(focusStyle.width)).toBeGreaterThanOrEqual(3);
    expect(focusStyle.style).not.toBe('none');
  });
});

test('THEME-001 system changes apply only without an explicit override', async ({ page }) => {
  await page.emulateMedia({ colorScheme: 'light' });
  await openPortfolio(page);
  await expect(page.locator('html')).toHaveAttribute('data-theme-preference', 'system');
  await page.emulateMedia({ colorScheme: 'dark' });
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
  await (await exposeThemeControl(page)).click();
  await expect(page.locator('html')).toHaveAttribute('data-theme-preference', 'light');
  await page.emulateMedia({ colorScheme: 'light' });
  await page.emulateMedia({ colorScheme: 'dark' });
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
  await page.reload();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
  await (await exposeThemeControl(page)).click();
  await expect(page.locator('html')).toHaveAttribute('data-theme-preference', 'system');
  expect(await page.evaluate(() => localStorage.getItem('theme'))).toBeNull();
  await page.reload();
  await page.emulateMedia({ colorScheme: 'light' });
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
});

test('THEME-001 query preference wins over storage and OS changes', async ({ context, page }) => {
  await page.emulateMedia({ colorScheme: 'light' });
  await openPortfolio(page, { theme: 'dark' });
  const otherTab = await context.newPage();
  await openPortfolio(otherTab);
  await otherTab.evaluate(() => localStorage.setItem('theme', 'light'));
  await page.emulateMedia({ colorScheme: 'dark' });
  await page.emulateMedia({ colorScheme: 'light' });
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
  await page.reload();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
  await otherTab.close();
});

test('THEME-001 blocked storage preserves theme controls and query initialization', async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(window, 'localStorage', { get() { throw new DOMException('Blocked', 'SecurityError'); } });
  });
  await page.emulateMedia({ colorScheme: 'light' });
  await openPortfolio(page);
  await page.emulateMedia({ colorScheme: 'dark' });
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
  await (await exposeThemeControl(page)).click();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
  await page.reload();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
  await openPortfolio(page, { theme: 'light' });
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
});

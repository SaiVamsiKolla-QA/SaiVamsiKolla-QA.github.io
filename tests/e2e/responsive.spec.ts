import { attachGeometry, expectNoHorizontalOverflow } from '../helpers/assertions';
import { annotateRequirements, expect, openPortfolio, test } from '../helpers/fixtures';

const viewports = [
  { name: 'wide-desktop', width: 1440, height: 900 },
  { name: 'small-desktop', width: 1024, height: 768 },
  { name: 'tablet', width: 768, height: 1024 },
  { name: 'mobile', width: 390, height: 844 },
  { name: 'narrow-mobile', width: 360, height: 800 },
  { name: 'smallest-mobile', width: 320, height: 568 },
] as const;

for (const viewport of [{ width: 667, height: 375 }, { width: 844, height: 390 }]) {
  test(`RESP-001 compact menu keeps its final controls reachable at ${viewport.width}x${viewport.height}`, async ({ page }, testInfo) => {
    annotateRequirements(testInfo, 'RESP-001', 'NAV-002', 'THEME-001');
    await page.setViewportSize(viewport);
    await openPortfolio(page, { theme: 'light' });
    await page.getByRole('button', { name: 'Open navigation menu' }).click();

    const menu = page.getByTestId('mobile-navigation');
    const bounds = await menu.boundingBox();
    expect(bounds).not.toBeNull();
    expect(bounds!.y).toBeGreaterThanOrEqual(0);
    expect(bounds!.y + bounds!.height).toBeLessThanOrEqual(viewport.height);

    await menu.hover();
    await page.mouse.wheel(0, 600);
    const theme = menu.getByRole('button', { name: 'Switch to dark theme' });
    await expect(theme).toBeInViewport({ ratio: 1 });
    await expect(menu.getByRole('link', { name: 'View Resume' })).toBeInViewport({ ratio: 1 });
    await theme.click();
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
    await page.keyboard.press('Escape');
    await expect(menu).toBeHidden();
    await expect(page.getByRole('button', { name: 'Open navigation menu' })).toBeFocused();
  });
}

for (const width of [1440, 390]) {
  test(`RESP-001 headings, supporting copy and controls grow and wrap at 200% text size at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await openPortfolio(page, { theme: 'light' });
    // Screen-reader-only headings intentionally use a clipped 1px box.
    const headings = page.getByRole('main').getByRole('heading').and(page.locator(':not(.visually-hidden)'))
      .or(page.locator('.hero .eyebrow, .hero-lead, main a:visible, main button:visible'));
    const originalSizes = await headings.evaluateAll((elements) => elements.map((element) =>
      Number.parseFloat(getComputedStyle(element).fontSize),
    ));
    await page.evaluate(() => { document.documentElement.style.fontSize = '200%'; });
    const scaled = await headings.evaluateAll((elements) => elements.map((element) => ({
      size: Number.parseFloat(getComputedStyle(element).fontSize),
      width: element.getBoundingClientRect().width,
      scrollWidth: element.scrollWidth,
    })));
    for (const [index, heading] of scaled.entries()) {
      expect(heading.size).toBeGreaterThan(originalSizes[index]!);
      expect(heading.scrollWidth).toBeLessThanOrEqual(heading.width + 1);
    }
    await expectNoHorizontalOverflow(page);
  });
}

for (const viewport of viewports) {
  test(`RESP-001 ${viewport.name} keeps the recruiter path usable at ${viewport.width}x${viewport.height}`, async ({ page }, testInfo) => {
    annotateRequirements(testInfo, 'RESP-001');

    await test.step('Open at the target viewport', async () => {
      await page.setViewportSize({ width: viewport.width, height: viewport.height });
      await openPortfolio(page, { theme: 'light' });
    });

    await test.step('Verify primary content and controls remain visible', async () => {
      await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
      await expect(page.getByTestId('hero-primary-action')).toBeVisible();
      await expect(page.getByRole('heading', { name: 'Engineering projects', exact: true })).toBeVisible();

      const header = page.getByTestId('site-header');
      const main = page.getByRole('main');
      const geometry = await Promise.all([
        header.boundingBox(),
        main.boundingBox(),
      ]);
      expect(geometry[0]?.height ?? 0, 'Header should have a measurable height').toBeGreaterThan(0);
      expect(geometry[1]?.width ?? 0, 'Main content should have a measurable width').toBeGreaterThan(0);
    });

    await test.step('Verify layout stays within the viewport', async () => {
      await expectNoHorizontalOverflow(page);
      await attachGeometry(page, testInfo, `${viewport.name}-geometry`);
      const outOfBounds = await page.locator('main article, main a, main button').evaluateAll((elements) =>
        elements
          .map((element) => {
            const bounds = element.getBoundingClientRect();
            return {
              label: element.textContent?.trim().replace(/\s+/g, ' ').slice(0, 80),
              left: bounds.left,
              right: bounds.right,
            };
          })
          .filter(({ left, right }) => left < -1 || right > window.innerWidth + 1),
      );
      expect(outOfBounds, 'Interactive controls and content cards should stay within the viewport').toEqual([]);
    });

    await test.step('Verify both project examples align beside or below their descriptions', async () => {
      const projects = page.getByTestId('building-project-list').getByRole('article');
      await expect(projects).toHaveCount(2);
      for (const project of await projects.all()) {
        const description = await project.getByRole('heading').boundingBox();
        const example = await project.locator('.evaluation').boundingBox();
        expect(description).not.toBeNull();
        expect(example).not.toBeNull();
        if (viewport.width <= 900) {
          const link = await project.getByRole('link').boundingBox();
          expect(example!.y).toBeGreaterThanOrEqual(link!.y + link!.height);
        } else {
          expect(example!.x).toBeGreaterThanOrEqual(description!.x + description!.width);
        }
      }
    });

    await test.step('Verify the three evidence items remain balanced', async () => {
      const evidenceItems = page.locator('.capability-strip li');
      await expect(evidenceItems).toHaveCount(3);
      const boxes = await evidenceItems.evaluateAll((items) => items.map((item) => {
        const bounds = item.getBoundingClientRect();
        return { top: bounds.top, bottom: bounds.bottom, width: bounds.width };
      }));

      if (viewport.width > 820) {
        expect(Math.max(...boxes.map(({ top }) => top)) - Math.min(...boxes.map(({ top }) => top))).toBeLessThanOrEqual(1);
        expect(Math.max(...boxes.map(({ width }) => width)) - Math.min(...boxes.map(({ width }) => width))).toBeLessThanOrEqual(1);
      } else {
        expect(boxes[1]!.top).toBeGreaterThanOrEqual(boxes[0]!.bottom);
        expect(boxes[2]!.top).toBeGreaterThanOrEqual(boxes[1]!.bottom);
        expect(Math.max(...boxes.map(({ width }) => width)) - Math.min(...boxes.map(({ width }) => width))).toBeLessThanOrEqual(1);
      }
    });

    await test.step('Verify the appropriate navigation mode', async () => {
      const trigger = page.getByRole('button', { name: 'Open navigation menu' });
      if (viewport.width < 1080) {
        await expect(trigger).toBeVisible();
        await expect(page.getByTestId('mobile-navigation')).toBeHidden();
      } else {
        await expect(trigger).toBeHidden();
        await expect(page.getByTestId('mobile-navigation')).toBeVisible();
      }
    });

    if (viewport.width <= 480) {
      await test.step('Verify narrow-screen actions stack and remain operable', async () => {
        const heroButtons = page.locator('.hero-actions .button');
        await expect(heroButtons).toHaveCount(2);
        const buttonBoxes = await Promise.all([heroButtons.nth(0).boundingBox(), heroButtons.nth(1).boundingBox()]);
        expect(buttonBoxes.every(Boolean), 'Both hero actions should have measurable geometry').toBe(true);
        expect(buttonBoxes[1]!.y, 'The second hero action should stack below the first').toBeGreaterThanOrEqual(buttonBoxes[0]!.y + buttonBoxes[0]!.height);
        for (const box of buttonBoxes) {
          expect(box!.x).toBeGreaterThanOrEqual(0);
          expect(box!.x + box!.width).toBeLessThanOrEqual(viewport.width + 1);
        }

        const navigationTrigger = page.getByRole('button', { name: 'Open navigation menu' });
        await navigationTrigger.click();
        await expect(page.getByTestId('mobile-navigation')).toBeVisible();
        await page.keyboard.press('Escape');
        await expect(page.getByTestId('mobile-navigation')).toBeHidden();

        const emailLink = page.locator('#contact').getByRole('link', { name: 'Email Sai at saivamsikolla@gmail.com', exact: true });
        const copyButton = page.getByRole('button', { name: 'Copy email' });
        await expect(emailLink).toBeVisible();
        await expect(copyButton).toBeVisible();
        await page.evaluate(() => {
          Object.defineProperty(navigator, 'clipboard', {
            configurable: true,
            value: { writeText: async () => undefined },
          });
        });
        await copyButton.click();
        await expect(page.locator('#copy-email-status')).toHaveText('Email address copied to clipboard.');
      });
    }

    await test.step('Verify sticky navigation leaves the anchored heading visible', async () => {
      await page.evaluate(() => {
        window.location.hash = '#experience';
      });
      await expect(page).toHaveURL(/#experience$/);
      await expect.poll(async () => {
        const headerHeight = await page.getByTestId('site-header').evaluate((header) => header.getBoundingClientRect().height);
        const sectionTop = await page.locator('#experience').evaluate((section) => section.getBoundingClientRect().top);
        return sectionTop >= headerHeight - 1;
      }).toBe(true);
    });
  });
}

for (const width of [1079, 1080, 1081, 1200, 1440]) {
  test(`RESP-001 navigation fits at 200% text size around the breakpoint at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await openPortfolio(page, { theme: 'light' });
    await page.evaluate(() => { document.documentElement.style.fontSize = '200%'; });
    // ResizeObserver switches to compact navigation asynchronously at these widths.
    await page.getByRole('button', { name: 'Open navigation menu' }).click();
    await expect(page.getByTestId('mobile-navigation')).toBeVisible();
    const links = page.getByRole('navigation', { name: 'Primary navigation' }).getByRole('link');
    await expect(links).toHaveCount(7);
    const boxes = await links.evaluateAll((elements) => elements.map((element) => {
      const rect = element.getBoundingClientRect();
      return { left: rect.left, right: rect.right, top: rect.top, bottom: rect.bottom };
    }));
    for (const box of boxes) {
      expect(box.left).toBeGreaterThanOrEqual(0);
      expect(box.right).toBeLessThanOrEqual(width + 1);
    }
    for (let index = 1; index < boxes.length; index += 1) {
      const previous = boxes[index - 1]!;
      const current = boxes[index]!;
      expect(current.left >= previous.right - 1 || current.top >= previous.bottom - 1).toBe(true);
    }
    await expectNoHorizontalOverflow(page);
  });
}

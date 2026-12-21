import { annotateRequirements, expect, openPortfolio, test } from '../helpers/fixtures';

test('CONTENT-002 active projects disclose concise maturity and implemented evidence without inflated claims', async ({ page }, testInfo) => {
  annotateRequirements(testInfo, 'CONTENT-002');
  test.skip(testInfo.project.name !== 'chromium-desktop', 'Content truthfulness is browser-independent.');

  await openPortfolio(page);
  const projects = page.locator('[data-project-status="active-build"]');

  await test.step('Verify both active builds identify their maturity, evidence and repositories', async () => {
    await expect(projects).toHaveCount(2);
    for (const project of await projects.all()) {
      await expect(project.getByText('Active build', { exact: true })).toBeVisible();
      await expect(project.locator('.maturity-label')).toBeVisible();
    }

    const agent = projects.first();
    await expect(agent.getByRole('link', { name: 'Read the qa-agent evaluation results' })).toHaveAttribute('href', 'https://github.com/SaiVamsiKolla-QA/qa-agent/blob/main/RESULTS.md');
    await expect(agent.locator('.maturity-label')).toHaveText('Evaluation baseline · April 2026');
    await expect(agent.locator('dt')).toHaveText(['Terminology', 'Concept']);
    await expect(agent.locator('dd')).toHaveText(['Used the expected term', 'Missed the relationship between a changed input and the expected output']);

    const skills = projects.last();
    await expect(skills.getByRole('link', { name: 'View QA skills on GitHub' })).toHaveAttribute('href', 'https://github.com/SaiVamsiKolla-QA/QA-MICROSERVICE-SKILLS');
    await expect(skills.locator('.maturity-label')).toHaveText('Runnable Orders example included');
    await expect(skills.locator('dt')).toHaveText(['Design', 'Automate', 'Review']);
    await expect(skills.locator('dd')).toHaveText([
      'Compare API contracts and select regression cases',
      'Turn approved cases into Playwright tests',
      'Check assertions and investigate failures',
    ]);
  });

  await test.step('Verify high-visibility positioning avoids prohibited or unsupported claims', async () => {
    const priorityContent = [
      await page.locator('.hero').innerText(),
      await page.locator('.capability-strip').innerText(),
      await page.getByTestId('building-project-list').innerText(),
    ].join('\n');
    expect(priorityContent).not.toMatch(/\b109\b/);
    expect(priorityContent).not.toMatch(/production[- ]ready|production[- ]grade|fully accessible|complete end[- ]to[- ]end suite/i);
  });
});

import { annotateRequirements, expect, openPortfolio, test } from '../helpers/fixtures';

test('CONTENT-001 ASSET-001 homepage exposes the core recruiter path', async ({ page }, testInfo) => {
  annotateRequirements(testInfo, 'CONTENT-001', 'ASSET-001');

  await test.step('Open the deterministic portfolio homepage', async () => {
    await openPortfolio(page, { theme: 'dark' });
    await expect(page).toHaveTitle(/\S+/);
  });

  await test.step('Verify the primary document landmarks and heading contract', async () => {
    await expect(page.getByRole('banner')).toBeVisible();
    await expect(page.getByRole('navigation', { name: 'Primary navigation' })).toBeVisible();
    await expect(page.getByRole('main')).toBeVisible();
    await expect(page.getByRole('contentinfo')).toBeVisible();
    await expect(page.getByRole('heading', { level: 1 })).toHaveCount(1);
    await expect(page.getByRole('heading', { level: 1, name: 'Sai Vamsi Kolla' })).toBeVisible();
    await expect(page.locator('.hero .eyebrow')).toHaveText('Senior SDET · AI Quality Engineer');
  });

  await test.step('Verify the primary action and resume contract', async () => {
    await expect(page.getByTestId('hero-primary-action')).toBeVisible();
    const resumePreviews = page.locator('a[href="files/SaiVamsiKolla_Resume.pdf"]:not([download])');
    await expect(resumePreviews).toHaveCount(2);
    for (const previewLink of await resumePreviews.all()) {
      await expect(previewLink).toHaveAttribute('target', '_blank');
      await expect(previewLink).toHaveAttribute('rel', /\bnoopener\b/);
      await expect(previewLink).toHaveAttribute('rel', /\bnoreferrer\b/);
      await expect(previewLink).toHaveText('View Resume (PDF)');
    }

    const visibleResumeLinks = resumePreviews.filter({ visible: true });
    const expectedVisiblePreviewCount = testInfo.project.name.startsWith('mobile-') ? 1 : 2;
    await expect(visibleResumeLinks).toHaveCount(expectedVisiblePreviewCount);
    for (const resumeLink of await visibleResumeLinks.all()) {
      await expect(resumeLink).toHaveAccessibleName('View Resume (PDF), opens in a new tab');
    }

    const resumeDownloads = page.locator('a[href="files/SaiVamsiKolla_Resume.pdf"][download]');
    await expect(resumeDownloads).toHaveCount(1);
    await expect(resumeDownloads).toHaveAccessibleName('Download Resume');
    await expect(resumeDownloads).not.toHaveAttribute('target', '_blank');
  });

  await test.step('Verify the owner-approved positioning and expertise contract', async () => {
    const hero = page.locator('.hero-copy');
    const expertise = page.getByTestId('capability-list');
    const currentRole = page.locator('.experience-item').first();
    const evidenceItems = page.locator('.capability-strip li');

    await expect(hero.getByRole('heading', { level: 1 })).toHaveText('Sai Vamsi Kolla');
    await expect(hero.getByRole('link', { name: 'Contact Sai Vamsi Kolla', exact: true })).toHaveAttribute('href', '#contact');
    await expect(hero.getByRole('link', { name: 'Explore projects' })).toHaveAttribute('href', '#building');
    await expect(hero.locator('.hero-lead')).toHaveText(
      'I test AI agents and the services they rely on. I check whether agents follow instructions, use the right tools and handle missing data. I also investigate where automated scores disagree with human evaluations.',
    );
    await expect(evidenceItems).toHaveCount(3);
    await expect(evidenceItems.locator('strong')).toHaveText([
      '8+ years',
      '20 QA analysts',
      '40% to 5%',
    ]);
    await expect(evidenceItems.locator('span')).toHaveText([
      'In quality engineering',
      'Coordinated at HCLTech',
      'Average gap between automated scores and human evaluations at HCLTech',
    ]);
    const evidenceText = await page.locator('.capability-strip').innerText();
    expect(evidenceText).not.toMatch(/Quality engineering experience|Coordinated across distributed work|AI-native test automation frameworks|10–15 integrations|3 active builds|AI product quality/i);
    await expect(hero.locator('.availability')).toHaveText(
      'Burnaby, BC, Canada. Canadian citizen. Eligible to apply for TN status for qualifying U.S. roles.',
    );
    expect(await page.locator('body').innerText()).not.toMatch(/eligible to work in (?:the )?US\s*\(TN visa\)/i);

    const capabilityHeadings = [
      'AI agents and LLM evaluation',
      'API, microservices and realistic data',
      'UI automation, testability and observability',
    ];
    await expect(expertise.locator('.expertise-card')).toHaveCount(capabilityHeadings.length);
    for (const heading of capabilityHeadings) {
      await expect(expertise.getByRole('heading', { name: heading, exact: true })).toBeVisible();
    }
    await expect(page.getByRole('heading', { level: 2, name: 'What I engineer', exact: true })).toBeVisible();
    await expect(page.locator('#expertise > .section-shell > .section-heading > p')).toHaveText(
      'I test the agent’s decisions, the services it calls and the result the user sees.',
    );
    await expect(page.locator('.expertise-card').first()).toContainText('Testing non-deterministic systems');

    const restrictedPositioning = /Mobile and (?:Health-Data|health data) Quality|Mobile validation|Health data and device workflows|HealthKit ingestion|BLE-connected workflows|mobile testing specialist|health data testing specialist/i;
    expect(await hero.innerText()).not.toMatch(restrictedPositioning);
    expect(await expertise.innerText()).not.toMatch(restrictedPositioning);
    expect(await currentRole.innerText()).not.toMatch(/mobile|\bBLE\b|wearable|device synchronization/i);
    await expect(currentRole.getByRole('heading', { name: 'AI Quality Engineer', exact: true })).toBeVisible();
    await expect(currentRole).toContainText('HealthKit data ingestion to AI agent responses');
    await expect(currentRole).toContainText('I’m developing LLM evaluations with Promptfoo and golden datasets');
    await expect(currentRole).toContainText('targeting 35 microservices');
    await expect(page.locator('.experience-meta span:first-child')).toHaveText([
      'Mar 2026 to present', 'Aug 2025 to Feb 2026', 'Nov 2022 to Jul 2025',
    ]);
    const checkoutRole = page.locator('.experience-item', { hasText: 'HCLTech' });
    await expect(checkoutRole).toContainText('Compared automated scores with human evaluations');
    await expect(checkoutRole).toContainText('helping reduce the average accuracy gap from 40% to 5%');
    await expect(page.locator('.earlier-experience')).toContainText('Bank of America');
    await expect(page.locator('.earlier-experience')).toContainText('12 Agile sprints');

    const visiblePageText = await page.locator('body').innerText();
    expect(visiblePageText).not.toMatch(/behavioral obligations|agent obligations/i);
    expect(visiblePageText).not.toMatch(/\bbehaviour(?:al)?\b/i);
    expect(visiblePageText).not.toContain('résumé');
    expect(visiblePageText).not.toContain('\u2014');
  });

  await test.step('Verify project, UI automation, and Guidewire specialty boundaries', async () => {
    const projects = page.getByTestId('building-project-list');
    const qaProject = projects.locator('article', { hasText: 'qa-agent' });
    const skillsProject = projects.locator('article', { hasText: 'QA-MICROSERVICE-SKILLS' });
    const peaceHillsRole = page.locator('.experience-item', { hasText: 'Peace Hills General Insurance' });

    await expect(projects.locator('article')).toHaveCount(2);
    await expect(page.getByRole('heading', { level: 2, name: 'Engineering projects', exact: true })).toBeVisible();
    await expect(qaProject.getByRole('heading', { name: 'Can an AI testing mentor explain the right concept?' })).toBeVisible();
    await expect(qaProject).toContainText(
      'I built a local testing mentor that retrieves ISTQB material before answering. My evaluation suite checks for key concepts, terminology and when the model should decline to answer.',
    );
    await expect(qaProject).toContainText('In one baseline run, the model used the term “metamorphic testing” but described automated regression testing. A terminology check alone would have missed the error.');
    await expect(skillsProject.getByRole('heading', { name: 'What does a passing API test actually prove?' })).toBeVisible();
    await expect(skillsProject).toContainText('The Orders example runs against a local service with synthetic data, isolated fixtures and cleanup.');
    await expect(skillsProject).toContainText('Codex · Playwright · JavaScript · Node.js');

    const uiCapability = page.locator('.expertise-card', { hasText: 'UI automation, testability and observability' });
    await expect(uiCapability).toContainText('stable enough to trust in CI');
    await expect(uiCapability).toContainText('Playwright');
    for (const technology of ['Selenium', 'Python']) {
      await expect(peaceHillsRole).toContainText(technology);
    }
    await expect(peaceHillsRole.getByRole('heading', { name: 'Claims QA Lead' })).toBeVisible();
    await expect(peaceHillsRole).toContainText(
      'Led test planning for Guidewire ClaimCenter integrations with PolicyCenter, BillingCenter, Unit4 payments and external vendors.',
    );
    await expect(projects.getByText('Active build', { exact: true })).toHaveCount(2);

    const approach = page.getByRole('region', { name: 'How I test an AI agent' });
    await expect(approach.getByRole('heading', { level: 3 })).toHaveText([
      'Define the expected outcome',
      'Vary the inputs',
      'Check the action and the answer',
      'Trace the failure',
    ]);
    await expect(approach).toContainText('Compare the tool call with the API contract.');

    const experienceText = await page.locator('#experience').innerText();
    const credentialsText = await page.locator('#credentials').innerText();
    for (const term of ['Guidewire', 'ClaimCenter', 'PolicyCenter', 'BillingCenter']) {
      expect(experienceText).toContain(term);
    }
    expect(credentialsText).toContain('Guidewire Certified Associate');
    expect(credentialsText).toContain('Insurance Suite Analyst');
    for (const selector of ['.hero', '#expertise', '#building', '#contact']) {
      expect(await page.locator(selector).innerText()).not.toContain('Guidewire');
    }
  });

  await test.step('Verify recruiter metadata matches the positioning', async () => {
    await expect(page).toHaveTitle('Sai Vamsi Kolla | Senior SDET · AI Quality Engineer');
    await expect(page.locator('meta[name="description"]')).toHaveAttribute(
      'content',
      'Sai Vamsi Kolla, Senior SDET and AI Quality Engineer specializing in AI systems, agentic testing, LLM evaluation and API automation.',
    );
    await expect(page.locator('meta[property="og:description"]')).toHaveAttribute(
      'content',
      'How I test AI agents, compare automated scores with human evaluations and trace failures across APIs and services.',
    );
  });

  await test.step('Attach the recruiter-facing content contract', async () => {
    const contract = await page.evaluate(() => ({
      headline: document.querySelector('h1')?.textContent?.trim(),
      sectionIds: [...document.querySelectorAll('main > section[id]')].map((section) => section.id),
      projectCount: document.querySelectorAll('[data-project-status="active-build"]').length,
    }));
    await testInfo.attach('content-contract.json', {
      body: JSON.stringify(contract, null, 2),
      contentType: 'application/json',
    });
  });
});

test('CONTACT-001 email remains visible and copy feedback handles Clipboard API success and failure paths', async ({ page }, testInfo) => {
  annotateRequirements(testInfo, 'CONTACT-001', 'A11Y-004');
  test.skip(testInfo.project.name !== 'chromium-desktop', 'One Chromium pass covers the browser clipboard contract deterministically.');

  await openPortfolio(page);

  const emailLink = page.locator('#contact').getByRole('link', { name: 'Email Sai at saivamsikolla@gmail.com', exact: true });
  const copyButton = page.getByRole('button', { name: 'Copy email' });
  const status = page.locator('#copy-email-status');

  await test.step('Verify the visible and accessible contact controls', async () => {
    await expect(emailLink).toBeVisible();
    await expect(emailLink).toHaveAttribute('href', 'mailto:saivamsikolla@gmail.com');
    await expect(page.getByText('Email Sai', { exact: true })).toHaveCount(0);
    await expect(page.getByText('saivamsikolla@gmail.com', { exact: true })).toBeVisible();
    await expect(page.locator('#contact a[href^="mailto:"]')).toHaveCount(1);
    await expect(copyButton).toBeVisible();
    await expect(copyButton).toHaveAccessibleName('Copy email');
    await expect(copyButton).toHaveAttribute('aria-describedby', 'copy-email-status');
    await expect(status).toHaveAttribute('aria-live', 'polite');
    await expect(page.getByRole('list', { name: 'Professional links' }).getByRole('link')).toHaveCount(3);
    await expect(page.locator('.contact-details')).toContainText('Burnaby, BC');
    await expect(page.locator('.contact-details')).toContainText('Canada and US opportunities');
    await expect(page.locator('.contact-intro > p:not(.eyebrow)')).toHaveText(
      'Burnaby, BC, Canada',
    );
  });

  await test.step('Use the Clipboard API when it is available', async () => {
    await page.evaluate(() => {
      Object.defineProperty(navigator, 'clipboard', {
        configurable: true,
        value: {
          writeText: async (text: string) => {
            (window as typeof window & { copiedEmail?: string }).copiedEmail = text;
          },
        },
      });
    });
    await copyButton.click();
    await expect(status).toHaveText('Email address copied to clipboard.');
    await expect(status).toBeVisible();
    await expect(status).toHaveCSS('clip', 'auto');
    expect(await page.evaluate(() => (window as typeof window & { copiedEmail?: string }).copiedEmail)).toBe('saivamsikolla@gmail.com');
  });

  await test.step('Announce a safe failure without throwing an uncaught browser error', async () => {
    await page.evaluate(() => {
      Object.defineProperty(navigator, 'clipboard', {
        configurable: true,
        value: { writeText: async () => Promise.reject(new Error('Permission denied')) },
      });
    });
    await copyButton.click();
    await expect(status).toHaveText('Could not copy the email address. Select and copy it manually.');
    await expect(status).toBeVisible();
    await expect(status).toHaveCSS('clip', 'auto');
  });
});

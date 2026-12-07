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
      await expect(previewLink).toHaveText('View Resume');
    }

    const visibleResumeLinks = resumePreviews.filter({ visible: true });
    const expectedVisiblePreviewCount = testInfo.project.name.startsWith('mobile-') ? 1 : 2;
    await expect(visibleResumeLinks).toHaveCount(expectedVisiblePreviewCount);
    for (const resumeLink of await visibleResumeLinks.all()) {
      await expect(resumeLink).toHaveAccessibleName(/resume/i);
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
    await expect(hero.locator('.hero-positioning')).toHaveText('Quality engineering for AI systems, APIs, microservices and UI automation.');
    await expect(hero.locator('.hero-lead')).toHaveText(
      'I test how AI systems, APIs and web applications behave under realistic conditions. I design automation, model difficult data and failure paths, improve testability and use logs, traces, browser and network evidence to diagnose failures.',
    );
    await expect(evidenceItems).toHaveCount(3);
    await expect(evidenceItems.locator('strong')).toHaveText([
      '7+ years',
      '20 QA engineers',
      'Building now',
    ]);
    await expect(evidenceItems.locator('span')).toHaveText([
      'Quality engineering',
      'Coordinated across distributed teams',
      'Test automation frameworks for AI, APIs and web apps',
    ]);
    const evidenceText = await page.locator('.capability-strip').innerText();
    expect(evidenceText).not.toMatch(/Quality engineering experience|Coordinated across distributed work|AI-native test automation frameworks|10–15 integrations|3 active builds|AI product quality/i);
    await expect(hero.locator('.availability')).toHaveText(
      'Vancouver, BC, Canada. Canadian citizen. Eligible to apply for TN status for qualifying U.S. roles.',
    );
    expect(await page.locator('body').innerText()).not.toMatch(/eligible to work in (?:the )?US\s*\(TN visa\)/i);

    const capabilityHeadings = [
      'AI systems and behavioral quality',
      'API, microservices and realistic data',
      'UI automation, testability and observability',
    ];
    await expect(expertise.locator('.expertise-card')).toHaveCount(capabilityHeadings.length);
    for (const heading of capabilityHeadings) {
      await expect(expertise.getByRole('heading', { name: heading, exact: true })).toBeVisible();
    }
    await expect(page.getByRole('heading', { level: 2, name: 'What I engineer', exact: true })).toBeVisible();
    await expect(page.locator('#expertise > .section-shell > .section-heading > p')).toHaveText(
      'Most of my work falls into three areas: testing AI behavior, testing APIs beyond the happy path, and building reliable browser automation.',
    );
    await expect(page.locator('.expertise-card').first()).toContainText('Testing non-deterministic systems');

    const restrictedPositioning = /Mobile and (?:Health-Data|health data) Quality|Mobile validation|Health data and device workflows|HealthKit ingestion|BLE-connected workflows|mobile testing specialist|health data testing specialist/i;
    expect(await hero.innerText()).not.toMatch(restrictedPositioning);
    expect(await expertise.innerText()).not.toMatch(restrictedPositioning);
    expect(await currentRole.innerText()).not.toMatch(/mobile|health|HealthKit|BLE|wearable|device synchronization/i);
    await expect(currentRole).toContainText('multi-agent AI product across AI behavior, APIs, microservices, data flows and end-to-end product risk');

    const visiblePageText = await page.locator('body').innerText();
    expect(visiblePageText).not.toMatch(/behavioral obligations|agent obligations/i);
    expect(visiblePageText).not.toMatch(/\bbehaviour(?:al)?\b/i);
    expect(visiblePageText).not.toContain('résumé');
    expect(visiblePageText).not.toContain('\u2014');
  });

  await test.step('Verify project, UI automation, and Guidewire specialty boundaries', async () => {
    const projects = page.getByTestId('building-project-list');
    const qaProject = projects.locator('article', { hasText: 'qa-agent' });
    const fhirProject = projects.locator('article', { hasText: 'fhir-contract-fuzz' });
    const medusaProject = projects.locator('article', { hasText: 'medusa-checkout-e2e' });
    const peaceHillsRole = page.locator('.experience-item', { hasText: 'Peace Hills General Insurance' });

    await expect(projects.locator('article')).toHaveCount(3);
    await expect(page.getByRole('heading', { level: 2, name: 'Building now', exact: true })).toBeVisible();
    await expect(page.locator('#building > .section-shell > .section-heading > p:not(.eyebrow)')).toHaveText(
      'These are active projects I use to build and experiment with AI, API and browser testing.',
    );
    await expect(qaProject).toContainText(
      'I built a local RAG-based testing mentor with document ingestion, grounded retrieval, citations, abstention rules and an evaluation harness. The current work is focused on improving retrieval quality and making the evaluations more reliable.',
    );
    await expect(fhirProject.getByRole('heading', { name: 'fhir-contract-fuzz', exact: true })).toBeVisible();
    await expect(fhirProject).toContainText(
      'APIs can behave correctly with normal data but fail when requests contain missing, unusual or invalid values. These failures are difficult to discover with happy-path tests alone.',
    );
    await expect(fhirProject).toContainText(
      'I built the first contract and fuzz-testing setup to send both normal and unusual API inputs and validate the responses. The project is now expanding into more workflow and failure scenarios.',
    );
    await expect(fhirProject).not.toContainText('HAPI FHIR');
    for (const technology of ['pytest', 'Schemathesis', 'Pydantic', 'Docker']) {
      await expect(fhirProject.getByText(technology, { exact: true })).toBeVisible();
    }

    const uiCapability = page.locator('.expertise-card', { hasText: 'UI automation, testability and observability' });
    await expect(uiCapability).toContainText('stable enough to trust in CI');
    await expect(uiCapability).toContainText('Playwright');
    await expect(medusaProject.getByText('Playwright', { exact: true })).toBeVisible();
    await expect(medusaProject.getByRole('heading', { name: 'medusa-checkout-e2e', exact: true })).toBeVisible();
    await expect(medusaProject).toContainText(
      'I set up the Medusa application in Docker and built the first Playwright test structure around it. The project currently has reusable page abstractions, controlled test data, startup checks, smoke tests, Allure reporting and CI. I’m now expanding the cart and checkout scenarios.',
    );
    for (const technology of ['Selenium', 'Python']) {
      await expect(peaceHillsRole).toContainText(technology);
    }
    await expect(peaceHillsRole).toContainText(
      'At Peace Hills, I tested insurance workflows across Guidewire ClaimCenter, PolicyCenter and BillingCenter, including the APIs and integrations connecting them to other systems.',
    );
    await expect(projects.getByText('Active build', { exact: true })).toHaveCount(3);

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
      'Sai Vamsi Kolla is a Senior SDET and AI Quality Engineer who tests AI-agent behavior, APIs, microservices, and web applications through realistic data, automation, testability, and failure diagnosis.',
    );
    await expect(page.locator('meta[property="og:description"]')).toHaveAttribute(
      'content',
      'Quality engineering for AI-agent behavior, APIs, microservices, and web automation, backed by realistic data and observable failure evidence.',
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

  const emailLink = page.locator('#contact').getByRole('link', { name: 'Sai Vamsi Kolla', exact: true });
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
    await expect(page.locator('.contact-details')).toContainText('Vancouver, BC');
    await expect(page.locator('.contact-details')).toContainText('Canada and US opportunities');
    await expect(page.locator('.contact-intro > p:not(.eyebrow)')).toHaveText(
      'I work on AI systems, build reliable test automation, create realistic test data and make failures easier to diagnose.',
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

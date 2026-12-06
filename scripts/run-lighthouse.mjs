import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { spawn } from 'node:child_process';
import process from 'node:process';
import lighthouse from 'lighthouse';
import desktopConfig from 'lighthouse/core/config/desktop-config.js';
import { launch } from 'chrome-launcher';
import { chromium } from '@playwright/test';

const siteUrl = 'http://127.0.0.1:4173';
const shouldAssert = process.argv.includes('--assert');
const outputDirectory = new URL('../lighthouse-results/', import.meta.url);
const thresholds = JSON.parse(await readFile(new URL('../lighthouse-budget.json', import.meta.url), 'utf8'));

async function siteIsAvailable() {
  try {
    const response = await fetch(siteUrl);
    return response.ok;
  } catch {
    return false;
  }
}

async function waitForSite() {
  for (let attempt = 0; attempt < 40; attempt += 1) {
    if (await siteIsAvailable()) return;
    await new Promise((resolve) => setTimeout(resolve, 250));
  }
  throw new Error(`Static site did not become available at ${siteUrl}`);
}

const profiles = [
  {
    name: 'desktop',
    url: `${siteUrl}/?theme=light`,
    lighthouseConfig: desktopConfig,
    settings: {
      formFactor: 'desktop',
      screenEmulation: { mobile: false, width: 1440, height: 900, deviceScaleFactor: 1, disabled: false },
      throttlingMethod: 'simulate',
    },
  },
  {
    name: 'mobile',
    url: `${siteUrl}/?theme=dark`,
    settings: {
      formFactor: 'mobile',
      screenEmulation: { mobile: true, width: 390, height: 844, deviceScaleFactor: 2.75, disabled: false },
      throttlingMethod: 'simulate',
    },
  },
];

const failures = [];
const baseline = { generatedAt: new Date().toISOString(), profiles: {} };
let chrome;
let server;
let runFailed = false;

try {
  if (!(await siteIsAvailable())) {
    server = spawn(process.execPath, ['scripts/serve-static.mjs'], {
      cwd: new URL('..', import.meta.url),
      stdio: 'ignore',
    });
    await waitForSite();
  }

  chrome = await launch({
    chromePath: chromium.executablePath(),
    chromeFlags: ['--headless=new', '--no-sandbox', '--disable-gpu'],
  });

  await mkdir(outputDirectory, { recursive: true });
  for (const profile of profiles) {
    const result = await lighthouse(
      profile.url,
      {
        port: chrome.port,
        output: ['html', 'json'],
        logLevel: 'error',
        onlyCategories: ['performance', 'accessibility', 'best-practices', 'seo'],
        ...profile.settings,
      },
      profile.lighthouseConfig,
    );
    if (!result?.lhr || !Array.isArray(result.report)) throw new Error(`Lighthouse did not return ${profile.name} results`);

    const categories = Object.fromEntries(
      Object.entries(result.lhr.categories).map(([key, value]) => [key, value.score]),
    );
    const resourceSummary = Object.fromEntries(
      result.lhr.audits['resource-summary'].details.items.map((item) => [item.resourceType, item.transferSize]),
    );
    baseline.profiles[profile.name] = { categories, resourceSummary };

    await Promise.all([
      writeFile(new URL(`${profile.name}.html`, outputDirectory), result.report[0]),
      writeFile(new URL(`${profile.name}.json`, outputDirectory), result.report[1]),
    ]);

    if (shouldAssert) {
      const budget = thresholds[profile.name];
      for (const category of ['performance', 'accessibility', 'best-practices', 'seo']) {
        if ((categories[category] ?? 0) < budget[category]) {
          failures.push(`${profile.name} ${category}: ${categories[category]} < ${budget[category]}`);
        }
      }
      const totalBytes = resourceSummary.total ?? 0;
      const scriptBytes = resourceSummary.script ?? 0;
      const imageBytes = resourceSummary.image ?? 0;
      if (totalBytes > budget.totalByteWeight) failures.push(`${profile.name} total bytes: ${totalBytes} > ${budget.totalByteWeight}`);
      if (scriptBytes > budget.scriptByteWeight) failures.push(`${profile.name} script bytes: ${scriptBytes} > ${budget.scriptByteWeight}`);
      if (imageBytes > budget.imageByteWeight) failures.push(`${profile.name} image bytes: ${imageBytes} > ${budget.imageByteWeight}`);
    }
  }

  await writeFile(new URL('baseline-summary.json', outputDirectory), `${JSON.stringify(baseline, null, 2)}\n`);
  console.log(JSON.stringify(baseline, null, 2));
  if (failures.length > 0) {
    console.error('Lighthouse budgets failed:');
    for (const failure of failures) console.error(`- ${failure}`);
    process.exitCode = 1;
  }
} catch (error) {
  runFailed = true;
  throw error;
} finally {
  // Every owned resource gets a cleanup attempt, even if an earlier release fails.
  const cleanupErrors = [];
  if (chrome) {
    try {
      await chrome.kill();
    } catch (error) {
      cleanupErrors.push(error);
    }
  }
  if (server) {
    try {
      server.kill('SIGTERM');
    } catch (error) {
      cleanupErrors.push(error);
    }
  }

  if (cleanupErrors.length > 0) {
    if (runFailed) {
      // Keep the original startup/audit error primary while exposing cleanup failures.
      for (const error of cleanupErrors) console.error('Lighthouse cleanup failed:', error);
    } else if (cleanupErrors.length === 1) {
      throw cleanupErrors[0];
    } else {
      throw new AggregateError(cleanupErrors, 'Lighthouse resource cleanup failed');
    }
  }
}

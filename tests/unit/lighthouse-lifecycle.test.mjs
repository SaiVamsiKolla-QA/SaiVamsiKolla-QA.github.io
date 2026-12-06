import assert from 'node:assert/strict';
import { EventEmitter } from 'node:events';
import { readFile } from 'node:fs/promises';
import test from 'node:test';
import { runInNewContext } from 'node:vm';

const source = await readFile(new URL('../../scripts/run-lighthouse.mjs', import.meta.url), 'utf8');
// Execute the real CLI body with external dependencies substituted. No production test hooks.
const body = source.replace(/^import .*;\n/gm, '').replaceAll('import.meta.url', JSON.stringify(new URL('../../scripts/run-lighthouse.mjs', import.meta.url).href));

async function runScenario({ existingServer = false, readinessFails = false, auditFails = false, chromeCleanupFails = false, serverCleanupFails = false, launchFails = false } = {}) {
  const released = [];
  const written = [];
  const messages = [];
  const server = new EventEmitter();
  server.kill = () => {
    released.push('server');
    if (serverCleanupFails) throw new Error('server cleanup failed');
    return true;
  };
  let probes = 0;
  const runtimeProcess = { argv: [], execPath: process.execPath };
  const context = {
    URL,
    process: runtimeProcess,
    console: { log() {}, error: (...args) => messages.push(args.join(' ')) },
    setTimeout: (callback) => { callback(); return 0; },
    fetch: async () => ({ ok: existingServer || (++probes > 1 && !readinessFails) }),
    spawn: () => { assert.equal(existingServer, false, 'Do not acquire an externally owned server'); return server; },
    launch: async () => {
      if (launchFails) throw new Error('Chrome launch failed');
      return { port: 9222, kill: async () => {
        released.push('chrome');
        if (chromeCleanupFails) throw new Error('Chrome cleanup failed');
      } };
    },
    chromium: { executablePath: () => '/synthetic/chrome' },
    desktopConfig: {},
    mkdir: async () => {},
    readFile: async () => '{}',
    writeFile: async (path) => { written.push(path.pathname); },
    lighthouse: async () => {
      if (auditFails) throw new Error('audit failed');
      return { lhr: { categories: { performance: { score: 1 } }, audits: {
        'resource-summary': { details: { items: [{ resourceType: 'total', transferSize: 100 }] } },
      } }, report: ['<html></html>', '{}'] };
    },
  };
  let error;
  try { await runInNewContext(`(async () => {${body}\n})()`, context); }
  catch (failure) { error = failure; }
  return { error, released, written, messages, runtimeProcess };
}

test('readiness failure releases the owned server and retains its cause', async () => {
  const result = await runScenario({ readinessFails: true });
  assert.match(result.error?.message ?? '', /did not become available/);
  assert.deepEqual(result.released, ['server']);
});

test('Chrome cleanup failure still releases the server', async () => {
  const result = await runScenario({ chromeCleanupFails: true });
  assert.deepEqual(result.released, ['chrome', 'server']);
  assert.match(result.error?.message ?? '', /Chrome cleanup failed/);
});

test('audit failure remains primary when both cleanup operations fail', async () => {
  const result = await runScenario({ auditFails: true, chromeCleanupFails: true, serverCleanupFails: true });
  assert.deepEqual(result.released, ['chrome', 'server']);
  assert.match(result.error?.message ?? '', /audit failed/);
  assert.match(result.messages.join('\n'), /Chrome cleanup failed/);
  assert.match(result.messages.join('\n'), /server cleanup failed/);
});

test('an existing server is not acquired or terminated', async () => {
  const result = await runScenario({ existingServer: true });
  assert.equal(result.error, undefined);
  assert.deepEqual(result.released, ['chrome']);
  assert.equal(result.written.length, 5, 'Both profile reports and summary remain written');
});

test('Chrome launch failure releases the server without hiding the failure', async () => {
  const result = await runScenario({ launchFails: true });
  assert.match(result.error?.message ?? '', /Chrome launch failed/);
  assert.deepEqual(result.released, ['server']);
});

test('successful run releases both resources and writes existing report names', async () => {
  const result = await runScenario();
  assert.equal(result.error, undefined);
  assert.deepEqual(result.released, ['chrome', 'server']);
  assert.deepEqual(result.written.map(path => path.split('/').pop()), [
    'desktop.html', 'desktop.json', 'mobile.html', 'mobile.json', 'baseline-summary.json',
  ]);
});


test('both cleanup failures are reported when the audit itself succeeds', async () => {
  const result = await runScenario({ chromeCleanupFails: true, serverCleanupFails: true });
  assert.deepEqual(result.released, ['chrome', 'server']);
  assert.equal(result.error?.name, 'AggregateError');
  assert.deepEqual(Array.from(result.error.errors, error => error.message), [
    'Chrome cleanup failed', 'server cleanup failed',
  ]);
});

test('server cleanup failure fails an otherwise successful run', async () => {
  const result = await runScenario({ serverCleanupFails: true });
  assert.match(result.error?.message ?? '', /server cleanup failed/);
  assert.deepEqual(result.released, ['chrome', 'server']);
});

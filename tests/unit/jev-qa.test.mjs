import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import test from 'node:test';
import { classifyReport, endpoint, model, questions, redact, summarize, syntheticReport } from '../../scripts/jev-qa.mjs';

// Synthetic protocol fixture, not a model result or quality benchmark.
function responseData() {
  return {
    model, usage: { input_tokens: 1000, output_tokens: 30, cost: 0.000042 },
    answers: {
      category: { type: 'choice', choice: 'functional', confidence: 0.9,
        probabilities: { functional: 1, performance: 0, accessibility: 0, visual: 0, security: 0, test_environment: 0, unknown: 0 } },
      impact: { type: 'score', score: 2.5, confidence: 0.5,
        probabilities: { 0: 0, 1: 0, 2: 0.5, 3: 0.5 }, legend: { 0: 'Cosmetic', 1: 'Workaround', 2: 'Blocked', 3: 'Harm' } },
      human_review: { type: 'noul', noul: 0.95 },
    },
  };
}

test('one authenticated Decisions request preserves typed answers, confidence, cost, and timing', async () => {
  let calls = 0;
  const result = await classifyReport(syntheticReport, { apiKey: 'fixture-secret', fetchImpl: async (url, options) => {
    calls += 1;
    assert.equal(url, endpoint);
    assert.equal(options.method, 'POST');
    assert.equal(options.redirect, 'error');
    assert.equal(options.headers.Authorization, 'Bearer fixture-secret');
    assert.deepEqual(JSON.parse(options.body), { model, state: syntheticReport, questions });
    assert.ok(options.signal instanceof AbortSignal);
    return new Response(JSON.stringify(responseData()));
  } });
  assert.equal(calls, 1);
  assert.equal(result.answers.category.choice, 'functional');
  assert.equal(result.answers.impact.score, 2.5);
  assert.equal(result.answers.impact.confidence, 0.5);
  assert.equal(result.answers.human_review.noul, 0.95);
  assert.equal(result.answers.human_review.confidence, undefined);
  assert.deepEqual(result.cost, { kind: 'actual', usd: 0.000042, source: 'OpenRouter usage.cost' });
  assert.ok(result.elapsedMs >= 0);
});

test('missing credentials prevent any network call', async () => {
  await assert.rejects(classifyReport(syntheticReport, { apiKey: ' ', fetchImpl: () => assert.fail('Must not send') }), /No request sent/);
});

test('provider errors are redacted and never retried', async () => {
  let calls = 0;
  await assert.rejects(classifyReport(syntheticReport, { apiKey: 'fixture-secret', fetchImpl: async () => {
    calls += 1;
    return new Response(JSON.stringify({ error: { message: 'Denied fixture-secret Bearer hidden sk-or-v1-example' } }), { status: 401 });
  } }), (error) => {
    assert.match(error.message, /HTTP 401/);
    assert.match(error.message, /elapsed \d+ ms/);
    assert.doesNotMatch(error.message, /fixture-secret|hidden|sk-or-v1-example/);
    return true;
  });
  assert.equal(calls, 1);
});

test('non-JSON responses omit raw body and network failures remove secrets', async () => {
  await assert.rejects(classifyReport(syntheticReport, { apiKey: 'fixture-secret', fetchImpl: async () => new Response('sensitive body', { status: 502 }) }), /HTTP 502: response was not JSON; body omitted/);
  await assert.rejects(classifyReport(syntheticReport, { apiKey: 'fixture-secret', fetchImpl: async () => { throw new Error('network fixture-secret'); } }), (error) => !error.message.includes('fixture-secret'));
  assert.equal(redact('Bearer value sk-or-v1-example'), 'Bearer [REDACTED] [REDACTED]');
});

test('cost distinguishes returned zero, estimate, and unavailable', () => {
  const data = responseData();
  data.usage.cost = 0;
  assert.equal(summarize(data, 1).cost.kind, 'actual');
  delete data.usage.cost;
  assert.equal(summarize(data, 1).cost.kind, 'estimate');
  assert.equal(summarize(data, 1).cost.usd, 0.000042);
  delete data.usage.input_tokens;
  assert.equal(summarize(data, 1).cost.kind, 'unavailable');
});

test('malformed or incomplete answers fail instead of becoming suggestions', () => {
  for (const mutate of [
    (data) => { delete data.answers.category; },
    (data) => { data.answers.category.choice = 'invented'; },
    (data) => { data.answers.impact.score = 10; },
    (data) => { data.answers.impact.confidence = 2; },
    (data) => { data.answers.human_review.noul = -1; },
    (data) => { data.answers.category.probabilities.functional = 0.1; },
  ]) {
    const data = responseData();
    mutate(data);
    assert.throws(() => summarize(data, 1));
  }
});

test('CLI dry run needs no key; custom input requires explicit transmission opt-in', () => {
  const env = { ...process.env, OPENROUTER_API_KEY: '' };
  const dry = spawnSync(process.execPath, ['scripts/jev-qa.mjs', '--demo', '--dry-run'], { env, encoding: 'utf8' });
  assert.equal(dry.status, 0);
  assert.equal(JSON.parse(dry.stdout).request.state.synthetic, true);
  const denied = spawnSync(process.execPath, ['scripts/jev-qa.mjs', '--file', '/nonexistent/private.json'], { env, encoding: 'utf8' });
  assert.equal(denied.status, 1);
  assert.match(denied.stderr, /No file read or request sent/);
  const missingKey = spawnSync(process.execPath, ['scripts/jev-qa.mjs', '--demo'], { env, encoding: 'utf8' });
  assert.equal(missingKey.status, 1);
  assert.match(missingKey.stderr, /OPENROUTER_API_KEY is missing/);
});

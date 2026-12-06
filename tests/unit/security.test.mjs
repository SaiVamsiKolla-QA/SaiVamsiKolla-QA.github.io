import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { once } from 'node:events';
import { mkdtemp, mkdir, readFile, rm, symlink, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import test from 'node:test';
import { createPortfolioServer } from '../../scripts/serve-static.mjs';

test('server serves public assets but rejects private paths and symlink escapes', async () => {
  const fixture = await mkdtemp(join(tmpdir(), 'portfolio-security-'));
  const root = join(fixture, 'site');
  let server;
  try {
    await mkdir(join(root, 'images'), { recursive: true });
    await mkdir(join(root, '.git'));
    await writeFile(join(root, 'index.html'), '<h1>Public fixture</h1>');
    await writeFile(join(root, 'robots.txt'), 'User-agent: *');
    await writeFile(join(root, 'images', 'public.svg'), '<svg/>');
    await writeFile(join(root, '.env'), 'SYNTHETIC=private');
    await writeFile(join(root, '.git', 'config'), 'synthetic private config');
    await writeFile(join(root, 'package.json'), '{}');
    await writeFile(join(fixture, 'outside.txt'), 'synthetic outside data');
    await symlink(join(fixture, 'outside.txt'), join(root, 'images', 'outside.svg'));
    await symlink(join(root, '.env'), join(root, 'images', 'private.svg'));
    await symlink(join(fixture), join(root, 'images', 'escape'));
    server = createPortfolioServer(root);
    server.listen(0, '127.0.0.1');
    await once(server, 'listening');
    const base = `http://127.0.0.1:${server.address().port}`;
    for (const path of ['/', '/robots.txt', '/images/public.svg']) {
      assert.equal((await fetch(base + path)).status, 200, path);
    }
    const head = await fetch(base + '/', { method: 'HEAD' });
    assert.equal(head.status, 200);
    assert.equal(await head.text(), '');
    for (const path of ['/.env', '/%2eenv', '/.git/config', '/package.json',
      '/images/outside.svg', '/images/private.svg', '/images/escape/outside.txt',
      '/images/%2e%2e%2f.env', '/images/%2e%2e%2f%2e%2e%2foutside.txt']) {
      const response = await fetch(base + path);
      assert.equal(response.status, 403, path);
      assert.equal(await response.text(), 'Forbidden\n');
    }
    assert.equal((await fetch(base + '/images/missing.svg')).status, 404);
  } finally {
    if (server) await new Promise((resolve) => server.close(resolve));
    await rm(fixture, { recursive: true, force: true });
  }
});

test('CSP restricts scripts while authorizing exact existing inline scripts', async () => {
  const html = await readFile(new URL('../../index.html', import.meta.url), 'utf8');
  const policy = html.match(/http-equiv="Content-Security-Policy" content="([^"]+)"/)[1];
  assert.ok(!policy.includes("'unsafe-inline'"));
  assert.ok(!policy.includes("'unsafe-eval'"));
  for (const script of html.matchAll(/<script(?: [^>]*)?>([\s\S]*?)<\/script>/g)) {
    const hash = createHash('sha256').update(script[1]).digest('base64');
    assert.ok(policy.includes(`'sha256-${hash}'`));
  }
  for (const directive of ["default-src 'none'", "script-src 'self'", "base-uri 'none'", "object-src 'none'", "connect-src 'self'", "form-action 'none'"]) {
    assert.ok(policy.includes(directive), directive);
  }
});

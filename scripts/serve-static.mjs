import { createReadStream } from 'node:fs';
import { realpath, stat } from 'node:fs/promises';
import { createServer } from 'node:http';
import { extname, relative, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(fileURLToPath(new URL('../', import.meta.url)));
const host = process.env.HOST ?? '127.0.0.1';
const port = Number(process.env.PORT ?? 4173);

const contentTypes = new Map([
  ['.css', 'text/css; charset=utf-8'],
  ['.html', 'text/html; charset=utf-8'],
  ['.ico', 'image/x-icon'],
  ['.jpeg', 'image/jpeg'],
  ['.jpg', 'image/jpeg'],
  ['.js', 'text/javascript; charset=utf-8'],
  ['.json', 'application/json; charset=utf-8'],
  ['.pdf', 'application/pdf'],
  ['.png', 'image/png'],
  ['.svg', 'image/svg+xml'],
  ['.webp', 'image/webp'],
]);

const sendError = (response, statusCode, message) => {
  response.writeHead(statusCode, { 'Content-Type': 'text/plain; charset=utf-8' });
  response.end(`${message}\n`);
};

// Keep development-only files out of the HTTP surface, even when gitignored.
const publicFiles = new Set(['index.html', 'robots.txt', 'sitemap.xml']);
const publicDirectories = new Set(['css', 'js', 'images', 'files']);
function isPublicPath(path) {
  const parts = path.split(sep);
  return !parts.some((part) => part.startsWith('.')) &&
    (publicFiles.has(path) || (parts.length > 1 && publicDirectories.has(parts[0])));
}

export function createPortfolioServer(directory = root) {
  return createServer(async (request, response) => {
    try {
      const requestUrl = new URL(request.url ?? '/', `http://${request.headers.host ?? host}`);
      const relativePath = decodeURIComponent(requestUrl.pathname).replace(/^\/+/, '') || 'index.html';
      const publicRoot = await realpath(directory);
      let filePath = resolve(publicRoot, relativePath);

      if (!isPublicPath(relative(publicRoot, filePath))) {
        sendError(response, 403, 'Forbidden');
        return;
      }

      // realpath follows symlinks; validate the target before reading it.
      filePath = await realpath(filePath);
      if (!isPublicPath(relative(publicRoot, filePath))) {
        sendError(response, 403, 'Forbidden');
        return;
      }
      let fileStat = await stat(filePath);
      if (fileStat.isDirectory()) {
        filePath = await realpath(resolve(filePath, 'index.html'));
        if (!isPublicPath(relative(publicRoot, filePath))) {
          sendError(response, 403, 'Forbidden');
          return;
        }
        fileStat = await stat(filePath);
      }

      if (!fileStat.isFile()) {
        sendError(response, 404, 'Not found');
        return;
      }

      response.writeHead(200, {
        'Content-Length': fileStat.size,
        'Content-Type': contentTypes.get(extname(filePath).toLowerCase()) ?? 'application/octet-stream',
      });

      if (request.method === 'HEAD') {
        response.end();
        return;
      }

      createReadStream(filePath).pipe(response);
    } catch (error) {
      if (error && typeof error === 'object' && 'code' in error && error.code === 'ENOENT') {
        sendError(response, 404, 'Not found');
        return;
      }

      sendError(response, 500, 'Internal server error');
    }
  });
}

if (process.argv[1] && fileURLToPath(import.meta.url) === resolve(process.argv[1])) {
  createPortfolioServer().listen(port, host, () => {
    console.log(`Static site available at http://${host}:${port}`);
  });
}

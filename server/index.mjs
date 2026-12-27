// friendsHub server: accounts, friends, chat, AI tools, and the web app itself.
// Start with: node server/index.mjs   (after "npm run build" for the web app)
import './env.mjs'; // must stay first: loads .env before the other modules read it
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { HttpError, MAX_BODY_BYTES } from './lib.mjs';
import { DATA_PATH } from './store.mjs';
import { socialRoutes, sessionUser } from './social.mjs';
import { aiRoutes, aiStatus } from './ai.mjs';
import { mediaRoutes } from './media.mjs';

const PORT = Number(process.env.PORT || 8787);
const here = path.dirname(fileURLToPath(import.meta.url));
const DIST = path.resolve(here, '..', 'dist');
const routes = [...socialRoutes, ...mediaRoutes, ...aiRoutes];

// Tokens are sent in a header, so any origin can call the API (needed for the Android app)
const CORS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'Content-Type, Authorization',
  'Access-Control-Allow-Methods': 'GET, POST, PATCH, OPTIONS',
};

function matchRoute(method, pathname) {
  const parts = pathname.split('/');
  for (const route of routes) {
    if (route.method !== method) continue;
    const pattern = route.path.split('/');
    if (pattern.length !== parts.length) continue;
    const params = {};
    let ok = true;
    for (let i = 0; i < pattern.length; i++) {
      if (pattern[i].startsWith(':')) params[pattern[i].slice(1)] = decodeURIComponent(parts[i]);
      else if (pattern[i] !== parts[i]) { ok = false; break; }
    }
    if (ok) return { route, params };
  }
  return null;
}

function readJson(req) {
  return new Promise((resolve, reject) => {
    const chunks = [];
    let size = 0;
    req.on('data', (chunk) => {
      size += chunk.length;
      if (size > MAX_BODY_BYTES) {
        reject(new HttpError(413, 'Request is too large.'));
        req.destroy();
        return;
      }
      chunks.push(chunk);
    });
    req.on('end', () => {
      try {
        const parsed = JSON.parse(Buffer.concat(chunks).toString('utf8') || '{}');
        resolve(parsed && typeof parsed === 'object' ? parsed : {});
      } catch {
        reject(new HttpError(400, 'Request body must be valid JSON.'));
      }
    });
    req.on('error', reject);
  });
}

async function handleApi(req, res, url) {
  const send = (status, payload) => {
    res.writeHead(status, { 'Content-Type': 'application/json', ...CORS });
    res.end(JSON.stringify(payload));
  };

  if (req.method === 'OPTIONS') {
    res.writeHead(204, CORS);
    res.end();
    return;
  }

  const found = matchRoute(req.method, url.pathname);
  if (!found) return send(404, { error: 'Not found.' });

  try {
    const header = req.headers.authorization || '';
    const token = header.startsWith('Bearer ') ? header.slice(7).trim() : (url.searchParams.get('t') || '');
    const user = token ? sessionUser(token) : null;
    if (found.route.auth && !user) throw new HttpError(401, 'Please log in first.');

    const body = req.method === 'GET' ? {} : await readJson(req);
    const payload = await found.route.fn({ user, token, params: found.params, body, query: url.searchParams });
    send(200, payload);
  } catch (err) {
    if (err instanceof HttpError) return send(err.status, { error: err.message });
    console.error(err);
    send(500, { error: 'Something went wrong on the server.' });
  }
}

const TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.ico': 'image/x-icon',
  '.woff2': 'font/woff2',
};

// Serves the built web app. Unknown paths fall back to index.html so reloads still work.
function serveStatic(res, url) {
  if (!fs.existsSync(DIST)) {
    res.writeHead(200, { 'Content-Type': 'text/plain; charset=utf-8' });
    res.end('friendsHub server is running. Run "npm run build" to serve the web app from this address.');
    return;
  }
  const requested = path.join(DIST, path.normalize(decodeURIComponent(url.pathname)));
  if (!requested.startsWith(DIST)) {
    res.writeHead(403);
    res.end();
    return;
  }
  let file = requested;
  if (!fs.existsSync(file) || fs.statSync(file).isDirectory()) file = path.join(DIST, 'index.html');
  res.writeHead(200, { 'Content-Type': TYPES[path.extname(file)] || 'application/octet-stream' });
  fs.createReadStream(file).pipe(res);
}

const server = http.createServer((req, res) => {
  const url = new URL(req.url || '/', 'http://localhost');
  if (url.pathname.startsWith('/api/')) return handleApi(req, res, url);
  if (req.method !== 'GET' && req.method !== 'HEAD') {
    res.writeHead(405);
    res.end();
    return;
  }
  return serveStatic(res, url);
});

server.listen(PORT, () => {
  console.log(`friendsHub server: http://localhost:${PORT}`);
  console.log(`Database: ${DATA_PATH}`);
  console.log(`Web app: ${fs.existsSync(DIST) ? 'served from dist/' : 'not built (run npm run build)'}`);
  console.log(`AI tools: ${aiStatus()}`);
});

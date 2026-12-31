// Local-only manual review. No production environment or outbound transport.
import { createServer } from 'node:http';
import { mkdtemp, readFile } from 'node:fs/promises';
import { extname, join } from 'node:path';
import { tmpdir } from 'node:os';
import { lab } from './lab.mjs';
import { buildOpportunities } from '../../scripts/prepare-opportunities.mjs';

const root = await mkdtemp(join(tmpdir(), 'tawod-rights-'));
const origin = 'http://127.0.0.1:4713';
const { api, db, state, storage, tokens } = await lab(origin);
buildOpportunities(root);
const types = {
  '.html': 'text/html; charset=utf-8',
  '.woff2': 'font/woff2',
  '.webp': 'image/webp',
  '.css': 'text/css',
  '.js': 'text/javascript',
};
const server = createServer(async (req, res) => {
  try {
    res.setHeader('Cache-Control', 'no-store');
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader(
      'Content-Security-Policy',
      "default-src 'self'; form-action 'self'; frame-ancestors 'none'; base-uri 'none'",
    );
    if (req.headers.host !== '127.0.0.1:4713') return res.writeHead(403).end();
    const url = new URL(req.url, origin);
    if (url.origin !== origin || (url.search && !/^\?v=[a-f0-9]{12}$/.test(url.search))) {
      return res.writeHead(400).end();
    }
    const path = url.pathname;
    if (path === '/functions/v1/tawod-opportunities' && req.method === 'POST') {
      if (!req.headers['content-length'] || Number(req.headers['content-length']) > 6400000) {
        return res.writeHead(413).end();
      }
      const chunks = [];
      for await (const chunk of req) chunks.push(chunk);
      const prior = state.messages.size;
      const response = await api.handle(
        new Request(url, { method: 'POST', headers: req.headers, body: Buffer.concat(chunks) }),
      );
      if (state.messages.size > prior) {
        console.info('Local test code only', Array.from(state.messages.values()).at(-1));
      }
      return res.writeHead(response.status, Object.fromEntries(response.headers)).end(
        Buffer.from(await response.arrayBuffer()),
      );
    }
    if (req.method !== 'GET') return res.writeHead(405).end();
    if (path.startsWith('/storage/')) {
      const file = storage.read(url.href);
      if (!file) return res.writeHead(404).end();
      return res.writeHead(200, { 'Content-Type': file.type, 'Content-Disposition': 'attachment' }).end(
        file.bytes,
      );
    }
    if (path === '/') return res.writeHead(302, { Location: '/opportunities/' }).end();
    if (
      !/^\/(?:en\/)?opportunities\/(?:[a-z]+\/)?$/.test(path) &&
      !/^\/(assets|images)\/[a-zA-Z0-9/_-]+\.(css|js|woff2|webp)$/.test(path)
    ) return res.writeHead(404).end();
    const local = path.endsWith('/') ? join(root, path, 'index.html') : join(process.cwd(), path);
    const content = await readFile(local);
    return res.writeHead(200, { 'Content-Type': types[extname(local)] }).end(content);
  } catch {
    return res.writeHead(404).end();
  }
});
server.listen(4713, '127.0.0.1', () => {
  console.info('Synthetic review only', origin + '/opportunities/');
  console.info('Use one ephemeral opportunityStaffSession per tab in sessionStorage', tokens);
});
process.on('SIGINT', async () => {
  server.close();
  await db.close();
});

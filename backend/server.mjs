import { createHash, randomUUID } from 'node:crypto';
import { createServer } from 'node:http';
import { mkdir, readFile, rename, rm, writeFile } from 'node:fs/promises';
import { resolve, extname, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const frontend = fileURLToPath(new URL('../frontend/', import.meta.url));
const root = resolve(frontend);
const storage = resolve(process.env.LOOKS_DIR || fileURLToPath(new URL('../.data/', import.meta.url)));
const host = process.env.HOST || '127.0.0.1';
const port = Number(process.env.PORT ?? 4173);
const frontendOrigin = process.env.FRONTEND_ORIGIN || '';
const limits = [[.035,1.63],[-1.6,1.6],[0,1.45],[0,1.35],[0,5]];
const mime = { '.html':'text/html; charset=utf-8', '.css':'text/css; charset=utf-8', '.js':'text/javascript; charset=utf-8', '.webp':'image/webp', '.svg':'image/svg+xml' };

function send(res, status, data, type = 'application/json; charset=utf-8') {
  res.statusCode = status;
  res.setHeader('Content-Type', type);
  res.end(res.req.method === 'HEAD' ? undefined : type.startsWith('application/json') ? JSON.stringify(data) : data);
}

function normalizedLook(body) {
  if (!Array.isArray(body?.locks) || body.locks.length !== 22) return null;
  const valid = body.locks.every(lock => Array.isArray(lock) && lock.length === limits.length &&
    lock.every((value, i) => Number.isFinite(value) && value >= limits[i][0] && value <= limits[i][1]) &&
    Number.isInteger(lock[4]));
  return valid ? {locks:body.locks.map(lock => lock.map(value => Math.round(value * 10000) / 10000))} : null;
}

const server = createServer(async (req, res) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  const pathname = new URL(req.url, 'http://localhost').pathname;
  const { method } = req;
  const match = pathname.match(/^\/api\/looks\/([a-f0-9]{24})$/);
  try {
    if (pathname.startsWith('/api/')) {
      res.setHeader('Vary', 'Origin');
      if (frontendOrigin && req.headers.origin === frontendOrigin) {
        res.setHeader('Access-Control-Allow-Origin', frontendOrigin);
        res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
        res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
      }
      res.setHeader('Cache-Control', 'no-store');
      if (method === 'OPTIONS' && (pathname === '/api/looks' || match)) {
        res.writeHead(204).end();
        return;
      }

      if (pathname === '/api/looks' && method === 'POST') {
        if (req.headers['content-type']?.split(';')[0] !== 'application/json') {
          return send(res, 415, {error:'Expected JSON'});
        }
        let bytes = 0;
        const chunks = [];
        for await (const chunk of req) {
          bytes += chunk.length;
          if (bytes > 8192) {
            send(res, 413, {error:'Look is too large'});
            return;
          }
          chunks.push(chunk);
        }

        let look;
        try {
          look = normalizedLook(JSON.parse(Buffer.concat(chunks).toString('utf8')));
        } catch {
          return send(res, 400, {error:'Invalid JSON'});
        }
        if (!look) return send(res, 400, {error:'Invalid look'});

        const payload = JSON.stringify(look);
        const id = createHash('sha256').update(payload).digest('hex').slice(0, 24);
        const temporary = resolve(storage, randomUUID() + '.tmp');
        const destination = resolve(storage, id + '.json');
        await mkdir(storage, {recursive:true});
        try {
          await writeFile(temporary, payload, {flag:'wx'});
          await rename(temporary, destination);
        } finally {
          await rm(temporary, {force:true});
        }
        return send(res, 201, {id});
      }

      if (match && (method === 'GET' || method === 'HEAD')) {
        const saved = await readFile(resolve(storage, match[1] + '.json'), 'utf8');
        return send(res, 200, JSON.parse(saved));
      }
      return send(res, 404, {error:'API route not found'});
    }

    if (method !== 'GET' && method !== 'HEAD') return send(res, 405, {error:'Method not allowed'});
    const file = resolve(root, '.' + decodeURIComponent(pathname === '/' ? '/index.html' : pathname));
    const type = mime[extname(file)];
    if (!file.startsWith(root + sep) || !type) return send(res, 404, {error:'Not found'});
    const data = await readFile(file);
    res.setHeader('Cache-Control', pathname.startsWith('/assets/') ? 'public, max-age=3600' : 'no-cache');
    return send(res, 200, data, type);
  } catch (error) {
    if (error.code === 'ENOENT' || error.code === 'EISDIR') return send(res, 404, {error:'Not found'});
    if (error instanceof URIError) return send(res, 400, {error:'Invalid URL'});
    console.error(error);
    return send(res, 500, {error:'Internal server error'});
  }
});

server.listen(port, host, () => {
  console.log('Bad Haircut: http://' + host + ':' + server.address().port);
});


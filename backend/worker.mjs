const frontend = 'https://daryazz65.github.io';
const limits = [[.035,1.63],[-1.6,1.6],[0,1.45],[0,1.35],[0,5]];
const maxBytes = 8192;

function normalizedLook(body) {
  if (!Array.isArray(body?.locks) || body.locks.length !== 22) return null;
  const valid = body.locks.every(lock => Array.isArray(lock) && lock.length === limits.length &&
    lock.every((value, i) => Number.isFinite(value) && value >= limits[i][0] && value <= limits[i][1]) &&
    Number.isInteger(lock[4]));
  return valid ? {locks:body.locks.map(lock => lock.map(value => Math.round(value * 10000) / 10000))} : null;
}

async function smallBody(request) {
  const reader = request.body?.getReader();
  if (!reader) return '';
  const decoder = new TextDecoder();
  let result = '';
  let bytes = 0;
  try {
    for (;;) {
      const {done, value} = await reader.read();
      if (done) return result + decoder.decode();
      bytes += value.byteLength;
      if (bytes > maxBytes) {
        await reader.cancel();
        return null;
      }
      result += decoder.decode(value, {stream:true});
    }
  } finally {
    reader.releaseLock();
  }
}

export default {
  async fetch(request, env) {
    const { pathname } = new URL(request.url);
    const origin = request.headers.get('Origin');
    const headers = {
      'Vary':'Origin',
      'X-Content-Type-Options':'nosniff',
      'Cache-Control':'no-store'
    };
    if (origin === frontend) {
      headers['Access-Control-Allow-Origin'] = origin;
      headers['Access-Control-Allow-Headers'] = 'Content-Type';
      headers['Access-Control-Allow-Methods'] = 'GET, POST, OPTIONS';
    }
    const send = (data, status = 200) => Response.json(data, {status, headers});
    const id = /^\/api\/looks\/([a-f0-9]{24})$/.exec(pathname)?.[1];
    const isCollection = pathname === '/api/looks';
    if (request.method === 'OPTIONS' && (isCollection || id)) {
      return new Response(null, {status:204, headers});
    }
    if (request.method === 'GET' && pathname === '/') {
      return send({service:'Bad Haircut API'});
    }
    if (request.method === 'GET' && id) {
      const object = await env.BUCKET.get('looks/' + id + '.json');
      return object ? send(await object.json()) : send({error:'Look not found'}, 404);
    }
    if (request.method !== 'POST' || !isCollection) return send({error:'Not found'}, 404);
    if (origin !== frontend) return send({error:'Origin not permitted'}, 403);
    if (request.headers.get('Content-Type')?.split(';')[0] !== 'application/json') {
      return send({error:'Expected JSON'}, 415);
    }
    const raw = await smallBody(request);
    if (raw === null) return send({error:'Look is too large'}, 413);
    let look;
    try {
      look = normalizedLook(JSON.parse(raw));
    } catch {
      return send({error:'Invalid JSON'}, 400);
    }
    if (!look) return send({error:'Invalid look'}, 400);
    const payload = JSON.stringify(look);
    const digest = new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(payload)));
    const publicId = Array.from(digest.subarray(0, 12), byte => byte.toString(16).padStart(2, '0')).join('');
    await env.BUCKET.put('looks/' + publicId + '.json', payload, {httpMetadata:{contentType:'application/json'}});
    return send({id:publicId}, 201);
  }
};


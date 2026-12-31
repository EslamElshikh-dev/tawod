import { isolatedStorage } from '../../supabase/functions/tawod-opportunities/storage.mjs';
import { randomUUID as uid } from 'node:crypto';
import assert from 'node:assert/strict';
const origin = 'http://127.0.0.1:4713';
const key = 'careers/' + uid() + '/' + uid() + '.pdf', other = 'careers/' + uid() + '/' + uid() + '.pdf';
const files = new Set([other]);
let status = 200;
const adapter = isolatedStorage({
  origin,
  versioning: 'DISABLED',
  inventory: async () => [],
  transport: async (req) => {
    assert.equal(new URL(req.url).origin, origin);
    if (status !== 200) return new Response(null, { status });
    const path = new URL(req.url).pathname.slice('/storage/v1/object/'.length);
    if (path.startsWith('list/')) {
      const body = await req.json();
      return Response.json(
        [...files].filter((f) => f === body.prefix + '/' + body.search).map((f) => ({
          name: f.split('/').pop(),
        })),
      );
    }
    if (path.startsWith('sign/')) {
      assert.equal((await req.json()).expiresIn, 90);
      return Response.json({ signedURL: '/object/' + path + '?token=synthetic' });
    }
    if (req.method === 'DELETE') {
      assert.equal(path, 'tawod-applications');
      const { prefixes } = await req.json();
      assert.deepEqual(prefixes, [key]);
      files.delete(key);
    } else {
      assert.equal(path, 'tawod-applications/' + key);
      assert.equal(req.headers.get('x-upsert'), 'false');
      files.add(key);
    }
    return Response.json({});
  },
});
assert.throws(() => isolatedStorage({ origin: 'https://example.invalid', versioning: 'DISABLED' }));
assert.throws(() => isolatedStorage({ origin, versioning: 'ENABLED' }));
await adapter.put({ path: key, bytes: new Uint8Array(4), type: 'application/pdf' });
assert.ok(await adapter.exists(key));
assert.ok((await adapter.sign(key, 90)).startsWith(origin + '/storage/v1/object/sign/'));
await assert.rejects(adapter.remove('careers/'));
for (status of [403, 404, 503]) await assert.rejects(adapter.exists(key));
status = 200;
await adapter.remove(key);
assert.ok(!await adapter.exists(key) && await adapter.exists(other));
console.log('PASS local Storage API contract, signed link, isolated key, deletion and error handling');

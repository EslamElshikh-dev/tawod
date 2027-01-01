import assert from 'node:assert/strict';
import { appendFile, mkdir, readFile, readdir, stat, unlink, writeFile } from 'node:fs/promises';
import { isolatedStorage } from '../../../supabase/functions/tawod-opportunities/storage.mjs';

// Request/Response stand-in for the Storage service, backed by actual local files.
// Accept exactly one synthetic object. Never follow a supplied URL or filesystem path.
export async function disk(root) {
  const dir = root + '/objects/';
  await mkdir(dir, { mode: 0o700 });
  const bucket = 'tawod-applications';
  const file = (key) => {
    assert.match(key, /^(careers|suppliers|subcontractors)\/[a-f0-9-]{36}\/[a-f0-9-]{36}\.pdf$/);
    return dir + key.replaceAll('/', '_');
  };
  const inventory = async () =>
    Promise.all(
      (await readdir(dir)).map(async (name) => {
        const path = name.replaceAll('_', '/');
        return { path, created: (await stat(file(path))).birthtimeMs };
      }),
    );
  const removed = [];
  let interrupt = true;
  const storage = (_, origin) =>
    isolatedStorage({
      origin,
      versioning: 'DISABLED',
      inventory,
      async transport(req) {
        const url = new URL(req.url);
        assert.equal(url.origin, origin);
        assert.ok(url.pathname.startsWith('/storage/v1/object/'));
        const path = url.pathname.slice('/storage/v1/object/'.length);
        if (path === 'list/' + bucket) {
          const { prefix, search } = await req.json();
          const key = prefix + '/' + search;
          file(key);
          return Response.json(
            (await inventory()).filter((f) => f.path === key).map(() => ({ name: search })),
          );
        }
        if (req.method === 'DELETE') {
          assert.equal(path, bucket);
          const { prefixes } = await req.json();
          assert.equal(prefixes.length, 1);
          await unlink(file(prefixes[0]));
          removed.push(prefixes[0]);
          if (interrupt) {
            interrupt = false;
            throw Error('lost acknowledgement');
          }
        } else {
          assert.equal(req.method, 'POST');
          assert.ok(path.startsWith(bucket + '/'));
          assert.equal(req.headers.get('x-upsert'), 'false');
          await writeFile(file(path.slice(bucket.length + 1)), new Uint8Array(await req.arrayBuffer()), {
            flag: 'wx',
            mode: 0o600,
          });
        }
        return Response.json({});
      },
    });
  return { storage, removed, inventory, file };
}

// Outside the SQL snapshot. Re-read the file each time to exercise cold recovery.
// Synthetic rehearsal only. Real deployments need a separately protected immutable ledger.
export function ledger(root) {
  const path = root + '/events.jsonl';
  return {
    async fence(event) {
      await appendFile(path, JSON.stringify(event) + '\n', { flush: true, mode: 0o600 });
    },
    async check(db, inventory, tag) {
      const entries = (await readFile(path, 'utf8'))
        .trim()
        .split('\n')
        .map((line) => JSON.parse(line));
      const keys = new Set((await inventory()).map((f) => tag(f.path)));
      for (const e of entries) {
        const found = await db.query(
          `
          select 1 from public.tawod_opportunities where id=$1 and $2
          union all select 1 from opportunity_private.pool where application=$1 and $3
          union all select 1 from opportunity_private.retained where application=$1 and $2 and not $4
          union all select 1 from opportunity_private.consent where application=$1
            and ((purpose='current' and $2) or (purpose='future' and $3))
        `,
          [e.application, e.current, e.future, e.retained],
        );
        if (found.rows.length || e.fileTags.some((key) => keys.has(key))) throw Error('restore blocked');
      }
    },
  };
}

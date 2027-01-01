import assert from 'node:assert/strict';
import { randomUUID as uid } from 'node:crypto';
import { mkdir, readFile, rmdir, writeFile, unlink } from 'node:fs/promises';
import test from 'node:test';
import { cluster } from './cluster.mjs';
import { disk, ledger } from './fixtures.mjs';
import { form, lab } from '../lab.mjs';

test('PostgreSQL and private disk rehearsal', async (t) => {
  const native = await cluster();
  const { db, root, intake, worker } = native;
  t.after(() => db.close());
  const objects = await disk(root);
  const { state, call, api, tag, issue, people } = await lab(undefined, {
    ...native,
    storage: objects.storage,
    restore: ledger(root),
  });
  const select = async (sql, ...args) => (await db.query(sql, args)).rows;
  const ok = async (...args) => {
    const response = await call(...args);
    assert.equal(response.http, 200, JSON.stringify(response));
    return response;
  };
  const denied = async (connection, sql) =>
    assert.rejects(
      connection.transaction((tx) => tx.query(sql)),
      { code: '42501' },
    );
  const workerSQL = (sql, args = []) =>
    worker.transaction(async (tx) => {
      await tx.exec('set local role opportunity_worker');
      return tx.query(sql, args);
    });
  const recover = (target = db) => ledger(root).check(target, objects.inventory, tag);
  const requestId = uid(),
    second = uid(),
    phone = '0500000011';
  let reference, id, snapshot, paths, backup;
  await t.test(
    'separate logins cannot switch duties, grant approvals or edit the audit trail',
    async () => {
      assert.equal((await select('show listen_addresses'))[0].listen_addresses, '127.0.0.1');
      assert.equal((await select('select inet_server_port() is not null as local'))[0].local, true);
      await denied(intake, 'set role opportunity_worker');
      await denied(worker, 'set role opportunity_api');
      for (const conn of [intake, worker]) await denied(conn, 'set role fixture');
      await denied(intake, 'set local role opportunity_api; delete from public.tawod_opportunities');
      for (const sql of [
        'update opportunity_private.cases set approver=gen_random_uuid()',
        'update opportunity_private.cases set approved_until=now()',
        'select * from opportunity_private.staff_sessions',
        'delete from opportunity_private.audit',
        'truncate opportunity_private.pool',
      ])
        await assert.rejects(workerSQL(sql), { code: '42501' });
    },
  );
  await t.test(
    'four simultaneous retries create a single submission, consent pair and attachment set',
    async () => {
      const replies = await Promise.all(
        Array.from({ length: 4 }, () =>
          ok(form('suppliers', { requestId, phone, future: 'yes' }, ['one', 'two'])),
        ),
      );
      reference = replies[0].reference;
      assert.equal(new Set(replies.map((r) => r.reference)).size, 1);
      assert.equal((await select('select * from opportunity_private.consent')).length, 2);
      assert.equal((await objects.inventory()).length, 2);
      await ok(form('careers', { requestId: second, phone, future: 'yes' }, ['unrelated']));
      [snapshot] = await select('select * from public.tawod_opportunities where id=$1', requestId);
      paths = snapshot.files;
      backup = await readFile(objects.file(paths[0]));
      assert.ok(backup.includes('Synthetic content'));
    },
  );
  await t.test(
    'unapproved case cannot run, change state or remove even inactive future consent',
    async () => {
      const challenge = await ok({ action: 'start', right: 'erase', reference, phone });
      id = challenge.id;
      await ok({ action: 'verify', id, ticket: challenge.ticket, otp: state.messages.get(id) });
      await assert.rejects(api.execute(id));
      await assert.rejects(
        workerSQL("update opportunity_private.cases set state='running' where id=$1", [id]),
        { code: '42501' },
      );
      for (const table of ['pool', 'consent', 'retained']) {
        assert.equal((await workerSQL('delete from opportunity_private.' + table)).rowCount, 0);
      }
      assert.equal((await select('select * from opportunity_private.pool')).length, 2);
      assert.equal((await select('select * from opportunity_private.consent')).length, 4);
      assert.equal(objects.removed.length, 0);
    },
  );
  await t.test(
    'failed ledger write stops removal, lost storage reply leaves recovery blocked',
    async () => {
      const preview = await ok({ action: 'preview', id }, 'reviewer');
      const review = await ok({ action: 'review', id, digest: preview.digest }, 'reviewer');
      await ok({ action: 'approve', id, digest: review.digest, confirm: true }, 'owner');
      state.time += 91000;
      await mkdir(root + '/events.jsonl');
      await assert.rejects(api.execute(id), { code: 'EISDIR' });
      assert.equal(objects.removed.length, 0);
      await rmdir(root + '/events.jsonl');
      await assert.rejects(api.execute(id), /lost acknowledgement/);
      assert.deepEqual(objects.removed, [paths[0]]);
      assert.equal((await select('select * from opportunity_private.steps')).length, 0);
      await assert.rejects(recover(), /restore blocked/);
    },
  );
  await t.test(
    'concurrent workers reconcile the missing object once and preserve the other application',
    async () => {
      await Promise.all([api.execute(id), api.execute(id), api.execute(id)]);
      assert.deepEqual(objects.removed, paths);
      assert.equal((await select('select * from opportunity_private.steps')).length, 2);
      assert.deepEqual(await select('select id from public.tawod_opportunities'), [{ id: second }]);
      assert.deepEqual(await select('select application from opportunity_private.pool'), [
        { application: second },
      ]);
      assert.equal(
        (await select('select * from opportunity_private.consent where application=$1', second)).length,
        2,
      );
      assert.equal((await objects.inventory()).length, 1);
      assert.equal(
        (await select('select state from opportunity_private.cases where id=$1', id))[0].state,
        'copies',
      );
      assert.equal((await call({ action: 'close', id }, 'reviewer')).http, 403);
      await recover();
    },
  );
  await t.test('cold ledger rejects a restored SQL row or a file restored on its own', async () => {
    await assert.rejects(
      db.transaction(async (tx) => {
        await tx.query(
          'insert into public.tawod_opportunities select * from jsonb_populate_record(null::public.tawod_opportunities,$1::jsonb)',
          [JSON.stringify(snapshot)],
        );
        await recover(tx);
      }),
      /restore blocked/,
    );
    await writeFile(objects.file(paths[0]), backup, { flag: 'wx' });
    await assert.rejects(recover(), /restore blocked/);
    await unlink(objects.file(paths[0]));
    await recover();
  });
  await t.test(
    'concurrent expiry sweeps only queue one review, without removing files or records',
    async () => {
      state.time += 200 * 86400000;
      await Promise.all([api.sweep(), api.sweep(), api.sweep()]);
      assert.deepEqual(
        await select("select application from opportunity_private.cases where right_kind='expiry'"),
        [{ application: second }],
      );
      assert.deepEqual(await select('select inactive from opportunity_private.pool'), [
        { inactive: true },
      ]);
      assert.equal((await objects.inventory()).length, 1);
      assert.deepEqual(objects.removed, paths);
    },
  );
  await t.test(
    'an approved expiry cannot remove current consent, the application or its CV',
    async () => {
      const [{ id }] = await select(
        "select id from opportunity_private.cases where right_kind='expiry'",
      );
      const reviewer = await issue('reviewer'),
        owner = await issue('owner', people.owner);
      const preview = await ok({ action: 'preview', id }, reviewer);
      assert.deepEqual([preview.rows, preview.pool, preview.files], [0, 1, 0]);
      const review = await ok({ action: 'review', id, digest: preview.digest }, reviewer);
      await ok({ action: 'approve', id, digest: review.digest, confirm: true }, owner);
      await worker.transaction(async (tx) => {
        await tx.exec('set local role opportunity_worker');
        await tx.query("select set_config('opportunity.case_id',$1,true)", [id]);
        await tx.query("update opportunity_private.cases set state='running' where id=$1", [id]);
        assert.equal(
          (await tx.query("delete from opportunity_private.consent where purpose='current'")).rowCount,
          0,
        );
        assert.equal((await tx.query('delete from public.tawod_opportunities')).rowCount, 0);
      });
      await api.execute(id);
      assert.deepEqual(await select('select purpose from opportunity_private.consent'), [
        { purpose: 'current' },
      ]);
      assert.equal((await select('select * from opportunity_private.pool')).length, 0);
      assert.deepEqual(await select('select id from public.tawod_opportunities'), [{ id: second }]);
      assert.equal((await objects.inventory()).length, 1);
      await recover();
    },
  );
});

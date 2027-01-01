import assert from 'node:assert/strict';
import { randomUUID as uid } from 'node:crypto';
import { form, lab } from './lab.mjs';
import { asRole, denied } from '../helpers/supabase-postgres.mjs';
import { day } from '../../supabase/functions/tawod-opportunities/service.mjs';
const { db, api, state, storage, restore, issue, tokens, people, tag, call } = process.argv.includes('--native')
  ? await (await import('./native/cluster.mjs')).nativeLab()
  : await lab();
const q = async (sql, ...params) => (await db.query(sql, params)).rows;
const single = async (...args) => (await q(...args))[0];
const test = async (name, fn) => {
  await fn();
  console.log('PASS', name);
};
const ok = async (...args) => {
  const r = await call(...args);
  assert.equal(r.http, 200, JSON.stringify(r));
  return r;
};
const no = async (...args) => {
  const r = await call(...args);
  assert.ok([400, 401, 403, 404, 409, 429].includes(r.http), JSON.stringify(r));
};
const phone = '0500000000', requestId = uid(), other = uid(), third = uid();
let ref, caseId, opened, receipt, backup;
const start = (right, reference = ref, p = phone) => ok({ action: 'start', right, phone: p, reference });
const verify = ({ id, ticket }, otp = state.messages.get(id)) => ({ action: 'verify', id, ticket, otp });
const preview = (id = caseId) => ok({ action: 'preview', id }, 'reviewer');
async function review(id = caseId) {
  const { digest } = await preview(id);
  return ok({ action: 'review', id, digest }, 'reviewer');
}
async function approve(id = caseId) {
  const { digest } = await review(id);
  return ok({ action: 'approve', confirm: true, id, digest }, 'owner');
}
try {
  await test('01 | DB roles, RLS, direct storage access and service deletion', async () => {
    for (const role of ['anon', 'authenticated']) {
      for (
        const sql of [
          'select * from tawod_opportunities',
          'insert into tawod_opportunities default values',
          "update tawod_opportunities set status='review'",
          'delete from tawod_opportunities',
          'truncate tawod_opportunities',
          'select * from opportunity_private.cases',
          "select tawod_opportunity_limit('x',1)",
        ]
      ) await denied(db, role, null, sql);
      await denied(
        db,
        role,
        null,
        "insert into storage.objects(bucket_id,name) values('tawod-applications','x')",
      );
      assert.equal((await asRole(db, role, null, 'select * from storage.objects')).rows.length, 0);
    }
    await denied(db, 'service_role', null, 'delete from tawod_opportunities');
    await denied(db, 'service_role', null, 'select * from tawod_opportunities');
    await denied(db, 'service_role', null, "update tawod_opportunities set status='review'");
    await denied(db, 'service_role', null, 'select * from opportunity_private.consent');
    assert.equal(
      (await single(
        "select count(*)::int n from pg_tables where schemaname='opportunity_private' and not rowsecurity",
      )).n,
      0,
    );
  });
  await test('02 | notice, current consent, scanner, type, retries, identical phone across paths', async () => {
    await no(form('careers', { notice: 'opportunities-v1' }));
    await no(form('careers', { consent: '' }));
    await no(form('careers', {}, ['SIMULATED_UNSAFE']));
    await no(form('subcontractors', {}, ['not an image']));
    ref = (await ok(form('suppliers', { requestId, future: 'yes' }, ['a', 'b']))).reference;
    assert.equal((await ok(form('suppliers', { requestId, future: 'yes' }))).reference, ref);
    await ok(form('careers', { requestId: other, salary: '12345' }));
    await ok(form('subcontractors', { requestId: third }));
    assert.equal(state.files.size, 2);
    assert.equal((await q('select * from opportunity_private.pool')).length, 1);
    assert.equal((await q('select * from opportunity_private.consent')).length, 4);
  });
  await test('03 | roles, limited lists, tracking, cross-team read, write, file, export, MFA and expiry', async () => {
    const list = await ok({ action: 'list' }, 'hr');
    assert.equal(list.total, 1);
    assert.equal(list.rows[0].id, other);
    assert.ok(!/966500000000|internal_notes|salary|Synthetic Applicant/.test(JSON.stringify(list)));
    assert.equal((await ok({ action: 'detail', id: other }, 'hr')).details.salary, '12345');
    for (const action of ['file', 'update', 'detail', 'export', 'list']) {
      await no({ action, id: requestId, kind: 'suppliers', index: 0 }, 'hr');
    }
    await no({ action: 'list' }, 'shared-admin');
    await no({ action: 'detail', id: other }, await issue('hr', uid(), false));
    await no({ action: 'list' }, await issue('hr', uid(), true, -1));
    const cancelled = await issue('hr');
    await q(
      'update opportunity_private.staff_sessions set revoked_at=now() where token_hash=$1',
      tag(cancelled),
    );
    await no({ action: 'list' }, cancelled);
    await no({ action: 'list' }, 'hr', 'https://invalid.example');
    const r = await call({ action: 'track', phone, reference: ref });
    assert.deepEqual(Object.keys(r).sort(), ['http', 'status', 'updated']);
    await no({ action: 'track', phone: '0500000001', reference: ref });
    const limited = await ok({ action: 'export', kind: 'suppliers' }, 'procurement');
    assert.deepEqual(Object.keys(limited.rows[0]).sort(), ['city', 'kind', 'specialty', 'status']);
    receipt = (await ok({ action: 'file', id: requestId, index: 0 }, 'procurement')).url;
    assert.ok(storage.read(receipt));
  });
  await test('04 | generic receipt, OTP expiry, five attempts, rate limit, ticket isolation', async () => {
    const miss = await start('erase', 'TW-0000000000000000');
    assert.ok(!state.messages.has(miss.id));
    const challenge = await start('access');
    assert.deepEqual(Object.keys(miss), Object.keys(challenge));
    await no({ ...verify(challenge), ticket: miss.ticket });
    for (let i = 0; i < 5; i++) await no(verify(challenge, '000000'));
    await no(verify(challenge));
    const expired = await start('access');
    await no({ action: 'start', phone, reference: ref, right: 'copy' });
    state.time += 901000;
    await no(verify(expired));
    assert.ok(!storage.read(receipt));
  });
  await test('05 | separate optional withdrawal, two-person approval, no automatic deletion', async () => {
    const c = await start('future');
    await ok(verify(c));
    await no(verify(c));
    assert.ok((await single('select inactive from opportunity_private.pool')).inactive);
    await ok({ action: 'detail', id: requestId }, 'procurement');
    const before = await preview(c.id);
    assert.equal(before.files, 0);
    assert.equal(before.rows, 0);
    await assert.rejects(api.execute(c.id));
    await approve(c.id);
    await api.execute(c.id);
    assert.equal((await q('select * from opportunity_private.pool')).length, 0);
    assert.equal(state.files.size, 2);
    await ok({ action: 'detail', id: requestId }, 'procurement');
  });
  await test('06 | verified erasure blocks reads, approval and execution separated, holds invalidate approvals', async () => {
    const c = await start('erase');
    caseId = c.id;
    opened = state.time;
    await ok(verify(c));
    await no({ action: 'detail', id: requestId }, 'procurement');
    await no({ action: 'file', id: requestId, index: 1 }, 'procurement');
    const s = await review();
    const action = { action: 'approve', id: caseId, confirm: true, digest: s.digest };
    await no(action, 'reviewer');
    await no(action, await issue('owner'));
    await no({ ...action, confirm: false }, 'owner');
    await ok(action, 'owner');
    await assert.rejects(api.execute(caseId));
    const hold = {
      action: 'hold',
      id: caseId,
      proof: uid(),
      reason: 'statute',
      fields: ['files'],
      until: new Date(state.time + 100000),
    };
    await ok(hold, 'reviewer');
    await assert.rejects(api.execute(caseId));
    await no({ action: 'release', id: caseId, proof: uid() }, 'reviewer');
    state.time += 101000;
    await ok({ action: 'release', id: caseId, proof: uid() }, 'reviewer');
    await assert.rejects(api.execute(caseId));
    assert.equal(state.files.size, 2);
  });
  await test('07 | scope drift, path mismatch and stale authority', async () => {
    await approve();
    await q('update tawod_opportunities set version=version+1 where id=$1', requestId);
    await assert.rejects(api.execute(caseId));
    state.time += 901000;
    await approve();
    const original = (await single('select files from tawod_opportunities where id=$1', requestId)).files;
    await q(
      'update tawod_opportunities set files=$1 where id=$2',
      JSON.stringify(['careers/' + other + '/' + uid() + '.pdf']),
      requestId,
    );
    await assert.rejects(api.execute(caseId));
    await q('update tawod_opportunities set files=$1 where id=$2', JSON.stringify(original), requestId);
    state.time += 901000;
    await assert.rejects(api.execute(caseId));
    await approve();
    backup = await q('select * from tawod_opportunities');
  });
  await test('08 | partial storage failure, denied read, commit interruption, concurrent retries', async () => {
    state.denied = true;
    await assert.rejects(api.execute(caseId), /permission/);
    state.denied = false;
    state.failAt = [...state.files.keys()][1];
    await assert.rejects(api.execute(caseId), /storage unavailable/);
    assert.equal(state.files.size, 1);
    assert.equal((await q('select id from tawod_opportunities')).length, 3);
    state.failAt = null;
    state.failCommit = true;
    await assert.rejects(api.execute(caseId), /interrupted/);
    assert.equal(state.files.size, 0);
    assert.ok(await single('select 1 from tawod_opportunities where id=$1', requestId));
    await assert.rejects(restore.check(db), /restore blocked/);
    state.failCommit = false;
    await Promise.all([api.execute(caseId), api.execute(caseId)]);
    assert.equal(state.removed.length, 2);
    assert.deepEqual(
      (await q('select id from tawod_opportunities')).map((x) => x.id).sort(),
      [other, third].sort(),
    );
  });
  await test('09 | restore fence and closure require all downstream proofs', async () => {
    await assert.rejects(
      restore.check({ query: async (_, params) => ({ rows: backup.filter((x) => x.id === params[0]) }) }),
      /restore blocked/,
    );
    await restore.check(db);
    await no({ action: 'close', id: caseId }, 'reviewer');
    const pending = (await ok({ action: 'queue' }, 'reviewer')).receipts;
    assert.ok(pending.length >= 6);
    for (const r of pending) await ok({ action: 'receipt', id: r.id, proof: uid() }, 'reviewer');
    await ok({ action: 'close', id: caseId }, 'reviewer');
    assert.equal(
      (await single('select state from opportunity_private.cases where id=$1', caseId)).state,
      'complete',
    );
  });
  await test('10 | manual intake, proof, access and correction, bounded extensions', async () => {
    const reference =
      (await single('select reference from tawod_opportunities where id=$1', other)).reference;
    const { id } = await ok({
      action: 'manual',
      right: 'correct',
      channel: 'phone',
      opened: new Date(opened),
    }, 'reviewer');
    await ok({ id, action: 'manualVerify', proof: uid(), reference, phone }, 'reviewer');
    await ok({ id, action: 'subject' }, 'reviewer');
    await no({ id, action: 'extend', reason: 'pending_approval', proof: uid() }, 'reviewer');
    await ok({ id, action: 'extend', reason: 'multiple', proof: uid() }, 'reviewer');
    await no({ id, action: 'extend', reason: 'multiple', proof: uid() }, 'reviewer');
    await ok({ id, action: 'fulfil', key: 'city', value: 'Test City', proof: uid() }, 'reviewer');
    assert.equal((await ok({ action: 'detail', id: other }, 'hr')).city, 'Test City');
  });
  await test('11 | archive queues only, legacy consent, alerts, lifecycle, orphan inventory', async () => {
    await ok(
      { action: 'update', id: other, version: 2, status: 'archived', rating: 3, notes: 'Synthetic' },
      'hr',
    );
    await no({ action: 'detail', id: other }, 'hr');
    assert.ok(await single('select 1 from tawod_opportunities where id=$1', other));
    await q("update tawod_opportunities set consent_version='opportunities-v1' where id=$1", third);
    state.files.set('orphan', { created: state.time, path: 'orphan' });
    for (const n of [15, 23, 27, 31]) {
      state.time = opened + (n + 0.5) * day;
      const report = await api.sweep();
      assert.ok(report.alerts.some((x) => x.escalation === (n === 31 ? 'overdue' : String(n))));
      assert.equal(report.legacy, 1);
      assert.equal(report.orphans.length, 1);
    }
    state.time = opened + 91 * day;
    assert.ok((await api.sweep()).reviews.some((x) => x.paused));
    await no({ action: 'detail', id: third }, await issue('procurement'));
    assert.ok(state.files.has('orphan'));
  });
  await test('12 | audit minimisation, no plaintext OTP, contact, notes or attachment path', async () => {
    const logs = JSON.stringify(await q('select * from opportunity_private.audit'));
    assert.ok(!/966500000000|Synthetic|\.pdf|salary/.test(logs));
    assert.equal(
      (await q('select otp_tag from opportunity_private.cases where otp_tag is not null')).length,
      0,
    );
  });
  await test('13 | expiry is measured from consent and never auto-purges', async () => {
    const id = uid();
    await ok(form('careers', { requestId: id, phone: '0500000002', future: 'yes' }));
    const pool = await single('select * from opportunity_private.pool where application=$1', id);
    assert.ok(+pool.expires_at - state.time >= 181 * day && +pool.expires_at - state.time <= 184 * day);
    state.time = +pool.expires_at + 10;
    await api.sweep();
    await api.sweep();
    assert.equal(
      (await q("select id from opportunity_private.cases where application=$1 and right_kind='expiry'", id))
        .length,
      1,
    );
    assert.equal(
      (await single('select inactive from opportunity_private.pool where application=$1', id)).inactive,
      true,
    );
    assert.ok(await single('select id from tawod_opportunities where id=$1', id));
  });
  await test('14 | legacy row, isolation guards, no HTTP worker or environment override', async () => {
    await assert.rejects(lab('https://example.invalid'), /loopback/);
    await no({ action: 'execute', id: caseId }, await issue('owner', people.owner));
    const response = await api.handle(new Request('http://127.0.0.1:4173/worker'));
    assert.equal(response.status, 404);
    await db.transaction(async (t) => {
      await t.exec('set local role opportunity_worker');
      assert.equal((await t.query('delete from public.tawod_opportunities returning id')).rows.length, 0);
    });
    assert.ok(await single('select id from tawod_opportunities where id=$1', third));
  });
  await test('15 | restored old SQL snapshot stays quarantined until verified', async () => {
    const old = backup.find((x) => x.id === requestId);
    await assert.rejects(
      db.transaction(async (t) => {
        await t.query(
          'insert into public.tawod_opportunities select * from jsonb_populate_record(null::public.tawod_opportunities,$1::jsonb)',
          [JSON.stringify(old)],
        );
        await restore.check(t);
      }),
      /restore blocked/,
    );
    await restore.check(db);
  });
  await test('16 | statutory subset, independent re-approval after release, no general access', async () => {
    const reviewer = await issue('reviewer'), owner = await issue('owner', people.owner);
    const phone = '0500000003', a = uid();
    const { reference } = await ok(form('careers', { requestId: a, phone }, ['held']));
    const c = await start('erase', reference, phone), id = c.id;
    await ok(verify(c));
    await ok({
      action: 'hold',
      id,
      reason: 'proceeding',
      proof: uid(),
      fields: ['files'],
      until: new Date(state.time + 200000),
    }, reviewer);
    const p = await ok({ action: 'preview', id }, reviewer);
    assert.equal(p.files, 0);
    await no({ action: 'review', id, digest: p.digest }, reviewer);
    const reviewed = await ok({ action: 'review', id, digest: p.digest, partial: true }, reviewer);
    await no({ action: 'approve', id, digest: reviewed.digest, confirm: true }, owner);
    await ok({ action: 'approve', id, digest: reviewed.digest, confirm: true, partial: true }, owner);
    state.time += 91000;
    await api.execute(id);
    const vault = await single('select * from opportunity_private.retained where application=$1', a);
    assert.deepEqual(vault.payload, {});
    assert.equal(vault.paths.length, 1);
    assert.ok(state.files.has(vault.paths[0]));
    assert.equal(await single('select 1 from tawod_opportunities where id=$1', a), undefined);
    await denied(db, 'service_role', null, 'select * from opportunity_private.retained');
    await no({ action: 'close', id }, reviewer);
    state.time += 110000;
    await ok({ action: 'release', id, proof: uid() }, reviewer);
    await assert.rejects(api.execute(id));
    const next = await ok({ action: 'preview', id }, reviewer);
    assert.equal(next.files, 1);
    const reviewed2 = await ok({ action: 'review', id, digest: next.digest }, reviewer);
    await ok({ action: 'approve', id, digest: reviewed2.digest, confirm: true }, owner);
    await api.execute(id);
    assert.equal(state.files.has(vault.paths[0]), false);
    assert.equal(
      await single('select 1 from opportunity_private.retained where application=$1', a),
      undefined,
    );
  });
  await test('17 | unnecessary future contact, expired OTP review and no automatic contact', async () => {
    const reviewer = await issue('reviewer');
    const p = '0500000004';
    const r = await ok(form('careers', { phone: p }));
    const c = await start('future', r.reference, p);
    await ok(verify(c));
    await no({ id: c.id, action: 'confirmAbsent' }, reviewer);
    await ok({ id: c.id, action: 'confirmAbsent', proof: uid() }, reviewer);
    assert.equal((await ok({ id: c.id, action: 'caseStatus', ticket: c.ticket })).state, 'complete');
    const unknown = await start('erase', 'TW-AAAAAAAAAAAAAAAA', p);
    await no({ id: unknown.id, action: 'deny', reason: 'unverified' }, reviewer);
    await ok({ id: unknown.id, action: 'deny', reason: 'unverified', proof: uid() }, reviewer);
    assert.equal(
      (await ok({ id: unknown.id, action: 'caseStatus', ticket: unknown.ticket })).state,
      'denied',
    );
    assert.equal(state.messages.has(unknown.id), false);
    const queue = await ok({ action: 'queue' }, reviewer);
    assert.ok(queue.rows.some((row) => row.alert === 'overdue'));
    assert.equal((await ok({ action: 'queue', offset: 100 }, reviewer)).rows.length, 0);
  });
} finally {
  await db.close();
}

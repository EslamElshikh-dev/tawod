import { randomUUID as uid } from 'node:crypto';
import { field, mobile, uuid } from './intake.mjs';
import { check, date, day, equal, scopedPath } from './service.mjs';

const destructive = ['erase', 'withdraw', 'future', 'expiry', 'closure'];
const current = (k) => ['erase', 'withdraw', 'closure'].includes(k);
const future = (k) => ['erase', 'future', 'expiry'].includes(k);
async function locked({ one }, id) {
  check(uuid.test(id));
  const c = await one('select * from cases where id=$1 for update', id);
  check(c);
  if (c.application) await one('select pg_advisory_xact_lock(hashtext($1))', c.application);
  return c;
}
async function scope({ one, all, tag }, c) {
  check(c.application && destructive.includes(c.right_kind));
  const a = c.application;
  const row = current(c.right_kind)
    ? await one(
      'select t.*,l.frozen,l.closed_at from tawod_opportunities t join lifecycle l on t.id=l.application where t.id=$1',
      a,
    )
    : null;
  const pool = future(c.right_kind) ? await one('select * from pool where application=$1', a) : null;
  const retained = await one(
    'select case_id,evidence,fields,paths,sealed_at from retained where application=$1',
    a,
  );
  check(!retained || retained.case_id === c.id);
  check((row || pool || retained) && (!row || row.frozen) && (!pool || pool.inactive), 409, 'scope');
  const hold = await one('select * from holds where application=$1', a);
  const originals = row?.files ?? retained?.paths ?? [];
  const paths = originals.map((p) => scopedPath(row ?? { kind: p.split('/')[0], id: a }, p));
  check(new Set(paths).size === paths.length);
  for (const p of paths) {
    check(!await one('select 1 from tawod_opportunities where id<>$1 and files ? $2', a, p));
  }
  const receipts = await all('select id from receipts where application=$1 order by id', a);
  const digest = tag(
    JSON.stringify(['isolated-v2', c.id, c.right_kind, a, row, pool, receipts, hold, retained]),
  );
  const removable = hold?.fields.includes('files') ? [] : paths;
  return {
    digest,
    row,
    paths: removable,
    hold,
    pool,
    retained,
    summary: {
      digest,
      rows: Number(!!row),
      pool: Number(!!pool),
      files: removable.length,
      copies: receipts.length,
      held: !!hold,
      kept: hold?.fields ?? [],
      sealed: !!retained,
    },
  };
}
export async function privacy(ctx, actor, b, stop) {
  const { one, all, audit, now, owner } = ctx;
  const me = actor.principal, review = actor.duty === 'reviewer';
  if (b.action === 'queue') {
    const rows = await all(
      `select id,right_kind,state,opened,due,channel,extended,reason,
      approved_until,case when due<=$1 then 'overdue' when opened<=$2 then '27' when opened<=$3 then '23'
      when opened<=$4 then '15' else null end as alert,
      exists(select from holds h where h.application=c.application) held
      from cases c where completed_at is null order by due,id limit 100 offset $5`,
      date(now),
      date(now, -27),
      date(now, -23),
      date(now, -15),
      Math.max(0, Math.trunc(Number(b.offset) || 0)),
    );
    const receipts = review
      ? await all(
        'select id,category,expires_at from receipts where verified_at is null order by expires_at limit 100',
      )
      : [];
    const reviews = review
      ? await all(
        'select application,next_review,review_until from lifecycle where not frozen and next_review<=$1 order by next_review limit 100',
        date(now),
      )
      : [];
    return { rows, receipts, reviews, role: actor.duty };
  }
  if (b.action === 'renew') {
    check(review && uuid.test(b.id) && uuid.test(b.proof));
    const saved = await one(
      `update lifecycle set review_owner=$2,basis=$3,next_review=$4,review_until=$5
      where application=$1 and not frozen and next_review<=$6 returning application`,
      b.id,
      me,
      b.proof,
      date(now, 30),
      date(now, 90),
      date(now),
    );
    check(saved);
    await audit(null, me, 'review-renewed');
    return { saved: true };
  }
  if (b.action === 'manual') {
    check(
      review && ['phone', 'email'].includes(b.channel) &&
        ['access', 'copy', 'correct', 'erase', 'withdraw', 'future'].includes(b.right),
    );
    const id = uid(), opened = Date.parse(b.opened);
    check(Number.isFinite(opened) && opened <= now, 400, 'invalid');
    await all(
      "insert into cases(id,right_kind,channel,state,opened,due) values($1,$2,$3,'manual',$4,$5)",
      id,
      b.right,
      b.channel,
      date(opened),
      date(opened, 30),
    );
    await audit(id, me, 'manual-intake');
    return { id };
  }
  if (b.action === 'receipt') {
    check(review && uuid.test(b.id) && uuid.test(b.proof));
    check(
      await one(
        'update receipts set verified_at=$2,proof=$3,actor=$4 where id=$1 and verified_at is null returning id',
        b.id,
        date(now),
        b.proof,
        me,
      ),
    );
    await audit(null, me, 'receipt-verified');
    return { saved: true };
  }
  const c = await locked(ctx, b.id), a = c.application;
  check(!c.completed_at);
  const done = async (event) => {
    await audit(c.id, me, event);
    return { saved: true };
  };
  if (b.action === 'manualVerify') {
    check(review && ['manual', 'challenge'].includes(c.state) && uuid.test(b.proof));
    const row = await one(
      'select id from tawod_opportunities where reference=$1 and phone=$2',
      field(b.reference, 24),
      mobile(b.phone),
    );
    check(row && (!a || row.id === a));
    await all(
      "update cases set application=$2,state='verified',otp_tag=null,verification_proof=$3 where id=$1",
      c.id,
      row.id,
      b.proof,
    );
    await stop(all, { ...c, application: row.id }, now);
    return done('manual-verification');
  }
  if (b.action === 'extend') {
    check(
      review && !c.extended && ['multiple', 'exceptional'].includes(b.reason) && uuid.test(b.proof) &&
        now < +c.due,
    );
    await all(
      "update cases set extended=$2,notified_at=$3,extension_proof=$4,due=due+interval '30 days' where id=$1",
      c.id,
      b.reason,
      date(now),
      b.proof,
    );
    return done('extension-notice-confirmed');
  }
  if (b.action === 'deny') {
    check(
      review && ['challenge', 'manual', 'verified'].includes(c.state) && uuid.test(b.proof) &&
        ['unverified', 'repetitive', 'disproportionate'].includes(b.reason) &&
        (!destructive.includes(c.right_kind) ||
          (b.reason === 'unverified' && ['manual', 'challenge'].includes(c.state))),
    );
    await all(
      "update cases set state='denied',reason=$2,completed_at=$3,decision_proof=$4 where id=$1",
      c.id,
      b.reason,
      date(now),
      b.proof,
    );
    return done('reasoned-decision');
  }
  check(a && !['manual', 'challenge'].includes(c.state));
  if (b.action === 'confirmAbsent') {
    check(review && c.right_kind === 'future' && c.state === 'verified' && uuid.test(b.proof));
    check(!await one('select 1 from pool where application=$1', a));
    await all(
      "update cases set state='complete',completed_at=$2,application=null,decision_proof=$3 where id=$1",
      c.id,
      date(now),
      b.proof,
    );
    return done('no-future-record');
  }
  if (b.action === 'fulfil') {
    check(
      review && ['copy', 'access', 'correct'].includes(c.right_kind) && c.state === 'verified' &&
        uuid.test(b.proof),
    );
    if (c.right_kind === 'correct') {
      check(['name', 'city', 'specialty'].includes(b.key));
      const value = field(b.value, b.key === 'city' ? 70 : 110, 2);
      check(
        await one(
          `update tawod_opportunities set ${b.key}=$2,updated_at=$3,version=version+1 where id=$1
        and exists(select from lifecycle where application=$1 and not frozen) returning id`,
          a,
          value,
          date(now),
        ),
      );
      if (b.key !== 'name') {
        await all(`update pool set ${b.key}=$2 where application=$1 and not inactive`, a, value);
      }
    }
    await all(
      "update cases set state='complete',completed_at=$2,decision_proof=$3 where id=$1",
      c.id,
      date(now),
      b.proof,
    );
    return done('delivery-confirmed');
  }
  if (b.action === 'subject') {
    check(review && ['access', 'correct', 'copy'].includes(c.right_kind) && c.state === 'verified');
    const data = await one(
      `select name,phone,city,specialty,years,details,status,created_at,jsonb_array_length(files) attachments
      from tawod_opportunities t join lifecycle l on t.id=l.application where t.id=$1 and not frozen`,
      a,
    );
    check(data);
    await audit(c.id, me, 'subject-review');
    return { data };
  }
  if (['hold', 'release'].includes(b.action)) {
    check(review && uuid.test(b.proof) && c.state !== 'copies');
    if (b.action === 'hold') {
      check(current(c.right_kind) && c.state !== 'retained');
      const until = Date.parse(b.until);
      check(
        until > now && ['statute', 'proceeding'].includes(b.reason) && Array.isArray(b.fields) &&
          b.fields.length && b.fields.every((f) => ['identity', 'files', 'review', 'pool'].includes(f)) &&
          (!b.fields.includes('pool') || future(c.right_kind)),
      );
      await all(
        'insert into holds values($1,$2,$3,$4,$5,$6,$7)',
        a,
        b.reason,
        b.proof,
        b.fields,
        me,
        date(until),
        date(Math.min(until, now + 30 * day)),
      );
      await all('update lifecycle set frozen=true where application=$1', a);
    } else {
      check(
        await one(
          'delete from holds where application=$1 and until_at<=$2 returning application',
          a,
          date(now),
        ),
      );
    }
    await all(
      "update cases set state='verified',approver=null,scope_hash=null where application=$1 and state in ('approved','reviewed','running','retained')",
      a,
    );
    return done(b.action);
  }
  if (b.action === 'close') {
    check(
      review && c.state === 'copies' &&
        !await one('select 1 from receipts where application=$1 and verified_at is null', a),
    );
    await all(
      "update cases set state='complete',completed_at=$2,application=null,scope_hash=null where id=$1",
      c.id,
      date(now),
    );
    return done('copies-confirmed');
  }
  const s = await scope(ctx, c);
  if (b.action === 'preview') return s.summary;
  check(
    (!s.hold || b.partial === true && s.row && !s.retained) && equal(s.digest, b.digest),
    409,
    'changed',
  );
  if (b.action === 'review') {
    check(
      review &&
        (['verified', 'reviewed'].includes(c.state) ||
          (['approved', 'running'].includes(c.state) && +c.approved_until <= now)),
    );
    // Receipts are a checklist, never an assertion that a copy was removed.
    for (const k of ['backup', 'recipient', 'logs', 'inbox']) {
      await all(
        `insert into receipts(id,application,category,expires_at)
       select $1,$2,$3,$4 where not exists(select from receipts where application=$2 and category=$3 and verified_at is null)`,
        uid(),
        a,
        k,
        c.due,
      );
    }
    const updated = await scope(ctx, c);
    await all(
      "update cases set state='reviewed',reviewer=$2,row_version=$3,scope_hash=$4,approver=null where id=$1",
      c.id,
      me,
      s.row?.version ?? null,
      updated.digest,
    );
    await done('reviewed');
    return updated.summary;
  }
  check(
    b.action === 'approve' && !review && me === owner && c.reviewer !== me && c.state === 'reviewed' &&
      b.confirm === true && equal(c.scope_hash, s.digest),
  );
  await all(
    "update cases set state='approved',approver=$2,approved_until=$3 where id=$1",
    c.id,
    me,
    new Date(now + 900000),
  );
  return done('independent-approval');
}
// No HTTP route. Each verified step commits separately so retries reconcile uncertain deletes.
export async function runWorker(id, tx) {
  for (let i = 0; i < 5; i++) {
    const finished = await tx(async (ctx) => {
      const { one, all, now, storage, restore, owner, tag, audit } = ctx;
      const c = await locked(ctx, id);
      if (['copies', 'complete'].includes(c.state)) return true;
      check(
        ['approved', 'running'].includes(c.state) && c.approver === owner && c.reviewer !== owner &&
          +c.approved_until > now,
      );
      const s = await scope(ctx, c);
      check(equal(s.digest, c.scope_hash) && (!s.row || now >= +s.row.closed_at + 90000));
      await one("select set_config('opportunity.case_id',$1,true)", id);
      await all("update cases set state='running' where id=$1", id);
      const a = c.application;
      // A restore must be blocked even if the first removal succeeds and the SQL commit fails.
      // The independent ledger must tolerate retries of the same scope.
      await restore.fence({
        application: a,
        current: current(c.right_kind),
        future: future(c.right_kind),
        id,
        retained: !!s.hold,
        fileTags: s.paths.map(tag),
      });
      for (const key of s.paths) {
        const fileTag = tag(key);
        if (await one('select 1 from steps where case_id=$1 and file_tag=$2', id, fileTag)) continue;
        if (await storage.exists(key)) await storage.remove(key);
        check(await storage.exists(key) === false);
        await all('insert into steps values($1,$2,$3)', id, fileTag, date(now));
        await audit(id, c.approver, 'object-confirmed');
        return false;
      }
      for (const key of s.paths) check(await storage.exists(key) === false);
      if (s.hold) {
        // A second, explicitly scoped approval is mandatory after release.
        const fields = s.hold.fields;
        const kept = {};
        if (fields.includes('identity')) {
          kept.identity = await one('select name,phone from tawod_opportunities where id=$1', a);
        }
        if (fields.includes('review')) {
          kept.review = await one(
            'select rating,internal_notes,status from tawod_opportunities where id=$1',
            a,
          );
        }
        if (fields.includes('pool') && s.pool) kept.pool = s.pool;
        await all(
          'insert into retained values($1,$2,$3,$4,$5,$6,$7)',
          a,
          id,
          s.hold.evidence,
          fields,
          JSON.stringify(kept),
          JSON.stringify(fields.includes('files') ? s.row.files : []),
          date(now),
        );
      } else if (s.retained) {
        check(
          await one(
            'delete from retained where application=$1 and case_id=$2 returning application',
            a,
            id,
          ),
        );
      }
      if (s.row) {
        check(
          await one(
            'delete from tawod_opportunities where id=$1 and version=$2 returning id',
            a,
            c.row_version,
          ),
        );
        await all("delete from consent where application=$1 and purpose='current'", a);
      }
      if (s.pool) {
        check(await one('delete from pool where application=$1 returning application', a));
        await all("delete from consent where application=$1 and purpose='future'", a);
      }
      check(!await one(
        `select 1 from consent where application=$1 and
        ((purpose='current' and $2) or (purpose='future' and $3))`,
        a, !!s.row, !!s.pool,
      ));
      await all('update cases set state=$2 where id=$1', id, s.hold ? 'retained' : 'copies');
      await audit(id, c.approver, 'primary-confirmed');
      return true;
    });
    if (finished) return { done: true };
  }
  check(false);
}
export async function sweep({ one, all, now, storage, tag }) {
  const at = date(now);
  await one('select pg_advisory_xact_lock(110, 1)');
  await all('delete from limits where start_at<=$1', date(now, -1));
  await all('update cases set otp_tag=null where otp_until<=$1 and otp_tag is not null', at);
  await all('update pool set inactive=true where expires_at<=$1', at);
  await all(
    `insert into cases(id,application,right_kind,state,channel,opened,due)
    select gen_random_uuid(),p.application,'expiry','verified','scheduled',$1,$2 from pool p
    where inactive and not exists(select from cases c where c.application=p.application and c.right_kind in ('erase','future','expiry') and completed_at is null and state not in ('challenge','manual'))`,
    at,
    date(now, 30),
  );
  const alerts = await all(
    `select id,case when due<=$1 then 'overdue' when opened<=$2 then '27' when opened<=$3 then '23' else '15' end as escalation
    from cases where completed_at is null and opened<=$4`,
    at,
    date(now, -27),
    date(now, -23),
    date(now, -15),
  );
  const legacy = await one(
    "select count(*)::int n from tawod_opportunities where consent_version='opportunities-v1'",
  );
  const reviews = await all(
    'select application,review_until<=$1 paused from lifecycle where next_review<=$1 and not frozen',
    at,
  );
  const receipts = await all('select id from receipts where expires_at<=$1 and verified_at is null', at);
  const holds = await all('select application from holds where review_at<=$1', at);
  const evidence = await all("select id from cases where completed_at+interval '12 months'<=$1", at);
  const orphans = [];
  for (const f of await storage.inventory()) {
    if (
      f.created + day <= now &&
      !await one(
        'select 1 from tawod_opportunities where files ? $1 union all select 1 from retained where paths ? $1',
        f.path,
      )
    ) orphans.push(tag(f.path));
  }
  return { alerts, legacy: legacy.n, reviews, receipts, holds, orphans, evidence };
}

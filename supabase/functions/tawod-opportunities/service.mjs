// One database transaction per decision. The request never chooses the DB role.
import { createHmac, randomInt, randomUUID as uid, timingSafeEqual } from 'node:crypto';
import { fail, Fault, field, kinds, mobile, statuses, submit, uuid } from './intake.mjs';
import { privacy, runWorker, sweep } from './workflow.mjs';

export const day = 86400000;
export const check = (ok, code = 403, why = 'forbidden') => {
  if (!ok) fail(code, why);
};
export const date = (now, days = 0) => new Date(now + days * day);
export const equal = (a, b) =>
  Boolean(a && b && a.length === b.length && timingSafeEqual(Buffer.from(a), Buffer.from(b)));
export function scopedPath(row, key) {
  check(
    typeof key === 'string' && kinds.includes(row.kind) && key.startsWith(row.kind + '/' + row.id + '/'),
  );
  const tail = key.split('/').slice(2).join('/');
  check(uuid.test(tail.split('.')[0]) && /^[a-f0-9-]{36}\.(pdf|webp|png|jpg)$/.test(tail));
  return key;
}
export function sandbox(
  { database, workerDatabase, storage, clock = Date.now, pepper, owner, origin, sms, scanner, restore },
) {
  check(/^http:\/\/127\.0\.0\.1:\d+$/.test(origin) && uuid.test(owner) && pepper?.length >= 32);
  check(storage?.isolated === true && database?.isolated === true && sms?.isolated === true);
  check(workerDatabase?.isolated === true && workerDatabase !== database);
  check(typeof scanner === 'function' && typeof restore?.fence === 'function');
  const tag = (s) => createHmac('sha256', pepper).update(s).digest('hex');
  const transaction = (worker, fn) =>
    (worker ? workerDatabase : database).transaction(async (db) => {
      await db.exec(worker ? 'set local role opportunity_worker' : 'set local role opportunity_api');
      await db.exec('set local search_path = pg_catalog,opportunity_private,public');
      const all = async (sql, ...params) => (await db.query(sql, params)).rows;
      const one = async (...args) => (await all(...args))[0];
      const now = clock();
      const audit = (id, actor, event) =>
        all(
          'insert into audit(case_id,actor,event,occurred) values($1,$2,$3,$4)',
          id,
          actor,
          event,
          date(now),
        );
      return fn({ all, one, now, tag, owner, audit, storage, restore });
    });
  const tx = (fn) => transaction(false, fn);
  async function limit(key, max) {
    const r = await tx(({ one, now }) =>
      one(
        `insert into limits as l values($1,$2,1) on conflict(tag)
      do update set hits=case when l.start_at<=$3 then 1 else l.hits+1 end,
      start_at=case when l.start_at<=$3 then $2 else l.start_at end returning hits`,
        tag('rate:' + key),
        date(now),
        new Date(now - 900000),
      )
    );
    check(r.hits <= max, 429, 'busy');
  }
  async function apply(form) {
    const r = await submit(form);
    await limit('submit:' + r.kind + r.phone, 5);
    return tx(async ({ one, all, now }) => {
      await one('select pg_advisory_xact_lock(hashtext($1))', r.id);
      const prev = await one(
        'select reference from tawod_opportunities where id=$1 and phone=$2 and kind=$3',
        r.id,
        r.phone,
        r.kind,
      );
      if (prev) return prev;
      const files = [];
      for (const f of r.attachments) {
        check(await scanner(f.bytes, f.type) === true, 400, 'file');
        files.push(scopedPath(r, f.path));
      }
      const reference = 'TW-' + uid().replaceAll('-', '').slice(-16).toUpperCase();
      const saved = await one(
        `insert into tawod_opportunities
        (id,kind,name,phone,city,specialty,years,details,language,files,reference,consent_version,created_at,updated_at)
        values($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,'opportunities-v2',$12,$12)
        on conflict do nothing returning reference`,
        r.id,
        r.kind,
        r.name,
        r.phone,
        r.city,
        r.specialty,
        r.years,
        JSON.stringify(r.details),
        r.language,
        JSON.stringify(files),
        reference,
        date(now),
      );
      check(saved, 409, 'duplicate');
      await all(
        "insert into lifecycle(application,next_review,review_until,scan) values($1,$2,$3,'clean')",
        r.id,
        date(now, 30),
        date(now, 90),
      );
      for (const purpose of r.future ? ['current', 'future'] : ['current']) {
        await all(
          "insert into consent values($1,$2,'opportunities-v2',$3,'portal',$4,null)",
          r.id,
          purpose,
          r.language,
          date(now),
        );
      }
      if (r.future) {
        await all(
          `insert into pool(application,ref_tag,phone,city,specialty,expires_at)
        values($1,$2,$3,$4,$5,$6::timestamptz + interval '6 months')`,
          r.id,
          tag(reference),
          r.phone,
          r.city,
          r.specialty,
          date(now),
        );
      }
      // Uncertain uploads stay quarantined. Only the report job inventories unreferenced files.
      for (const f of r.attachments) await storage.put(f);
      return saved;
    });
  }
  async function start(b) {
    const phone = mobile(b.phone), ref = field(b.reference, 24).toUpperCase(), kind = b.right;
    check(['access', 'copy', 'correct', 'erase', 'withdraw', 'future'].includes(kind), 400, 'invalid');
    check(/^TW-[A-F0-9]{16}$/.test(ref), 400, 'invalid');
    await limit('challenge:' + phone, 3);
    const id = uid(), otp = String(randomInt(100000, 1000000)), ticket = uid();
    const matched = await tx(async ({ one, all, now }) => {
      const row = await one(
        'select id from tawod_opportunities where phone=$1 and reference=$2',
        phone,
        ref,
      );
      const pool = await one('select application from pool where phone=$1 and ref_tag=$2', phone, tag(ref));
      const application = row?.id ?? pool?.application ?? null;
      await all(
        `insert into cases(id,application,right_kind,channel,state,opened,due,otp_tag,otp_until,ticket_tag)
        values($1,$2,$3,'portal','challenge',$4,$5,$6,$7,$8)`,
        id,
        application,
        kind,
        date(now),
        date(now, 30),
        tag(id + kind + otp),
        new Date(now + 300000),
        tag(ticket),
      );
      return Boolean(application);
    });
    await sms.queue({ id, phone: matched ? phone : null, otp: matched ? otp : null });
    return { id, ticket };
  }
  async function publicCase(b) {
    check(uuid.test(b.id) && uuid.test(b.ticket));
    return tx(async ({ one, all, now, audit }) => {
      const c = await one('select * from cases where id=$1 for update', b.id);
      check(c && equal(c.ticket_tag, tag(b.ticket)));
      if (b.action === 'caseStatus') {
        return { state: c.state, due: c.due, reason: c.state === 'denied' ? c.reason : null };
      }
      check(c.state === 'challenge' && +c.otp_until > now && c.attempts < 5);
      if (!c.application || !equal(c.otp_tag, tag(c.id + c.right_kind + field(b.otp, 6)))) {
        await all('update cases set attempts=attempts+1 where id=$1', c.id);
        return { error: 'invalid' };
      }
      await all("update cases set state='verified',otp_tag=null,otp_until=null where id=$1", c.id);
      await stopProcessing(all, c, now);
      await audit(c.id, null, 'verified');
      return { state: 'verified', due: c.due };
    });
  }
  async function dispatch(b, token) {
    if (b.action === 'start') return start(b);
    if (['verify', 'caseStatus'].includes(b.action)) return publicCase(b);
    if (b.action === 'track') {
      const ref = field(b.reference, 24).toUpperCase();
      const r = await tx(({ one, now }) =>
        one(
          `select status,updated_at from tawod_opportunities t join lifecycle l on t.id=l.application
       where reference=$1 and phone=$2 and not frozen and review_until>$3`,
          ref,
          mobile(b.phone),
          date(now),
        )
      );
      check(r, 404, 'missing');
      return { status: r.status, updated: r.updated_at.toISOString().slice(0, 10) };
    }
    check(typeof token === 'string' && token.length >= 32, 401, 'unauthorized');
    return tx(async (ctx) => {
      const actor = await ctx.one(
        `select principal,duty,mfa_until from staff_sessions
        where token_hash=$1 and revoked_at is null and expires_at>$2`,
        tag(token),
        date(ctx.now),
      );
      check(actor, 401, 'unauthorized');
      if (!['badge', 'list'].includes(b.action)) check(+actor.mfa_until > ctx.now);
      if (['reviewer', 'owner'].includes(actor.duty)) return privacy(ctx, actor, b, stopProcessing);
      return staff(ctx, actor, b);
    });
  }
  async function handle(req, client = 'shared') {
    const headers = {
      'Cache-Control': 'no-store',
      'X-Content-Type-Options': 'nosniff',
      'Referrer-Policy': 'no-referrer',
    };
    const json = (body, status = 200) => Response.json(body, { status, headers });
    try {
      check(req.headers.get('origin') === origin && new URL(req.url).origin === origin);
      check(req.method === 'POST', 405);
      const type = req.headers.get('content-type') || '', upload = type.startsWith('multipart/form-data');
      check(upload || type.startsWith('application/json'), 415);
      const size = Number(req.headers.get('content-length'));
      check(Number.isInteger(size) && size > 0 && size <= (upload ? 6400000 : 16000), 413, 'file');
      await limit('ip:' + client, 90);
      if (upload) return json(await apply(await req.formData()));
      const b = await req.json();
      check(b && typeof b.action === 'string', 400, 'invalid');
      const result = await dispatch(b, req.headers.get('authorization')?.match(/^Bearer (.+)$/)?.[1]);
      return json(result, result.error ? 400 : 200);
    } catch (e) {
      if (e instanceof Fault) return json({ error: e.message }, e.status);
      return json({ error: 'unavailable' }, 503);
    }
  }
  return { handle, sweep: () => tx(sweep), execute: (id) => runWorker(id, (fn) => transaction(true, fn)) };
}
async function stopProcessing(all, c, now) {
  await all('select pg_advisory_xact_lock(hashtext($1))', c.application);
  if (['withdraw', 'erase', 'closure'].includes(c.right_kind)) {
    await all(
      'update lifecycle set frozen=true,closed_at=coalesce(closed_at,$2) where application=$1',
      c.application,
      date(now),
    );
    await all(
      "update consent set withdrawn_at=$2 where application=$1 and purpose='current' and withdrawn_at is null",
      c.application,
      date(now),
    );
  }
  if (['future', 'erase', 'expiry'].includes(c.right_kind)) {
    await all('update pool set inactive=true where application=$1', c.application);
    await all(
      "update consent set withdrawn_at=$2 where application=$1 and purpose='future' and withdrawn_at is null",
      c.application,
      date(now),
    );
  }
}
async function staff({ one, all, now, storage, audit }, actor, b) {
  const scope = actor.duty === 'hr' ? ['careers'] : ['suppliers', 'subcontractors'];
  const active = `from tawod_opportunities t join lifecycle l on l.application=t.id
    where not frozen and review_until>$1 and scan='clean' and kind=any($2::text[])`;
  const args = [date(now), scope];
  if (b.action === 'badge') {
    return one('select count(*)::int count ' + active + " and status='new'", ...args);
  }
  if (['list', 'export'].includes(b.action)) {
    if (b.kind) check(scope.includes(b.kind));
    const filters = active + ` and ($3='' or kind=$3) and ($4='' or status=$4)
      and position(lower($5) in lower(city))>0 and position(lower($6) in lower(specialty))>0
      and ($7::int=0 or years>=$7) and position(lower($8) in lower(concat_ws(' ',name,reference,phone,specialty,details->>'contact')))>0`;
    const params = [
      ...args,
      ...['kind', 'status', 'city', 'specialty'].map((k) => field(b[k], 110)),
      Number(b.years) || 0,
      field(b.search, 110),
    ];
    const cols = 'id,kind,city,specialty,reference,status,created_at';
    const rows = await all(
      `select ${cols},jsonb_array_length(files) file_count ${filters} order by created_at desc,id limit 50 offset $9`,
      ...params,
      Math.max(0, Math.trunc(Number(b.offset) || 0)),
    );
    if (b.action === 'export') {
      // A live view is a single page. Do not allow an unbounded bulk extraction.
      check(rows.length <= 50);
      for (const row of rows) {
        await all(
          "insert into receipts(id,application,category,expires_at,actor) values($1,$2,'export',$3,$4)",
          uid(),
          row.id,
          date(now, 1),
          actor.principal,
        );
      }
      await audit(null, actor.principal, 'limited-view');
      return {
        rows: rows.map(({ kind, city, specialty, status }) => ({ kind, city, specialty, status })),
        expires: date(now, 1),
      };
    }
    const totals = await all(
      "select kind,count(*)::int total,count(*) filter(where status='new')::int fresh " + active +
        ' group by kind',
      ...args,
    );
    return { rows, totals, total: (await one('select count(*)::int n ' + filters, ...params)).n };
  }
  check(uuid.test(b.id));
  await one('select pg_advisory_xact_lock(hashtext($1))', b.id);
  const row = await one('select t.* ' + active + ' and id=$3 for update', ...args, b.id);
  check(row);
  if (b.action === 'detail') {
    await audit(null, actor.principal, 'detail');
    return { ...row, files: row.files.map((f) => f.split('.').pop()) };
  }
  if (b.action === 'file') {
    check(Number.isInteger(b.index));
    const path = scopedPath(row, row.files[b.index]);
    const url = await storage.sign(path, 90);
    await all(
      "insert into receipts(id,application,category,expires_at,actor) values($1,$2,'file',$3,$4)",
      uid(),
      row.id,
      date(now, 1),
      actor.principal,
    );
    return { url };
  }
  check(
    b.action === 'update' && statuses.includes(b.status) && Number.isInteger(+b.rating) && +b.rating >= 0 &&
      +b.rating <= 5,
    400,
    'invalid',
  );
  check(row.version === b.version, 409, 'conflict');
  await all(
    'update tawod_opportunities set status=$2,rating=$3,internal_notes=$4,version=version+1,updated_at=$5 where id=$1',
    row.id,
    b.status,
    +b.rating,
    field(b.notes, 2400),
    date(now),
  );
  if (b.status === 'archived') {
    await all('update lifecycle set frozen=true,closed_at=$2 where application=$1', row.id, date(now));
    await all(
      "insert into cases(id,application,right_kind,channel,state,opened,due) values($1,$2,'closure','scheduled','verified',$3,$4)",
      uid(),
      row.id,
      date(now),
      date(now, 30),
    );
  }
  return { saved: true };
}

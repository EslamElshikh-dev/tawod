import { createHmac, randomUUID as uid } from 'node:crypto';
import { readFile } from 'node:fs/promises';
import { fresh, replayMigrations } from '../helpers/supabase-postgres.mjs';
import { createOpportunities } from '../../supabase/functions/tawod-opportunities/index.ts';

export async function lab(origin = 'http://127.0.0.1:4173', native = null) {
  if (
    Object.keys(process.env).some((k) =>
      /^(SUPABASE_(URL|SERVICE_ROLE_KEY|DB_URL)|DATABASE_URL|POSTGRES_URL|TW_LIVE)/.test(k) &&
      process.env[k]
    )
  ) {
    throw Error('Refusing inherited database settings');
  }
  if (!/^http:\/\/127\.0\.0\.1:\d+$/.test(origin)) throw Error('loopback only');
  const db = native?.db ?? await fresh();
  await replayMigrations(db);
  await db.exec(
    await readFile(new URL('../../supabase/staging/opportunities-privacy.sql', import.meta.url), 'utf8'),
  );
  await native?.grantRoles();
  const state = {
    time: Date.now(),
    messages: new Map(),
    files: new Map(),
    signatures: new Map(),
    fences: new Map(),
    removed: [],
  };
  const pepper = uid(), owner = uid(), tokens = {}, people = {};
  const tag = (value) => createHmac('sha256', pepper).update(value).digest('hex');
  async function issue(duty, who = uid(), mfa = true, ttl = 86400000) {
    const token = uid();
    await db.query('insert into opportunity_private.staff_sessions values($1,$2,$3,$4,$5,null)', [
      tag(token),
      who,
      duty,
      new Date(state.time + ttl),
      new Date(state.time + (mfa ? ttl : -1)),
    ]);
    return token;
  }
  for (const role of ['hr', 'procurement', 'reviewer', 'owner']) {
    people[role] = role === 'owner' ? owner : uid();
    tokens[role] = await issue(role, people[role]);
  }
  const storage = native?.storage?.(state, origin) ?? {
    isolated: true,
    async put(f) {
      state.files.set(f.path, { ...f, created: state.time });
    },
    async inventory() {
      return [...state.files.values()];
    },
    async exists(key) {
      if (state.denied) throw Error('permission');
      return state.files.has(key);
    },
    async remove(key) {
      if (state.failAt === key) throw Error('storage unavailable');
      state.files.delete(key);
      state.removed.push(key);
    },
    async sign(key, seconds) {
      if (!state.files.has(key)) throw Error('missing');
      const url = origin + '/storage/v1/object/sign/tawod-applications/' + uid();
      state.signatures.set(url, { key, until: state.time + seconds * 1000 });
      return url;
    },
    read(url) {
      const grant = state.signatures.get(url);
      if (grant && grant.until > state.time) return state.files.get(grant.key);
    },
  };
  const restore = native?.restore ?? {
    async fence(item) {
      state.fences.set(item.id, item);
    },
    async check(restored) {
      for (const f of state.fences.values()) {
        if (
          f.current &&
          (await restored.query('select 1 from public.tawod_opportunities where id=$1', [f.application]))
            .rows.length
        ) throw Error('restore blocked');
        if (
          f.future &&
          (await restored.query('select 1 from opportunity_private.pool where application=$1', [
            f.application,
          ])).rows.length
        ) throw Error('restore blocked');
      }
    },
  };
  const api = createOpportunities({
    origin,
    owner,
    pepper,
    clock: () => state.time,
    database: native?.intake ?? { isolated: true, transaction: (fn) => db.transaction(fn) },
    workerDatabase: {
      isolated: true,
      transaction: (fn) => (native?.worker ?? db).transaction(async (tx) => {
        const finished = await fn(tx);
        if (finished && state.failCommit) throw Error('interrupted');
        return finished;
      }),
    },
    storage,
    restore,
    scanner: async (bytes) => !new TextDecoder().decode(bytes).includes('SIMULATED_UNSAFE'),
    sms: {
      isolated: true,
      async queue({ id, otp }) {
        if (otp) state.messages.set(id, otp);
      },
    },
  });
  async function call(input, role, source = origin) {
    const body = input instanceof FormData ? input : JSON.stringify(input);
    const headers = { origin: source, authorization: 'Bearer ' + (tokens[role] || role || '') };
    if (typeof body === 'string') headers['content-type'] = 'application/json';
    const req = new Request(origin + '/functions/v1/tawod-opportunities', {
      method: 'POST',
      headers,
      body,
    });
    req.headers.set('content-length', String((await req.clone().arrayBuffer()).byteLength));
    const response = await api.handle(req, 'local-test');
    const data = await response.json();
    return { http: response.status, ...data };
  }
  return { db, api, state, storage, restore, issue, tokens, people, tag, call, origin };
}
export function form(kind = 'careers', input = {}, files = []) {
  const f = new FormData();
  for (
    const [key, value] of Object.entries({
      kind,
      language: 'ar',
      phone: '0500000000',
      requestId: uid(),
      name: 'Synthetic Applicant',
      specialty: 'Engineer',
      years: '2',
      city: 'Riyadh',
      availability: 'ready',
      team: '4',
      coverage: 'Riyadh',
      contact: 'Synthetic agent',
      credit: 'yes',
      notice: 'opportunities-v2',
      consent: 'yes',
      ...input,
    })
  ) f.set(key, value);
  for (const data of files) {
    f.append(
      'files',
      new File(['%PDF-1.4\nSynthetic content ' + data + '\n%%EOF'], 'sample.pdf', {
        type: 'application/pdf',
      }),
    );
  }
  return f;
}

import { mkdtemp, rm, writeFile } from 'node:fs/promises';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { randomBytes } from 'node:crypto';
import { createServer } from 'node:net';
import { once } from 'node:events';
import pg from 'pg';
import { hydrateSymlinks } from './node_modules/@embedded-postgres/linux-x64/scripts/hydrate-symlinks.js';
import { lab } from '../lab.mjs';
import { bootstrap } from '../../helpers/supabase-postgres.mjs';

const bin = fileURLToPath(
  new URL('./node_modules/@embedded-postgres/linux-x64/native/bin/', import.meta.url),
);

function transactions(pool) {
  return {
    isolated: true,
    async transaction(fn) {
      const client = await pool.connect();
      try {
        await client.query('BEGIN');
        const query = client.query.bind(client);
        const result = await fn({ query, exec: query });
        await client.query('COMMIT');
        return result;
      } catch (error) {
        await client.query('ROLLBACK');
        throw error;
      } finally {
        client.release();
      }
    },
  };
}

// No connection string, external listener, existing data directory or project links.
export async function cluster() {
  if (
    Object.keys(process.env).some(
      (k) => /^(PG[A-Z]|SUPABASE_|DATABASE_URL|POSTGRES_|TW_LIVE)/.test(k) && process.env[k],
    )
  ) {
    throw Error('Refusing inherited database settings');
  }
  await hydrateSymlinks();
  const host = '127.0.0.1';
  const probe = createServer().listen(0, host);
  await once(probe, 'listening');
  const { port } = probe.address();
  probe.close();
  const secret = () => randomBytes(32).toString('hex');
  const passwords = { fixture: secret(), intake_test: secret(), worker_test: secret() };
  const root = await mkdtemp('/tmp/tawod-synthetic-');
  const data = root + '/data';
  const run = (tool, ...args) =>
    execFileSync(bin + tool, ['-D', data, ...args], {
      env: { LC_ALL: 'C', PATH: '/usr/bin:/bin' },
      timeout: 30000,
    });
  const pool = (user, max = 5) =>
    new pg.Pool({
      host,
      user,
      password: passwords[user],
      database: 'postgres',
      port,
      max,
      ssl: false,
      connectionTimeoutMillis: 5000,
      statement_timeout: 8000,
    });
  // One admin session for fixtures and asRole() only. Handlers never use it.
  const fixture = pool('fixture', 1),
    api = pool('intake_test'),
    executor = pool('worker_test');
  let started = false;
  async function close() {
    await Promise.all([fixture.end(), api.end(), executor.end()]);
    if (started) run('pg_ctl', '-w', '-m', 'fast', 'stop');
    await rm(root, { recursive: true });
  }
  try {
    await writeFile(root + '/pw', passwords.fixture, { mode: 0o600 });
    run(
      'initdb',
      '-U',
      'fixture',
      '--no-locale',
      '--encoding=UTF8',
      '--auth-local=reject',
      '--auth-host=scram-sha-256',
      '--pwfile=' + root + '/pw',
    );
    run(
      'pg_ctl',
      '-w',
      '-l',
      root + '/server.log',
      '-o',
      '-p ' + port + " -c listen_addresses=127.0.0.1 -c unix_socket_directories=''",
      'start',
    );
    started = true;
    const query = fixture.query.bind(fixture);
    const db = { query, exec: query, close, ...transactions(fixture) };
    await bootstrap(db);
    return {
      root,
      db,
      intake: transactions(api),
      worker: transactions(executor),
      grantRoles() {
        return db.exec(`
          create role intake_test login noinherit password '${passwords.intake_test}';
          create role worker_test login noinherit password '${passwords.worker_test}';
          grant opportunity_api to intake_test;
          grant opportunity_worker to worker_test;
        `);
      },
    };
  } catch (e) {
    await close();
    throw e;
  }
}

export async function nativeLab() {
  const native = await cluster();
  try {
    return await lab(undefined, native);
  } catch (error) {
    await native.db.close();
    throw error;
  }
}

// Experimental bootstrap. No hosted URLs, service keys, shared dashboard token,
// network SMS provider or HTTP erase route are accepted by this entrypoint.
import { sandbox } from './service.mjs';

type Dependencies = Parameters<typeof sandbox>[0];

export function createOpportunities(deps: Dependencies) {
  const app = sandbox(deps);
  return {
    handle(request: Request, client = 'loopback') {
      if (new URL(request.url).pathname !== '/functions/v1/tawod-opportunities') {
        return Promise.resolve(new Response(null, { status: 404 }));
      }
      return app.handle(request, client);
    },
    sweep: app.sweep,
    execute: app.execute,
  };
}

// Local Deno entrypoint for exercising the same SQL-backed handler. Hosted
// runtimes never receive a usable adapter or inherit an elevated database key.
type LocalHost = {
  env: { get(name: string): string | undefined };
  serve(options: { hostname: string; port: number }, handler: (req: Request) => Promise<Response>): void;
};
const deno = (globalThis as typeof globalThis & { Deno?: LocalHost }).Deno;
if (deno) {
  const origin = 'http://127.0.0.1:4714';
  if (
    deno.env.get('TAWOD_ISOLATED_REHEARSAL') !== 'synthetic-only' ||
    deno.env.get('SUPABASE_URL') || deno.env.get('SUPABASE_SERVICE_ROLE_KEY')
  ) {
    throw new Error('Hosted deployment is disabled on this experimental branch');
  }
  // Loaded lazily so the test harness can also import this factory in Node.
  const harness = '../../../tests/privacy/lab.mjs';
  const ready = import(harness).then((module) => module.lab(origin));
  deno.serve({ hostname: '127.0.0.1', port: 4714 }, async (req) => {
    if (new URL(req.url).origin !== origin) return new Response(null, { status: 403 });
    const { api } = await ready;
    return api.handle(req);
  });
}

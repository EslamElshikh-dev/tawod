// Local Storage API contract. The adapter cannot reach a hosted Supabase project.
// Transport and inventory are supplied by the isolated test runner.
const prefix = '/storage/v1/object/';
const bucket = 'tawod-applications';
const valid = /^(careers|suppliers|subcontractors)\/[0-9a-f-]{36}\/[0-9a-f-]{36}\.(pdf|jpg|png|webp)$/;
export function isolatedStorage({ origin, transport, inventory, versioning }) {
  if (!/^http:\/\/127\.0\.0\.1:\d+$/.test(origin) || versioning !== 'DISABLED') {
    throw Error('isolated, unversioned storage required');
  }
  async function request(path, options) {
    const response = await transport(
      new Request(origin + prefix + path, { redirect: 'error', cache: 'no-store', ...options }),
    );
    if (!response.ok) throw Error('Storage operation failed');
    return response;
  }
  function checked(key) {
    if (!valid.test(key)) throw Error('invalid object');
    return key;
  }
  const body = (data, method = 'POST') => ({
    method,
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  });
  return {
    isolated: true,
    inventory,
    async put(file) {
      await request(bucket + '/' + checked(file.path), {
        method: 'POST',
        headers: { 'Content-Type': file.type, 'Cache-Control': 'no-store', 'x-upsert': 'false' },
        body: file.bytes,
      });
    },
    async sign(key, seconds) {
      if (seconds !== 90) throw Error('invalid lifetime');
      const path = checked(key);
      const result = await request('sign/' + bucket + '/' + path, body({ expiresIn: seconds }));
      const { signedURL } = await result.json();
      if (
        typeof signedURL !== 'string' ||
        !signedURL.startsWith('/object/sign/' + bucket + '/' + path + '?token=')
      ) throw Error('invalid signed link');
      return origin + '/storage/v1' + signedURL;
    },
    async remove(key) {
      // Never mutate storage.objects directly, and never empty a prefix.
      await request(bucket, body({ prefixes: [checked(key)] }, 'DELETE'));
    },
    async exists(key) {
      const parts = checked(key).split('/');
      const name = parts.pop();
      const response = await request(
        'list/' + bucket,
        body({ prefix: parts.join('/'), search: name, limit: 2, offset: 0 }),
      );
      const entries = await response.json();
      if (
        !Array.isArray(entries) || entries.some((e) => typeof e?.name !== 'string') || entries.length >= 2
      ) throw Error('ambiguous inventory');
      return entries.some((e) => e.name === name);
    },
  };
}

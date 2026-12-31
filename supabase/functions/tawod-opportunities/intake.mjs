const kinds = [
  'suppliers',
  'subcontractors',
  'careers',
];
const statuses = [
  'new',
  'review',
  'contacted',
  'approved',
  'shortlisted',
  'archived',
];
const uuid = /^[a-f0-9]{8}-(?:[a-f0-9]{4}-){3}[a-f0-9]{12}$/i;
const fail = (status, error) => {
  throw new Fault(status, error);
};
class Fault extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}
function field(v, max, min = 0) {
  if (v != null && typeof v !== 'string') fail(400, 'invalid');
  const value = String(v ?? '').replace(/[\u0000-\u001f\u007f\u202a-\u202e\u2066-\u2069]/g, ' ').replace(
    /\s+/g,
    ' ',
  ).trim();
  if (value.length < min || value.length > max) fail(400, 'invalid');
  return value;
}
function digits(v) {
  return v.replace(/[٠-٩۰-۹]/g, (ch) => String(ch.charCodeAt(0) & 15));
}
function mobile(value) {
  const n = digits(field(value, 26)).replace(/[\s()-]/g, '').replace(/^(?:\+?966|00966|0)/, '');
  if (!/^5\d{8}$/.test(n)) fail(400, 'phone');
  return '966' + n;
}
function fileType(bytes) {
  const starts = (...signature) => signature.every((v, i) => v === bytes[i]);
  const part = (n, length) => new TextDecoder().decode(bytes.subarray(n, n + length));
  if (part(0, 5) === '%PDF-' && new TextDecoder().decode(bytes.slice(-1024)).includes('%%EOF')) {
    return [
      'pdf',
      'application/pdf',
    ];
  }
  if (starts(255, 216, 255) && bytes.at(-2) === 255 && bytes.at(-1) === 217) {
    return [
      'jpg',
      'image/jpeg',
    ];
  }
  if (
    starts(137, 80, 78, 71, 13, 10, 26, 10) && part(12, 4) === 'IHDR' &&
    part(bytes.length - 8, 4) === 'IEND'
  ) {
    return [
      'png',
      'image/png',
    ];
  }
  if (part(0, 4) === 'RIFF' && part(8, 4) === 'WEBP' && part(12, 3) === 'VP8') {
    return [
      'webp',
      'image/webp',
    ];
  }
  return fail(400, 'file');
}
async function submit(form) {
  const val = (key, max = 110, min = 0) => field(form.get(key), max, min);
  const id = val('requestId', 36);
  const kind = val('kind', 16), language = val('language', 2);
  if (
    !uuid.test(id) || !kinds.includes(kind) || ![
      'ar',
      'en',
    ].includes(language) || val('consent') !== 'yes' || val('website')
  ) fail(400, 'invalid');
  const phone = mobile(val('phone', 26)),
    name = val('name', 110, 2),
    city = val('city', 70, 2),
    specialty = val('specialty', 110, 2);
  if (val('notice') !== 'opportunities-v2') fail(400, 'notice');
  const details = {
    notes: val('notes', 900),
  };
  let years = null;
  if (kind === 'suppliers') {
    details.contact = val('contact', 90, 2);
    details.coverage = val('coverage', 180, 2);
    details.email = val('email', 150);
    if (details.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(details.email)) fail(400, 'email');
    details.credit = val('credit', 16, 2);
    if (
      ![
        'yes',
        'no',
        'discuss',
      ].includes(details.credit)
    ) fail(400, 'invalid');
  } else {
    const experience = digits(val('years', 2, 1));
    if (!/^\d{1,2}$/.test(experience) || Number(experience) > 75) fail(400, 'invalid');
    years = Number(experience);
    details.availability = val('availability', 90, 2);
    if (kind === 'careers') {
      details.qualification = val('qualification', 90);
      details.salary = digits(val('salary', 7));
      if (!/^\d*$/.test(details.salary)) fail(400, 'invalid');
    } else {
      details.team = digits(val('team', 5, 1));
      if (!/^[1-9]\d{0,4}$/.test(details.team)) fail(400, 'invalid');
      details.coverage = val('coverage', 180, 2);
    }
  }
  const incoming = form.getAll('files').filter((f) => f instanceof File && !!f.name);
  const maxFiles = kind === 'careers' ? 1 : kind === 'suppliers' ? 2 : 3;
  if (incoming.length > maxFiles || incoming.reduce((n, f) => n + f.size, 0) > 6291456) fail(400, 'file');
  const attachments = [];
  for (const f of incoming) {
    if (f.size > 3145728 || f.size < 20) fail(400, 'file');
    const bytes = new Uint8Array(await f.arrayBuffer());
    const [ext, type] = fileType(bytes);
    if (
      type !== f.type || kind === 'careers' && ext !== 'pdf' || kind === 'subcontractors' && ext === 'pdf'
    ) fail(400, 'file');
    attachments.push({
      bytes,
      type,
      path: kind + '/' + id + '/' + crypto.randomUUID() + '.' + ext,
    });
  }
  return {
    id,
    kind,
    language,
    phone,
    name,
    city,
    specialty,
    years,
    details,
    attachments,
    future: val('future') === 'yes',
  };
}
export { digits, fail, Fault, field, kinds, mobile, statuses, submit, uuid };

import assert from 'node:assert/strict';
import fs from 'node:fs';
import { createHash } from 'node:crypto';
import test from 'node:test';
import { englishPairs } from './build-english-site.mjs';
import { localizeArabicMarkup } from './english-shared-layout.mjs';
const read = file => fs.readFileSync(file, 'utf8');
const main = html => html.match(/<main\b[^>]*>([\s\S]*?)<\/main>/i)[1];
const sources = html => [...html.matchAll(/<img\b[^>]*\bsrc=["']([^"']+)["']/gi)].map(m => m[1].replace(/^\//, ''));
const sections = html => [...html.matchAll(/<section\b[^>]*>/gi)].map(m => m[0].match(/\bid=["']([^"']*)["']/)?.[1] ?? '');
const visible = html => html.replace(/<(script|style)\b[\s\S]*?<\/\1>/gi, '').replace(/<[^>]*>/g, '');
test('English home preserves every Arabic section and source image, with matching FAQ schema', () => {
 const ar = main(read('index.html')), en = main(read('en/index.html'));
 assert.deepEqual(sections(en), sections(ar));
 assert.deepEqual(sources(en), sources(ar));
 assert.equal((en.match(/class=["']faq-question["']/g) ?? []).length, 10);
 assert.match(en, /contracting-hero-grid/);
 assert.match(en, /hero-bg-desktop-optimized\.webp/);
 const graph = JSON.parse(read('en/index.html').match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)[1])['@graph'];
 const faq = graph.find(entity => entity['@type'] === 'FAQPage');
 assert.equal(faq.mainEntity.length, 10);
 for (const question of faq.mainEntity) assert.ok(visible(en).replace(/\s+/g, ' ').includes(question.name));
});
test('English pages keep their language, shared design, paired navigation and request flow', () => {
 for (const pair of englishPairs) {
  const file = pair.en.endsWith('/') ? `${pair.en.slice(1)}index.html` : pair.en.slice(1), html = read(file);
  assert.match(html, /lang="en-SA" dir="ltr"/);
  assert.match(html, /tawod-contracting tawod-english/);
  assert.ok(html.includes(`href="${pair.ar}" lang="ar"`), `${file}: Arabic switch`);
  assert.ok(html.includes(`href="${pair.en}" lang="en"`), `${file}: English switch`);
  assert.ok(html.includes(`href='https://tawodco.com${pair.ar}'`));
  assert.ok(html.includes(`href='https://tawodco.com${pair.en}'`));
  assert.doesNotMatch(visible(html), /[\u0600-\u06ff]/, file);
  assert.match(html, /tawod-(?:home-performance|contracting-[\da-f]+)\.css/);
 }
 for (const file of ['en/index.html', 'en/contact/index.html']) {
  const html = read(file);
  assert.match(html, /<form\b[^>]*lang="en"/);
  assert.match(html, /name=["']_next["'][^>]*value="https:\/\/tawodco\.com\/en\/thank-you\.html"/);
  assert.equal((html.match(/src="\/assets\/js\/contact-conversion\.js/g) ?? []).length, 1);
 }
 assert.match(read('en/index.html'), /data-analytics-form="en_home_quote_request"/);
});
test('the English catalogue reuses the Arabic featured-card template and every published project', () => {
 const en = main(read('en/projects/index.html'));
 const template = read('lib/legacy-pages.ts').match(/const projectsShowcaseMarkup = `([\s\S]*?)`;/)[1];
 assert.deepEqual(sources(en), sources(template));
 assert.equal((en.match(/data-project=/g) ?? []).length, englishPairs.filter(pair => pair.ar.startsWith('/project-')).length);
 assert.match(en, /href="\/en\/projects\/sha-restaurant-al-narjis\/"/);
 assert.equal((en.match(/tawod-project-card-featured/g) ?? []).length, 1);
 assert.match(en, /29,122 m²/);
});
test('restaurant stage links stay on the English case study and the enquiry opens the English form', () => {
 const en = main(read('en/projects/sha-restaurant-al-narjis/index.html'));
 for (const id of ['transformation', 'stages', 'existing', 'construction', 'kitchen', 'handover']) {
  assert.ok(en.includes(`href="#${id}"`), id);
  assert.ok(en.includes(`id="${id}"`), id);
 }
 assert.match(en, /href="\/en\/contact\/\?service=turnkey#form"/);
 const photos = html => sources(html).filter(src => src.startsWith('images/projects/sha-al-narjis/'));
 assert.deepEqual(photos(en), photos(main(read('project-sha-restaurant-al-narjis-riyadh.html'))));
});
test('new Arabic copy requires a reviewed translation while backend field names remain intact', () => {
 assert.throws(() => localizeArabicMarkup('<p>نص جديد يحتاج ترجمة</p>', new Map()), /English translation required/);
 assert.equal(localizeArabicMarkup('<input name="رقم_الجوال" value=""><p>رقم الجوال</p>', new Map()), '<input name="رقم_الجوال" value=""><p>Mobile number</p>');
});
test('Al Nafl pairs the same before and after photographs in both languages', () => {
 const ar = main(read('project-nafl-villa-renovation-finishing.html'));
 const en = main(read('en/projects/nafl-villa/index.html'));
 const images = html => sources(html).filter(src => src.startsWith('images/projects/al-nafl-villa/'));
 assert.deepEqual(images(en), images(ar));
 assert.equal(new Set(images(ar)).size, 13);
 for (const html of [ar, en]) {
  const pairs = [...html.matchAll(/<div class="sha-pair">([\s\S]*?)<\/div>/g)];
  assert.equal(pairs.length, 6);
  for (const [, pair] of pairs) {
   const [before, after] = images(pair);
   assert.match(before, /-before\.webp$/);
   assert.equal(after, before.replace('-before.webp', '-after.webp'));
  }
  assert.equal((html.match(/class="sha-stage"/g) || []).length, 5);
  assert.ok(html.includes('id="transformation"'));
  assert.ok(html.includes('id="project-3d"'));
 }
 assert.ok(en.includes('href="/en/contact/?service=restoration#form"'));
 for (const file of ['en/index.html','en/projects/index.html']) {
  assert.ok(main(read(file)).includes('/en/projects/nafl-villa/#transformation'));
 }
});
test('Al Nafl room selectors match both photo galleries and all ten panorama assets', () => {
 const dir = 'assets/projects/nafl-360/';
 const catalog = JSON.parse(read(dir + 'rooms.json'));
 const rooms = Object.keys(catalog);
 assert.equal(rooms.length, 5);
 for (const page of ['project-nafl-villa-renovation-finishing.html', 'en/projects/nafl-villa/index.html']) {
  const html = main(read(page));
  assert.deepEqual([...html.matchAll(/data-room="([^"]+)"/g)].map(m => m[1]), [...rooms, ...rooms]);
  assert.deepEqual([...html.matchAll(/class="sha-stage" id="([^"]+)"/g)].map(m => m[1]), rooms);
 }
 for (const [id, room] of Object.entries(catalog)) {
  assert.ok([room.yaw, room.pitch, room.fov].every(Number.isFinite));
  for (const variant of ['before','after']) {
   const [file, revision] = room[variant].split('?v=');
   assert.equal(file, id + '-' + variant + '.webp');
   const bytes = fs.readFileSync(dir + file);
   assert.equal(bytes.toString('ascii', 8, 12), 'WEBP');
   assert.equal(createHash('sha256').update(bytes).digest('hex').slice(0,10), revision);
  }
 }
});

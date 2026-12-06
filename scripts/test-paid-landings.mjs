import assert from 'node:assert/strict';
import fs from 'node:fs';
import { test } from 'node:test';
import { build } from 'esbuild';
import sharp from 'sharp';

const compiled = await build({ entryPoints: ['app/lp/[slug]/route.ts'], bundle: true, write: false, platform: 'node', format: 'esm', packages: 'external' });
const route = await import(`data:text/javascript;base64,${Buffer.from(compiled.outputFiles[0].text).toString('base64')}`);
const attributes = tag => Object.fromEntries([...tag.matchAll(/([\w-]+)="([^"]*)"/g)].map(([, key, value]) => [key, value]));

test('paid routes retain crawl controls, canonical ownership and direct contact attribution', async () => {
  const routes = route.generateStaticParams();
  assert.equal(routes.length, 7);
  for (const { slug } of routes) {
    const response = await route.GET(new Request(`https://tawodco.com/lp/${slug}/`), { params: Promise.resolve({ slug }) });
    const html = await response.text();
    assert.equal(response.status, 200, slug);
    assert.equal(response.headers.get('x-robots-tag'), 'noindex, follow');
    assert.match(html, /name="robots" content="noindex,follow/);
    assert.match(html, /rel="canonical" href="https:\/\/tawodco.com\/(?:service-(?:construction|restoration|finishing|turnkey)\.html)?"/);
    assert.equal([...html.matchAll(/<h1>/g)].length, 1);
    assert.doesNotMatch(html, /<form\b/);
    assert.ok([...html.matchAll(/href="(tel:[^"]*)"/g)].every(([, url]) => url === 'tel:0551128884'));
    for (const position of ['hero', 'header', 'contact_section', 'mobile_sticky']) {
      assert.match(html, new RegExp(`data-contact-channel="phone"[^>]*data-contact-position="${position}"`));
    }
    assert.match(html, /https:\/\/wa\.me\/966551128884\?text=/);
    assert.match(html, /\/assets\/js\/tawod-analytics\.js\?v=[a-f0-9]+/);
    assert.match(html, /tawod-whatsapp-attribution\.js/);
  }
  const missing = await route.GET(new Request('https://tawodco.com/lp/missing/'), { params: Promise.resolve({ slug: 'missing' }) });
  assert.equal(missing.status, 404);
});

test('paid hero and proof images use real dimensions and existing responsive sources', async () => {
  for (const { slug } of route.generateStaticParams()) {
    const response = await route.GET(new Request(`https://tawodco.com/lp/${slug}/`), { params: Promise.resolve({ slug }) });
    const html = await response.text();
    const images = [...html.matchAll(/<img\b[^>]*data-image-slot="paid-(?:hero|project)"[^>]*>/g)].map(([tag]) => attributes(tag));
    assert.equal(images.length, 2, slug);
    for (const image of images) {
      const original = await sharp(image.src.slice(1)).metadata();
      assert.equal(Number(image.width), original.width, image.src);
      assert.equal(Number(image.height), original.height, image.src);
      assert.ok(image.alt, slug);
      if (original.width >= 800) {
        assert.ok(image.srcset, image.src);
        assert.match(image.sizes, /max-width: 600px/);
        for (const candidate of image.srcset.split(', ')) {
          const [url, width] = candidate.split(' ');
          assert.ok(fs.existsSync(url.slice(1)), url);
          assert.equal((await sharp(url.slice(1)).metadata()).width, Number(width.slice(0, -1)), url);
        }
      }
      assert.equal(image.loading, image['data-image-slot'] === 'paid-hero' ? 'eager' : 'lazy');
      if (image['data-image-slot'] === 'paid-hero') assert.equal(image.fetchpriority, 'high');
    }
  }
});

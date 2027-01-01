import { createRequire } from 'node:module';
import { mkdtemp, readFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import assert from 'node:assert/strict';
import { buildOpportunities } from '../../scripts/prepare-opportunities.mjs';
import { lab } from './lab.mjs';
const { chromium } = createRequire(import.meta.url)(process.env.TAWOD_PLAYWRIGHT_MODULE || 'playwright');
const folder = await mkdtemp(join(tmpdir(), 'tw-privacy-'));
buildOpportunities(folder);
const { origin, api, state, db, tokens } = process.argv.includes('--native')
  ? await (await import('./native/cluster.mjs')).nativeLab()
  : await lab();
const browser = await chromium.launch({
  executablePath: process.env.TAWOD_CHROMIUM || undefined,
  headless: true,
  args: ['--no-sandbox'],
});
try {
  const page = await browser.newPage({ reducedMotion: 'reduce' });
  page.setDefaultTimeout(8000);
  const errors = [], external = [];
  let layout = 0, ref, first;
  page.on('pageerror', (err) => errors.push(err.message));
  await page.route('**/*', async (route) => {
    const req = route.request(), u = new URL(req.url());
    if (u.origin !== origin) {
      external.push(u.host);
      return route.abort();
    }
    if (u.pathname === '/functions/v1/tawod-opportunities') {
      const body = req.postDataBuffer();
      const response = await api.handle(
        new Request(u, {
          method: 'POST',
          headers: { ...req.headers(), 'content-length': String(body.length) },
          body,
        }),
      );
      return route.fulfill({
        status: response.status,
        headers: Object.fromEntries(response.headers),
        body: await response.text(),
      });
    }
    if (u.pathname === '/admin.html') {
      const source = await readFile('admin.html', 'utf8');
      const panel = source.match(/<section [^>]*id="applications"[\s\S]*?<\/section>/)[0].replace(
        ' hidden',
        '',
      );
      const dialog = source.match(/<dialog id="applicationDialog"[\s\S]*?<\/dialog>/)[0];
      return route.fulfill({
        contentType: 'text/html',
        body:
          '<!doctype html><html lang="ar" dir="rtl"><meta charset="utf-8"><button id="newApplications"></button><span id="navApplications"></span>' +
          panel + dialog +
          '<script src="/assets/js/tawod-applications.js"></script><script>window.TawodApplications.load()</script></html>',
      });
    }
    const path = u.pathname;
    const file = /^\/(assets|images)\//.test(path) ? '.' + path : join(folder, path, 'index.html');
    try {
      return await route.fulfill({ path: file });
    } catch {
      return route.fulfill({ status: 404, body: 'missing' });
    }
  });
  for (const lang of ['', 'en/']) {
    const root = origin + '/' + lang + 'opportunities/';
    for (const slug of ['', 'privacy/', 'rights/', 'careers/', 'suppliers/', 'subcontractors/', 'track/']) {
      await page.goto(root + slug);
      assert.equal(await page.locator('script[src*="analytics"],script[src*="googletag"]').count(), 0);
      for (const width of [320, 390, 768, 1440]) {
        await page.setViewportSize({ width, height: 840 });
        assert.ok(
          await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1),
          slug + lang + width,
        );
        layout++;
      }
      if (!['careers/', 'suppliers/', 'subcontractors/', 'track/'].includes(slug)) continue;
      await page.setViewportSize({ width: 390, height: 844 });
      const data = {
        name: 'Synthetic ' + lang + slug,
        city: 'الرياض',
        phone: '٠٥٠٠٠٠٠٠٠٠',
        years: '٣',
        specialty: 'مهندس مدني',
        contact: 'اختبار',
        credit: 'yes',
        availability: 'جاهز',
        team: '5',
        coverage: 'الرياض',
        reference: ref,
      };
      for (const [key, value] of Object.entries(data)) {
        const n = page.locator('form [name="' + key + '"]');
        if (!await n.count()) continue;
        if (key === 'credit') await n.selectOption(value);
        else await n.fill(value);
      }
      if (slug !== 'track/') {
        assert.equal(await page.locator('[name=future]').isChecked(), false);
        assert.equal(await page.locator('form').evaluate((f) => f.checkValidity()), false);
        await page.locator('[name=consent]').check();
        if (slug === 'careers/') {
          await page.locator('[name=files]').setInputFiles({
            name: 'dummy.pdf',
            mimeType: 'application/pdf',
            buffer: Buffer.from('%PDF-1.4\nSynthetic only\n%%EOF'),
          });
        }
      }
      await page.locator('button[type=submit]').click();
      await page.locator('#result h2').waitFor();
      if (slug !== 'track/') {
        ref = await page.locator('#result strong').textContent();
        first ??= ref;
      }
    }
    await page.goto(root + 'rights/');
    await page.fill('[name=reference]', ref);
    await page.fill('[name=phone]', '0500000000');
    await page.selectOption('[name=right]', 'access');
    await page.click('#rightsStart button');
    await page.waitForSelector('#rightsVerify:not([hidden])');
    const [id, otp] = [...state.messages.entries()].at(-1);
    await page.fill('[name=otp]', otp);
    await page.click('#rightsVerify button');
    await page.waitForSelector('#rightsVerify[hidden]', { state: 'attached' });
    await page.click('details summary');
    assert.equal(await page.inputValue('[name=id]'), id);
    await page.click('#rightsTrack button');
    await page.waitForFunction(() => !document.querySelector('[name=ticket]').value);
    assert.match(await page.innerText('#rightsMessage'), /قيد المراجعة|Under review/);
  }
  await page.evaluate((t) => sessionStorage.setItem('opportunityStaffSession', t), tokens.reviewer);
  await page.goto(origin + '/opportunities/desk/');
  await page.waitForSelector('#queue article');
  assert.equal(await page.locator('#queue article').count(), 2);
  await page.evaluate((t) => sessionStorage.setItem('opportunityStaffSession', t), tokens.hr);
  await page.goto(origin + '/admin.html');
  await page.locator('.application-row').first().click();
  await page.waitForSelector('dialog[open]');
  await page.selectOption('#applicationReview [name=status]', 'shortlisted');
  await page.click('#applicationReview button');
  await page.waitForSelector('dialog[open]', { state: 'detached' });
  await page.click('#applicationExport');
  await page.waitForSelector('#applicationList p');
  assert.doesNotMatch(await page.innerText('#applicationList'), /TW-|9665|Synthetic/);
  assert.deepEqual(errors, []);
  assert.deepEqual(external, []);
  console.log(
    'PASS',
    layout,
    'responsive layouts, 6 submissions, 2 tracking, 2 verified rights flows, reviewer queue, scoped staff panel, safe view. Zero external requests.',
  );
} catch (e) {
  console.error((await browser.contexts()[0].pages()[0].locator('body').innerText()).slice(-480));
  throw e;
} finally {
  await browser.close();
  await db.close();
}

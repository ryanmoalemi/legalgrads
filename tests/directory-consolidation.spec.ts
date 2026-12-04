import { expect, test } from '@playwright/test';
import { boot } from './helpers';

async function sitemapParts(request: import('@playwright/test').APIRequestContext) {
  const index = await (await request.get('/sitemap.xml')).text();
  const parts = [...index.matchAll(/<sitemap><loc>([^<]+)<\/loc>(<lastmod>[^<]+<\/lastmod>)?<\/sitemap>/g)];
  expect(parts.length).toBeGreaterThan(0);
  for (const part of parts) expect(part[2], part[1]).toMatch(/<lastmod>\d{4}-\d{2}-\d{2}<\/lastmod>/);
  const xml: string[] = [];
  for (const part of parts) xml.push(await (await request.get(new URL(part[1]).pathname)).text());
  return xml.join('\n');
}

test('every sitemap URL has a lastmod, and the new pages are listed', async ({ request }) => {
  const xml = await sitemapParts(request);
  const urls = [...xml.matchAll(/<url>([\s\S]*?)<\/url>/g)].map((m) => m[1]);
  expect(urls.length).toBeGreaterThan(55000);
  const missing = urls.filter((u) => !/<lastmod>\d{4}-\d{2}-\d{2}/.test(u));
  expect(missing.slice(0, 5)).toEqual([]);
  for (const path of ['/resources/', '/resources/bar-exam-cost-by-state/', '/resources/new-lawyer-iolta-malpractice-insurance/', '/resources/small-business-legal-work-outside-court/', '/specialties/contracts/']) {
    expect(xml).toContain(`<loc>https://legalgrads.com${path}</loc>`);
  }
  // Consolidated cross-state fragments, small shared hubs, and no-city groups stay out of the sitemap.
  expect(xml).not.toContain('<loc>https://legalgrads.com/attorneys/mn/gaithersburg-md/</loc>');
  expect(xml).not.toContain('<loc>https://legalgrads.com/attorneys/ca/california/</loc>');
  expect(xml).not.toContain('<loc>https://legalgrads.com/attorneys/ny/location-not-listed/</loc>');
  // Hidden New York profiles (Delinquent or Resigned on the Dec 2026 feed) are gone.
  expect(xml).not.toContain('salwa-muhammad-sayed-adly-5892427');
  expect(xml).toContain('<loc>https://legalgrads.com/attorneys/ny/philadelphia-pa/blake-wilson-5952874/</loc>');
});

test('small cross-state office cities redirect to one shared hub per office state', async ({ page, request }) => {
  const old = await (await request.get('/attorneys/mn/gaithersburg-md/')).text();
  expect(old).toContain('<link rel="canonical" href="https://legalgrads.com/attorneys/mn/offices-in-maryland/">');
  await boot(page, '/attorneys/mn/offices-in-maryland/');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Minnesota attorneys with offices in Maryland');
  await expect(page.getByTestId('city-rows')).toContainText('Gaithersburg, MD');
  const hub = await (await request.get('/attorneys/mn/')).text();
  expect(hub).toContain('href="/attorneys/mn/offices-in-maryland/"');
  expect(hub).not.toContain('href="/attorneys/mn/gaithersburg-md/"');
});

test('no-city groups are noindex, follow', async ({ request }) => {
  const ca = await (await request.get('/attorneys/ca/california/')).text();
  expect(ca).toMatch(/<meta name="robots" content="noindex, follow"\/>/);
  const sd = await (await request.get('/attorneys/ca/san-diego/')).text();
  expect(sd).not.toMatch(/name="robots"[^>]*noindex/);
});

test('profiles link to their own state tracker page and hidden NY profiles are gone', async ({ request }) => {
  const added = await (await request.get('/attorneys/ny/philadelphia-pa/blake-wilson-5952874/')).text();
  expect(added).toContain('href="/resources/post-bar-licensing-tracker/new-york/"');
  const ca = await (await request.get('/attorneys/ca/san-diego/')).text();
  const first = /href="(\/attorneys\/ca\/san-diego\/[a-z0-9-]+-\d+\/)"/.exec(ca)?.[1];
  expect(first).toBeTruthy();
  const profile = await (await request.get(first!)).text();
  expect(profile).toContain('href="/resources/post-bar-licensing-tracker/california/"');
  expect((await request.get('/attorneys/ny/new-york/salwa-muhammad-sayed-adly-5892427/')).status()).toBe(404);
});

test('Dec 2026 California admits are published once, with the same page rules as older profiles', async ({ request }) => {
  const xml = await sitemapParts(request);
  for (const path of ['/attorneys/ca/sherman-oaks/john-hovik-nahabedian-370578/', '/attorneys/ca/los-angeles/ziyi-li-370149/', '/attorneys/ca/kelseyville/joseph-karl-zimmerman-369339/']) {
    expect(xml).toContain(`<loc>https://legalgrads.com${path}</loc>`);
    const res = await request.get(path);
    expect(res.status(), path).toBe(200);
    const html = await res.text();
    expect(html).toContain('href="/resources/post-bar-licensing-tracker/california/"');
    expect(html).not.toMatch(/[\u2014\u2013]/);
  }
  // Bar 369339 was already published in November, so the new feed did not add a second page.
  expect(xml.match(/joseph-karl-zimmerman-369339/g)?.length).toBe(1);
  // A new admit with no office city reads Licensed in California and stays out of the city sitemap.
  const noCity = await (await request.get('/attorneys/ca/california/wei-ye-369364/')).text();
  expect(noCity).toContain('Licensed in California');
});

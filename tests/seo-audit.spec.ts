import { expect, test } from '@playwright/test';

test('static HTML has the Dec 1 audit fixes', async ({ request }) => {
  const claim = await (await request.get('/claim/')).text();
  expect(claim).toContain('rel="canonical" href="https://legalgrads.com/claim/"');
  expect(claim).toContain('<h1 id="claim-heading">Find your profile to claim it.</h1>');
  expect(claim).not.toMatch(/name="robots"[^>]*noindex/);

  const find = await (await request.get('/find-lawyer/')).text();
  expect(find).toMatch(/<h1[^>]*>Find an attorney<\/h1>/);

  const deletion = await (await request.get('/data-deletion/')).text();
  expect(deletion).toMatch(/<h1[^>]*>Data deletion<\/h1>/);

  const about = await (await request.get('/about/')).text();
  expect(about).toContain('Public profiles currently cover 27 states, the same states as the homepage search.');
  expect(about).toContain('The post-bar licensing tracker covers all 50 states and D.C.');
  expect(about).not.toContain('in all 50 states and DC');

  const ca = await (await request.get('/resources/post-bar-licensing-tracker/california/')).text();
  expect(ca).toContain('href="https://www.chapman.edu/law/"');
  expect(ca).not.toContain('href="https://www.chapman.edu/law"');
  expect(ca).toContain('href="https://law.scu.edu/"');
  expect(ca).not.toContain('href="https://www.scu.edu/law"');
  expect(ca).toContain('href="https://www.sandiego.edu/law/"');
  expect(ca).not.toContain('usdlaw');

  const home = await (await request.get('/')).text();
  expect(home).toContain('src="/icons/specialties/contracts.svg" alt=""');
  expect(home).toContain('src="/icons/benefits/more_affordable.svg" alt=""');
  const specialties = await (await request.get('/specialties/')).text();
  expect(specialties).toContain('src="/icons/specialties/family_law.svg" alt=""');
  const attorneys = await (await request.get('/for-attorneys/')).text();
  expect(attorneys).toContain('src="/icons/specialties/contracts.svg" alt=""');

  const index = await (await request.get('/sitemap.xml')).text();
  const parts = [...index.matchAll(/<loc>([^<]+)<\/loc>/g)].map((match) => new URL(match[1]).pathname);
  let found = false;
  for (const part of parts) {
    const xml = await (await request.get(part)).text();
    if (xml.includes('https://legalgrads.com/claim/')) found = true;
  }
  expect(found).toBe(true);
});

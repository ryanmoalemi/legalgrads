import { expect, test } from '@playwright/test';
import { boot, noOverflow } from './helpers';

const GUIDES = [
  ['/resources/bar-exam-cost-by-state/', 'How Much Is the Bar Exam? Bar Exam Cost by State (2026 to 2027)'],
  ['/resources/new-lawyer-iolta-malpractice-insurance/', 'IOLTA Accounts and Malpractice Insurance for New Lawyers: A First-Year Solo Guide'],
  ['/resources/small-business-legal-work-outside-court/', 'What Outside-Court Legal Work Can a Small Business Hand to an Independent Attorney?'],
] as const;
const DASH = /[\u2014\u2013]|&mdash;|&ndash;/;

test('resources index links every guide and the tracker', async ({ page }) => {
  await boot(page, '/resources/');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Resources');
  for (const [path] of GUIDES) await expect(page.locator(`main a[href="${path}"]`).first()).toBeVisible();
  await expect(page.locator('main a[href="/resources/post-bar-licensing-tracker/"]').first()).toBeVisible();
  await expect(page.locator('footer a[href="/resources/"]')).toHaveCount(1);
});

for (const [path, h1] of GUIDES) {
  test(`guide ${path} renders with FAQ schema, sources, and no dashes`, async ({ page, request }) => {
    const html = await (await request.get(path)).text();
    expect(html).toContain(`<link rel="canonical" href="https://legalgrads.com${path}"/>`);
    expect(html).toContain('"@type":"FAQPage"');
    expect(html).not.toMatch(/name="robots"[^>]*noindex/);
    await boot(page, path);
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(h1);
    const main = await page.locator('main').innerText();
    expect(main).not.toMatch(DASH);
    expect(main).toContain('Not legal advice.');
    expect(main).toContain('Sources');
    expect(main.split(/\s+/).length).toBeGreaterThan(2500);
    await page.setViewportSize({ width: 390, height: 844 });
    await noOverflow(page);
  });
}

test('Total Cost to Get Licensed calculator adds only verified official fees', async ({ page }) => {
  await boot(page, '/resources/bar-exam-cost-by-state/');
  const calc = page.getByTestId('total-cost-calculator');
  const total = page.getByTestId('calc-total');
  await calc.scrollIntoViewIfNeeded();
  // California, first-time, timely, laptop, 1 MPRE, admitted in June, ACH:
  // $155 + $900 + $878 + $153 + $185 + $299 first license fee.
  await expect(total).toHaveText('$2,570');
  await page.getByTestId('calc-payment').selectOption('card');
  // 2.5 percent of the $2,086 in State Bar admissions fees, rounded: $52.
  await expect(total).toHaveText('$2,622');
  await page.getByTestId('calc-payment').selectOption('ach');
  await page.getByTestId('calc-month').selectOption('12');
  await expect(total).toHaveText('$2,271');
  await page.getByTestId('calc-filing').selectOption('late2');
  await expect(total).toHaveText('$2,521');

  // New York: exam fee depends on applicant category, character and fitness is not verified.
  await page.getByTestId('calc-state').selectOption('NY');
  await expect(page.getByTestId('calc-filing')).toBeDisabled();
  await expect(total).toHaveText('$910 to $1,410');
  await expect(page.getByTestId('calc-unverified')).toContainText('Character and fitness');
  await expect(page.getByTestId('calc-rows')).toContainText('Not verified');

  // Texas: the timely Declaration of Intention is checked by default.
  await page.getByTestId('calc-state').selectOption('TX');
  await page.getByTestId('calc-month').selectOption('6');
  await expect(total).toHaveText('$1,129 to $1,319');
  await page.getByTestId('calc-early').uncheck();
  await expect(total).toHaveText('$1,279 to $1,469');
  await page.getByTestId('calc-filing').selectOption('late1');
  await expect(total).toHaveText('$1,429 to $1,619');

  // Illinois late tiers replace the exam fee. MPRE already passed.
  await page.getByTestId('calc-state').selectOption('IL');
  await page.getByTestId('calc-filing').selectOption('late2');
  await page.getByTestId('calc-mpre').selectOption('0');
  await expect(total).toHaveText('$2,010');
  await expect(page.getByTestId('calc-rows')).not.toContainText('MPRE');

  // Florida early student registration: $100 + $600 instead of $1,000.
  await page.getByTestId('calc-state').selectOption('FL');
  await page.getByTestId('calc-mpre').selectOption('1');
  await page.getByTestId('calc-month').selectOption('5');
  await expect(total).toHaveText('$1,310');
  await page.getByTestId('calc-early').check();
  await expect(total).toHaveText('$1,010');

  // A fee we could not price is never shown as $0.
  await page.getByTestId('calc-state').selectOption('WA');
  await expect(page.getByTestId('calc-rows')).toContainText('Laptop or exam software');
  await expect(page.getByTestId('calc-unverified')).toContainText('Laptop or exam software');
  await page.setViewportSize({ width: 390, height: 844 });
  await noOverflow(page);
});

test('practice-area pages are full guides with FAQ schema and guide links', async ({ page, request }) => {
  for (const slug of ['contracts', 'start-a-business', 'real-estate', 'employment', 'intellectual-property', 'estate-planning', 'family-law', 'consumer-rights']) {
    const html = await (await request.get(`/specialties/${slug}/`)).text();
    expect(html).toContain('"@type":"FAQPage"');
    expect(html).not.toMatch(DASH);
    await boot(page, `/specialties/${slug}/`);
    const text = await page.locator('main').innerText();
    expect(text.split(/\s+/).length, slug).toBeGreaterThan(450);
    await expect(page.locator('main a[href^="/find-lawyer/?specialty="]')).toHaveCount(1);
  }
  await boot(page, '/specialties/contracts/');
  await expect(page).toHaveTitle('Contract Lawyers for Small Businesses: Review and Drafting | LegalGrads');
  await expect(page.locator('main a[href="/resources/small-business-legal-work-outside-court/"]').first()).toBeVisible();
});

test('tracker hub, state tracker, and for-attorneys link to the new guides', async ({ request }) => {
  const hub = await (await request.get('/resources/post-bar-licensing-tracker/')).text();
  expect(hub).toContain('href="/resources/bar-exam-cost-by-state/"');
  expect(hub).toContain('href="/resources/new-lawyer-iolta-malpractice-insurance/"');
  const tx = await (await request.get('/resources/post-bar-licensing-tracker/texas/')).text();
  expect(tx).toContain('href="/resources/bar-exam-cost-by-state/"');
  const attorneys = await (await request.get('/for-attorneys/')).text();
  expect(attorneys).toContain('href="/resources/new-lawyer-iolta-malpractice-insurance/"');
});

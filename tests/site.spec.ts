import { readFile } from 'node:fs/promises';
import { expect, test } from '@playwright/test';
import { boot, noOverflow } from './helpers';

test('home is a real directory pitch with no fictional attorneys', async ({ page }) => {
  await boot(page);
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Find a lawyer for your business.');
  await expect(page.locator('main')).toContainText('Fresh out of law school. Licensed near you.');
  await expect(page.getByTestId('attorney-announcement')).toHaveCount(0);
  await expect(page.getByTestId('home-how')).toContainText('Browse attorneys near you');
  const joined = `Joined ${new Date().getFullYear()}`;
  await expect(page.getByTestId('nav-claim')).toHaveText('Claim your free profile');
  await expect(page.getByTestId('nav-claim')).toHaveAttribute('href', '/claim/');
  await expect(page.locator('header')).not.toContainText('Sign in');
  await expect(page.getByTestId('home-attorney-cta')).toHaveText('Attorneys: claim your free profile');
  await expect(page.getByTestId('home-find')).toHaveText('Find an attorney');
  await expect(page.locator('main')).not.toContainText(/\bHire\b|Ready to work for you/);
  await expect(page.locator('footer')).not.toContainText('Referral disclosure');
  await expect(page.locator('footer a[href="/pricing/"]')).toHaveCount(0);
  await expect(page.locator('footer a[href="/free-listing-promise/"]')).toHaveCount(1);
  await expect(page.locator('footer')).toContainText('Directory disclosure');
  await expect(page.getByTestId('home-attorney-cta')).toHaveAttribute('href', '/claim/');
  await expect(page.getByTestId('hero-sample-note')).toHaveText('Sample previews, not real attorneys');
  expect(await page.locator('main').innerText()).not.toMatch(/Real lawyers|\u2728/);
  const forAttorneys = page.getByTestId('home-for-attorneys');
  await expect(forAttorneys).toContainText(joined);
  await expect(forAttorneys).not.toContainText('Early Attorney');
  await expect(forAttorneys).not.toContainText('Founding Member');
  await expect(forAttorneys).toContainText('Free listing');
  await expect(forAttorneys).toContainText('Checked by hand');
  await expect(forAttorneys).toContainText('No referral fee');
  await expect(page.getByTestId('home-apply')).toHaveText('Join free');
  await expect(page.getByTestId('home-apply')).toHaveAttribute('href', '/join/');
  await expect(page.getByTestId('hero-sample-card')).toHaveCount(2);
  for (const card of await page.getByTestId('hero-sample-card').all()) {
    await expect(card).toContainText('Sample listing');
    await expect(card.locator('img')).toHaveAttribute('alt', /Sample listing photo/);
    expect(await card.locator('img').evaluate((img: HTMLImageElement) => img.complete && img.naturalWidth > 0)).toBe(true);
  }
  await expect(page.getByTestId('benefit-verified')).toBeVisible();
  await expect(page.getByTestId('benefit-more-affordable')).toContainText('Free to browse');
  expect(await page.locator('body').innerText()).not.toMatch(/More Affordable|\/hr|set the rate/i);
  await expect(page.getByTestId('benefit-newly-licensed')).toBeVisible();
  await expect(page.getByTestId('benefit-wide-range')).toBeVisible();
  const body = await page.locator('body').innerText();
  expect(body).not.toMatch(/Interactive demo|Maya R|Jordan K|fictional/i);
  expect(body).not.toMatch(/\bDEMO\b/);
  expect(body).not.toMatch(/Early Attorney|Founding Member|first year|forever/i);
  await page.getByTestId('waitlist-email').fill('reader@example.com');
  await page.getByTestId('waitlist-submit').click();
  await expect(page.getByTestId('waitlist-mailto')).toHaveAttribute('href', /mailto:ryan@legalgrads.com/);
  await expect(page.getByTestId('waitlist-mailto')).toHaveAttribute('href', /reader%40example.com/);
  const updatesTop = await page.getByTestId('home-updates').evaluate((el) => el.getBoundingClientRect().top + window.scrollY);
  const browseTop = await page.getByTestId('home-browse').evaluate((el) => el.getBoundingClientRect().top + window.scrollY);
  expect(updatesTop).toBeGreaterThan(browseTop);
});

test('home hero searches the directory by state and city', async ({ page }) => {
  for (const [width, height] of [[320, 700], [390, 844], [1440, 900]]) {
    await page.setViewportSize({ width, height });
    await boot(page);
    await noOverflow(page);
    await page.getByTestId('home-state').selectOption('CA');
    await expect(page.locator('#home-city-options option[value="Los Angeles"]')).toHaveCount(1);
    await page.getByTestId('home-city').fill('San Diego');
    await page.getByTestId('home-find').click();
    await expect(page).toHaveURL(/\/find-lawyer\/\?state=CA&city=San\+Diego/);
    await expect(page.getByTestId('filter-state')).toHaveValue('CA');
  }
});

test('directory lists unclaimed State Bar profiles and keeps the waitlist', async ({ page }) => {
  await boot(page, '/find-lawyer/?specialty=contracts');
  await expect(page.getByTestId('filter-state')).toBeVisible();
  await expect(page.getByText('No profiles match those filters.')).toBeVisible();
  await expect(page.getByTestId('public-record-index').locator('a[href="/attorneys/ca/"]')).toHaveCount(1);
  await expect(page.getByTestId('public-record-index').locator('a[href="/attorneys/ca/los-angeles/"]')).toHaveCount(0);
  await expect(page.getByLabel('Practice area')).toHaveValue('contracts');
  await expect(page.getByTestId('clear-all')).toBeVisible();
  await page.getByTestId('directory-email').fill('casey@example.com');
  await page.getByTestId('directory-waitlist').click();
  await expect(page.getByTestId('directory-mailto')).toHaveAttribute('href', /casey%40example.com/);
  const body = await page.locator('body').innerText();
  expect(body).not.toMatch(/Maya|Jordan Example|fictional review/i);
});

test('empty practice-area search keeps the location and offers the broader results', async ({ page }) => {
  await boot(page, '/find-lawyer/?state=CA&specialty=contracts&city=San+Diego');
  const empty = page.getByTestId('empty-recovery');
  await expect(empty).toContainText('We do not yet have a claimed profile listing Contracts in San Diego.');
  await expect(empty).toContainText('their services have not been confirmed');
  const recover = page.getByTestId('recover-specialty');
  await expect(recover).toHaveText(/^View all San Diego profiles \([\d,]+\)$/);
  const count = Number(((await recover.innerText()).match(/\(([\d,]+)\)/)![1]).replace(/,/g, ''));
  expect(count).toBeGreaterThan(100);
  const recoverTop = await recover.evaluate((el) => el.getBoundingClientRect().top);
  const emailTop = await page.getByTestId('directory-email').evaluate((el) => el.getBoundingClientRect().top);
  expect(emailTop).toBeGreaterThan(recoverTop);
  await recover.click();
  await expect(page).toHaveURL(/state=CA/);
  await expect(page).toHaveURL(/city=San\+Diego/);
  await expect(page).not.toHaveURL(/specialty=/);
  await expect(page.getByTestId('filter-state')).toHaveValue('CA');
  await expect(page.getByTestId('empty-recovery')).toHaveCount(0);
});

test('free listing application keeps every field in the email fallback', async ({ page }) => {
  await boot(page, '/for-attorneys/');
  await expect(page.getByTestId('founding-cta')).toHaveText('Join free');
  await expect(page.getByTestId('sample-listing')).toContainText(`Joined ${new Date().getFullYear()}`);
  await expect(page.getByTestId('sample-listing')).not.toContainText('not a rating');
  await expect(page.getByTestId('joined-footnote')).toContainText('not a rating');
  await expect(page.getByTestId('sample-listing')).not.toContainText('Early Attorney');
  await expect(page.getByTestId('sample-listing')).not.toContainText('Founding Member');
  await expect(page.getByTestId('sample-listing')).toContainText('Find an attorney');
  await expect(page.locator('main')).toContainText('Your email stays private. Clients reach you through our secure contact form.');
  await expect(page.getByTestId('message-attorney')).toContainText('Message this attorney');
  await expect(page.getByTestId('message-honeypot')).not.toBeInViewport();
  await page.getByTestId('message-name').fill('Casey Client');
  await page.getByTestId('message-email').fill('casey.client@example.com');
  await page.getByTestId('message-body').fill('Please see https://example.com/offer about my lease.');
  await page.getByTestId('message-consent').check();
  await page.getByTestId('message-submit').click();
  await expect(page.getByTestId('message-body')).toHaveAttribute('aria-invalid', 'true');
  await expect(page.getByText('Please remove links; describe your situation in words')).toBeVisible();
  await expect(page.getByTestId('message-status')).toHaveCount(0);
  await page.getByTestId('message-body').fill('I would like to ask about a lease review.');
  await page.getByTestId('message-submit').click();
  await expect(page.getByTestId('message-status')).toContainText('your email stays private');
  await expect(page.getByRole('heading', { name: 'Is Legalgrads a referral service?' })).toBeVisible();
  await expect(page.getByTestId('invite-classmate')).toBeVisible();
  await page.getByTestId('founding-cta').click();
  await expect(page).toHaveURL(/#record/);
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Join Legalgrads free');
  await expect(page.getByTestId('step-count')).toHaveText('Step 1 of 5 · Record');
  await expect(page.getByRole('progressbar', { name: 'Progress' })).toHaveAttribute('aria-valuenow', '1');
  await expect(page.getByTestId('apply-bar')).toHaveAttribute('maxlength', '16');
  await page.getByTestId('apply-next').click();
  await expect(page.getByText('Choose the state where you are licensed.')).toBeVisible();
  await expect(page.getByText('Use letters, digits, and hyphens only, up to 16.')).toBeVisible();
  await expect(page.getByTestId('apply-state').locator('option')).toHaveCount(52);
  await page.getByTestId('apply-state').selectOption('CA');
  await expect(page.getByTestId('bar-lookup')).toHaveAttribute('href', 'https://apps.calbar.ca.gov/attorney/LicenseeSearch/QuickSearch');
  await expect(page.getByTestId('step-dots').locator('li')).toHaveCount(5);
  await expect(page.locator('h1')).toHaveCSS('font-weight', '900');
  await page.getByTestId('apply-bar').fill('12-ab');
  await expect(page.getByTestId('apply-bar')).toHaveValue('12-ab');
  await page.getByTestId('apply-bar').fill('123456');
  await page.getByTestId('apply-admitted').fill('2099-01-01');
  await page.getByTestId('apply-next').click();
  await expect(page.getByText('Admission date cannot be in the future.')).toBeVisible();
  await page.getByTestId('apply-admitted').fill('2020-06-01');
  await page.getByTestId('apply-next').click();
  await expect(page).toHaveURL(/#you/);
  const stepTop = await page.locator('#join-step').evaluate((el) => el.getBoundingClientRect().top);
  expect(stepTop).toBeGreaterThanOrEqual(0);
  expect(stepTop).toBeLessThan(48);
  await expect(page.getByTestId('apply-phone')).toHaveAttribute('type', 'tel');
  await expect(page.getByTestId('apply-phone')).toHaveAttribute('autocomplete', 'tel');
  await expect(page.getByTestId('apply-phone')).toHaveAttribute('aria-required', 'true');
  await expect(page.getByText('Required so we can reach you about your application and state bar check. Private unless you choose to show it on your listing.')).toBeVisible();
  await page.getByTestId('apply-name').fill('Alex Rivera');
  await page.reload();
  await expect(page.getByTestId('apply-name')).toHaveValue('Alex Rivera');
  await page.getByTestId('apply-email').fill('alex.rivera@example.com');
  await page.getByTestId('apply-phone').fill('555-1212');
  await page.getByTestId('apply-next').click();
  await expect(page.getByText('Enter a 10-digit US phone number.')).toBeVisible();
  await expect(page).toHaveURL(/#you/);
  await page.getByTestId('apply-phone').fill('4155551212');
  await expect(page.getByTestId('apply-phone')).toHaveValue('(415) 555-1212');
  await page.getByTestId('apply-next').click();
  await page.goBack();
  await expect(page).toHaveURL(/#you/);
  await expect(page.getByTestId('apply-name')).toHaveValue('Alex Rivera');
  await page.getByTestId('apply-next').click();
  await page.getByTestId('apply-specialty-contracts').click();
  await page.getByTestId('apply-specialty-real-estate').click();
  await page.getByTestId('apply-next').click();
  await expect(page.getByText('Separate cities with commas, for example: Springfield, Riverside.')).toBeVisible();
  await expect(page.getByText('Separate languages with commas, for example: English, Spanish.')).toBeVisible();
  await expect(page.getByTestId('apply-cities')).not.toHaveAttribute('placeholder', /.+/);
  await expect(page.getByText(/admitted to the bar in 2025/)).toBeVisible();
  await expect(page.getByRole('button', { name: 'Choose photo' })).toBeVisible();
  await expect(page.getByText('Drag the zoom to frame the circle.')).toHaveCount(0);
  await page.getByTestId('apply-cities').fill('Oakland');
  await page.getByTestId('apply-languages').fill('English, Spanish');
  await page.getByTestId('apply-bio').fill('I help East Bay clients with everyday contracts and residential paperwork.');
  await expect(page.getByTestId('bio-count')).toContainText('/ 600');
  await page.getByTestId('apply-next').click();
  await expect(page.getByTestId('step-count')).toHaveText('Step 5 of 5 · Review');
  await expect(page.getByTestId('listing-preview')).toContainText('Alex Rivera');
  await expect(page.getByTestId('listing-preview')).not.toContainText('not a rating');
  await expect(page.getByTestId('listing-message-preview')).toContainText('Message this attorney');
  await expect(page.getByTestId('listing-message-preview')).toContainText('Your email stays hidden.');
  await expect(page.getByTestId('listing-location')).toHaveText('California · Oakland');
  await expect(page.getByTestId('listing-languages')).toContainText('English, Spanish');
  await expect(page.getByTestId('listing-preview').getByText('I help East Bay clients', { exact: false })).toHaveCount(1);
  await expect(page.getByTestId('review-privacy')).toBeVisible();
  await expect(page.locator('main')).not.toContainText('Clients contact me directly');
  await expect(page.getByTestId('listing-details')).toContainText('Phone visibility');
  await expect(page.getByTestId('listing-details')).toContainText('Insurance');
  await expect(page.getByTestId('listing-preview').locator('input, textarea, select, button')).toHaveCount(0);
  await expect(page.getByRole('heading', { name: 'Listing details' })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Phone visibility' })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Insurance' })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Terms' })).toBeVisible();
  await expect(page.getByText('Optional', { exact: true })).toBeVisible();
  await expect(page.getByText("I don't. I'll tell clients in writing if my state's rules require it.")).toBeVisible();
  await expect(page.locator('main')).not.toContainText('1.4.2');
  await expect(page.locator('main')).not.toContainText('Show your email on the public listing?');
  await expect(page.locator('main')).not.toContainText('How else clients reach you');
  await expect(page.getByTestId('apply-phone-public')).not.toBeChecked();
  await expect(page.getByTestId('apply-phone-private')).toBeChecked();
  await page.getByTestId('apply-contact').fill('javascript:alert(1)');
  await page.getByTestId('application-submit').click();
  await expect(page.getByText('That contact method is not allowed.')).toBeVisible();
  await page.getByTestId('apply-contact').fill('alex.rivera@example.com');
  await page.getByTestId('application-submit').click();
  await expect(page.getByText('Use an https link. Your email stays private.')).toBeVisible();
  await page.getByTestId('apply-contact').fill('');
  await page.getByTestId('application-submit').click();
  await expect(page.getByText('Enter a full https link, or leave this blank.')).toHaveCount(0);
  await page.getByTestId('apply-contact').fill('https://example.com/book');
  await page.getByTestId('apply-insured').check();
  await expect(page.getByTestId('listing-preview')).toContainText('Insured');
  await page.getByTestId('apply-terms').check();
  await page.getByTestId('application-submit').click();
  await expect(page).toHaveURL(/confirmation/);
  await expect(page.getByRole('heading', { level: 1 })).toContainText('within 2 business days');
  await expect(page.getByTestId('verification-explainer')).toContainText('ryan@legalgrads.com');
  await expect(page.getByTestId('application-reference')).toHaveText(/LG-/);
  const mailto = page.getByRole('link', { name: 'Email us your application' });
  await expect(mailto).toHaveAttribute('href', /mailto:ryan@legalgrads.com/);
  const decoded = decodeURIComponent(await mailto.getAttribute('href') ?? '');
  expect(decoded).toContain('Alex Rivera');
  expect(decoded).toContain('alex.rivera@example.com');
  expect(decoded).toContain('(415) 555-1212');
  expect(decoded).toContain('123456');
  expect(decoded).toContain('2020-06-01');
  expect(decoded).toContain('Oakland');
  expect(decoded).toContain('English, Spanish');
  expect(decoded).toContain('State of licensure: California (CA)');
  expect(decoded).not.toMatch(/Rate:/);
  expect(decoded).toContain('https://example.com/book');
  expect(decoded).toContain('Email on public listing: no');
  expect(decoded).toContain('Contracts');
  expect(decoded).toContain('I carry professional liability insurance');
  expect(decoded).not.toMatch(/supabase|PGRST|row level/i);
  const confirmation = await page.locator('body').innerText();
  const joined = `Joined ${new Date().getFullYear()}`;
  expect(confirmation.match(new RegExp(joined, 'g'))).toHaveLength(1);
  expect(confirmation.match(/within 2 business days/gi)).toHaveLength(1);
  expect(confirmation).toMatch(/not a rating/i);
  expect(confirmation).toMatch(/not a benefit to clients/i);
  expect(confirmation).toMatch(/after approval/i);
  expect(confirmation).not.toMatch(/\bInsured\b/);
  expect(confirmation).not.toMatch(/Early Attorney|Founding Member|first year|forever/i);
  await expect(page.getByTestId('share-panel')).toHaveCount(0);
  await expect(page.getByRole('button', { name: /Download/ })).toHaveCount(0);
});

test('join mobile pins the action bar and uses a one-line footer', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await boot(page, '/join/');
  const bar = page.getByTestId('apply-actions');
  const barBox = await bar.boundingBox();
  expect(barBox).toBeTruthy();
  expect(barBox!.y + barBox!.height).toBeGreaterThan(830);
  expect(barBox!.y + barBox!.height).toBeLessThanOrEqual(845);
  const field = await page.getByTestId('apply-state').boundingBox();
  expect(field!.y + field!.height).toBeLessThanOrEqual(barBox!.y + 1);
  const footer = page.getByTestId('join-footer');
  await expect(footer).toContainText('© 2026 LegalGrads');
  await expect(footer.getByRole('link', { name: 'Terms' })).toHaveAttribute('href', '/terms/');
  await expect(footer.getByRole('link', { name: 'Privacy' })).toHaveAttribute('href', '/privacy/');
  await expect(page.getByRole('heading', { name: 'Product' })).toHaveCount(0);
  await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
  const footerBox = await footer.boundingBox();
  const barAfter = await bar.boundingBox();
  expect(footerBox!.y + footerBox!.height).toBeLessThanOrEqual(barAfter!.y + 1);
  await page.goto('/join/confirmation/');
  await expect(page.getByTestId('join-footer')).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Product' })).toHaveCount(0);
  await expect(page.getByTestId('apply-actions')).toHaveCount(0);
});

test('application shows inline errors and the mobile step count', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 });
  await boot(page, '/join/');
  await page.getByTestId('apply-next').click();
  await expect(page.getByTestId('apply-state')).toBeFocused();
  await expect(page.getByTestId('apply-state')).toHaveAttribute('aria-invalid', 'true');
  await page.goto('/join/#you');
  await expect(page.getByTestId('step-count')).toHaveText('Step 2 of 5 · You');
  await expect(page.getByTestId('step-count')).toHaveAttribute('aria-current', 'step');
  await expect(page.getByRole('progressbar', { name: 'Progress' })).toHaveAttribute('aria-valuenow', '2');
  await expect(page.getByRole('button', { name: 'Continue' })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Back' })).toBeVisible();
});

test('policies name Legalgrads and do not charge a referral fee', async ({ page }) => {
  await boot(page, '/attorney-terms/');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Attorney Terms');
  await expect(page.locator('main')).toContainText('In short:');
  const terms = await page.locator('main').innerText();
  expect(terms).toContain('Legalgrads');
  expect(terms).toMatch(/no referral fee/i);
  expect(terms).toMatch(/no share of (your )?legal fees/i);
  expect(terms).toContain('ryan@legalgrads.com');
  expect(terms).toMatch(/never charge for listings or placement/i);
  expect(terms).not.toMatch(/flat fee for extra visibility|sponsored|premium/i);
  expect(terms).toMatch(/not a quality rating/i);
  expect(terms).toMatch(/not a benefit to clients/i);
  expect(terms).not.toMatch(/Early Attorney|Founding Member|first year|forever/i);
  await page.goto('/privacy/');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Privacy Policy');
  await expect(page.locator('main')).toContainText('messages are screened automatically for spam');
  await page.goto('/terms/');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Terms of Service');
  await expect(page.getByText('© 2026 LegalGrads. Informational resource only; not legal advice.')).toBeVisible();
  await page.goto('/pricing/');
  const pricing = await page.locator('main').innerText();
  expect(pricing).toMatch(/never charge for listings or placement/i);
  expect(pricing).not.toMatch(/premium|sponsored|upgrade/i);
  expect(pricing).toMatch(/does not charge per lead/i);
});

test('phase 2 tools are not linked', async ({ page }) => {
  await boot(page);
  const hrefs = await page.locator('header a, footer a').evaluateAll((nodes) => nodes.map((node) => node.getAttribute('href')));
  expect(hrefs.join(' ')).not.toMatch(/admin\/review|attorney\/login|attorneys\/profile/);
  await page.goto('/admin/review/');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Not public yet');
  await page.goto('/attorney/login/');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Not public yet');
});

test.describe('cookie banner in a consent region', () => {
  test.use({ timezoneId: 'Europe/Berlin' });

test('cookie banner does not cover Continue', async ({ page }) => {
  function overlaps(
    a: { x: number; y: number; width: number; height: number },
    b: { x: number; y: number; width: number; height: number },
  ) {
    return a.x < b.x + b.width - 1 && a.x + a.width > b.x + 1 && a.y < b.y + b.height - 1 && a.y + a.height > b.y + 1;
  }
  for (const size of [
    { width: 390, height: 844 },
    { width: 1024, height: 800 },
    { width: 1440, height: 900 },
  ]) {
    await page.setViewportSize(size);
    await page.goto('/join/#areas');
    await expect(page.getByTestId('cookie-banner')).toBeVisible();
    await expect(page.getByTestId('step-count')).toHaveText('Step 3 of 5 · Areas');
    const cookie = await page.getByTestId('cookie-banner').boundingBox();
    const bar = await page.getByTestId('apply-actions').boundingBox();
    const next = await page.getByTestId('apply-next').boundingBox();
    expect(cookie && bar && next).toBeTruthy();
    expect(overlaps(cookie!, bar!)).toBe(false);
    expect(overlaps(cookie!, next!)).toBe(false);
    await page.getByTestId('apply-next').click({ trial: true });
  }
});

test('cookie choice persists', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByTestId('cookie-banner')).toBeVisible();
  await page.getByTestId('cookie-reject').click();
  await page.reload();
  await expect(page.getByTestId('cookie-banner')).toHaveCount(0);
});

});

test('layout holds at 375px', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 });
  for (const path of ['/', '/find-lawyer/', '/for-attorneys/', '/join/', '/privacy/']) {
    await boot(page, path);
    await noOverflow(page);
  }
});

test('CA calculator compares now vs Dec 1 and honors Fee Scaling rules', async ({ page }) => {
  await page.goto('/resources/post-bar-licensing-tracker/california/');
  const calc = page.getByTestId('swearing-in-calculator');
  await expect(calc.getByRole('heading', { name: 'Should I wait until December 1?' })).toBeVisible();
  await calc.getByRole('button', { name: 'Nov 20, 2026' }).click();
  await expect(page.getByTestId('compare-now')).toContainText('$897');
  await expect(page.getByTestId('compare-dec1')).toContainText('$598');
  await expect(page.getByTestId('compare-savings')).toContainText('Waiting 11 days saves $299');
  await page.getByTestId('fee-scaling').check();
  await expect(page.getByTestId('annual-amount')).toContainText('$460.25');
  await expect(page.getByTestId('relief-note')).toContainText('stays at $299');
  await page.getByTestId('fee-waiver').check();
  await expect(page.getByTestId('annual-amount')).toContainText('$323');
  await expect(page.getByTestId('fee-due')).toContainText('not a payment deadline');
  await expect(page.getByTestId('ca-budget')).toContainText('$55');
  await expect(page.getByTestId('nat-mcle')).toContainText('separate requirement');
  const downloadPromise = page.waitForEvent('download');
  await page.getByTestId('ics-download').click();
  const download = await downloadPromise;
  const icsPath = await download.path();
  expect(icsPath).toBeTruthy();
  const ics = await readFile(icsPath!, 'utf8');
  expect(ics).toContain('Check for your CA State Bar fee invoice');
  expect(ics).not.toContain('Pay CA State Bar initial license fee');
  expect(ics).not.toContain('DTSTART;VALUE=DATE:20261220');
  expect(ics).not.toContain('DTSTART;VALUE=DATE:20270104');
  await calc.getByRole('button', { name: 'Dec 1, 2026' }).click();
  await expect(page.getByTestId('cost-compare')).toHaveCount(0);
  await expect(page.getByTestId('decision-engine')).toHaveCount(0);
  await expect(page.getByTestId('calc-result')).toContainText('$0 first license fee');
});

test('CA decision engine uses live pay and bonus, and the page drops the duplicate fee list', async ({ page }) => {
  await page.goto('/resources/post-bar-licensing-tracker/california/');
  await expect(page.getByRole('heading', { name: 'Costs', exact: true })).toHaveCount(0);
  await expect(page.getByTestId('receipt-relief')).toContainText('25% Fee Scaling');
  await expect(page.getByTestId('receipt-relief')).toContainText('$460.25');
  await expect(page.getByTestId('receipt-relief')).toContainText('50% Fee Waiver');
  await expect(page.getByTestId('receipt-relief')).toContainText('$323');
  const oath = page.getByTestId('oath-rejection');
  await expect(oath).toContainText("Don't get your Oath Packet rejected");
  await expect(oath).toContainText('Date trap');
  await expect(oath).toContainText('Electronic seal trap');
  await expect(oath.getByRole('link', { name: 'Los Angeles Superior Court' })).toHaveAttribute('href', /lacourt\.ca\.gov/);
  await expect(oath.getByRole('link', { name: 'Sacramento Superior Court' })).toHaveAttribute('href', /saccourt\.ca\.gov/);
  await expect(page.getByTestId('embed-box')).toContainText('height="680"');
  await expect(page.locator('body')).not.toContainText('Launching soon');

  await page.getByTestId('hourly-input').fill('0');
  await page.getByTestId('bonus-input').fill('0');
  await expect(page.getByTestId('verdict')).toContainText('Verdict: wait until December 1');
  await page.getByTestId('bonus-input').fill('1000');
  await expect(page.getByTestId('verdict')).toContainText('Verdict: swear in now');
  await expect(page.getByTestId('verdict-net')).toContainText('$1,000 bonus');
  await page.getByTestId('bonus-input').fill('0');
  await page.getByTestId('hourly-input').fill('18');
  await expect(page.getByTestId('verdict-net')).toContainText('7 workdays × 8 hrs × $18/hr');
  await expect(page.getByTestId('verdict')).toContainText('Verdict: swear in now');

  await page.getByTestId('oath-date').fill('2026-07-15');
  await expect(page.getByTestId('decision-engine')).toHaveCount(0);
  await expect(page.getByTestId('cost-compare')).toBeVisible();
  await expect(page.getByTestId('mcle-cards')).toContainText('A-G');
  await expect(page.getByTestId('mcle-cards')).toContainText('Mar 30, 2028');
  await expect(page.getByTestId('mcle-cards')).toContainText('H-M');
  await expect(page.getByTestId('mcle-cards')).toContainText('Mar 30, 2027');
  await expect(page.getByTestId('mcle-cards')).toContainText('N-Z');
  await expect(page.getByTestId('mcle-cards')).toContainText('Mar 30, 2029');
});

test('CA embed HTML has no site chrome and includes calculator labels', async ({ request }) => {
  const html = await (await request.get('/embed/california-fee-calculator/')).text();
  expect(html).not.toMatch(/<header[\s>]/i);
  expect(html).not.toMatch(/<footer[\s>]/i);
  expect(html).not.toMatch(/<nav[\s>]/i);
  expect(html).toContain('Source:');
  expect(html).toContain('LegalGrads.com');
  expect(html).toContain('Nov 20, 2026');
  expect(html).toContain('Dec 1, 2026');
  expect(html).toContain('Jan 5, 2027');
  expect(html).toContain('25% Fee Scaling');
  expect(html).toContain('50% Fee Waiver');
  expect(html).toContain('Paying myself');
  expect(html).toContain('Raise on admission');
  expect(html).toContain('Employer pays dues');
  expect(html).toContain('Hourly pay increase upon admission');
  expect(html).toContain('One-time bar passage bonus');
  expect(html).toContain('A-G');
  expect(html).toContain('H-M');
  expect(html).toContain('N-Z');
  expect(html).toContain('Mar 30, 2028');
  expect(html).toContain('Mar 30, 2027');
  expect(html).toContain('Mar 30, 2029');
  expect(html).not.toMatch(/<(div|fieldset)[^>]*role="group"[^>]*>\s*<\/\1>/);
  expect(html).not.toContain('Launching soon');
  const embedBody = html.replace(/<script[\s\S]*?<\/script>/g, '');
  for (const label of ['Quick dates', 'Low-income fee relief', 'Your situation', 'Last name']) {
    const group = embedBody.match(new RegExp(`<(div|fieldset)[^>]*(?:role="group"[^>]*aria-label="${label}"|aria-label="${label}"[^>]*role="group")[^>]*>[\\s\\S]*?</\\1>`));
    expect(group, `embed ${label}`).toBeTruthy();
    expect(group![0]).toMatch(/<(button|input)\b/);
  }
  expect(embedBody).toContain('Verdict: swear in now');
  expect(embedBody).toContain('7<!-- --> workdays');
  const pageHtml = await (await request.get('/resources/post-bar-licensing-tracker/california/')).text();
  const body = pageHtml.replace(/<script[\s\S]*?<\/script>/g, '');
  expect(body).not.toMatch(/<div[^>]*role="group"[^>]*>\s*<\/div>/);
  expect(body).toContain('Nov 20, 2026');
  expect(body).toContain('Hourly pay increase upon admission');
  expect(body).toContain('Paid hours a day affected by the raise');
  expect(body).toContain('Mar 30, 2028');
  expect(body).toContain('Verdict: swear in now');
  expect(body).toContain('7<!-- --> workdays');
  expect(body).toContain('Estimated using 2026 fees');
  expect(body).toContain('48.3% passed');
  expect(body).toContain('Florida is on that list');
  expect(body).toContain('D.C. and Colorado are not');
  expect(body).toContain('>TBA<');
  expect(body).toContain('Dec. 2, 2026');
  expect(body).toContain('Bovard Auditorium');
  for (const label of ['Quick dates', 'Low-income fee relief', 'Your situation', 'Last name']) {
    const group = body.match(new RegExp(`<(div|fieldset)[^>]*(?:role="group"[^>]*aria-label="${label}"|aria-label="${label}"[^>]*role="group")[^>]*>[\\s\\S]*?</\\1>`));
    expect(group, label).toBeTruthy();
    expect(group![0]).toMatch(/<(button|input)\b/);
  }
  expect(body).not.toContain('about 2.5 times New York');
  const retake = await (await request.get('/resources/post-bar-licensing-tracker/california/retake/')).text();
  expect(retake).toContain('48.3%');
});

test('CA calculator link keeps oath date, pay, and MCLE group', async ({ page }) => {
  await page.context().grantPermissions(['clipboard-read', 'clipboard-write']);
  await page.goto('/resources/post-bar-licensing-tracker/california/?oath=2026-11-20&who=bump&hourly=5&bonus=0&mcle=2');
  await expect(page.getByTestId('verdict')).toContainText('Verdict: wait until December 1');
  await expect(page.getByTestId('mcle-2')).toHaveAttribute('aria-pressed', 'true');
  await page.getByTestId('bonus-input').fill('3000');
  await expect(page.getByTestId('verdict')).toContainText('swear in now');
  await expect(page).toHaveURL(/bonus=3000/);
  await page.getByTestId('copy-plan').click();
  const copied = await page.evaluate(() => navigator.clipboard.readText());
  expect(copied).toContain('/resources/post-bar-licensing-tracker/california/');
  expect(copied).toContain('oath=2026-11-20');
  expect(copied).toContain('mcle=2');
});

test('join roster lookup prefills a record and still requires the email code', async ({ page }) => {
  await boot(page, '/join/?state=CA&bar=369241');
  await expect(page.getByTestId('roster-match')).toContainText('Callie Yahyavi');
  await expect(page.getByTestId('roster-match')).toContainText('Western State College of Law at Westcliff');
  await expect(page.getByTestId('roster-match')).toContainText('Escondido');
  await expect(page.getByTestId('roster-match')).toContainText('Sep 2026');
  await expect(page.getByTestId('roster-match')).toContainText('does not claim the profile');
  await expect(page.getByTestId('apply-admitted')).toHaveValue('2026-09-18');
  await page.getByRole('link', { name: 'Claim this profile with an email code' }).click();
  await expect(page).toHaveURL(/\/claim\/\?profile=/);
  await expect(page.getByTestId('claim-listing')).toContainText('Callie Yahyavi');
});

test('join roster lookup keeps a year-only admission as a year', async ({ page }) => {
  await boot(page, '/join/?state=NY&bar=4924791');
  await expect(page.getByTestId('roster-match')).toContainText('Amanda Michele Pardee');
  await expect(page.getByTestId('roster-match')).toContainText('2025');
  await expect(page.getByTestId('roster-match')).toContainText('not a graduation date');
  await expect(page.getByTestId('apply-admitted')).toHaveValue('');
});

test('Virginia tracker cites the State Bar email for dues and a free A&O ceremony', async ({ page }) => {
  await page.goto('/resources/post-bar-licensing-tracker/virginia/');
  await expect(page.getByTestId('upfront')).toContainText('$0 to $160');
  const receipt = page.getByTestId('gatekeeping-receipt');
  await expect(receipt).toContainText('$160');
  await expect(receipt).toContainText('$62.50');
  await expect(receipt).toContainText('Source: Virginia State Bar, Regulatory Compliance/Membership, email to LegalGrads, Nov 11, 2026');
  const ceremony = page.getByTestId('ceremony-table');
  await expect(ceremony).toContainText('Admission & Orientation (A&O) Ceremony');
  await expect(ceremony).toContainText('Dec 2, 2026');
  await expect(ceremony).toContainText('Fee: $0');
  await expect(page.locator('main')).toContainText('Dues are waived for anyone admitted or licensed in April, May or June.');
});

test('South Dakota tracker cites the Board email for the 2026 swearing-in', async ({ page }) => {
  await page.goto('/resources/post-bar-licensing-tracker/south-dakota/');
  const ceremony = page.getByTestId('ceremony-table');
  await expect(ceremony).toContainText('Annual swearing-in ceremony');
  await expect(ceremony).toContainText('Sept 25, 2026');
  await expect(ceremony).toContainText('Fee: $0');
  await expect(page.locator('main')).toContainText('anyone who passed the February or July exam that year may take part');
  await expect(page.locator('main')).toContainText('South Dakota Board of Bar Examiners, email reply, Nov 13, 2026');
});

test('Missouri tracker cites the Board email for swearing-in ceremonies', async ({ page }) => {
  await page.goto('/resources/post-bar-licensing-tracker/missouri/');
  const ceremony = page.getByTestId('ceremony-table');
  await expect(ceremony).toContainText('Swearing-in ceremony for February 2027 examinees');
  await expect(ceremony).toContainText('May 21, 2027');
  await expect(ceremony).toContainText('Oct 22, 2027');
  await expect(ceremony).toContainText('Oct 16, 2026');
  await expect(ceremony).toContainText('Fee: $0');
  await expect(page.locator('main')).toContainText('no fee assessed to attorneys who passed the bar examination');
  await expect(page.locator('main')).toContainText('Missouri Board of Law Examiners, email to LegalGrads, Nov 13, 2026');
});

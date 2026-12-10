import { expect, test } from '@playwright/test';
import news from '../src/data/news.json';
import { boot } from './helpers';

const story = news[0];

test('legal news index lists stories newest first', async ({ page }) => {
  await page.goto('/news/');
  await expect(page.getByRole('heading', { level: 1, name: 'Legal news' })).toBeVisible();
  const dates = await page.locator('[data-testid="news-index"] time').evaluateAll((els) => els.map((e) => e.getAttribute('datetime') ?? ''));
  expect(dates.length).toBe(news.length);
  expect([...dates].sort().reverse()).toEqual(dates);
});

test('news story has byline, licensed hero, schema and social tags', async ({ page }) => {
  await page.goto(story.path);
  await expect(page.getByRole('heading', { level: 1 })).toHaveText(story.h1);
  await expect(page.getByTestId('news-byline')).toContainText(`By ${story.author}`);
  await expect(page.getByTestId('news-byline').locator('a')).toHaveAttribute('href', '/how-we-build-legalgrads/');
  const html = await page.content();
  expect(html).not.toMatch(/[\u2013\u2014]/);
  const ld = await page.locator('script[type="application/ld+json"]').allTextContents();
  const graph = ld.map((t) => JSON.parse(t)).flatMap((d) => d['@graph'] ?? [d]);
  const types = graph.map((n) => n['@type']);
  expect(types).toContain('NewsArticle');
  expect(types).toContain('BreadcrumbList');
  await expect(page.locator('meta[property="og:type"]')).toHaveAttribute('content', 'article');
  await expect(page.locator('meta[property="og:image"]').first()).toHaveAttribute('content', /\/images\/news\//);
  await expect(page.locator('meta[name="twitter:card"]')).toHaveAttribute('content', 'summary_large_image');
  await expect(page.locator('meta[name="twitter:title"]')).toHaveAttribute('content', story.seoTitle);
  if (story.hero) await expect(page.locator('figure figcaption')).toContainText(story.license);
});

test('news is in the sitemap and footer', async ({ page, request }) => {
  const index = await (await request.get('/sitemap.xml')).text();
  const parts = [...index.matchAll(/<loc>([^<]+)<\/loc>/g)].map((match) => new URL(match[1]).pathname);
  let all = '';
  for (const part of parts) all += await (await request.get(part)).text();
  expect(all).toContain(`<loc>https://legalgrads.com${story.path}</loc>`);
  expect(all).toContain('<loc>https://legalgrads.com/news/</loc>');
  await boot(page);
  await expect(page.locator('footer a[href="/news/"]')).toHaveText('Legal news');
});

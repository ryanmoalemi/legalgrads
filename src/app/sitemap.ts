import type { MetadataRoute } from 'next';
import pageLastmod from '@/data/page-lastmod.json';
import { SPECIALTIES, SPECIALTIES_UPDATED } from '@/lib/catalog';
import { NATIONAL_STATES } from '@/lib/nationalPostBar';
import { ALL_STATES, TRACKER_PATH } from '@/lib/postBar';
import { REAL_PROFILES, cityGroups, cityPath, groupIndexable, profilePath } from '@/lib/profiles';
import { GUIDES, RESOURCES_PATH } from '@/lib/resources';
import { NEWS, NEWS_PATH } from '@/lib/news';
import { isoDay } from '@/lib/dates';
export const dynamic = 'force-static';
const B = 'https://legalgrads.com';
const STATIC = ['/', '/find-lawyer/', '/for-attorneys/', '/how-it-works/', '/pricing/', '/faq/', '/about/', '/specialties/', '/join/', '/claim/', '/contact/', '/cookie-settings/', '/privacy-request/', '/do-not-sell-or-share/', '/attorney-advertising/',
  '/privacy/', '/terms/', '/disclaimers/', '/directory-disclosure/', '/attorney-terms/', '/free-listing-promise/',
  '/accessibility/', '/security/', '/cookies/', '/legal/', '/data-deletion/', '/report-abuse/', '/how-we-build-legalgrads/', '/sitemap/', '/news/', '/resources/', '/resources/post-bar-licensing-tracker/', '/resources/post-bar-licensing-tracker/california/', '/resources/post-bar-licensing-tracker/california/retake/', '/resources/post-bar-licensing-tracker/new-york/'];
const CHUNK = 45000;
const newest = (days: (string | undefined)[]) => days.filter(Boolean).sort().pop();
const item = (path: string, day?: string): MetadataRoute.Sitemap[number] => ({ url: B + path, ...(day ? { lastModified: day } : {}) });

function trackerDay(slug: string): string | undefined {
  return isoDay(NATIONAL_STATES.find((s) => s.slug === slug)?.lastVerified ?? ALL_STATES.find((s) => s.slug === slug)?.lastVerified);
}

function allItems(): MetadataRoute.Sitemap {
  const groups = cityGroups();
  const indexed = groups.filter(groupIndexable);
  const lastmod = pageLastmod as Record<string, string>;
  const groupDay = new Map(groups.map((g) => [g, newest(g.profiles.map((p) => isoDay(p.lastVerified)))]));
  const trackerAll = newest([...NATIONAL_STATES.map((s) => isoDay(s.lastVerified)), ...ALL_STATES.map((s) => isoDay(s.lastVerified))]);
  const guidesDay = newest(GUIDES.map((g) => isoDay(g.lastVerified)));
  const staticDay = (p: string) => {
    if (p === RESOURCES_PATH) return newest([guidesDay, lastmod[p]]);
    if (p === NEWS_PATH) return newest([...NEWS.map((n) => n.updated), lastmod[p]]);
    if (p === TRACKER_PATH) return newest([trackerAll, lastmod[p]]);
    const tracker = p.startsWith(TRACKER_PATH) ? p.slice(TRACKER_PATH.length).split('/')[0] : '';
    if (tracker) return newest([trackerDay(tracker), lastmod[p]]);
    if (p === '/specialties/') return newest([SPECIALTIES_UPDATED, lastmod[p]]);
    return lastmod[p];
  };
  return [
    ...STATIC.map((p) => item(p, staticDay(p))),
    ...GUIDES.map((g) => item(g.path, isoDay(g.lastVerified))),
    ...NEWS.map((n) => item(n.path, n.updated)),
    ...SPECIALTIES.map((s) => item(`/specialties/${s.slug}/`, SPECIALTIES_UPDATED)),
    ...[...new Set(groups.map((g) => g.state))].map((s) => item(`/attorneys/${s}/`, newest(groups.filter((g) => g.state === s).map((g) => groupDay.get(g))))),
    ...indexed.map((g) => item(cityPath(g.state, g.city), groupDay.get(g))),
    ...REAL_PROFILES.map((p) => item(profilePath(p), isoDay(p.lastVerified))),
    ...NATIONAL_STATES.filter((state) => !STATIC.includes(`${TRACKER_PATH}${state.slug}/`)).map((state) => item(`${TRACKER_PATH}${state.slug}/`, trackerDay(state.slug))),
  ];
}

export async function generateSitemaps() {
  const parts = Math.max(1, Math.ceil(allItems().length / CHUNK));
  return Array.from({ length: parts }, (_, id) => ({ id }));
}

export default async function sitemap({ id }: { id: Promise<string> }): Promise<MetadataRoute.Sitemap> {
  const part = Number(await id);
  const items = allItems();
  const slice = items.slice(part * CHUNK, (part + 1) * CHUNK);
  if (slice.length > 50000) {
    throw new Error(`Sitemap part ${part} has ${slice.length} URLs.`);
  }
  return slice;
}

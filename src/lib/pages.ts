import { getCollection, getEntry, type CollectionEntry } from 'astro:content';
import { z } from 'astro/zod';
import rawSettings from '../content/settings.json';
import { SECTIONS } from './options';

export const HOME_SLUG = 'home';

export interface NavLink {
  href: string;
  label: string;
}

// Mirrors the settings singleton in keystatic.config.ts.
const settingsSchema = z.object({
  siteTitle: z.string(),
  navigation: z
    .array(
      z.object({
        link: z.discriminatedUnion('discriminant', [
          z.object({ discriminant: z.literal('page'), value: z.string().nullable() }),
          z.object({ discriminant: z.literal('section'), value: z.enum(['blog', 'projects', 'team']) }),
          z.object({ discriminant: z.literal('url'), value: z.string() }),
        ]),
        label: z.string().optional(),
      }),
    )
    .default([]),
});

export const settings = settingsSchema.parse(rawSettings);

export function pageHref(page: CollectionEntry<'pages'>) {
  return page.id === HOME_SLUG ? '/' : `/${page.id}/`;
}

/**
 * The main menu from Site settings. Links to deleted pages are dropped.
 * If the menu is empty, falls back to every page (home first, then by title).
 */
export async function getNavLinks(): Promise<NavLink[]> {
  if (settings.navigation.length === 0) {
    const pages = await getCollection('pages');
    return pages
      .sort((a, b) => Number(b.id === HOME_SLUG) - Number(a.id === HOME_SLUG) || a.data.title.localeCompare(b.data.title))
      .map((page) => ({ href: pageHref(page), label: page.data.title }));
  }

  const links: NavLink[] = [];
  for (const { link, label } of settings.navigation) {
    if (link.discriminant === 'page') {
      const page = link.value ? await getEntry('pages', link.value) : undefined;
      if (!page) {
        console.warn(`[menu] Skipping link to missing page "${link.value}"`);
        continue;
      }
      links.push({ href: pageHref(page), label: label || page.data.title });
    } else if (link.discriminant === 'section') {
      const section = SECTIONS.find((s) => s.value === link.value)!;
      links.push({ href: section.href, label: label || section.label });
    } else if (link.value.trim()) {
      links.push({ href: link.value.trim(), label: label || link.value.trim() });
    }
  }
  return links;
}

export function isCurrent(href: string, pathname: string) {
  if (!href.startsWith('/')) return false; // external link
  return href === '/' ? pathname === '/' : pathname.startsWith(href);
}

export function formatDate(date: Date) {
  return date.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    timeZone: 'UTC',
  });
}

import { getCollection, type CollectionEntry } from 'astro:content';

export const HOME_SLUG = 'home';

export interface NavLink {
  href: string;
  label: string;
  order: number;
}

// Section index pages for the non-page collections. They're mixed into the nav
// alongside pages and sorted by order. (Pages default to order 10.)
const SECTION_LINKS: NavLink[] = [
  { href: '/projects/', label: 'Projects', order: 30 },
  { href: '/blog/', label: 'Blog', order: 40 },
  { href: '/team/', label: 'Team', order: 50 },
];

export function pageHref(page: CollectionEntry<'pages'>) {
  return page.id === HOME_SLUG ? '/' : `/${page.id}/`;
}

export async function getNavLinks(): Promise<NavLink[]> {
  const pages = await getCollection('pages', (p) => p.data.showInNav);
  const pageLinks = pages.map((page) => ({
    href: pageHref(page),
    label: page.data.title,
    order: page.data.navOrder ?? 10,
  }));
  return [...pageLinks, ...SECTION_LINKS].sort(
    (a, b) => a.order - b.order || a.label.localeCompare(b.label),
  );
}

export function isCurrent(href: string, pathname: string) {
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

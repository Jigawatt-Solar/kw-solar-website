import { getCollection, type CollectionEntry } from 'astro:content';

export const HOME_SLUG = 'home';

export function pageHref(page: CollectionEntry<'pages'>) {
  return page.id === HOME_SLUG ? '/' : `/${page.id}/`;
}

export async function getNavPages() {
  const pages = await getCollection('pages', (p) => p.data.showInNav);
  return pages.sort(
    (a, b) =>
      (a.data.navOrder ?? 10) - (b.data.navOrder ?? 10) || a.data.title.localeCompare(b.data.title),
  );
}

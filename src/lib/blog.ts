import { getCollection } from 'astro:content';
import { slugify } from './options';

export interface Tag {
  label: string;
  slug: string;
  count: number;
}

/** All tags used by posts. Tags that slugify the same ("Solar Panels", "solar panels") are merged. */
export async function getTags(): Promise<Tag[]> {
  const tags = new Map<string, Tag>();
  for (const post of await getCollection('blog')) {
    for (const label of post.data.tags) {
      const slug = slugify(label);
      if (!slug) continue;
      const tag = tags.get(slug) ?? { label: label.trim(), slug, count: 0 };
      tag.count++;
      tags.set(slug, tag);
    }
  }
  return [...tags.values()].sort((a, b) => a.label.localeCompare(b.label));
}

export function tagHref(label: string) {
  return `/blog/tag/${slugify(label)}/`;
}

export function categoryHref(id: string) {
  return `/blog/category/${id}/`;
}

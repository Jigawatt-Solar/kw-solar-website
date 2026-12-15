import { getEntry } from 'astro:content';
import { SECTIONS } from './options';
import { pageHref } from './pages';

/** A link target as saved by Keystatic's "Internal link" button (a conditional field). */
export type LinkTarget =
  | { discriminant: 'page' | 'blog' | 'project' | 'category'; value: string | null }
  | { discriminant: 'section'; value: string };

export interface ResolvedLink {
  href: string;
  title: string;
}

/** Turn a saved link target into a URL, or null if the target no longer exists. */
export async function resolveLink(target: LinkTarget): Promise<ResolvedLink | null> {
  const id = target.value;
  if (!id) return null;

  switch (target.discriminant) {
    case 'page': {
      const page = await getEntry('pages', id);
      return page ? { href: pageHref(page), title: page.data.title } : null;
    }
    case 'blog': {
      const post = await getEntry('blog', id);
      return post ? { href: `/blog/${post.id}/`, title: post.data.title } : null;
    }
    case 'project': {
      const project = await getEntry('projects', id);
      return project ? { href: `/projects/${project.id}/`, title: project.data.title } : null;
    }
    case 'category': {
      const category = await getEntry('categories', id);
      return category ? { href: `/blog/category/${category.id}/`, title: category.data.name } : null;
    }
    case 'section': {
      const section = SECTIONS.find((s) => s.value === id);
      return section ? { href: section.href, title: section.label } : null;
    }
  }
}

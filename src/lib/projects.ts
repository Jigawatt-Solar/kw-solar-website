import type { CollectionEntry } from 'astro:content';
import { formatDate } from './pages';

/** e.g. "Kitchener, ON · 12.4 kW · Completed June 3, 2026" */
export function projectMeta(project: CollectionEntry<'projects'>) {
  const { location, systemSizeKw, completedDate } = project.data;
  return [
    location,
    systemSizeKw != null ? `${systemSizeKw} kW` : undefined,
    completedDate ? `Completed ${formatDate(completedDate)}` : undefined,
  ]
    .filter(Boolean)
    .join(' · ');
}

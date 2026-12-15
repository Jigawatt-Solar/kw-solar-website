import type { CollectionEntry } from 'astro:content';
import { formatDate } from './pages';
import { PROJECT_TYPES, optionLabel } from './options';

/** e.g. "Residential · Kitchener, ON · 12.4 kW · Completed June 3, 2026" */
export function projectMeta(project: CollectionEntry<'projects'>) {
  const { type, location, systemSizeKw, completedDate } = project.data;
  return [
    optionLabel(PROJECT_TYPES, type),
    location,
    systemSizeKw != null ? `${systemSizeKw} kW` : undefined,
    completedDate ? `Completed ${formatDate(completedDate)}` : undefined,
  ]
    .filter(Boolean)
    .join(' · ');
}

// Fixed option lists, shared by keystatic.config.ts (admin) and src/content.config.ts (site).
// Edit these to add or rename options. The value is stored in content files,
// so renaming a value means updating existing entries too.
// List order is display order (e.g. team departments, project filter buttons).

// Collection index pages that can be linked from the main menu.
export const SECTIONS = [
  { label: 'Blog', value: 'blog', href: '/blog/' },
  { label: 'Projects', value: 'projects', href: '/projects/' },
  { label: 'Team', value: 'team', href: '/team/' },
] as const;

export const PROJECT_TYPES = [
  { label: 'Residential', value: 'residential' },
  { label: 'Commercial', value: 'commercial' },
  { label: 'Agricultural', value: 'agricultural' },
] as const;

export const DEPARTMENTS = [
  { label: 'Leadership', value: 'leadership' },
  { label: 'Sales', value: 'sales' },
  { label: 'Installation', value: 'installation' },
  { label: 'Operations', value: 'operations' },
  { label: 'Other', value: 'other' },
] as const;

export function optionLabel(options: readonly { label: string; value: string }[], value: string) {
  return options.find((o) => o.value === value)?.label ?? value;
}

export function slugify(text: string) {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
}

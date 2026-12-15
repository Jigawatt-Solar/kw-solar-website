import { createElement } from 'react';
import { config, fields, collection, singleton } from '@keystatic/core';
import { mark } from '@keystatic/core/content-components';
import { Icon } from '@keystar/ui/icon';
import { linkIcon } from '@keystar/ui/icon/icons/linkIcon';

import { DEPARTMENTS, PROJECT_TYPES, SECTIONS } from './src/lib/options';

// "Internal link" toolbar button for rich-text fields: select text, then pick
// existing content to link to. Saved as {% internalLink link={...} %}text{% /internalLink %}
// and turned into a URL at build time by src/components/InternalLink.astro.
const contentComponents = {
  internalLink: mark({
    label: 'Internal link',
    icon: createElement(Icon, { src: linkIcon }),
    tag: 'a',
    style: { textDecoration: 'underline', color: '#2563eb' },
    schema: {
      link: fields.conditional(
        fields.select({
          label: 'Link to',
          options: [
            { label: 'A page', value: 'page' },
            { label: 'A blog post', value: 'blog' },
            { label: 'A project', value: 'project' },
            { label: 'A blog category', value: 'category' },
            { label: 'A section (Blog, Projects, Team)', value: 'section' },
          ],
          defaultValue: 'page',
        }),
        {
          page: fields.relationship({ label: 'Page', collection: 'pages', validation: { isRequired: true } }),
          blog: fields.relationship({ label: 'Blog post', collection: 'blog', validation: { isRequired: true } }),
          project: fields.relationship({ label: 'Project', collection: 'projects', validation: { isRequired: true } }),
          category: fields.relationship({
            label: 'Blog category',
            collection: 'categories',
            validation: { isRequired: true },
          }),
          section: fields.select({ label: 'Section', options: SECTIONS, defaultValue: 'blog' }),
        },
      ),
    },
  }),
};

// Local mode (default): edits are written straight to files on disk. Use while running `npm run dev`.
// GitHub mode: set PUBLIC_KEYSTATIC_GITHUB_REPO="owner/repo" (e.g. in Netlify env vars).
// Editors work on draft branches (content/*); merging a branch's pull request into main
// publishes it. Only main triggers a Netlify deploy (see netlify.toml).
const githubRepo = import.meta.env.PUBLIC_KEYSTATIC_GITHUB_REPO as `${string}/${string}` | undefined;

export default config({
  storage: githubRepo
    ? { kind: 'github', repo: githubRepo, branchPrefix: 'content/' }
    : { kind: 'local' },

  ui: {
    brand: { name: 'KW Solar' },
    navigation: {
      Content: ['pages', 'blog', 'categories', 'projects', 'team'],
      Settings: ['settings'],
    },
  },

  singletons: {
    settings: singleton({
      label: 'Site settings',
      path: 'src/content/settings',
      format: { data: 'json' },
      schema: {
        siteTitle: fields.text({ label: 'Site title', validation: { isRequired: true } }),
        navigation: fields.array(
          fields.object({
            link: fields.conditional(
              fields.select({
                label: 'Link to',
                options: [
                  { label: 'A page', value: 'page' },
                  { label: 'A section (Blog, Projects, Team)', value: 'section' },
                  { label: 'A custom URL', value: 'url' },
                ],
                defaultValue: 'page',
              }),
              {
                page: fields.relationship({
                  label: 'Page',
                  collection: 'pages',
                  validation: { isRequired: true },
                }),
                section: fields.select({ label: 'Section', options: SECTIONS, defaultValue: 'blog' }),
                url: fields.text({
                  label: 'URL',
                  description: 'A path on this site (e.g. /contact/) or a full address (https://…).',
                  validation: { isRequired: true },
                }),
              },
            ),
            label: fields.text({
              label: 'Menu label',
              description: 'Optional. Leave blank to use the page title or section name.',
            }),
          }),
          {
            label: 'Main menu',
            description:
              'Links in the header and footer, in this order. Drag to reorder. If empty, every page is listed automatically.',
            itemLabel: ({ fields: item }) => {
              const link = item.link;
              const target =
                link.discriminant === 'page'
                  ? (link.value.value ?? 'Page')
                  : link.discriminant === 'section'
                    ? (SECTIONS.find((s) => s.value === link.value.value)?.label ?? 'Section')
                    : link.value.value || 'URL';
              return item.label.value ? `${item.label.value} → ${target}` : target;
            },
          },
        ),
      },
    }),
  },

  collections: {
    pages: collection({
      label: 'Pages',
      path: 'src/content/pages/*',
      slugField: 'title',
      format: { contentField: 'content' },
      entryLayout: 'content',
      columns: ['title'],
      schema: {
        title: fields.slug({
          name: { label: 'Title' },
          slug: {
            label: 'URL slug',
            description: 'The page URL. Use "home" for the homepage (/).',
          },
        }),
        description: fields.text({ label: 'Meta description', multiline: true }),
        content: fields.markdoc({ label: 'Content', components: contentComponents }),
      },
    }),

    blog: collection({
      label: 'Blog',
      path: 'src/content/blog/*',
      slugField: 'title',
      format: { contentField: 'content' },
      entryLayout: 'content',
      columns: ['title', 'publishedDate'],
      schema: {
        title: fields.slug({ name: { label: 'Title' } }),
        publishedDate: fields.date({
          label: 'Published date',
          defaultValue: { kind: 'today' },
          validation: { isRequired: true },
        }),
        author: fields.relationship({ label: 'Author', collection: 'team' }),
        categories: fields.multiRelationship({ label: 'Categories', collection: 'categories' }),
        tags: fields.array(fields.text({ label: 'Tag' }), {
          label: 'Tags',
          description: 'Free-form keywords, e.g. "batteries". Each tag gets its own page.',
          itemLabel: (props) => props.value,
        }),
        excerpt: fields.text({ label: 'Excerpt', multiline: true }),
        coverImage: fields.image({
          label: 'Cover image',
          directory: 'public/images/blog',
          publicPath: '/images/blog/',
        }),
        content: fields.markdoc({
          label: 'Content',
          components: contentComponents,
          options: { image: { directory: 'public/images/blog', publicPath: '/images/blog/' } },
        }),
      },
    }),

    categories: collection({
      label: 'Blog categories',
      path: 'src/content/categories/*',
      slugField: 'name',
      format: { data: 'yaml' },
      schema: {
        name: fields.slug({ name: { label: 'Name' } }),
        description: fields.text({ label: 'Description', multiline: true }),
      },
    }),

    projects: collection({
      label: 'Projects',
      path: 'src/content/projects/*',
      slugField: 'title',
      format: { contentField: 'content' },
      entryLayout: 'content',
      columns: ['title', 'type', 'location', 'completedDate'],
      schema: {
        title: fields.slug({ name: { label: 'Title' } }),
        type: fields.select({ label: 'Project type', options: PROJECT_TYPES, defaultValue: 'residential' }),
        location: fields.text({ label: 'Location' }),
        systemSizeKw: fields.number({ label: 'System size (kW)', step: 0.1 }),
        completedDate: fields.date({ label: 'Completed date' }),
        summary: fields.text({ label: 'Summary', multiline: true }),
        coverImage: fields.image({
          label: 'Cover image',
          directory: 'public/images/projects',
          publicPath: '/images/projects/',
        }),
        content: fields.markdoc({
          label: 'Content',
          components: contentComponents,
          options: { image: { directory: 'public/images/projects', publicPath: '/images/projects/' } },
        }),
      },
    }),

    team: collection({
      label: 'Team',
      path: 'src/content/team/*',
      slugField: 'name',
      format: { data: 'yaml' },
      columns: ['name', 'role', 'department', 'order'],
      schema: {
        name: fields.slug({ name: { label: 'Name' } }),
        role: fields.text({ label: 'Role' }),
        department: fields.select({ label: 'Department', options: DEPARTMENTS, defaultValue: 'other' }),
        photo: fields.image({
          label: 'Photo',
          directory: 'public/images/team',
          publicPath: '/images/team/',
        }),
        bio: fields.text({ label: 'Bio', multiline: true }),
        order: fields.integer({
          label: 'Display order',
          description: 'Lower numbers appear first within their department.',
          defaultValue: 10,
        }),
      },
    }),
  },
});

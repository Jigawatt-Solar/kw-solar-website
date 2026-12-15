import { config, fields, collection, singleton } from '@keystatic/core';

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
  },

  singletons: {
    settings: singleton({
      label: 'Site settings',
      path: 'src/content/settings',
      format: { data: 'json' },
      schema: {
        siteTitle: fields.text({ label: 'Site title', validation: { isRequired: true } }),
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
      columns: ['title', 'navOrder'],
      schema: {
        title: fields.slug({
          name: { label: 'Title' },
          slug: {
            label: 'URL slug',
            description: 'The page URL. Use "home" for the homepage (/).',
          },
        }),
        description: fields.text({ label: 'Meta description', multiline: true }),
        showInNav: fields.checkbox({ label: 'Show in navigation', defaultValue: true }),
        navOrder: fields.integer({
          label: 'Navigation order',
          description: 'Lower numbers appear first.',
          defaultValue: 10,
        }),
        content: fields.markdoc({ label: 'Content' }),
      },
    }),
  },
});

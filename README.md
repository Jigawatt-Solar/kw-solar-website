# KW Solar website

Astro + Keystatic + Netlify. Content lives in the repo as files (no database). Editors create and edit pages at `/keystatic`. Each page gets a route and, if enabled, a navigation link.

## Local development

Requires Node 24 (see `.nvmrc`).

```sh
nvm use
npm install
npm run dev
```

- Site: http://127.0.0.1:4321
- Admin: http://127.0.0.1:4321/keystatic

In local mode Keystatic writes changes directly to `src/content/`, and you commit them yourself.

## How content maps to the site

| Keystatic | File | Result |
| --- | --- | --- |
| Pages collection | `src/content/pages/<slug>.mdoc` | Route `/<slug>/` |
| Page with slug `home` | `src/content/pages/home.mdoc` | Route `/` |
| "Show in navigation" / "Navigation order" | page frontmatter | Header nav (sorted by order, then title) |
| Site settings | `src/content/settings.json` | Site title |

Key files: `keystatic.config.ts` (admin schema), `src/content.config.ts` (Astro schema, keep in sync), `src/pages/[...slug].astro` (routes), `src/layouts/Layout.astro` (nav).

## Editing on the live site (GitHub mode)

On Netlify the filesystem is read-only, so production edits are committed to GitHub. Each commit triggers a Netlify rebuild, and the change is live in about a minute.

1. Push this repo to GitHub and connect it to Netlify.
2. Locally, run `PUBLIC_KEYSTATIC_GITHUB_REPO=owner/repo npm run dev`, open `/keystatic`, and follow the prompt to create a GitHub App. This writes these values to `.env`:
   - `KEYSTATIC_GITHUB_CLIENT_ID`
   - `KEYSTATIC_GITHUB_CLIENT_SECRET`
   - `KEYSTATIC_SECRET`
   - `PUBLIC_KEYSTATIC_GITHUB_APP_SLUG`
3. Add those four values, plus `PUBLIC_KEYSTATIC_GITHUB_REPO=owner/repo`, to Netlify's environment variables.
4. In the GitHub App settings, add `https://<your-site>/api/keystatic/github/oauth/callback` as a callback URL.
5. Install the GitHub App on the repo. Editors need a GitHub account with write access to the repo.

Without `PUBLIC_KEYSTATIC_GITHUB_REPO` set, Keystatic runs in local mode.

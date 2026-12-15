# KW Solar website

Astro + Keystatic + Netlify. Content lives in the repo as files (no database). Editors create and edit pages at `/keystatic`. Each page gets a route, and the main menu is managed in Site settings.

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
| Site settings | `src/content/settings.json` | Site title and main menu (header and footer) |

Key files: `keystatic.config.ts` (admin schema), `src/content.config.ts` (Astro schema, keep in sync), `src/pages/[...slug].astro` (routes), `src/lib/pages.ts` (main menu), `src/layouts/Layout.astro` (page shell).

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

### Drafts and publishing

`main` is the live site, and only `main` is deployed (see `ignore` in `netlify.toml`). Editors never save to `main` directly.

1. **Draft:** in `/keystatic`, use the branch menu to create a branch (named `content/<name>`) and edit there. Saves are commits to that branch and don't trigger a deploy.
2. **Publish:** from the branch menu choose **Create pull request**, then merge it on GitHub. The merge triggers one Netlify deploy.

`main` has a GitHub branch rule that requires pull requests for everyone, admins included (no approvals needed). If anyone tries to save on `main`, Keystatic asks them to create a branch first. Code changes go through pull requests too.

## Pages CMS (temporary, email-invite editing)

`.pages.yml` configures [Pages CMS](https://pagescms.org) to edit the same content files as Keystatic. Editors are invited by email and don't need GitHub accounts.

**Setup (once):** sign in at app.pagescms.org with a GitHub account that has write access, install the Pages CMS GitHub App on this repo, and open the project.

**Drafts:** `main` requires pull requests, so editors can't save there. Create a draft branch on GitHub (e.g. `content/pages-cms`), and have editors pick it from the branch menu in Pages CMS. Publish by opening a pull request from that branch and squash-merging it.

**Invite editors:** in the project, go to **Collaborators → Invite collaborator** and enter their email addresses. Remove them there when the content push is done.

**Limits:**
- The main menu is edited in Keystatic only. Pages CMS shows just the site title in Site settings.
- The **Internal link** button is Keystatic-only. Existing internal links appear as `{% internalLink ... %}` tags in the editor; leave them as they are. Use normal links for new ones.
- Keep `.pages.yml` in sync with `keystatic.config.ts`, `src/content.config.ts` and `src/lib/options.ts`.

## Images

Images uploaded in Keystatic are stored in the repo under `public/images/<collection>/`. Editors don't need to resize them. When a draft branch gets new images, the **Optimize images** GitHub Action (`.github/workflows/optimize-images.yml`) resizes them to at most 2000px on the longest edge, compresses them, and commits them back to the branch before publishing. Use **Squash and merge** when publishing so only the optimized versions end up in `main`'s history.

## Blog categories, tags, and option lists

- **Blog categories** are their own collection. Editors manage them in Keystatic, and each gets a page at `/blog/category/<slug>/`.
- **Tags** are free-form text on each post. Each tag gets a page at `/blog/tag/<tag>/`, and tags that differ only in capitalization or spacing are merged.
- **Project types** and **team departments** are fixed lists in `src/lib/options.ts`. Edit that file to change them. Changing a value also means updating entries that use it.

## Main menu and internal links

- **Main menu:** edited in **Site settings → Main menu**. Each item links to a page, a section (Blog, Projects, Team) or a custom URL, with an optional label. Drag items to reorder them. New pages aren't added automatically. If the menu is empty, every page is listed.
- **Internal links in text:** in any rich-text field, select some text and click **Internal link** in the toolbar. Then pick a page, blog post, project, category or section. The URL is worked out when the site is built (`src/components/InternalLink.astro`). If the linked content has been deleted, the text is shown without a link and the build log shows a warning. Renaming a slug does not update links that point to it, so check the build log after renaming.

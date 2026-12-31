# Michael’s personal site

Hakyll blog at https://michaellauria.github.io with the static BJJ library at `/bjj/`.

## Write a post

Create `posts/YYYY-MM-DD-your-title.md` with:

```markdown
---
title: Your title
---

Your post in Markdown.
```

Push to `main`; GitHub Actions builds and publishes the site.

## Local preview

Install GHC and Cabal, then run:

```sh
cabal update
cabal run site -- watch
```

Open http://localhost:8000. Build only: `cabal run site -- build`.

## BJJ library

`bjj/` is a snapshot of `/Users/michael/bjj`, copied as static files without changing its internal links or players. Later edits in the original folder are not automatically published. Review and copy updates into this repository, then commit and push. Keep personal training notes out of the public copy. Third-party library licenses remain in the BJJ assets and simulation folders.

## Hosting

The `.github/workflows/pages.yml` workflow uses Ubuntu’s packaged GHC and Hakyll. Set the repository’s Pages source to GitHub Actions. No custom domain is required.

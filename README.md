# profile.aoyangfang.top

The personal site of Aoyang Fang, built with [Presmium](https://github.com/Lincyaw/presmium). Every paper is one
document under `papers/<id>/index.pmd`: its web form is the paper's page, and its presentation is a one-minute
film, scored with music, that the home page plays.

| Path | What it holds |
|---|---|
| `site/` | The home page: `home.html`, `home.ts`, `style.css`, and `profile.ts` with the papers, news and CV entries |
| `public/site/` | Navigation, appearance and typography shared by the home page and blog |
| `public/blog/` | Bilingual visual notes, their assets and reusable interactive figures; see [blog authoring](public/blog/README.md) |
| `theme/` | The pixel site theme: design tokens (`theme.json`) and `pixel.css`, shared by the home page and the papers |
| `papers/<id>/` | A paper's document, its scenes, figures, music and the material it was written from |
| `public/` | Files published as they are: the CV, the paper PDFs, the FSE 2026 talk slides |

Use Node.js 24.22.3 and pnpm 11, matching the Pages build.

```sh
pnpm install
pnpm serve     # preview, updating on save
pnpm build     # the static site in dist/web/
```

Pushing to `main` builds the site and publishes it to GitHub Pages (`.github/workflows/pages.yml`).

The blog is at `/blogs.html`. Its pages and browser modules are copied with `public/`, so `pnpm serve` and `pnpm build`
use the same sources. Both commands generate the blog’s CSS from `theme/theme.json` and `theme/pixel.css`. Relative links also work when GitHub Pages publishes below a repository path.

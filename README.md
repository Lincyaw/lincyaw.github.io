# profile.aoyangfang.top

The personal site of Aoyang Fang, built with [Presmium](https://github.com/Lincyaw/presmium). Every paper is one
document under `papers/<id>/index.pmd`: its web form is the paper's page, and its presentation is a one-minute
film, scored with music, that the home page plays.

| Path | What it holds |
|---|---|
| `site/` | The home page: `home.html`, `home.ts`, `style.css`, and `profile.ts` with the papers, projects, news and CV entries |
| `public/site/` | Navigation, appearance and typography shared by the home page and blog |
| `blog/` | [Blog notes](public/blog/README.md) written in MDX or Presmium, including Presmium figures embedded in MDX |
| `public/blog/` | Blog styles, scripts, interactive figures and generated MDX pages |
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

Homepage illustrations are inline SVG. A paper's `id` in `site/profile.ts` selects its blue-ink drawing in
`site/paper-sketches.ts` for both the map and list. A project's `name` selects its diagram in
`site/project-diagrams.ts`; keep `does` to one sentence that explains the tool without the picture.

The blog at `/blogs.html` lists both formats. Each `blog/<slug>/` holds either `index.pmd` or the pair
`index.en.mdx` and `index.zh.mdx`. Presmium serves and builds PMD pages alongside the papers. `site/blog.mjs`
generates the index, article headings and MDX pages in `public/`. See the [blog guide](public/blog/README.md)
for the shared layout and translated editions. The AI evaluation post has [Chinese](blog/ai-eval-testing/index.pmd)
and [English](blog/ai-eval-testing/en/index.pmd) editions with a presentation in each language.

The home page and blog share five type styles. `public/site/style.js` picks Pixel, Arcade, Terminal, Editorial or
Poster for the visit. The style holds as readers move between pages in a tab and changes on reload. The "Aa"
button in the header picks another style, and `?style=<name>` pins one. The styles in `public/site/chrome.css`
change the label and heading fonts. Papers and presentations keep the pixel theme.

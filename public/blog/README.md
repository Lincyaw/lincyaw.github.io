# Visual notes

The blog at `/blogs.html` uses short, bilingual HTML articles with interactive figures. Presmium serves and publishes
these files through the workspace's `public/` directory. Run `pnpm serve` to preview them and `pnpm build` to export
the whole site. English is the default; the language switch and `?lang=zh` select Chinese.

## Add a note

Copy `specguardbench/index.html` to a new folder under `public/blog/`. Update the title, description, publication
date, article text and figures. Add its entry to `public/blogs.html`. Keep one finding per figure and put the
data source beside it. Keep the default English content in `<span lang="en">` and its translation in
`<span lang="zh">`.

Link `blog.css` and `blog.js` from the page. Link `public/site/theme.css` relative to the page's depth, as the existing note does. This stylesheet is generated
from `theme/theme.json` and `theme/pixel.css` by both `pnpm serve` and `pnpm build`; it is not checked in. Keep internal site links relative
so the site also works under a repository prefix. Use `data-blog-link` on links between blog pages to retain the
selected language.

## Type styles

`style.js` picks one of five type styles at random: Pixel (the site default), Arcade, Terminal, Editorial and
Poster. The style is kept in `sessionStorage`, so it holds while the reader moves between blog pages in a tab; a
reload rolls a different one. A style swaps only the label
face (`--pixel`, used by the wordmark, eyebrows and footer) and the heading face (`--display`); body text stays
IBM Plex Sans, and colors keep their meanings. `?style=<name>` pins one, and the "Aa" button beside the language
switch rolls another. Load `style.js` as a plain script in `<head>`, before `blog.js`, on every blog page. To add a
style, add its fonts to `styles` in `style.js` and its variables under `html[data-blog-style='<name>']` in `blog.css`.

## Components

The components use light DOM so the pixel theme can style them. `blog.js` registers the figure components. Step-through figures extend `StepDemo` in `components/stepper.js`, which owns the step bar, narration, help tip and block highlighting; a figure supplies its copy, board markup and per-step state.

| Element | Author-supplied content | Reader interaction |
|---|---|---|
| `<specguard-demo>` | Fallback description of the three-implementation validation task | Five reader-driven steps of one task (input, scenarios, checks, evaluation, over-assertion) via step tabs, Back/Next and ← → keys; each step highlights the labelled blocks it changes; a ? icon holds reading hints |
| `<goal-loop-demo>` | Fallback description of the Goal2Repo loop | Five reader-driven steps of one illustrative run (goal, develop, submit, iterate, pass): a 6-hour budget bar and a pass-rate plot on one time axis |
| `<data-chart>` | A semantic table; mark percentage headers with `data-series` and their cells with `data-value="0.619"` | Compares percentage series, preserves one decimal place, and switches between chart and original table |
| `<image-viewer>` | A link to the original containing an image; optional `caption` attribute | Opens a native modal; Escape closes and focus returns to the image link |
| `<source-card>` | A real source URL, author, context and authored text/media | Opens the original source; native image/video interactions remain available |

`data-chart` visualizes each marked column as a percentage series from 0 to 1. Unmarked columns remain available
in the table. Give series headers English and Chinese spans to translate the legend. The original table remains
readable when JavaScript is disabled.

## Note covers

Each entry on `/blogs.html` shows a cover: a small, static, abstract motif that hints at the note's core idea. It is
not an explainer; the interactive figures live in the article. Write it as inline SVG with class `note-cover` so it
follows the light and dark themes, and mark it `aria-hidden="true"`, since the title beside it carries the meaning.

- **One relation.** Show the single tension the note is about, e.g. a check boundary against a spec boundary, or a
  climb toward a target under a budget. Three to eight shapes; if it needs a legend, it is too literal.
- **No words or numbers.** No labels, axes values, code or logos.
- **Canvas.** `viewBox="0 0 240 150"`, a 24-unit margin on every side, coordinates on a 2-unit grid.
- **Stroke.** 2 units, square caps, miter joins, `crispEdges`, to match the pixel theme. No curves, gradients or
  shadows.
- **Meaning of style.**

  | Class | Look | Stands for |
  |---|---|---|
  | `cover-spec` | muted, dashed | what is specified or not yet reached: a spec, a goal, unused budget |
  | `cover-check`, `cover-ink-line` | ink, solid | what the agent builds or does |
  | `cover-signal-fill`, `cover-signal-line` | signal (teal), filled or hollow | correct behaviour; filled when it is accepted or achieved, hollow when it is valid but missed |
  | `cover-error-line`, hatch of `cover-error-fill` | error (orange), cross or 45° hatch | a violation, a wrong judgement or a cost |

- **Shapes.** Square = an implementation or submission; diamond = the goal reached; cross = a rejection; hatch = a
  region or span that should not be there.
- **One accent each.** Use at most one signal element that is filled and one error idea per cover.
- Give each `<pattern>` an id unique on the page, e.g. `cover-hatch-<slug>`.

Current covers:

| Note | Motif |
|---|---|
| SpecGuardBench | The dashed spec boundary and a solid check drawn slightly too tight. Gold sits inside both; a valid alternative falls in the hatched gap between them, so the check wrongly rejects it; a violation lies outside both and is crossed out. |
| Goal2Repo | A staircase of submissions rising toward a dashed target line, with a hatched penalty on the time axis after each failed one; the last step reaches the target as a filled diamond, leaving the rest of the budget dashed. |

## Add an original-post card

No source cards are mounted in the initial blog. Import the component in an article's module only when there is
a real source to show:

```js
import '../components/source-card.js'
```

Use a `<source-card platform="x">` with `href` set to the actual original-post permalink. Set `author`, `context`
(for example the handle and capture date), and `link-label`. Put the captured text, image or video inside the
element. `avatar` is optional. `likes` is an optional integer snapshot, not a live count or an action button.
The component escapes the metadata and accepts only HTTP(S) source and avatar URLs. It does not fetch X data or
load a third-party widget. Keep captured media beside the article and retain the attribution and permalink.

For a paper source, omit `platform="x"` and set the original paper's URL. Cards share the site's square corners,
hard shadow and light/dark tokens. Place a card beside the text on wide layouts, and keep it in a collapsed
related-discussion section at the end on phones.

## Content sources

`specguardbench/construction.png` is the original paper's Figure 2, copied from
`papers/specguardbench/figures/construction-violation-synthesis-and-filters.png` for static publication. Update
both if the original changes. Scores and task details follow `papers/specguardbench/highlights.md` (Tables 1–2,
§2.1 and Appendix B). The first figure is an explicitly labelled schematic, not measured agent output.

# Visual notes

The blog at `/blogs.html` has short, bilingual articles with interactive figures. Each note is written as two MDX
files under `blog/<slug>/` at the repository root, one per language; `site/blog.mjs` merges them into
`public/blog/<slug>/index.html` and builds the index page `public/blogs.html`. Both outputs are generated and not
checked in. This directory keeps what the pages load: `blog.css`, `blog.js` and `components/`. English is the
default; the language switch and `?lang=zh` select Chinese.

`pnpm serve` and `pnpm build` run the blog build first. While editing, run `pnpm blog:watch` beside a running
`presmium serve`: it rebuilds on every change under `blog/`, and a page refresh shows the result. `pnpm blog`
builds once.

## Add a note

Create `blog/<slug>/` with:

| File | Holds |
|---|---|
| `index.en.mdx` | English frontmatter and text |
| `index.zh.mdx` | Chinese frontmatter and text, with the same structure |
| `cover.svg` | the cover on the index page; see Note covers |
| anything else (`fig/…`, images) | copied as-is to `public/blog/<slug>/`; link it relatively, e.g. `./fig/x.svg` |

Frontmatter, in each language unless noted:

```yaml
pageTitle: "SpecGuardBench: does the check follow the spec?"   # browser tab and og:title
title: |-                                                         # the heading; each line break is kept
  Does the check
  follow the spec?
eyebrow: SpecGuardBench / Coding agents
dek: The paragraph under the title.
topic: SpecGuardBench · Coding agents                             # the index card
summary: The text of the index card.
links:                                                            # optional footer links; primary: true makes a button
  - { label: Explore the paper, href: ../../papers/specguardbench/, primary: true }
  - { label: Code, href: "https://github.com/…" }
# English file only:
date: 2026-11-30
order: 1                       # among notes of the same date, lower comes first on the index
description: The meta description.
ogDescription: Optional, when the social preview should differ.
```

**The two files must match block for block.** The build pairs them element by element: wherever an element holds
text, the English and Chinese contents become the two language spans. Code, numbers, demos and anything else that is
identical is written once. When the files differ in structure, such as a paragraph that exists in one language only, the build
stops and names the place and the text on both sides. Keep table numbers identical in both files, and translate only
the words.

Write paragraphs, `**bold**`, `` `code` ``, links, lists and tables in Markdown. Escape `{`, `}` and `<` in text
(`\{`, `\}`, `&lt;`), since MDX reads them as code. Keep internal links relative so the site also works under a
repository prefix.

### Components

| In MDX | Renders |
|---|---|
| `<Section id="design" label="02 / Design" title="…">…</Section>` | a numbered section; its label becomes an entry of the jump navigation (`02 Design`) |
| `<Explainer>…</Explainer>` | an unnumbered block of text |
| `<Figure id="…" className="analysis-figure">` with `### claim`, content, `<Caption>…</Caption>` | one finding per figure, with its claim as heading |
| `<Lead>`, `<Question>`, `<Note>`, `<TableNote>` | a figure's lead paragraph, the research question, a metric note, a table note |
| `<Chart detail="source" caption="…" series="1,2" compact>` + Markdown table | a `<data-chart>`; `series` lists the columns, counted from 1, drawn as percentage bars, and their cells are read as `61.9%`; the first column labels the rows; the other columns stay in the data table |
| `<Table bad="3">` + Markdown table | an example table; `bad` lists body rows to tint as wrong |
| `<Image src="./fig/x.svg" caption="…" alt="…" />`, `<Pair>` | a figure that opens full size; two side by side |
| `<Concepts className="metric-list"><Term name="…">…</Term></Concepts>` | a definition list |
| `<Details summary="…">…</Details>` | a collapsed block |
| `<Points>` + Markdown list | the bulleted list style of the articles |
| `<Spec name="validate(value)">…</Spec>` | a rule with the function it belongs to |
| ` ```diff ` fence | a diff with removed and added lines coloured; any other fence is preformatted text |
| `<specguard-demo>…</specguard-demo>` and other custom elements | passed through as written; the text inside is the fallback |

`detail` and `caption` may differ between the languages; the Chinese value is shown when Chinese is selected. `alt`
and `label` (the accessible name of an image link) are taken from the English file.

## Type styles

The whole site, apart from the Presmium paper pages, takes a random type style per visit from
`public/site/style.js`; see the main README. The generated pages load it before `blog.js`.

## Figure components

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
not an explainer; the interactive figures live in the article. Write it in `blog/<slug>/cover.svg`; the build inlines
it into the index page so it follows the light and dark themes. Give the root `<svg>` class `note-cover` and
`aria-hidden="true"`, since the title beside it carries the meaning.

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

The SpecGuardBench figures in `blog/specguardbench/fig/` are Figures 2, 3, 4 and 6 of the paper, exported as vector
SVG from the regions of `.presmium/paper (2).pdf` that hold them. Scores and analysis text follow the same PDF. The
Goal2Repo figures come from `/data/projects/repo01/release/avg3/assets`.

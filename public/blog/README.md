# Visual notes

The blog at `/blogs.html` lists articles from `blog/<slug>/` at the repository root. Choose one entry per folder.

| Article | Files | Published page |
|---|---|---|
| Presmium | `index.pmd` | `/blog/<slug>/` |
| Bilingual MDX | `index.en.mdx` and `index.zh.mdx` | `/blog/<slug>/index.html` |

`pnpm serve` runs both the blog watcher and the Presmium preview. `pnpm build` creates the full site in
`dist/web/`. `pnpm blog` generates the shared index, PMD headings and MDX pages in `public/`. The language switch and
`?lang=zh` select Chinese on the index and MDX pages. English is the default.

## Add a Presmium article

Put an existing Presmium document and its assets in `blog/my-note/`, or start a new one from the repository root.

```sh
pnpm exec presmium new blog/my-note --type document --title "My note" --no-git
pnpm exec presmium studio blog/my-note
```

The workspace discovers `blog/my-note/index.pmd` automatically. The index card uses `metadata.title`,
`metadata.description` and `metadata.tags`. An optional `cover.svg` beside the document takes precedence over
the image asset named by `metadata.cover`. Without a cover the text fills the card. Enabling `slides` or
`lecture` in `metadata.renderers` adds a link to the presentation. Presmium handles the article, its images
and any slides.

To use the main site's navigation, type styles, article heading and language switch, add this export to
`blog/my-note/src/client/viewer.ts`. The extension leaves slides and embedded figures alone.

```ts
export { default } from '../../../../site/blog-viewer.js'
```

For a dated entry, add an optional `blog/my-note/blog.yaml`. Dates sort newest first, then by ascending
`order` on the same day. Undated articles appear last.

```yaml
date: 2026-12-20
order: 1
```

Chapter links use the section titles by default. To shorten them, set `jumps.en` and `jumps.zh` in the same
YAML file, keyed by section ID. See [the AI evaluation post](../../blog/ai-eval-testing/blog.yaml).

### Add a translation

For a bilingual article with slides and live preview, put the other edition in `en/index.pmd` or
`zh/index.pmd` beside the original. Give it a unique document ID, its own `metadata.lang` and renderers,
and a Presmium `metadata.translationOf` record with `entry` set to `../index.pmd` and the source digest.
Keep section IDs stable for chapter links. The edition can re-export the original's viewer from
`en/src/client/viewer.ts` with `export { default } from '../../../src/client/viewer'`.
The index shows one card and links to the matching article and slides. For example, the Chinese
`/blog/ai-eval-testing/` and English `/blog/ai-eval-testing/en/` each serve a presentation at `slides/`.

For a web-only translation, Presmium also supports `metadata.translations`, for example
`{ "zh-CN": "locales/zh-CN/index.pmd" }` on an English original. The workspace preview serves the original
in this case. Run `pnpm build` to check the translated reading page. Choose one approach per language.

## Embed Presmium in MDX

Place a document under the article, for example `blog/my-note/demo/index.pmd`, or refer to another document
in the workspace. Use the same relative source in both MDX files. The optional `title` can be translated.

```mdx
<Presmium src="./demo/index.pmd" />

<Presmium src="../../papers/fse26/index.pmd" slides title="Open the slides" />
```

The first example shows the reading page. The second shows the presentation. Both include a link to open
the full page. A nested document gets its own Presmium URL and stays off the blog index. Keep it in a
subdirectory because a top-level `index.pmd` and an MDX pair would claim the same page.

## Add a bilingual MDX article

Create the following files in `blog/<slug>/`.

| File | Holds |
|---|---|
| `index.en.mdx` | English frontmatter and text |
| `index.zh.mdx` | Chinese frontmatter and text, with the same structure |
| `cover.svg` | the cover on the index page; see Note covers |
| Images and other article assets | Copied to `public/blog/<slug>/`. Link them relatively, for example `./fig/x.svg`. Nested Presmium folders are built separately. |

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
| `<Figure id="…" layout="wide\|side">` with `### claim`, content, `<Caption>…</Caption>` | one finding per figure, with its claim as heading; `layout` is described under Layout |
| `<Panels cols="minmax(0, 1fr) minmax(0, 1.2fr)">` with `<Panel tag="① …" tall\|full>…</Panel>` | labelled panels side by side; `cols` is a grid template (default: equal columns); a `tall` panel runs down two rows, a `full` panel takes a whole row; they stack in one column when the figure is narrow |
| `<Lead>`, `<Question>`, `<Note>`, `<TableNote>` | a figure's lead paragraph, the research question, a metric note, a table note |
| `<Chart detail="source" caption="…" series="1,2" compact>` + Markdown table | a `<data-chart>`; `series` lists the columns, counted from 1, drawn as percentage bars, and their cells are read as `61.9%`; the first column labels the rows; the other columns stay in the data table |
| `<Table bad="3">` + Markdown table | an example table; `bad` lists body rows to tint as wrong |
| `<Image src="./fig/x.svg" caption="…" alt="…" />`, `<Pair>` | a figure that opens full size; two side by side |
| `<Concepts className="metric-list"><Term name="…">…</Term></Concepts>` | a definition list |
| `<Details summary="…">…</Details>` | a collapsed block |
| `<Points>` + Markdown list | the bulleted list style of the articles |
| `<Spec name="validate(value)">…</Spec>` | a rule with the function it belongs to |
| `<Glossary title="Concepts">` with `<Concept id="check" name="check" match="Checks" section="motivation">definition</Concept>` | the note's concepts, written once, listed at the end of the note; `section` is the id of the `<Section>` that introduces the concept; `match` adds spellings besides `name`, comma-separated, in this language. The build links every mention of the concept, in headings, text, tables and captions (not in the title, code or interactive figures); the first **bold** spelling or `<Term>` name is its definition, anchored `#def-<id>`. Each link shows the definition on hover |
| `<C id="check">check</C>` | a concept mentioned without bold, linked to its entry |
| ` ```python ` fence, ` ```diff python ` fence | highlighted at build time with Shiki, in colours taken from the theme; a `diff` fence marks removed and added lines, and the word after it highlights the lines in that language; any other fence is plain preformatted text |
| `<specguard-demo>…</specguard-demo>` and other custom elements | passed through as written; the text inside is the fallback |

`detail` and `caption` may differ between the languages; the Chinese value is shown when Chinese is selected. `alt`
and `label` (the accessible name of an image link) are taken from the English file.

## Layout

Most readers are on a screen wider than it is tall, so a figure is laid out across, not down. The text column stays
780px wide for reading; figures may leave it.

1. **Figure width.** `layout="wide"` gives a figure the article's full width (up to 1104px) and `layout="side"` does too,
   setting the chart or image beside its text. Use them for step-through figures, multi-part examples and charts
   with an explanation; keep a figure in the column when it has nothing to set beside it (a single chart without
   text). The heading, lead and caption of a wide figure keep the 780px measure, lined up with the text column.
2. **Height.** On a 1280×800 screen a figure should be seen roughly whole, about one screen (around 650–750px).
   This is a guide, not a limit: do not cut content or shrink type to meet it.
3. **Reading order.** Parts run left to right in the order they are read; no column narrower than about 240px.
4. **Beside, not below.** In a `side` figure the visual takes the left (about 52%) and the explanation the right; the
   claim and the lead stay above both, since they are read first. The build stops on a `side` figure without text.
5. **Code.** Wrap code to the width of its panel (about 45–60 characters), put comments on their own lines, and never
   break inside a token; a line that still does not fit scrolls sideways.
6. **Bounded content.** Anything of variable length (random inputs, result rows) has a cap, so the figure's height
   does not change from one visit to the next.
7. **Every device.** Figures, panels and step boards are size containers: their columns follow the width the figure
   actually gets, not the screen. Rows drop to two columns, then one, as that width shrinks, so the same figure
   works in the wide layout, in the column, on a tablet and on a phone.
8. **Concepts.** Give a note with more than a handful of terms a `<Glossary>`, so the reader can hover a term
   anywhere to see what it means. Take each definition from the note's own defining sentence, and bold a term where
   it is defined.
9. **Vary the form.** Successive figures do not share one look. Introduce an idea in one form and move to another
   when the note moves on: the tagged blocks of the scenario/check board, the flow and verdict matrix of the task
   demo, a chart beside its reading.

## Type styles

The whole site, apart from the Presmium paper pages, takes a random type style per visit from
`public/site/style.js`; see the main README. The generated pages load it before `blog.js`.

## Figure components

The components use light DOM so the pixel theme can style them. `blog.js` registers the figure components. Step-through figures extend `StepDemo` in `components/stepper.js`, which owns the step bar, narration, help tip and block highlighting; a figure supplies its copy, board markup and per-step state. Any element with `data-block` is shown, hidden and highlighted by step; class `step-block` gives it the tagged dashed look, or a figure styles its blocks its own way. Lay blocks out in a `.step-row`: `--row` sets the columns (default three equal ones), the row drops to two columns at a board width of 900px and to one at 560px, and a `.step-span` block keeps a dropped row's full width.

| Element | Author-supplied content | Reader interaction |
|---|---|---|
| `<specguard-demo>` | Fallback description of the three-implementation validation task | Five reader-driven steps of one task (input, scenarios, checks, evaluation, over-assertion) via step tabs, Back/Next and ← → keys: a flow of solid nodes (input → agent → harness) lights up step by step above a verdict matrix of the three implementations and the score; on a narrow board the flow runs top to bottom; a ? icon holds reading hints |
| `<scenario-check-demo>` | Fallback description of test cases against test scenarios plus a check | Four reader-driven steps on the astropy rule (test cases, scenarios, check, run on the violating implementation); “Generate again” draws new random inputs by format rules, and every verdict, including a count over 1000 fresh inputs, is computed from the rule |
| `<goal-loop-demo>` | Fallback description of the Goal2Repo loop | Five reader-driven steps of one illustrative run (goal, develop, submit, iterate, pass): the goal and the result on the left, a 6-hour budget bar above a pass-rate plot on the right so both keep one time axis |
| `a.concept-ref` (`components/concept-tip.js`) | Built from a `<Glossary>`; nothing to write by hand | Hovering or focusing a linked concept shows its name and definition in a card beside the word, below it or above it near the bottom of the screen; the pointer can move into the card. A click or tap shows it without leaving the page; a second tap, a tap elsewhere or Escape closes it |
| `<data-chart>` | A semantic table; mark percentage headers with `data-series` and their cells with `data-value="0.619"` | Compares percentage series, preserves one decimal place, and switches between chart and original table |
| `<image-viewer>` | A link to the original containing an image; optional `caption` attribute | Opens a native modal; Escape closes and focus returns to the image link |
| `<source-card>` | A real source URL, author, context and authored text/media | Opens the original source; native image/video interactions remain available |

`data-chart` visualizes each marked column as a percentage series from 0 to 1. Unmarked columns remain available
in the table. Give series headers English and Chinese spans to translate the legend. The original table remains
readable when JavaScript is disabled.

## Note covers

An entry on `/blogs.html` can show a small, static, abstract motif that hints at the note's core idea. Save it in
`blog/<slug>/cover.svg`. The build inlines it into the index page so it follows the light and dark themes.
Give the root `<svg>` class `note-cover` and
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
| AI Eval | The dashed grid maps the possible scenarios. The solid outline encloses the tested cases. A green pass inside it leaves a failure in the far corner undiscovered. |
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

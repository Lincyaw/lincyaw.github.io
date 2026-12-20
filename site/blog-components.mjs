import { h } from 'hastscript'
import { createCssVariablesTheme, createHighlighter } from 'shiki'
import { resolve } from 'node:path'
import { presmiumNote } from './blog-presmium.mjs'

/*
 * The MDX vocabulary of the blog. MDX runs on the JSX runtime below, which builds hast instead of React elements, so
 * each component returns the markup that public/blog/blog.css styles. Every component is called once per language;
 * site/blog.mjs merges the two trees into one page.
 */

const flat = children => [children].flat(Infinity).filter(child => child !== null && child !== undefined && child !== false && child !== true)
  .map(child => typeof child === 'number' ? String(child) : child)

export const Fragment = Symbol('Fragment')

export function jsx(type, props) {
  const { children, ...rest } = props ?? {}
  const kids = flat(children)
  if (type === Fragment) return kids
  if (typeof type === 'function') return type({ ...rest, children: kids })
  delete rest.key
  return h(type, rest, kids)
}
export { jsx as jsxs }

const isElement = (node, tag) => node?.type === 'element' && (!tag || node.tagName === tag)
const blank = node => node.type === 'text' && !node.value.trim()
const elements = children => children.filter(child => !blank(child))
const text = node => node.type === 'text' ? node.value : (node.children ?? []).map(text).join('')

// A component used on one line gets inline children; written as a block, its text arrives wrapped in one <p>.
function inline(children) {
  const kids = elements(children)
  return kids.length === 1 && isElement(kids[0], 'p') ? kids[0].children : children
}

function classed(tag, className) {
  return ({ children, className: extra }) => h(tag, { className: [className, extra].filter(Boolean) }, inline(children))
}

function find(children, tag) {
  for (const child of children) {
    if (isElement(child, tag)) return child
    if (isElement(child)) { const hit = find(child.children, tag); if (hit) return hit }
  }
}

/** Numbered top-level section; its label also becomes an entry of the jump navigation. */
function Section({ id, label, title, children }, context) {
  context.jumps.push({ id, label: label.replace(/\s*\/\s*/, ' ') })
  return h('section', { className: 'article-explainer', id, 'aria-labelledby': `${id}-title` }, [
    h('p', { className: 'figure-label' }, label),
    h('h2', { id: `${id}-title` }, title),
    ...children,
  ])
}

/** Link to the native page even when the browser cannot show the inline viewer. */
function Presmium({ src, slides, title }, { dir, lang, preview }) {
  if (!src) throw new Error('<Presmium> needs a path to index.pmd')
  const note = presmiumNote(resolve(dir, src), dir, preview)
  if (slides && !note.slides) throw new Error(`${src}: enable slides in metadata.renderers to embed a presentation`)
  const link = slides ? note.slides : note.link
  return h('figure', { className: slides ? 'presmium-figure presmium-figure--slides' : 'presmium-figure' }, [
    h('iframe', { src: link.href + '?presmium-embed', title: note.cards.en.title, loading: 'lazy', allowFullScreen: true }),
    h('figcaption', [h('a', { ...link, target: '_blank', rel: 'noopener noreferrer' }, title || note.cards[lang].title)]),
  ])
}

/** A GFM table marked up for <data-chart>: `series` lists the columns, counted from 1, drawn as percentage bars. */
function Chart({ detail, caption, series = '', compact, children }) {
  const table = find(children, 'table')
  if (!table) throw new Error('<Chart> needs a Markdown table inside')
  const bars = new Set(String(series).split(',').map(Number).filter(Boolean))
  if (caption) table.children.unshift(h('caption', caption))
  for (const row of find(table.children, 'thead')?.children.filter(node => isElement(node)) ?? []) {
    elements(row.children).forEach((cell, i) => {
      cell.properties = { scope: 'col', ...(bars.has(i) ? { dataSeries: true } : {}) }
    })
  }
  for (const row of find(table.children, 'tbody')?.children.filter(node => isElement(node)) ?? []) {
    elements(row.children).forEach((cell, i) => {
      cell.properties = {}
      if (i === 0) { cell.tagName = 'th'; cell.properties.scope = 'row' }
      if (bars.has(i)) {
        const value = Number.parseFloat(text(cell))
        if (Number.isNaN(value)) throw new Error(`<Chart> series cell is not a number: ${text(cell)}`)
        cell.properties.dataValue = String(+(value / 100).toFixed(4))
      }
    })
  }
  return h('data-chart', { compact: compact ? true : undefined, detail }, [table])
}

/** A plain GFM table in the example style; `bad` lists body rows, counted from 1, to tint as wrong. */
function Table({ bad = '', className, children }) {
  const table = find(children, 'table')
  if (!table) throw new Error('<Table> needs a Markdown table inside')
  table.properties = { className: ['example-table', className].filter(Boolean) }
  const marked = new Set(String(bad).split(',').map(Number).filter(Boolean))
  for (const row of find(table.children, 'thead')?.children.filter(node => isElement(node)) ?? []) elements(row.children).forEach(cell => { cell.properties = { scope: 'col' } })
  find(table.children, 'tbody')?.children.filter(node => isElement(node)).forEach((row, i) => {
    row.properties = marked.has(i + 1) ? { className: ['is-bad'] } : {}
    elements(row.children).forEach(cell => { cell.properties = {} })
  })
  return table
}

/** A figure that opens full size; `caption` names it in the viewer. */
function Image({ src, caption, alt, label }) {
  return h('image-viewer', { caption }, [
    h('a', { href: src, 'aria-label': label ?? caption ?? alt }, [h('img', { src, loading: 'lazy', alt: alt ?? caption })]),
  ])
}

function Concepts({ className, children }) {
  return h('dl', { className: ['concept-list', className].filter(Boolean) }, elements(children))
}

function Term({ name, children }) {
  return h('div', [h('dt', name), h('dd', inline(children))])
}

function Details({ summary, className, children }) {
  return h('details', { className }, [h('summary', summary), ...children])
}

function Points({ children }) {
  const list = elements(children).find(child => isElement(child, 'ul') || isElement(child, 'ol'))
  if (!list) throw new Error('<Points> needs a Markdown list inside')
  list.properties.className = ['article-points']
  return list
}

/** The rule under discussion, with the function it belongs to as a label. */
function Spec({ name, children }) {
  return h('p', { className: 'example-spec' }, [h('span', { className: 'figure-label' }, name), ...inline(children)])
}

// Code colours come from CSS variables (--code-*, set in public/blog/blog.css), so they follow the site's themes.
const codeTheme = createCssVariablesTheme({ name: 'blog', variablePrefix: '--code-' })
const highlighter = await createHighlighter({ themes: [codeTheme], langs: ['python'] })

/** The tokens of one line of `language`, or the plain line when the language is not highlighted. */
function tokens(line, language) {
  if (!highlighter.getLoadedLanguages().includes(language)) return [line]
  const [row = []] = highlighter.codeToTokensBase(line, { lang: language, theme: 'blog' })
  return row.map(token => h('span', { style: `color:${token.color}` }, token.content))
}

const DIFF = { '-': 'diff-del', '+': 'diff-add' }

/**
 * Fenced code. ```python is highlighted; ```diff marks removed and added lines, and ```diff python also highlights
 * them as Python. Any other fence is shown as preformatted text.
 */
function pre({ children }) {
  const code = elements(children)[0]
  const language = (code?.properties?.className ?? []).find(name => name.startsWith('language-'))?.slice(9)
  const source = text(code).replace(/\n$/, '')
  const rows = source.split('\n')
  // Each line is its own block-level span: merging the languages drops the bare newlines between them.
  const join = lines => lines.flatMap((line, i) => i ? ['\n', line] : [line])
  if (language === 'diff') {
    const inner = code.properties.dataMeta?.trim()
    const lines = rows.map(line => {
      const mark = line[0] in DIFF ? line[0] : ' '
      return h('span', { className: ['diff-line', DIFF[mark]].filter(Boolean) }, [h('span', { className: 'diff-mark' }, mark), ...tokens(line.slice(1), inner)])
    })
    return h('pre', { className: 'example-diff' }, [h('code', join(lines))])
  }
  return h('pre', { className: 'article-pre' }, [h('code', join(rows.map(line => h('span', { className: 'code-line' }, tokens(line, language)))))])
}

/**
 * A figure. `layout="wide"` leaves the reading column for the article's full width; `layout="side"` does too and puts
 * the visual (a chart, an image, a pair of images) beside its text, with the claim heading above both.
 */
const VISUAL = node => ['data-chart', 'image-viewer'].includes(node.tagName) || node.properties?.className?.includes('figure-pair')

function Figure({ id, className, layout, children }) {
  const classes = ['article-figure', layout && `figure--${layout}`, className].filter(Boolean)
  if (layout !== 'side') return h('figure', { className: classes, id }, children)
  const kids = elements(children)
  // The claim and the lead are read before the figure, so they stay above it in the reading column.
  const isHead = node => isElement(node, 'h3') || node.properties?.className?.includes('figure-lead')
  const head = kids.filter(isHead)
  const visual = kids.filter(node => !isHead(node) && VISUAL(node))
  const text = kids.filter(node => !isHead(node) && !VISUAL(node))
  if (!visual.length || !text.length) throw new Error('<Figure layout="side"> needs a chart or an image, and text to set beside it')
  return h('figure', { className: classes, id }, [
    ...head,
    h('div', { className: 'figure-side' }, [h('div', { className: 'figure-side__visual' }, visual), h('div', { className: 'figure-side__text' }, text)]),
  ])
}

/**
 * Labelled panels side by side, in the look of the step-through figures. `cols` is a grid template (default: equal
 * columns, one per panel); a `tall` panel runs down two rows and a `full` panel takes a whole row. Panels stack when
 * the figure is narrow.
 */
function Panels({ cols, children }) {
  const panels = elements(children)
  return h('div', { className: 'panels', style: `--panel-cols:${cols ?? `repeat(${panels.length}, minmax(0, 1fr))`}` }, panels)
}

function Panel({ tag, tall, full, children }) {
  return h('section', { className: ['panel', tall && 'panel--tall', full && 'panel--full'].filter(Boolean) }, [h('span', { className: 'panel-tag' }, tag), ...children])
}

/**
 * The note's concepts, written once. Each <Concept> gives an id, the name shown, the section it belongs to and its
 * definition; `match` lists further spellings (comma-separated, in this language) besides the name. site/blog.mjs
 * links the concept's mentions in the text to it, and the list renders at the end of the note, where the hover
 * definitions of public/blog/components/concept-tip.js read it.
 */
function Glossary({ title, children }) {
  return h('section', { className: 'glossary', id: 'glossary', dataGlossary: true }, [h('h2', title), h('dl', elements(children))])
}

function Concept({ id, name, match, section, children }) {
  return h('div', { className: 'glossary-entry', id: `concept-${id}`, dataConcept: id, dataSection: section, dataMatch: match ? `${name},${match}` : name }, [
    h('dt', name), h('dd', inline(children)),
  ])
}

/** A concept mentioned in the text that is not in bold: links to its entry. */
const C = ({ id, children }) => h('a', { className: 'concept-ref', href: `#concept-${id}`, dataConcept: id }, children)

export function components(context) {
  return {
    Section: props => Section(props, context),
    Presmium: props => Presmium(props, context),
    Explainer: ({ children }) => h('section', { className: 'article-explainer' }, children),
    Figure,
    Panels,
    Panel,
    Lead: classed('p', 'figure-lead'),
    Caption: ({ children }) => h('figcaption', elements(children).some(child => isElement(child, 'p')) ? children : [h('p', children)]),
    Question: classed('p', 'article-question'),
    Note: classed('p', 'metric-note'),
    TableNote: classed('p', 'table-note'),
    Pair: ({ children }) => h('div', { className: 'figure-pair' }, elements(children)),
    Glossary, Concept, C,
    Chart, Table, Image, Concepts, Term, Details, Points, Spec, pre,
  }
}

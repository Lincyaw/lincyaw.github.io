import { h } from 'hastscript'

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

/** Fenced code: ```diff colours removed and added lines; anything else is shown as preformatted text. */
function pre({ children }) {
  const code = elements(children)[0]
  const language = (code?.properties?.className ?? []).find(name => name.startsWith('language-'))?.slice(9)
  const source = text(code).replace(/\n$/, '')
  if (language === 'diff') {
    const lines = source.split('\n').map(line => line.startsWith('-') ? h('span', { className: 'diff-del' }, line) : line.startsWith('+') ? h('span', { className: 'diff-add' }, line) : line)
    return h('pre', { className: 'example-diff' }, [h('code', lines.flatMap((line, i) => i ? ['\n', line] : [line]))])
  }
  return h('pre', { className: 'article-pre' }, [h('code', source)])
}

/** The components for one render; `context` collects what the page shell needs, such as the jump links. */
export function components(context) {
  return {
    Section: props => Section(props, context),
    Explainer: ({ children }) => h('section', { className: 'article-explainer' }, children),
    Figure: ({ id, className, children }) => h('figure', { className: ['article-figure', className].filter(Boolean), id }, children),
    Lead: classed('p', 'figure-lead'),
    Caption: ({ children }) => h('figcaption', elements(children).some(child => isElement(child, 'p')) ? children : [h('p', children)]),
    Question: classed('p', 'article-question'),
    Note: classed('p', 'metric-note'),
    TableNote: classed('p', 'table-note'),
    Pair: ({ children }) => h('div', { className: 'figure-pair' }, elements(children)),
    Chart, Table, Image, Concepts, Term, Details, Points, Spec, pre,
  }
}

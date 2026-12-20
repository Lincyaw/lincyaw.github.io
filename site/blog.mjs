import { copyFileSync, cpSync, existsSync, mkdirSync, readFileSync, readdirSync, realpathSync, rmSync, watch, writeFileSync } from 'node:fs'
import { basename, dirname, extname, join, resolve, sep } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'
import { createServer } from 'node:http'
import { evaluate } from '@mdx-js/mdx'
import remarkGfm from 'remark-gfm'
import { h } from 'hastscript'
import { toHtml } from 'hast-util-to-html'
import { parse as parseYaml } from 'yaml'
import * as runtime from './blog-components.mjs'
import { presmiumNote, skippedDirectory } from './blog-presmium.mjs'

/*
 * Builds public/blogs.html from MDX and Presmium notes in blog/<slug>/. Presmium owns the pages of index.pmd
 * documents. Only MDX articles and their assets are written to public/blog/<slug>/ by this script.
 * The two languages are written as separate files with the same structure; this script renders each and merges them
 * into one page whose text is <span lang="en">…</span><span lang="zh">…</span> pairs, switched by public/blog/blog.js.
 * `--watch` rebuilds on every change under blog/ and reloads open blog pages: the pages it writes then carry a small
 * script that listens to this process, which also reloads them when public/blog/ styles or scripts change. A plain
 * build (`pnpm build`) writes the pages without that script.
 */

const root = new URL('../', import.meta.url)
const path = relative => fileURLToPath(new URL(relative, root))
const coverDir = path('public/blog/_covers/')
const headerDir = path('public/blog/_headers/')
const preview = process.argv.includes('--watch')
const LANGS = ['en', 'zh']
const WORDS = {
  en: { back: '← Blog', blog: 'Blog', read: 'Read the visual note', slides: 'Slides', usedBy: 'Used by', usedBySuffix: '' },
  zh: { back: '← 博客', blog: '博客', read: '阅读图解', slides: '幻灯片', usedBy: '被', usedBySuffix: ' 使用' },
}
// Attributes that may differ between the languages: the Chinese value goes to `<name>-zh`, or is dropped.
const TRANSLATED = { detail: 'detail-zh', caption: 'caption-zh', ariaLabel: null, alt: null }

// Fenced code keeps the words after its language (```diff python) as data-meta, which MDX would otherwise drop.
const rehypeCodeMeta = () => function keep(node) {
  if (node.tagName === 'code' && node.data?.meta) node.properties.dataMeta = node.data.meta
  node.children?.forEach(keep)
}

function frontmatter(source) {
  const match = /^---\n([\s\S]*?)\n---\n/.exec(source)
  return match ? { data: parseYaml(match[1]) ?? {}, body: source.slice(match[0].length) } : { data: {}, body: source }
}

async function render(file, lang) {
  const { data, body } = frontmatter(readFileSync(file, 'utf8'))
  const context = { jumps: [], dir: dirname(file), lang, preview }
  const { default: Content } = await evaluate(body, { ...runtime, remarkPlugins: [remarkGfm], rehypePlugins: [rehypeCodeMeta], baseUrl: pathToFileURL(file) })
  const nodes = [Content({ components: runtime.components(context) })].flat(Infinity)
  linkConcepts(nodes)
  return { data, context, body: nodes }
}

// ---- Concepts ------------------------------------------------------------------------------------------------

const textOf = node => node.type === 'text' ? node.value : (node.children ?? []).map(textOf).join('')

/**
 * Links every mention of the note's concepts to its glossary, for the hover definitions of
 * public/blog/components/concept-tip.js. A bold phrase or a <Term> name that spells a concept is its definition: the
 * first of them is anchored def-<concept>. Every other mention is linked too, in headings, text, tables and captions;
 * the title, code and the interactive figures are left as they are. Runs on one language at a time.
 */
const SKIP = new Set(['a', 'code', 'pre', 'h1', 'svg', 'button', 'script', 'style'])
const escapeRegExp = text => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')

function linkConcepts(body) {
  const spellings = new Map()
  const collect = node => {
    if (node.properties?.dataMatch) {
      for (const spelling of String(node.properties.dataMatch).split(',')) spellings.set(spelling.trim(), node.properties.dataConcept)
      delete node.properties.dataMatch
    }
    node.children?.forEach(collect)
  }
  body.forEach(collect)
  if (!spellings.size) return
  const byLower = new Map([...spellings].map(([spelling, id]) => [spelling.toLowerCase(), id]))
  // Longest first, whole words with an optional plural ending. Only Latin letters, digits and _ count as joined, so a
  // term set directly against Chinese text still matches.
  const word = '[A-Za-z0-9_\\u00C0-\\u024F]'
  const pattern = new RegExp(`(?<!${word})(${[...spellings.keys()].sort((a, b) => b.length - a.length).map(escapeRegExp).join('|')})(?:e?s)?(?!${word})`, 'gi')
  const anchored = new Set()
  const link = (id, children, definition = false) => {
    const properties = { className: 'concept-ref', href: `#concept-${id}`, dataConcept: id }
    if (definition && !anchored.has(id)) { anchored.add(id); properties.id = `def-${id}` }
    return h('a', properties, children)
  }
  const linkText = value => {
    const out = []
    let last = 0
    for (const match of value.matchAll(pattern)) {
      if (match.index > last) out.push({ type: 'text', value: value.slice(last, match.index) })
      out.push(link(byLower.get(match[1].toLowerCase()), [{ type: 'text', value: match[0] }]))
      last = match.index + match[0].length
    }
    if (!out.length) return null
    if (last < value.length) out.push({ type: 'text', value: value.slice(last) })
    return out
  }
  const walk = nodes => nodes.flatMap(node => {
    if (node.type === 'text') return linkText(node.value) ?? [node]
    if (node.type !== 'element' || SKIP.has(node.tagName) || node.tagName.includes('-') || node.properties?.dataGlossary !== undefined) return [node]
    const id = ['strong', 'dt'].includes(node.tagName) ? spellings.get(textOf(node).trim()) : undefined
    if (id && node.tagName === 'strong') return [link(id, [node], true)]
    if (id) return [{ ...node, children: [link(id, node.children, true)] }]
    return [{ ...node, children: walk(node.children) }]
  })
  body.splice(0, body.length, ...walk(body))
}

// ---- Merging the two languages -------------------------------------------------------------------------------

const blank = node => node.type === 'text' && !node.value.trim()
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b)
const label = node => node.type !== 'element' ? node.type
  : node.tagName + (node.properties?.id ? `#${node.properties.id}` : node.properties?.className?.length ? `.${node.properties.className[0]}` : '')
const snippet = nodes => nodes.map(node => node.type === 'text' ? node.value : node.type === 'element' ? snippet(node.children) : '').join('').replace(/\s+/g, ' ').trim().slice(0, 70)

function mismatch(where, en, zh, reason) {
  throw new Error(`${where}: ${reason}\n  en: ${snippet([en].flat())}\n  zh: ${snippet([zh].flat())}`)
}

/** Merges two sibling lists that must have the same elements in the same order. */
function mergeList(en, zh, where) {
  const a = en.filter(node => !blank(node))
  const b = zh.filter(node => !blank(node))
  if (a.length !== b.length) mismatch(where, en, zh, `the English has ${a.length} blocks here and the Chinese ${b.length}`)
  return a.map((node, i) => merge(node, b[i], `${where} > ${label(node)}[${i + 1}]`))
}

function merge(en, zh, where) {
  if (same(en, zh)) return en
  if (en.type !== 'element' || zh.type !== 'element' || en.tagName !== zh.tagName) mismatch(where, en, zh, `<${label(en)}> in English but <${label(zh)}> in Chinese`)
  const properties = { ...en.properties }
  for (const key of new Set([...Object.keys(en.properties), ...Object.keys(zh.properties)])) {
    if (same(en.properties[key], zh.properties[key])) continue
    if (!(key in TRANSLATED)) mismatch(where, en, zh, `attribute "${key}" differs (${en.properties[key]} / ${zh.properties[key]})`)
    if (TRANSLATED[key]) properties[TRANSLATED[key]] = zh.properties[key]
  }
  // An element that holds text is where the languages part: each gets its own span with the element's whole content.
  const holdsText = node => node.children.some(child => child.type === 'text' && child.value.trim())
  if (holdsText(en) || holdsText(zh)) {
    return { ...en, properties, children: [h('span', { lang: 'en' }, en.children), h('span', { lang: 'zh' }, zh.children)] }
  }
  return { ...en, properties, children: mergeList(en.children, zh.children, where) }
}

// ---- Page shells ---------------------------------------------------------------------------------------------

const dotted = date => String(date).replaceAll('-', '.')
const lines = value => String(value ?? '').trim().split('\n').flatMap((line, i) => i ? [h('br'), line] : [line])
const raw = value => ({ type: 'raw', value })

function head({ title, description, ogTitle, ogDescription, type, date, depth }) {
  const up = depth ? '../'.repeat(depth) : './'
  const blog = depth ? '../'.repeat(depth - 1) || './' : './blog/'
  return `<!doctype html>
<html lang="en" data-lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${title}</title>
  <meta name="description" content="${description}">
  <meta property="og:title" content="${ogTitle}">
  <meta property="og:description" content="${ogDescription ?? description}">
  <meta property="og:type" content="${type}">${date ? `\n  <meta property="article:published_time" content="${date}">` : ''}
  <link rel="icon" href="${up}favicon.ico">
  <link rel="stylesheet" href="${up}site/theme.css">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=IBM+Plex+Sans:wght@400;500;600;700&family=IBM+Plex+Mono:wght@400;500&family=Silkscreen&display=swap">
  <link rel="stylesheet" href="${blog}blog.css">
  <script src="${up}site/style.js"></script>
  <script type="module" src="${blog}blog.js"></script>
</head>
<body data-pm-site-theme-name="pixel">
  <a class="skip-link" href="#main">Skip to content</a>
  <div data-site-header></div>
`
}

// Set in watch mode: the port of the live-reload stream that the generated pages listen to.
let reloadPort = 0
const reloadScript = () => reloadPort
  ? `\n  <script>
    new EventSource('http://127.0.0.1:${reloadPort}/').onmessage = () => {
      // Free the live viewers' streaming connections before requesting the next page.
      document.querySelectorAll('.presmium-figure iframe').forEach(frame => frame.remove())
      location.reload()
    }
  </script>`
  : ''

const tail = () => `
  <div data-site-footer></div>${reloadScript()}
</body>
</html>
`

function languageSwitch(editions, current) {
  if (editions?.length === 1) return null
  return h('div', { className: 'language-switch', role: 'group', 'aria-label': 'Language' }, LANGS.map(lang => {
    const label = lang === 'en' ? 'EN' : '中文'
    if (!editions) return h('button', { type: 'button', 'data-language': lang, 'aria-pressed': String(lang === 'en') }, label)
    const page = editions.find(other => other.tag.toLowerCase().split('-')[0] === lang)
    if (!page) return null
    return h('a', {
      href: (current.dir ? '../' : './') + page.dir, hrefLang: page.tag,
      'aria-current': page === current ? 'page' : undefined,
    }, label)
  }))
}

function adoptionBadge(lang, adoption, base = './') {
  if (!adoption) return null
  return h('a', {
    className: 'note-badge', href: `${base}${adoption.source}`, title: adoption.sourceTitle,
    target: '_blank', rel: 'noopener noreferrer',
  }, [
    h('span', { className: 'note-badge__label' }, WORDS[lang].usedBy),
    ' ',
    h('span', { className: 'note-badge__name' }, adoption.name + WORDS[lang].usedBySuffix),
  ])
}

function articleHeading(lang, data, shared, jumps, up = '../../', actions = languageSwitch()) {
  return [
    h('div', { className: 'blog-topline article-topline' }, [
      h('a', { className: 'article-back', href: up + 'blogs.html', 'data-blog-link': true }, WORDS[lang].back),
      actions,
    ]),
    h('header', { className: 'article-head' }, [
      h('div', { className: 'article-kicker' }, [
        h('p', { className: 'blog-eyebrow blog-eyebrow--accent' }, data.eyebrow),
        adoptionBadge(lang, shared.adoption),
      ]),
      h('h1', lines(data.title)),
      data.dek ? h('p', { className: 'article-dek' }, data.dek) : null,
      h('div', { className: 'article-byline' }, [h('strong', 'Aoyang Fang'), shared.date ? h('time', { dateTime: shared.date }, dotted(shared.date)) : null]),
      jumps.length ? h('nav', { className: 'article-jumps', 'aria-label': 'In this note' }, jumps.map(jump => h('a', { href: `#${jump.id}` }, jump.label))) : null,
    ]),
  ]
}

function articleMain(lang, page, shared) {
  const { data, context, body } = page
  const links = data.links ?? shared.links ?? []
  return h('main', { id: 'main', className: 'article-shell', 'data-page-title': true }, [
    ...articleHeading(lang, data, shared, context.jumps),
    h('div', { className: 'article-body' }, [
      ...body,
      links.length ? h('footer', { className: 'article-end' }, [h('div', { className: 'note-actions' }, links.map(link => {
        const external = /^https?:/.test(link.href)
        return h('a', {
          className: link.primary ? 'blog-button blog-button--primary' : 'blog-text-link',
          href: link.href,
          ...(external ? { target: '_blank', rel: 'noopener noreferrer' } : {}),
        }, link.label)
      }))]) : null,
    ]),
  ])
}

function indexMain(lang, notes) {
  return h('main', { id: 'main', className: 'blog-shell', 'data-page-title': true }, [
    h('div', { className: 'blog-topline' }, [languageSwitch()]),
    h('header', { className: 'blog-intro' }, [h('h1', WORDS[lang].blog)]),
    ...notes.map(note => {
      const data = note.cards[lang]
      const summary = data.summary || note.cards.en.summary || note.cards.zh.summary
      const { date, adoption } = note.shared
      return h('article', { className: 'featured-note', 'aria-labelledby': `${note.slug}-title` }, [
        note.cover ? h('div', { className: 'featured-note__media' }, [note.cover]) : null,
        h('div', { className: 'featured-note__body' }, [
          h('div', { className: 'note-meta' }, [h('span', { className: 'note-topic' }, data.topic), date ? h('time', { dateTime: date }, dotted(date)) : null]),
          adoptionBadge(lang, adoption, `./blog/${note.slug}/`),
          h('h2', { id: `${note.slug}-title` }, [h('a', note.link, lines(data.title))]),
          summary ? h('p', summary) : null,
          h('div', { className: 'note-actions' }, [
            h('a', { className: 'blog-button blog-button--primary', ...note.link }, WORDS[lang].read),
            note.slides ? h('a', { className: 'blog-text-link', ...note.slides }, WORDS[lang].slides) : null,
          ]),
        ]),
      ])
    }),
  ])
}

function page(headHtml, mains, titles) {
  const main = merge(mains.en, mains.zh, 'page')
  main.properties.dataEn = titles.en
  main.properties.dataZh = titles.zh
  return headHtml + '  ' + toHtml(main, { allowDangerousHtml: true }) + tail()
}

// ---- Build ---------------------------------------------------------------------------------------------------

async function mdxNote(slug, dir, out) {
  const pages = {}
  for (const lang of LANGS) {
    const file = join(dir, `index.${lang}.mdx`)
    if (!existsSync(file)) throw new Error(`blog/${slug}: index.${lang}.mdx is missing`)
    pages[lang] = await render(file, lang)
  }
  const shared = pages.en.data
  if (!shared.date) throw new Error(`blog/${slug}: index.en.mdx needs a date`)
  const mains = Object.fromEntries(LANGS.map(lang => [lang, articleMain(lang, pages[lang], shared)]))
  const titles = Object.fromEntries(LANGS.map(lang => [lang, pages[lang].data.pageTitle]))
  let html
  try {
    html = page(head({
      title: `${shared.pageTitle} | Aoyang Fang`, ogTitle: shared.pageTitle, description: shared.description,
      ogDescription: shared.ogDescription, type: 'article', date: shared.date, depth: 2,
    }), mains, titles)
  } catch (error) {
    throw new Error(`blog/${slug}: the English and Chinese files do not match.\n${error.message}`)
  }
  rmSync(out, { recursive: true, force: true })
  // A nested Presmium document owns its whole directory, including its sources and private working files.
  cpSync(dir, out, { recursive: true, filter: file => {
    const name = basename(file)
    return !skippedDirectory(name) && !/\.(mdx|pmd)$/.test(name) && !['cover.svg', 'blog.yaml'].includes(name)
      && !existsSync(join(file, 'index.pmd'))
  } })
  writeFileSync(join(out, 'index.html'), html)
  return {
    cards: { en: pages.en.data, zh: pages.zh.data }, shared,
    link: { href: `./blog/${encodeURIComponent(slug)}/index.html`, 'data-blog-link': true },
  }
}

function publication(dir) {
  const file = join(dir, 'blog.yaml')
  if (!existsSync(file)) return {}
  const { date, order, jumps } = parseYaml(readFileSync(file, 'utf8')) ?? {}
  if (date !== undefined && (!/^\d{4}-\d{2}-\d{2}$/.test(date) || !Number.isFinite(Date.parse(date)) || new Date(date).toISOString().slice(0, 10) !== date)) {
    throw new Error(`${file}: date must be YYYY-MM-DD`)
  }
  if (order !== undefined && !Number.isFinite(order)) throw new Error(`${file}: order must be a number`)
  return { date, order, jumps }
}

// Each PMD edition keeps its own URL. Give the reader the same heading as an MDX post,
// with links to real editions only and anchors from the original Presmium sections.
function presmiumHeaders(slug, note) {
  const { editions } = note
  const headers = {}
  for (const edition of editions) {
    const { metadata, sectionOrder, sections } = edition.doc
    const lang = edition.tag.toLowerCase().startsWith('zh') ? 'zh' : 'en'
    const base = edition.dir ? '../' : './'
    const jumps = sectionOrder.map(id => ({ id, label: note.shared.jumps?.[lang]?.[id] ?? sections[id].title })).filter(jump => jump.label)
    const links = h('div', { className: 'note-actions' }, [
      note.slides ? h('a', { className: 'blog-button', href: (edition.slidesDir === edition.dir ? './' : base) + 'slides/' }, WORDS[lang].slides) : null,
      languageSwitch(editions, edition),
    ])
    const data = { title: metadata.title, eyebrow: metadata.tags?.join(' · ') || note.cards[lang].topic, dek: metadata.description }
    const heading = articleHeading(lang, data, note.shared, jumps, base + '../../', links)
    headers[edition.tag] = toHtml(h('div.article-shell', heading))
  }
  mkdirSync(headerDir, { recursive: true })
  writeFileSync(join(headerDir, slug + '.json'), JSON.stringify(headers))
}

function noteCover(dir, slug, asset) {
  const svg = join(dir, 'cover.svg')
  if (existsSync(svg)) return raw(readFileSync(svg, 'utf8').trim())
  if (asset?.kind !== 'image') return
  let src = asset.location
  if (!/^https?:\/\//.test(src)) {
    const file = realpathSync(resolve(dir, src))
    if (!file.startsWith(realpathSync(dir) + sep) || !/^\.(avif|gif|jpe?g|png|svg|webp)$/i.test(extname(file))) {
      throw new Error(`blog/${slug}: expected a local cover image within the note`)
    }
    const name = slug + extname(file)
    mkdirSync(coverDir, { recursive: true })
    copyFileSync(file, join(coverDir, name))
    src = './blog/_covers/' + encodeURIComponent(name)
  }
  return h('img', { src, alt: '', loading: 'lazy' })
}

async function build() {
  const source = path('blog/')
  const entries = existsSync(source) ? readdirSync(source, { withFileTypes: true }) : []
  const notes = []
  // Only the generated index uses these covers.
  rmSync(coverDir, { recursive: true, force: true })
  for (const entry of entries) {
    const slug = entry.name
    if (!entry.isDirectory() || skippedDirectory(slug)) continue
    if (['components', '_covers', '_headers', 'blog.js', 'blog.css', 'README.md'].includes(slug)) throw new Error(`blog/${slug}: reserved name`)
    const dir = join(source, slug)
    const out = join(path('public/blog/'), slug)
    const file = join(dir, 'index.pmd')
    const hasMdx = LANGS.some(lang => existsSync(join(dir, `index.${lang}.mdx`)))
    let note
    if (existsSync(file)) {
      if (hasMdx) {
        throw new Error(`blog/${slug}: MDX and index.pmd would publish to the same URL. Move the Presmium document to a subdirectory to embed it.`)
      }
      note = presmiumNote(file, path('.'), preview)
      note.shared = publication(dir)
      presmiumHeaders(slug, note)
      // Remove the old generated page and assets if an article changed from MDX to Presmium.
      if (existsSync(join(out, 'index.html'))) rmSync(out, { recursive: true })
    } else {
      if (!hasMdx) throw new Error(`blog/${slug}: expected index.pmd or index.en.mdx and index.zh.mdx`)
      note = await mdxNote(slug, dir, out)
    }
    notes.push({ ...note, slug, cover: noteCover(dir, slug, note.coverAsset) })
  }
  // Keep headings available to live readers while the next build is in progress.
  if (existsSync(headerDir)) {
    const headings = new Set(notes.filter(note => note.editions).map(note => note.slug + '.json'))
    for (const file of readdirSync(headerDir)) {
      if (file.endsWith('.json') && !headings.has(file)) rmSync(join(headerDir, file))
    }
  }
  notes.sort((a, b) => String(b.shared.date ?? '').localeCompare(a.shared.date ?? '') || (a.shared.order ?? 0) - (b.shared.order ?? 0))
  const mains = Object.fromEntries(LANGS.map(lang => [lang, indexMain(lang, notes)]))
  writeFileSync(path('public/blogs.html'), page(head({
    title: 'Blog | Aoyang Fang', ogTitle: 'Blog | Aoyang Fang', description: 'Blog of Aoyang Fang.', type: 'website', depth: 0,
  }), mains, { en: 'Blog', zh: '博客' }))
  return notes.length
}

async function run() {
  try {
    const count = await build()
    console.log(`blog: ${count} notes`)
    return true
  } catch (error) {
    console.error(`blog: ${error.message}`)
    return false
  }
}

if (preview) {
  // Open pages subscribe to this server-sent event stream; every finished rebuild tells them to reload.
  const clients = new Set()
  const server = createServer((request, response) => {
    response.writeHead(200, { 'Content-Type': 'text/event-stream', 'Cache-Control': 'no-cache', 'Access-Control-Allow-Origin': '*' })
    response.write(': connected\n\n')
    clients.add(response)
    request.on('close', () => clients.delete(response))
  })
  await new Promise(resolve => server.listen(Number(process.env.BLOG_RELOAD_PORT) || 0, '127.0.0.1', resolve))
  reloadPort = server.address().port
  const reload = () => { for (const client of clients) client.write('data: reload\n\n') }
  const later = (fn, delay = 100) => { let timer; return () => { clearTimeout(timer); timer = setTimeout(fn, delay) } }
  await run()
  watch(path('blog/'), { recursive: true }, later(async () => { if (await run()) reload() }))
  // Styles, scripts and figure components are served as they are; a change only needs the pages to reload.
  const sources = later(() => reload())
  watch(path('public/blog/'), { recursive: true }, (event, file) => {
    // The note pages in public/blog/<slug>/ are this script's own output; only hand-written files count.
    if (file && (/^blog\.(css|js)$/.test(file) || file.startsWith('components'))) sources()
  })
  console.log(`blog: watching blog/ · open pages reload on save (stream on port ${reloadPort})`)
} else if (!await run()) {
  process.exit(1)
}

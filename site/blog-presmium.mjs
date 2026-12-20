import { existsSync, readFileSync, realpathSync } from 'node:fs'
import { basename, dirname, relative, resolve, sep } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = fileURLToPath(new URL('../', import.meta.url))
export const skippedDirectory = name => name.startsWith('.') || ['dist', 'locales', 'node_modules'].includes(name)

function readDocument(file) {
  try {
    const doc = JSON.parse(readFileSync(file, 'utf8').replace(/^\uFEFF/, ''))
    if (!doc.metadata?.title?.trim()) throw new Error('missing metadata.title')
    return doc
  } catch (error) {
    throw new Error(`${relative(root, file)}: ${error.message}`)
  }
}

const language = tag => tag.toLowerCase().split('-')[0]
const link = (en, zh) => en === zh ? { href: en } : { href: en, dataPmdEn: en, dataPmdZh: zh }
const hasSlides = ({ renderers }) => renderers?.slides !== undefined || renderers?.lecture !== undefined

// Registered translations get a web page in static builds. An edition that also needs its own
// slides and live preview is a workspace document at en/ or zh/ pointing back to the original.
function editionsOf(file, original, preview) {
  const dir = dirname(file)
  const editions = [{ doc: original, tag: original.metadata.lang ?? 'zh-CN', dir: '' }]
  for (const [tag, entry] of Object.entries(original.metadata.translations ?? {})) {
    const path = resolve(dir, entry)
    if (basename(path) !== 'index.pmd' || path === file || !realpathSync(path).startsWith(realpathSync(dir) + sep)) {
      throw new Error(`${relative(root, file)}: invalid translation ${entry}`)
    }
    editions.push({ doc: readDocument(path), tag, dir: preview ? '' : encodeURIComponent(tag) + '/', webOnly: true })
  }
  for (const lang of ['en', 'zh']) {
    const path = resolve(dir, lang, 'index.pmd')
    if (!existsSync(path)) continue
    const doc = readDocument(path)
    if (doc.metadata.translationOf?.entry !== '../index.pmd') continue
    if (language(doc.metadata.lang ?? '') !== lang || editions.some(other => language(other.tag) === lang)) {
      throw new Error(`${relative(root, path)}: expected a distinct ${lang} edition`)
    }
    editions.push({ doc, tag: doc.metadata.lang, dir: lang + '/' })
  }
  return editions.map(page => ({
    ...page,
    slidesDir: !page.webOnly && hasSlides(page.doc.metadata) ? page.dir : '',
  }))
}

// Keep the card and both links together so MDX figures can use the same editions as the blog index.
export function presmiumNote(file, from, preview) {
  const dir = dirname(file)
  const parts = relative(root, dir).split(sep)
  if (basename(file) !== 'index.pmd' || parts.some(skippedDirectory)) {
    throw new Error(`${file}: expected a workspace document such as ./demo/index.pmd`)
  }
  const original = readDocument(file)
  const { metadata, assets } = original
  const editions = editionsOf(file, original, preview)
  const href = relative(from, dir).split(sep).map(encodeURIComponent).join('/') + '/'
  const base = href.startsWith('../') ? href : './' + href
  function edition(lang) {
    const page = editions.find(other => language(other.tag) === lang) ?? editions[0]
    const data = page.doc.metadata
    return {
      href: base + page.dir,
      slides: base + page.slidesDir + 'slides/',
      title: data.title,
      topic: data.tags?.join(' · ') || metadata.tags?.join(' · ') || 'Presmium',
      summary: data.description || metadata.description,
    }
  }
  const en = edition('en')
  const zh = edition('zh')
  return {
    editions: editions.filter(page => !preview || !page.webOnly),
    cards: { en, zh },
    link: link(en.href, zh.href),
    slides: hasSlides(metadata) ? link(en.slides, zh.slides) : undefined,
    coverAsset: metadata.cover && assets?.[metadata.cover],
  }
}

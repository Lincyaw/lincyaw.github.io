import { applyAppearance, bindChrome, siteHeader, siteFooter } from '../site/chrome.js'
import './components/specguard-demo.js'
import './components/scenario-check-demo.js'
import './components/concept-tip.js'
import './components/goal-loop-demo.js'
import './components/chart.js'
import './components/image.js'
// SourceCard is imported by an article only when it has an actual source to display.

applyAppearance()
const base = new URL('../', import.meta.url).pathname
document.querySelector('[data-site-header]').innerHTML = siteHeader(base, 'blog')
document.querySelector('[data-site-footer]').innerHTML = siteFooter()
bindChrome(document.querySelector('[data-site-header]'))

const languages = new Set(['en', 'zh'])
const locale = document.body.dataset.blogLocale
const requested = locale ? locale.toLowerCase().split('-')[0] : new URL(location.href).searchParams.get('lang')
const frames = document.querySelectorAll('.presmium-figure iframe')

function setLanguage(language, updateUrl = false) {
  const lang = languages.has(language) ? language : 'en'
  document.documentElement.dataset.lang = lang
  document.documentElement.lang = locale || (lang === 'zh' ? 'zh-Hans' : 'en')
  document.querySelectorAll('[data-language]').forEach(button => button.setAttribute('aria-pressed', String(button.dataset.language === lang)))
  const title = document.querySelector('[data-page-title]')
  if (title) document.title = `${title.dataset[lang]} | Aoyang Fang`
  if (updateUrl) {
    const url = new URL(location.href)
    if (lang === 'en') url.searchParams.delete('lang')
    else url.searchParams.set('lang', lang)
    history.replaceState(null, '', url)
  }
  // Internal blog navigation preserves the language; unrelated site links stay untouched.
  document.querySelectorAll('a[data-blog-link]').forEach(link => {
    const url = new URL(link.href)
    if (lang === 'zh') url.searchParams.set('lang', lang)
    else url.searchParams.delete('lang')
    link.href = url.href
  })
  // Presmium publishes translations as separate pages. Only reload a figure if the requested edition changed.
  document.querySelectorAll('a[data-pmd-en]').forEach(link => {
    link.href = lang === 'zh' ? link.dataset.pmdZh : link.dataset.pmdEn
  })
  for (const frame of frames) {
    const link = frame.parentElement.querySelector('figcaption a')
    frame.title = link.innerText
    const src = link.href + '?presmium-embed'
    if (frame.src !== src) frame.src = src
  }
  document.dispatchEvent(new CustomEvent('blog:language', { detail: { lang } }))
}

document.querySelectorAll('[data-language]').forEach(button => button.addEventListener('click', () => setLanguage(button.dataset.language, true)))
setLanguage(requested)

if (frames.length) {
  // The embedded viewer reads the shared appearance on load. Follow changes without losing the reader's step.
  new MutationObserver(() => {
    const appearance = document.documentElement.classList.contains('dark') ? 'dark' : 'light'
    for (const frame of frames) frame.contentWindow?.postMessage({ type: 'presmium:command', appearance }, location.origin)
  }).observe(document.documentElement, { attributes: true, attributeFilter: ['class'] })
}

// Short reading pages fit their content. Long ones scroll within the height set in blog.css.
for (const frame of document.querySelectorAll('.presmium-figure:not(.presmium-figure--slides) iframe')) {
  const size = new ResizeObserver(([{ target }]) => {
    const height = target.offsetHeight + frame.offsetHeight - frame.clientHeight
    frame.style.setProperty('--document-height', height + 'px')
  })
  const fit = () => {
    const main = frame.contentDocument?.querySelector('main')
    if (main) size.observe(main)
  }
  frame.addEventListener('load', () => { size.disconnect(); fit() })
  // During live preview the viewer draws the document after the frame loads.
  window.addEventListener('message', event => {
    if (event.source === frame.contentWindow && event.data?.type === 'presmium:state' && event.data.drawn) fit()
  })
  fit()
}

// A short visual note needs section links rather than a second persistent navigation rail.
const jumpLinks = [...document.querySelectorAll('.article-jumps a')]
if (jumpLinks.length) {
  // The PMD editions share section IDs. Carry an explicit chapter link across languages.
  if (locale) {
    const syncChapter = () => {
      const hash = jumpLinks.find(link => link.hash === location.hash)?.hash ?? ''
      document.querySelectorAll('.language-switch a').forEach(link => { link.hash = hash })
      return hash
    }
    window.addEventListener('hashchange', syncChapter)
    // Presmium initially resolves the fragment before the blog heading and fonts are in place.
    const chapter = syncChapter()
    if (chapter) document.fonts.ready.then(() => {
      if (location.hash === chapter) document.getElementById(decodeURIComponent(chapter.slice(1)))?.scrollIntoView({ behavior: 'instant' })
    })
  }
  const sections = jumpLinks.map(link => document.getElementById(decodeURIComponent(link.hash.slice(1)))).filter(Boolean)
  const observer = new IntersectionObserver(entries => {
    const visible = entries.filter(entry => entry.isIntersecting).sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top)[0]
    if (!visible) return
    jumpLinks.forEach(link => {
      if (decodeURIComponent(link.hash.slice(1)) === visible.target.id) link.setAttribute('aria-current', 'location')
      else link.removeAttribute('aria-current')
    })
  }, { rootMargin: '-15% 0px -45% 0px', threshold: 0 })
  sections.forEach(section => observer.observe(section))
}

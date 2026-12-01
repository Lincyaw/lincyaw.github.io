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
const requested = new URL(location.href).searchParams.get('lang')

function setLanguage(language, updateUrl = false) {
  const lang = languages.has(language) ? language : 'en'
  document.documentElement.dataset.lang = lang
  document.documentElement.lang = lang === 'zh' ? 'zh-Hans' : 'en'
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
  document.dispatchEvent(new CustomEvent('blog:language', { detail: { lang } }))
}

document.querySelectorAll('[data-language]').forEach(button => button.addEventListener('click', () => setLanguage(button.dataset.language, true)))
setLanguage(requested)

// A short visual note needs section links rather than a second persistent navigation rail.
const jumpLinks = [...document.querySelectorAll('.article-jumps a')]
if (jumpLinks.length) {
  const sections = jumpLinks.map(link => document.querySelector(link.hash)).filter(Boolean)
  const observer = new IntersectionObserver(entries => {
    const visible = entries.filter(entry => entry.isIntersecting).sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top)[0]
    if (!visible) return
    jumpLinks.forEach(link => {
      if (link.hash === `#${visible.target.id}`) link.setAttribute('aria-current', 'location')
      else link.removeAttribute('aria-current')
    })
  }, { rootMargin: '-15% 0px -45% 0px', threshold: 0 })
  sections.forEach(section => observer.observe(section))
}

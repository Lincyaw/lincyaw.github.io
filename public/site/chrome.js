const APPEARANCE = 'presmium-appearance'

export const escapeHtml = value => String(value).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`)

export function applyAppearance() {
  let stored
  try { stored = localStorage.getItem(APPEARANCE) } catch {}
  document.documentElement.classList.toggle('dark', stored ? stored === 'dark' : matchMedia('(prefers-color-scheme: dark)').matches)
}

export function toggleAppearance() {
  const dark = !document.documentElement.classList.contains('dark')
  document.documentElement.classList.toggle('dark', dark)
  try { localStorage.setItem(APPEARANCE, dark ? 'dark' : 'light') } catch {}
  return dark
}

export function siteHeader(base, current = '') {
  const sections = ['Research', 'Papers', 'Talks', 'Projects', 'About']
  return `<header class="px-header"><nav class="px-header__bar" aria-label="Main">
    <a class="px-brand" href="${escapeHtml(base)}"><span class="px-brand__mark" aria-hidden="true">AF</span><span class="px-brand__name">Aoyang Fang</span></a>
    <button class="px-menu" type="button" aria-expanded="false" aria-controls="px-links" aria-label="Menu"><span></span></button>
    <div class="px-links" id="px-links">${sections.map(label => `<a href="${escapeHtml(base)}#${label.toLowerCase()}">${label}</a>`).join('')}
      <a href="${escapeHtml(base)}blogs.html"${current === 'blog' ? ' aria-current="page" data-blog-link' : ''}>Blog</a>
      ${styleButton()}<button class="px-appearance" type="button" aria-label="Switch light and dark">${document.documentElement.classList.contains('dark') ? 'Light' : 'Dark'}</button>
    </div></nav></header>`
}

// The typeface roll of style.js, shown only when the page loads it.
function styleButton() {
  const label = document.documentElement.dataset.siteStyleLabel
  return label ? `<button class="px-style" type="button" data-style-roll aria-label="Change typeface" title="Change typeface"><span aria-hidden="true">Aa</span> <span data-style-name>${escapeHtml(label)}</span></button>` : ''
}

export function siteFooter() {
  return '<footer class="px-footer">Built with Presmium · © 2026 Aoyang Fang</footer>'
}

export function bindChrome(root) {
  root.addEventListener('click', event => {
    const target = event.target.closest('button, a')
    if (target?.classList.contains('px-menu')) target.setAttribute('aria-expanded', String(target.getAttribute('aria-expanded') !== 'true'))
    if (target?.classList.contains('px-appearance')) target.textContent = toggleAppearance() ? 'Light' : 'Dark'
    if (target?.closest('.px-links') && target.tagName === 'A') root.querySelector('.px-menu')?.setAttribute('aria-expanded', 'false')
  })
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape') root.querySelector('.px-menu')?.setAttribute('aria-expanded', 'false')
  })
}

import { escapeHtml } from '../../site/chrome.js'

function safeUrl(value) {
  if (typeof value !== 'string' || !value.trim()) return undefined
  try {
    const url = new URL(value, document.baseURI)
    return ['https:', 'http:'].includes(url.protocol) ? url.href : undefined
  } catch { return undefined }
}

/** Authored snapshots: supply a real permalink and text; no third-party widget is needed. */
export class SourceCard extends HTMLElement {
  connectedCallback() {
    if (this.querySelector('.source-card__head')) return
    const href = safeUrl(this.getAttribute('href'))
    if (!href) return
    this.classList.add('source-card')
    const x = this.getAttribute('platform') === 'x'
    const head = document.createElement('div')
    head.className = 'source-card__head'
    const author = this.getAttribute('author') ?? 'Aoyang Fang'
    const avatar = this.hasAttribute('avatar') && safeUrl(this.getAttribute('avatar'))
    head.innerHTML = `${avatar ? `<img class="source-card__avatar" src="${escapeHtml(avatar)}" alt="" loading="lazy" width="36" height="36">` : '<span class="source-card__avatar" aria-hidden="true">AF</span>'}<div><strong>${escapeHtml(author)}</strong><span>${escapeHtml(this.getAttribute('context') ?? (x ? 'On X' : 'Research note'))}</span></div><span class="source-card__platform">${x ? 'X' : 'PAPER'}</span>`
    const foot = document.createElement('div')
    foot.className = 'source-card__foot'
    const permalink = document.createElement('a')
    permalink.href = href
    permalink.target = '_blank'
    permalink.rel = 'noopener noreferrer'
    permalink.textContent = this.getAttribute('link-label') ?? (x ? 'View on X' : 'Read the paper')
    const likes = this.getAttribute('likes')
    if (x && likes && /^\d+$/.test(likes)) {
      const count = document.createElement('span')
      count.textContent = `♥ ${Number(likes).toLocaleString()}`
      count.setAttribute('aria-label', `${likes} likes when captured`)
      foot.append(count)
    }
    foot.append(permalink)
    this.prepend(head)
    this.append(foot)
  }
}

customElements.define('source-card', SourceCard)

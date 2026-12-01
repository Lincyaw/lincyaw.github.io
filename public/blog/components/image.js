const scrollOwners = new Set()

/** An image stays a real link; enhancement opens the original with native modal focus handling. */
export class ImageViewer extends HTMLElement {
  connectedCallback() {
    if (this.controller) return
    this.link = this.querySelector('a')
    this.image = this.querySelector('img')
    if (!this.link || !this.image) return
    this.controller = new AbortController()
    const { signal } = this.controller
    this.dialog = document.createElement('dialog')
    this.dialog.className = 'image-dialog'
    const close = document.createElement('button')
    close.type = 'button'
    close.className = 'blog-button'
    const image = document.createElement('img')
    image.src = this.link.href
    image.alt = this.image.alt
    const caption = document.createElement('p')
    caption.className = 'figure-source'
    this.dialog.append(close, image, caption)
    this.append(this.dialog)
    const language = () => {
      const zh = document.documentElement.dataset.lang === 'zh'
      close.textContent = zh ? '关闭' : 'Close'
      this.dialog.setAttribute('aria-label', zh ? '查看原图' : 'Full-size figure')
      caption.textContent = (zh && this.getAttribute('caption-zh')) || this.getAttribute('caption') || this.image.alt
    }
    language()
    document.addEventListener('blog:language', language, { signal })
    this.link.addEventListener('click', event => {
      if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return
      event.preventDefault()
      document.dispatchEvent(new Event('blog:pause'))
      this.dialog.showModal()
      scrollOwners.add(this)
      document.body.classList.add('image-open')
    }, { signal })
    close.addEventListener('click', () => this.dialog.close(), { signal })
    this.dialog.addEventListener('click', event => { if (event.target === this.dialog) this.dialog.close() }, { signal })
    this.dialog.addEventListener('close', () => { this.releaseScroll(); if (this.link.isConnected) this.link.focus() }, { signal })
  }

  releaseScroll() {
    scrollOwners.delete(this)
    document.body.classList.toggle('image-open', scrollOwners.size > 0)
  }

  disconnectedCallback() {
    this.releaseScroll()
    this.dialog?.close()
    this.dialog?.remove()
    this.controller?.abort()
    this.controller = undefined
  }
}

customElements.define('image-viewer', ImageViewer)

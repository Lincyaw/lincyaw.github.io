// Picks one of the blog's type styles at random, so the pages do not always wear the pixel face. The style holds while
// the reader moves between pages in a tab and changes on a reload. `?style=<name>` pins a style; the Aa button in the
// top line rolls another. Load it in <head> without defer so the
// style is set before the first paint.
;(() => {
  const styles = {
    pixel: { label: 'Pixel', families: [] },
    arcade: { label: 'Arcade', families: ['Pixelify+Sans:wght@400;500;600;700'] },
    terminal: { label: 'Terminal', families: ['Space+Mono:wght@400;700'] },
    editorial: { label: 'Editorial', families: ['Fraunces:opsz,wght@9..144,600'] },
    poster: { label: 'Poster', families: ['Bricolage+Grotesque:opsz,wght@12..96,500;12..96,700', 'DM+Mono:wght@400;500'] },
  }
  const names = Object.keys(styles)
  const root = document.documentElement
  const loaded = new Set()

  function apply(name) {
    root.dataset.blogStyle = name
    try { sessionStorage.setItem('blog:style', name) } catch {}
    const { families } = styles[name]
    if (families.length && !loaded.has(name)) {
      loaded.add(name)
      const link = document.createElement('link')
      link.rel = 'stylesheet'
      link.href = `https://fonts.googleapis.com/css2?${families.map(f => `family=${f}`).join('&')}&display=swap`
      document.head.append(link)
    }
    document.querySelectorAll('[data-style-roll] [data-style-name]').forEach(el => { el.textContent = styles[name].label })
  }

  // A different style from the current one (or the previous load's), so a refresh always shows a change.
  function roll(avoid) {
    const pool = names.filter(name => name !== avoid)
    return pool[Math.floor(Math.random() * pool.length)]
  }

  const pinned = new URLSearchParams(location.search).get('style')
  let kept = null
  try { kept = sessionStorage.getItem('blog:style') } catch {}
  const reload = performance.getEntriesByType('navigation')[0]?.type === 'reload'
  if (styles[pinned]) apply(pinned)
  else if (styles[kept] && !reload) apply(kept)
  else apply(roll(kept))

  document.addEventListener('DOMContentLoaded', () => {
    const topline = document.querySelector('.blog-topline')
    if (!topline) return
    const button = document.createElement('button')
    button.type = 'button'
    button.className = 'style-roll'
    button.dataset.styleRoll = ''
    button.innerHTML = '<span aria-hidden="true">Aa</span> <span data-style-name></span><span class="visually-hidden" lang="en"> · change typeface</span><span class="visually-hidden" lang="zh"> · 换一套字体</span>'
    button.addEventListener('click', () => apply(roll(root.dataset.blogStyle)))
    const languages = topline.querySelector('.language-switch')
    if (languages) languages.before(button)
    else topline.append(button)
    apply(root.dataset.blogStyle)
  })
})()

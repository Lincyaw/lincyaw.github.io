// Use the original column headers as labels for stacked cells on narrow screens.
function labelTableCells(article) {
  for (const table of article.querySelectorAll('.pm-block--markdown table')) {
    const header = table.tHead?.rows[0]
    const body = table.tBodies[0]
    if (!header || !body || table.tHead.rows.length !== 1 || header.cells.length < 3 ||
        Array.from(table.rows).some(row => row.cells.length !== header.cells.length)) continue
    for (const row of body.rows) {
      for (const cell of row.cells) cell.dataset.column = header.cells[cell.cellIndex].textContent
    }
    table.classList.add('blog-table')
  }
}

// Presmium loads this document extension for both forms. Keep the presentation,
// editor and embedded figures free of the site's navigation.
export default function blogViewer() {
  const config = JSON.parse(document.getElementById('presmium-app').textContent)
  const params = new URLSearchParams(location.search)
  if (!config.site || document.body.dataset.blogLocale || config.form === 'slides' || config.block || params.has('presmium-embed') ||
      params.get('presmium-view') === 'workbench') return

  const root = new URL(config.site.root, location.href)
  const [, slug] = config.document.split('/')
  const asset = path => new URL(path, root).href
  const css = Object.assign(document.createElement('link'), { rel: 'stylesheet', href: asset('blog/blog.css') })
  document.head.append(css)
  Promise.all([
    import(/* @vite-ignore */ asset('site/style.js')),
    fetch(asset(`blog/_headers/${encodeURIComponent(slug)}.json`)).then(response => response.json()),
  ]).then(async ([, headers]) => {
    const app = document.getElementById('app')
    const heading = headers[config.lang] ?? Object.values(headers)[0]
    document.body.dataset.blogLocale = config.lang
    app.classList.add('article-shell')
    app.insertAdjacentHTML('beforebegin', '<a class="skip-link" href="#pm-site-main">Skip to content</a><div data-site-header></div>' + heading)
    app.insertAdjacentHTML('afterend', '<div data-site-footer></div>')
    labelTableCells(app)
    await import(/* @vite-ignore */ asset('blog/blog.js'))
  }).catch(error => console.error('Could not load the blog header', error))
}

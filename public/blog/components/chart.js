/** Enhances percentage columns in an authored table; exact values remain the source of truth. */
export class DataChart extends HTMLElement {
  connectedCallback() {
    if (this.controller) return
    this.table = this.querySelector('table')
    if (!this.table?.tBodies[0]) return
    this.series = [...this.table.tHead.rows[0].cells].flatMap((cell, index) => cell.hasAttribute('data-series') ? [{
      index, en: cell.querySelector('[lang="en"]')?.textContent ?? cell.textContent,
      zh: cell.querySelector('[lang="zh"]')?.textContent ?? cell.textContent,
    }] : [])
    this.rows = [...this.table.tBodies[0].rows].map(row => ({
      label: row.cells[0].textContent,
      values: this.series.map(series => Number(row.cells[series.index].dataset.value)),
    }))
    if (!this.series.length || this.rows.some(row => row.values.some(value => !Number.isFinite(value) || value < 0 || value > 1))) return
    this.controller = new AbortController()
    const { signal } = this.controller
    this.legend = document.createElement('div')
    this.legend.className = 'chart-legend'
    this.series.forEach((series, i) => {
      const label = document.createElement('span')
      label.className = `chart-legend__series chart-legend__series--${i}`
      this.legend.append(label)
    })
    this.chart = document.createElement('div')
    this.chart.className = 'data-chart__plot'
    this.chart.setAttribute('role', 'group')
    this.rows.forEach(row => {
      const button = document.createElement('button')
      button.type = 'button'
      button.className = 'chart-row'
      const label = document.createElement('span')
      label.className = 'chart-row__label'
      label.textContent = row.label
      const plots = document.createElement('span')
      plots.className = 'chart-row__series'
      row.values.forEach((value, i) => {
        const line = document.createElement('span')
        line.className = `chart-row__line chart-row__line--${i}`
        const track = document.createElement('span')
        track.className = 'chart-row__track'
        const bar = document.createElement('span')
        bar.className = 'chart-row__bar'
        bar.style.width = `${value * 100}%`
        track.append(bar)
        const number = document.createElement('span')
        number.className = 'chart-row__value'
        number.textContent = this.percent(value)
        line.append(track, number)
        plots.append(line)
      })
      button.append(label, plots)
      const inspect = () => {
        this.chart.querySelectorAll('.is-selected').forEach(node => node.classList.remove('is-selected'))
        button.classList.add('is-selected')
        this.selected = row
        this.updateLanguage()
      }
      button.addEventListener('pointerenter', inspect, { signal })
      button.addEventListener('focus', inspect, { signal })
      button.addEventListener('click', inspect, { signal })
      this.chart.append(button)
    })
    this.detail = document.createElement('p')
    this.detail.className = 'chart-detail'
    this.detail.setAttribute('aria-live', 'polite')
    this.toggle = document.createElement('button')
    this.toggle.type = 'button'
    this.toggle.className = 'blog-button chart-toggle'
    this.toggle.addEventListener('click', () => {
      this.table.hidden = !this.table.hidden
      this.chart.hidden = !this.table.hidden
      this.legend.hidden = !this.table.hidden
      this.detail.hidden = !this.table.hidden
      this.updateLanguage()
    }, { signal })
    this.prepend(this.toggle, this.legend, this.chart, this.detail)
    this.table.hidden = true
    this.updateLanguage()
    document.addEventListener('blog:language', () => this.updateLanguage(), { signal })
  }

  percent(value) { return `${Number((value * 100).toFixed(1))}%` }

  updateLanguage() {
    if (!this.toggle) return
    const lang = document.documentElement.dataset.lang === 'zh' ? 'zh' : 'en'
    const describe = row => `${row.label} · ${this.series.map((series, i) => `${series[lang]} ${this.percent(row.values[i])}`).join(' / ')}`
    this.series.forEach((series, i) => { this.legend.children[i].textContent = series[lang] })
    this.chart.querySelectorAll('.chart-row').forEach((button, i) => button.setAttribute('aria-label', describe(this.rows[i])))
    this.detail.textContent = this.selected ? describe(this.selected) : this.getAttribute(lang === 'zh' ? 'detail-zh' : 'detail') ?? ''
    this.toggle.textContent = this.table.hidden ? lang === 'zh' ? '查看数据' : 'View data' : lang === 'zh' ? '返回图表' : 'View chart'
    this.toggle.setAttribute('aria-pressed', String(!this.table.hidden))
    this.chart.setAttribute('aria-label', this.table.caption?.textContent.trim() ?? (lang === 'zh' ? '对比图' : 'Comparison chart'))
  }

  disconnectedCallback() {
    this.controller?.abort()
    this.chart?.remove()
    this.legend?.remove()
    this.toggle?.remove()
    this.detail?.remove()
    if (this.table) this.table.hidden = false
    this.selected = undefined
    this.controller = undefined
  }
}

customElements.define('data-chart', DataChart)

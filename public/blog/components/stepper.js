import { escapeHtml } from '../../site/chrome.js'

let helpCount = 0

/**
 * Base of the reader-driven step-through figures. A subclass supplies its copy, the board markup and how the board
 * looks at each step; this class owns the step bar, narration, help tip, keyboard and block highlighting.
 *
 * Subclass contract:
 *   static copy   { en, zh }, each with steps, narration, prev, next, restart, stage, help, helpLines
 *   static focus  per step, the indices of the blocks to highlight
 *   static shown  per block, the step at which it first appears
 *   board(t)      markup of the blocks; mark each with data-block="<index>" (class "step-block" gives the tagged
 *                 dashed look; a figure may style its blocks its own way)
 *   apply(t, s)   update the board for step s
 */
export class StepDemo extends HTMLElement {
  connectedCallback() {
    if (this.controller) return
    this.controller = new AbortController()
    const { signal } = this.controller
    this.stage = 0
    this.render()
    this.addEventListener('click', event => {
      const button = event.target.closest('button')
      if (!button) return
      if (button.dataset.stage !== undefined) this.go(Number(button.dataset.stage))
      if (button.dataset.action === 'prev') this.go(this.stage - 1)
      if (button.dataset.action === 'next') this.go(this.stage === this.last ? 0 : this.stage + 1)
    }, { signal })
    this.addEventListener('keydown', event => {
      if (event.key === 'ArrowRight') { event.preventDefault(); this.go(this.stage + 1) }
      if (event.key === 'ArrowLeft') { event.preventDefault(); this.go(this.stage - 1) }
    }, { signal })
    document.addEventListener('blog:language', () => this.render(), { signal })
  }

  disconnectedCallback() {
    this.controller?.abort()
    this.controller = undefined
  }

  get words() { return this.constructor.copy[document.documentElement.dataset.lang === 'zh' ? 'zh' : 'en'] }

  get last() { return this.constructor.focus.length - 1 }

  go(stage) {
    this.stage = Math.max(0, Math.min(this.last, stage))
    this.update()
  }

  render() {
    const t = this.words
    const tip = `step-help-${this.helpId ??= ++helpCount}`
    this.innerHTML = `<div class="step">
      <div class="step-nav">
        <button type="button" class="step-arrow" data-action="prev" aria-label="${escapeHtml(t.prev)}">←</button>
        <div class="step-steps" role="group" aria-label="${escapeHtml(t.stage)}">${t.steps.map((name, i) => `<button type="button" data-stage="${i}"><span class="step-steps__n">${i + 1}</span><span class="step-steps__t">${escapeHtml(name)}</span></button>`).join('')}</div>
        <button type="button" class="step-arrow step-arrow--next" data-action="next"></button>
        <span class="step-help"><button type="button" class="step-help__icon" aria-label="${escapeHtml(t.help)}" aria-describedby="${tip}">?</button><span class="step-help__tip" role="tooltip" id="${tip}"><b>${escapeHtml(t.help)}</b>${t.helpLines.map(line => `<span>${escapeHtml(line)}</span>`).join('')}</span></span>
      </div>
      <p class="step-narration" aria-live="polite"><b data-title></b><span data-narration></span></p>
      <div class="step-board">${this.board(t)}</div>
    </div>`
    this.update()
  }

  update() {
    const t = this.words
    const s = this.stage
    this.querySelector('[data-title]').textContent = `${s + 1} / ${this.last + 1} · ${t.steps[s]}`
    this.querySelector('[data-narration]').textContent = t.narration[s]
    this.querySelectorAll('[data-stage]').forEach(button => {
      const i = Number(button.dataset.stage)
      button.setAttribute('aria-pressed', String(i === s))
      button.classList.toggle('is-done', i < s)
    })
    this.querySelector('[data-action="prev"]').disabled = s === 0
    this.querySelector('[data-action="next"]').textContent = s === this.last ? `↺ ${t.restart}` : `${t.next} →`
    // A block is hidden until its step, highlighted while it matters, and plain afterwards.
    const { focus, shown } = this.constructor
    this.querySelectorAll('[data-block]').forEach(block => {
      const i = Number(block.dataset.block)
      block.classList.toggle('is-off', s < shown[i])
      block.classList.toggle('is-focus', focus[s].includes(i))
    })
    this.apply(t, s)
  }
}

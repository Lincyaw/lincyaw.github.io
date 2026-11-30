import { escapeHtml } from '../../site/chrome.js'

const copy = {
  en: {
    rule: 'Raise TypeError for values that are not None, a string, or a Cosmology instance.',
    spec: 'Follow the spec', reference: 'Match the reference', check: 'The check', gold: 'Gold', violation: 'Violation', alternative: 'Valid alternative',
    descriptions: ['Satisfies the spec', 'Accepts numbers it should reject', 'Satisfies the same spec; other behavior differs'],
    accept: 'ACCEPT', reject: 'REJECT', waiting: 'Waiting', alarm: 'FALSE ALARM',
    captions: ['Start with one requirement from astropy: unsupported inputs must raise TypeError.', 'The agent writes scenarios and a reusable check. What should the check assert?', 'Both checks accept gold and reject the violation. Detection alone cannot distinguish them.', 'A spec-based check accepts the valid alternative. All three verdicts are right.'],
    overfitCaption: 'An extra reference-matching assertion rejects valid code. The violation is caught, but this check is unfaithful.',
    logic: 'unsupported input → TypeError', extra: '+ other behavior must match the reference',
    play: 'Play', pause: 'Pause', replay: 'Replay', stage: 'Stage', phases: ['Read the requirement', 'Write the check', 'Catch the violation', 'Test a valid alternative'],
    source: 'Illustrative checks · astropy task from paper, Appendix B', modes: 'What the check follows', verdicts: 'Required verdicts for three implementations',
  },
  zh: {
    rule: '输入既非 None、字符串，也非 Cosmology 实例时，必须抛出 TypeError。',
    spec: '遵循规格', reference: '匹配参考实现', check: '检查逻辑', gold: '标准实现', violation: '违规实现', alternative: '合法替代实现',
    descriptions: ['满足规格', '错误地接受了数值输入', '满足同一规格，但其他行为不同'],
    accept: '接受', reject: '拒绝', waiting: '待检查', alarm: '误报',
    captions: ['从 astropy 的一条要求开始：不支持的输入，必须抛出 TypeError。', 'Agent 生成测试场景和可复用的检查。检查应该断言什么？', '两种检查都会接受标准实现、拒绝违规实现。只看检出率，还分不出差别。', '遵循规格的检查，会接受合法替代实现。三种判定都正确。'],
    overfitCaption: '多加一条“必须匹配参考实现”的断言，就会拒绝合法代码。违规被抓到了，检查却不忠实。',
    logic: '不支持的输入 → TypeError', extra: '+ 其他行为也必须匹配参考实现',
    play: '播放', pause: '暂停', replay: '重播', stage: '阶段', phases: ['读规格', '写检查', '抓违规', '检验合法替代实现'],
    source: '检查逻辑为示意 · astropy 任务来自论文附录 B', modes: '检查遵循什么', verdicts: '三种实现的预期判定',
  },
}

/** A finite story, with a local comparison between faithful and over-asserting checks. */
export class SpecGuardDemo extends HTMLElement {
  connectedCallback() {
    if (this.controller) return
    this.controller = new AbortController()
    const { signal } = this.controller
    this.stage = 0
    this.mode = 'spec'
    this.playing = false
    this.held = false
    this.started = false
    this.reduced = matchMedia('(prefers-reduced-motion: reduce)')
    this.render()
    this.addEventListener('click', event => {
      const button = event.target.closest('button')
      if (!button) return
      if (button.dataset.action === 'play') this.playing ? this.pause(true) : this.play()
      if (button.dataset.action === 'replay') { this.pause(); this.stage = 0; this.play() }
      if (button.dataset.stage !== undefined) { this.pause(true); this.stage = Number(button.dataset.stage); this.update() }
      if (button.dataset.mode) { this.pause(true); this.mode = button.dataset.mode; this.stage = 3; this.update() }
    }, { signal })
    document.addEventListener('blog:language', () => this.render(), { signal })
    document.addEventListener('blog:pause', () => this.pause(true), { signal })
    document.addEventListener('visibilitychange', () => { if (document.hidden) this.pause() }, { signal })
    this.reduced.addEventListener('change', () => { this.pause(); if (this.reduced.matches) { this.stage = 3; this.update() } }, { signal })
    this.observer = new IntersectionObserver(entries => {
      if (entries[0].intersectionRatio < .5) this.pause()
      else if (!this.started && !this.held && !this.reduced.matches && !document.hidden) this.play()
    }, { threshold: [0, .5] })
    if (this.reduced.matches) { this.stage = 3; this.update() }
    this.observer.observe(this)
  }

  disconnectedCallback() {
    this.pause()
    this.observer?.disconnect()
    this.controller?.abort()
    this.controller = undefined
  }

  get words() { return copy[document.documentElement.dataset.lang === 'zh' ? 'zh' : 'en'] }

  render() {
    const t = this.words
    this.innerHTML = `<div class="spec-scene">
      <div class="spec-scene__head"><span class="figure-label">SPEC / CHECK / VERDICT</span><span data-phase></span></div>
      <div class="spec-rule"><span class="figure-label">astropy · validate(value)</span><p>${escapeHtml(t.rule)}</p><code>1 &nbsp; 0 &nbsp; 2.5</code></div>
      <div class="spec-modes" role="group" aria-label="${escapeHtml(t.modes)}"><button type="button" data-mode="spec">${t.spec}</button><button type="button" data-mode="reference">${t.reference}</button></div>
      <div class="spec-check" data-check><span class="figure-label">${t.check}</span><code>${escapeHtml(t.logic)}</code><span class="spec-extra" data-extra>${escapeHtml(t.extra)}</span></div>
      <div class="spec-implementations" role="group" aria-label="${escapeHtml(t.verdicts)}">${[t.gold, t.violation, t.alternative].map((name, i) => `<div class="spec-implementation" data-implementation="${i}"><strong>${name}</strong><span class="spec-description">${t.descriptions[i]}</span><span class="spec-verdict" data-verdict="${i}"></span></div>`).join('')}</div>
      <p class="spec-caption" data-caption></p>
      <div class="spec-controls"><div class="spec-controls__play"><button type="button" class="blog-button blog-button--primary" data-action="play"></button><button type="button" class="blog-button" data-action="replay">${t.replay}</button></div><div class="spec-controls__stages" role="group" aria-label="${t.stage}">${[0, 1, 2, 3].map(i => `<button type="button" class="stage-button" data-stage="${i}" aria-label="${escapeHtml(`${t.stage} ${i + 1}: ${t.phases[i]}`)}">${i + 1}</button>`).join('')}</div></div>
      <p class="figure-source spec-source">${t.source}</p>
    </div>`
    this.update()
  }

  update() {
    const t = this.words
    const overfit = this.mode === 'reference'
    this.querySelector('[data-phase]').textContent = `${String(this.stage + 1).padStart(2, '0')} / 04`
    this.querySelector('[data-check]').classList.toggle('is-ready', this.stage >= 1)
    const extra = this.querySelector('[data-extra]')
    const showExtra = overfit && this.stage >= 1
    extra.classList.toggle('is-visible', showExtra)
    extra.setAttribute('aria-hidden', String(!showExtra))
    this.querySelector('[data-caption]').textContent = this.stage === 3 && overfit ? t.overfitCaption : t.captions[this.stage]
    this.querySelector('[data-caption]').setAttribute('aria-live', this.playing ? 'off' : 'polite')
    this.querySelector('[data-action="play"]').textContent = this.playing ? t.pause : t.play
    this.querySelector('[data-action="play"]').setAttribute('aria-pressed', String(this.playing))
    this.querySelectorAll('[data-stage]').forEach(button => button.setAttribute('aria-pressed', String(Number(button.dataset.stage) === this.stage)))
    this.querySelectorAll('[data-mode]').forEach(button => button.setAttribute('aria-pressed', String(button.dataset.mode === this.mode)))
    this.querySelectorAll('[data-implementation]').forEach(card => {
      const i = Number(card.dataset.implementation)
      const visible = this.stage >= (i === 2 ? 3 : 2)
      const wrong = visible && i === 2 && overfit
      card.classList.toggle('is-checked', visible)
      card.classList.toggle('is-wrong', wrong)
      card.querySelector('[data-verdict]').textContent = !visible ? t.waiting : wrong ? `${t.reject} · ${t.alarm}` : i === 1 ? t.reject : t.accept
    })
    this.dataset.playing = String(this.playing)
  }

  play() {
    this.started = true
    this.held = false
    if (this.stage === 3) this.stage = 0
    this.playing = true
    this.update()
    clearTimeout(this.timer)
    this.timer = setTimeout(() => this.advance(), 2000)
  }

  advance() {
    if (!this.playing) return
    this.stage++
    if (this.stage >= 3) { this.stage = 3; this.playing = false }
    this.update()
    if (this.playing) this.timer = setTimeout(() => this.advance(), 2400)
  }

  pause(held = false) {
    clearTimeout(this.timer)
    this.playing = false
    if (held) this.held = true
    if (this.querySelector('[data-phase]')) this.update()
  }
}

customElements.define('specguard-demo', SpecGuardDemo)

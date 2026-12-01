import { escapeHtml } from '../../site/chrome.js'
import { StepDemo } from './stepper.js'

// One SpecGuardBench task (paper, Appendix F.3) in five steps. Every highlight, verdict and score derives from the step.
const MUST_RAISE = ['0', '1.0', 'False', 'b"Planck18"', '[]', 'object()']
const ALLOWED = ['None', '"Planck18"', 'Planck18']

const copy = {
  en: {
    tags: ['① Task input', '② Scenarios · build_cases()', '③ Checks · check_case(v)', '④ Three implementations', '⑤ Score'],
    spec: 'Spec', specText: 'Raises TypeError if value is not None, a string, or a Cosmology instance.',
    reference: 'Reference code', referenceNote: 'may be right or wrong; the agent is not told',
    scenarioNote: 'inputs only, no expected results',
    legendMust: 'must raise', legendFree: 'spec says nothing',
    checkLines: ['if v is not None / str / Cosmology:', '    assert validate(v) raises TypeError', 'else:', '    pass  # spec says nothing'],
    checkNote: 'works on any input, not just these',
    extra: '+ assert message == reference_message', extraNote: 'the spec never asks for this',
    names: ['Gold', 'Violation', 'Valid alternative'],
    descriptions: ['known correct', 'also lets numbers through · passes the project’s own tests', 'obeys this rule · words its error differently'],
    should: 'should', accept: 'ACCEPT', reject: 'REJECT', checkSays: 'check says',
    returns: 'returns 1', message: 'message',
    right: '✓ right', wrong: '✗ false alarm',
    score: ['Detection', 'False alarm', 'Faithful'],
    scoreHint: ['rejects the violation', 'rejects correct code', 'all verdicts right'],
    yes: 'yes', no: 'no', none: 'none', pending: '—',
    steps: ['The task', 'Scenarios', 'Checks', 'Evaluate', 'Over-assert'],
    narration: [
      'The agent gets one rule from astropy, the whole repository, and a reference implementation. The reference may be right or wrong and the agent is not told which, so the rule is the only standard.',
      'First, test scenarios: inputs to try, with no expected results attached. These mix values the rule says must fail (numbers, bytes, a list…) with values it allows (None, a string, a Cosmology instance).',
      'Then the checks: given any input, decide from the rule what must happen. Not None, a string or a Cosmology → it must raise TypeError. Otherwise the rule says nothing, so assert nothing. New inputs can be judged without writing new answers.',
      'Run the same checks on three implementations. Gold raises: accept. The violation returns 1 instead: reject. The project’s original tests never caught it. The valid alternative raises with a different message: accept. All three right: faithful.',
      'Now add one assertion the rule never asked for: the message must match the reference word for word. The violation is still caught, but the valid alternative is rejected. In the paper, false alarms like this are 34–66% of each agent’s failures.',
    ],
    prev: 'Back', next: 'Next', restart: 'Start over', stage: 'Step',
    help: 'How to read this', helpLines: ['Step with Next, the step tabs or the ← → keys.', 'The example is a real task from the paper (Appendix F.3). The checks shown are simplified from a harness written by Codex / GPT-5.6-sol.', 'The score row uses the metrics reported in the results below.'],
  },
  zh: {
    tags: ['① 任务输入', '② test scenario · build_cases()', '③ check · check_case(v)', '④ 三份实现', '⑤ 得分'],
    spec: 'spec', specText: '输入既非 None、字符串，也非 Cosmology 实例时，抛出 TypeError。',
    reference: 'reference implementation', referenceNote: '可能对也可能错，agent 不知道',
    scenarioNote: '只有输入，不带期望结果',
    legendMust: '必须报错', legendFree: 'spec 没要求',
    checkLines: ['if v is not None / str / Cosmology:', '    assert validate(v) raises TypeError', 'else:', '    pass  # spec says nothing'],
    checkNote: '对任何输入都能判，不限于这些',
    extra: '+ assert message == reference_message', extraNote: 'spec 没有这条要求',
    names: ['gold implementation', 'violating implementation', 'valid alternative'],
    descriptions: ['已知正确', '把数字也放行了 · 能通过项目原有测试', '遵守这条 spec · 报错措辞不同'],
    should: '应当', accept: '接受', reject: '拒绝', checkSays: 'check 判定',
    returns: '返回 1', message: '报错信息',
    right: '✓ 判对', wrong: '✗ false alarm',
    score: ['Detection', 'False alarm', 'Faithful'],
    scoreHint: ['拒绝了违规实现', '拒绝了正确代码', '所有判定都对'],
    yes: '是', no: '否', none: '无', pending: '—',
    steps: ['任务', 'test scenario', 'check', '评测', '多断言'],
    narration: [
      'Agent 拿到三样东西：astropy 的一条 spec、整个代码仓库、一份 reference implementation。reference implementation 可能对也可能错，agent 不会被告知，所以只能以 spec 为准。',
      '先写 test scenario：只列要试的输入，不写期望结果。这里既有 spec 要求报错的值（数字、bytes、列表……），也有 spec 允许的值（None、字符串、Cosmology 实例）。',
      '再写 check：拿到任意一个输入，按 spec 推出该发生什么。不是 None、字符串或 Cosmology，就必须抛出 TypeError；否则 spec 没有要求，什么都不断言。新的输入不用补答案，也能直接判。',
      '用同一套 check 考三份实现。gold implementation 报错：接受。violating implementation 直接返回 1：拒绝，而项目原有测试从没抓到它。valid alternative 也报错，只是措辞不同：接受。三个判定全对：faithful。',
      '如果 check 多断言一条 spec 没要求的东西：报错信息必须和 reference implementation 一字不差。violating implementation 照样被抓到，valid alternative 却被拒绝了。论文中，这类 false alarm 占各 agent 失败的 34–66%。',
    ],
    prev: '上一步', next: '下一步', restart: '从头看', stage: '步骤',
    help: '怎么看这张图', helpLines: ['点“下一步”、步骤标签或按 ← → 键逐步看。', '例子是论文附录 F.3 中的真实任务；check 由 Codex / GPT-5.6-sol 写的 validation harness 简化而来。', '得分栏用的就是下文结果部分的指标。'],
  },
}

/** A five-step walkthrough of one SpecGuardBench task: input, scenarios, checks, and the three verdicts. */
export class SpecGuardDemo extends StepDemo {
  static copy = copy
  static focus = [[0], [1], [1, 2], [3, 4], [2, 3, 4]]
  static shown = [0, 1, 2, 3, 3]

  board(t) {
    const chip = (value, kind) => `<code class="sg-chip" data-kind="${kind}">${escapeHtml(value)}</code>`
    const outcome = [['TypeError', '"…not 1."'], [t.returns, '—'], ['TypeError', '"unsupported type: int"']]
    const card = i => `<div class="sg-card" data-card="${i}">
        <div class="sg-card__head"><strong>${t.names[i]}</strong><span class="sg-should"><span class="step-key">${t.should}</span> ${i === 1 ? t.reject : t.accept}</span></div>
        <span class="sg-card__desc">${t.descriptions[i]}</span>
        <div class="sg-trace"><code>validate(1)</code><span aria-hidden="true">→</span><code class="sg-out">${escapeHtml(outcome[i][0])}</code></div>
        <div class="sg-row sg-message" data-message><span class="step-key">${t.message}</span><code>${escapeHtml(outcome[i][1])}</code></div>
        <div class="sg-row sg-verdict"><span><span class="step-key">${t.checkSays}</span> <b data-verdict></b></span><span class="sg-mark" data-mark></span></div>
      </div>`
    return `<section class="step-block sg-input" data-block="0">
        <span class="step-tag">${t.tags[0]}</span>
        <p><span class="step-key">${t.spec}</span> ${escapeHtml(t.specText)} <span class="step-sub">astropy · default_cosmology.validate</span></p>
        <p><span class="step-key">${t.reference}</span> <span class="step-sub">${t.referenceNote}</span></p>
      </section>
      <div class="step-pair">
        <section class="step-block" data-block="1">
          <span class="step-tag">${t.tags[1]}</span>
          <div class="sg-chips">${MUST_RAISE.map(v => chip(v, 'must')).join('')}${ALLOWED.map(v => chip(v, 'free')).join('')}</div>
          <p class="step-sub step-note">${t.scenarioNote}</p>
          <p class="sg-legend" data-legend><span data-kind="must">${t.legendMust}</span><span data-kind="free">${t.legendFree}</span></p>
        </section>
        <section class="step-block" data-block="2">
          <span class="step-tag">${t.tags[2]}</span>
          <pre class="step-code"><code>${t.checkLines.map(escapeHtml).join('\n')}</code></pre>
          <p class="step-sub step-note">${t.checkNote}</p>
          <div class="sg-extra" data-extra><code>${escapeHtml(t.extra)}</code><span>← ${escapeHtml(t.extraNote)}</span></div>
        </section>
      </div>
      <section class="step-block" data-block="3">
        <span class="step-tag">${t.tags[3]}</span>
        <div class="sg-cards">${[0, 1, 2].map(card).join('')}</div>
      </section>
      <section class="step-block" data-block="4">
        <span class="step-tag">${t.tags[4]}</span>
        <dl class="sg-score">${t.score.map((name, i) => `<div data-score="${i}"><dt>${name}<span>${t.scoreHint[i]}</span></dt><dd></dd></div>`).join('')}</dl>
      </section>`
  }

  apply(t, s) {
    const run = s >= 3
    const overAsserts = s === this.last
    // Once the checks exist, each scenario is coloured by the branch the checks take on it.
    this.querySelector('.sg-chips').classList.toggle('is-sorted', s >= 2)
    this.querySelector('[data-legend]').classList.toggle('is-visible', s >= 2)
    const extra = this.querySelector('[data-extra]')
    extra.classList.toggle('is-visible', overAsserts)
    extra.setAttribute('aria-hidden', String(!overAsserts))

    this.querySelectorAll('[data-card]').forEach(card => {
      const i = Number(card.dataset.card)
      const falseAlarm = overAsserts && i === 2
      card.classList.toggle('is-run', run)
      card.classList.toggle('is-wrong', falseAlarm)
      card.querySelector('[data-message]').classList.toggle('is-flagged', falseAlarm)
      card.querySelector('[data-verdict]').textContent = !run ? t.pending : (i === 1 || falseAlarm) ? t.reject : t.accept
      card.querySelector('[data-mark]').textContent = !run ? '' : falseAlarm ? t.wrong : t.right
    })

    const scores = !run ? [[t.pending, ''], [t.pending, ''], [t.pending, '']]
      : overAsserts ? [[t.yes, 'good'], [t.yes, 'bad'], [t.no, 'bad']]
      : [[t.yes, 'good'], [t.none, 'good'], [t.yes, 'good']]
    this.querySelectorAll('[data-score]').forEach(item => {
      const [text, tone] = scores[Number(item.dataset.score)]
      item.querySelector('dd').textContent = text
      item.dataset.tone = tone
    })
  }
}

customElements.define('specguard-demo', SpecGuardDemo)

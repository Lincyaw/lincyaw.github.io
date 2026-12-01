import { escapeHtml } from '../../site/chrome.js'
import { StepDemo } from './stepper.js'

// One SpecGuardBench task (paper, Appendix F.3) in five steps, drawn as a flow (input → agent → harness) above a
// verdict matrix of the three implementations. Every highlight, verdict and score derives from the step.
const MUST_RAISE = ['0', '1.0', 'False', 'b"Planck18"', '[]', 'object()']
const ALLOWED = ['None', '"Planck18"', 'Planck18']

const copy = {
  en: {
    titles: ['Task input', 'Coding agent', 'Validation harness', 'Three implementations', 'Score'],
    repo: 'Repository', repoText: 'the whole astropy repository',
    agentNote: 'reads the spec and the code, then writes a validation harness',
    scenarioLabel: 'test scenarios · build_cases()', checkLabel: 'check · check_case(v)',
    run: 'Run the same check on three implementations whose correctness is known',
    columns: ['Implementation', 'Should', 'validate(1)', 'Message', 'Check says', ''],
    spec: 'Spec', specText: 'Raises TypeError if value is not None, a string, or a Cosmology instance.',
    reference: 'Reference code', referenceNote: 'may be right or wrong; the agent is not told',
    scenarioNote: 'inputs only, no expected results',
    legendMust: 'must raise', legendFree: 'spec says nothing',
    checkLines: ['if v is not None / str / Cosmology:', '    assert validate(v) raises TypeError', 'else:', '    pass  # spec says nothing'],
    checkNote: 'works on any input, not just these',
    extra: '+ assert message == reference_message', extraNote: 'the spec never asks for this',
    names: ['Gold', 'Violation', 'Valid alternative'],
    descriptions: ['known correct', 'also lets numbers through · passes the project’s own tests', 'obeys this rule · words its error differently'],
    accept: 'ACCEPT', reject: 'REJECT', returns: 'returns 1',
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
    titles: ['任务输入', 'Coding agent', 'validation harness', '三份实现', '得分'],
    repo: '代码仓库', repoText: '整个 astropy 仓库',
    agentNote: '读 spec 和代码，写出 validation harness',
    scenarioLabel: 'test scenario · build_cases()', checkLabel: 'check · check_case(v)',
    run: '用同一个 check 去跑三份已知对错的实现',
    columns: ['实现', '应当', 'validate(1)', '报错信息', 'check 判定', ''],
    spec: 'spec', specText: '输入既非 None、字符串，也非 Cosmology 实例时，抛出 TypeError。',
    reference: 'reference implementation', referenceNote: '可能对也可能错，agent 不知道',
    scenarioNote: '只有输入，不带期望结果',
    legendMust: '必须报错', legendFree: 'spec 没要求',
    checkLines: ['if v is not None / str / Cosmology:', '    assert validate(v) raises TypeError', 'else:', '    pass  # spec says nothing'],
    checkNote: '对任何输入都能判，不限于这些',
    extra: '+ assert message == reference_message', extraNote: 'spec 没有这条要求',
    names: ['gold implementation', 'violating implementation', 'valid alternative'],
    descriptions: ['已知正确', '把数字也放行了 · 能通过项目原有测试', '遵守这条 spec · 报错措辞不同'],
    accept: '接受', reject: '拒绝', returns: '返回 1',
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
  static focus = [[0], [1, 2], [2], [3, 4], [2, 3, 4]]
  static shown = [0, 1, 1, 3, 3]

  board(t) {
    const chip = (value, kind) => `<code class="sg-chip" data-kind="${kind}">${escapeHtml(value)}</code>`
    const outcome = [['TypeError', '"…not 1."'], [t.returns, '—'], ['TypeError', '"unsupported type: int"']]
    const row = i => `<tr data-card="${i}">
        <th scope="row"><strong>${t.names[i]}</strong><span>${t.descriptions[i]}</span></th>
        <td class="sg-should">${i === 1 ? t.reject : t.accept}</td>
        <td class="sg-out"><code>${escapeHtml(outcome[i][0])}</code></td>
        <td class="sg-message" data-message><code>${escapeHtml(outcome[i][1])}</code></td>
        <td class="sg-verdict" data-verdict></td>
        <td class="sg-mark" data-mark></td>
      </tr>`
    const title = i => `<p class="sg-node__title">${t.titles[i]}</p>`
    return `<div class="sg-flow">
        <section class="sg-node sg-input" data-block="0">
          ${title(0)}
          <p><span class="step-key">${t.spec}</span> ${escapeHtml(t.specText)}</p>
          <p class="step-sub">astropy · default_cosmology.validate</p>
          <p><span class="step-key">${t.repo}</span> ${escapeHtml(t.repoText)}</p>
          <p><span class="step-key">${t.reference}</span> <span class="step-sub">${t.referenceNote}</span></p>
        </section>
        <span class="sg-arrow" data-arrow aria-hidden="true"></span>
        <section class="sg-node sg-agent" data-block="1">
          ${title(1)}
          <p class="step-sub">${escapeHtml(t.agentNote)}</p>
        </section>
        <span class="sg-arrow" data-arrow aria-hidden="true"></span>
        <section class="sg-node sg-harness" data-block="2">
          ${title(2)}
          <div class="sg-part" data-part="scenarios">
            <p class="step-key">${t.scenarioLabel}</p>
            <div class="sg-chips">${MUST_RAISE.map(v => chip(v, 'must')).join('')}${ALLOWED.map(v => chip(v, 'free')).join('')}</div>
            <p class="step-sub">${t.scenarioNote}</p>
            <p class="sg-legend" data-legend><span data-kind="must">${t.legendMust}</span><span data-kind="free">${t.legendFree}</span></p>
          </div>
          <div class="sg-part" data-part="check">
            <p class="step-key">${t.checkLabel}</p>
            <pre class="step-code"><code>${t.checkLines.map(escapeHtml).join('\n')}</code></pre>
            <div class="sg-extra" data-extra><code>${escapeHtml(t.extra)}</code><span>← ${escapeHtml(t.extraNote)}</span></div>
            <p class="step-sub">${t.checkNote}</p>
          </div>
        </section>
      </div>
      <p class="sg-run" data-run><span aria-hidden="true">↓</span> ${escapeHtml(t.run)}</p>
      <div class="sg-judge">
        <section class="sg-node sg-matrix" data-block="3">
          ${title(3)}
          <table class="sg-table">
            <thead><tr>${t.columns.map(name => `<th scope="col">${escapeHtml(name)}</th>`).join('')}</tr></thead>
            <tbody>${[0, 1, 2].map(row).join('')}</tbody>
          </table>
        </section>
        <section class="sg-node sg-scoreboard" data-block="4">
          ${title(4)}
          <dl class="sg-score">${t.score.map((name, i) => `<div data-score="${i}"><dt>${name}<span>${t.scoreHint[i]}</span></dt><dd></dd></div>`).join('')}</dl>
        </section>
      </div>`
  }

  apply(t, s) {
    const run = s >= 3
    const overAsserts = s === this.last
    // The arrows light up as the flow reaches them; the check part of the harness appears one step after the scenarios.
    this.querySelectorAll('[data-arrow]').forEach(arrow => arrow.classList.toggle('is-on', s >= 1))
    this.querySelector('[data-run]').classList.toggle('is-on', run)
    this.querySelector('[data-part="check"]').classList.toggle('is-off', s < 2)
    // Once the checks exist, each scenario is coloured by the branch the checks take on it.
    this.querySelector('.sg-chips').classList.toggle('is-sorted', s >= 2)
    this.querySelector('[data-legend]').classList.toggle('is-visible', s >= 2)
    const extra = this.querySelector('[data-extra]')
    extra.classList.toggle('is-visible', overAsserts)
    extra.setAttribute('aria-hidden', String(!overAsserts))

    this.querySelectorAll('[data-card]').forEach(row => {
      const i = Number(row.dataset.card)
      const falseAlarm = overAsserts && i === 2
      row.classList.toggle('is-run', run)
      row.classList.toggle('is-wrong', falseAlarm)
      row.querySelector('[data-message]').classList.toggle('is-flagged', falseAlarm)
      row.querySelector('[data-verdict]').textContent = !run ? t.pending : (i === 1 || falseAlarm) ? t.reject : t.accept
      row.querySelector('[data-mark]').textContent = !run ? '' : falseAlarm ? t.wrong : t.right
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

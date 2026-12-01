import { escapeHtml } from '../../site/chrome.js'
import { StepDemo } from './stepper.js'

// One illustrative Goal2Repo run on a 6-hour budget. Times are in hours; `at` is the step at which an item appears.
const BUDGET = 6
const SEGMENTS = [
  { kind: 'api', from: 0, to: 0.9, at: 1 }, { kind: 'tool', from: 0.9, to: 1.1, at: 1 },
  { kind: 'api', from: 1.1, to: 1.5, at: 1 }, { kind: 'tool', from: 1.5, to: 1.6, at: 1 },
  { kind: 'test', from: 1.6, to: 1.65, at: 2 }, { kind: 'penalty', from: 1.65, to: 2.15, at: 2 },
  { kind: 'api', from: 2.15, to: 2.7, at: 3 }, { kind: 'tool', from: 2.7, to: 2.85, at: 3 },
  { kind: 'test', from: 2.85, to: 2.9, at: 3 }, { kind: 'penalty', from: 2.9, to: 3.4, at: 3 },
  { kind: 'api', from: 3.4, to: 3.85, at: 3 }, { kind: 'tool', from: 3.85, to: 4, at: 3 },
  { kind: 'test', from: 4, to: 4.05, at: 3 }, { kind: 'penalty', from: 4.05, to: 4.55, at: 3 },
  { kind: 'api', from: 4.55, to: 4.9, at: 4 }, { kind: 'tool', from: 4.9, to: 5, at: 4 }, { kind: 'test', from: 5, to: 5.05, at: 4 },
]
const SUBMISSIONS = [{ t: 1.6, rate: 0.62, at: 2 }, { t: 2.85, rate: 0.81, at: 3 }, { t: 4, rate: 0.93, at: 3 }, { t: 5, rate: 1, at: 4 }]
const pct = hours => `${(hours / BUDGET) * 100}%`

const copy = {
  en: {
    tags: ['① Goal', '② Time budget · 6 h', '③ Submissions · repo-feedback', '④ Result'],
    spec: 'Spec', specTree: 'subsystem → component → class / function → method',
    specSize: 'median per task: 11 subsystems · 42 components · 201 APIs',
    repo: 'Repo', repoText: 'skeleton only: build config kept, dependencies installed, no implementation, network off',
    tests: 'Hidden tests', testsText: 'from the upstream project · 7,712 across 46 tasks · the agent never sees them',
    legend: { api: 'model call: output tokens ÷ token speed', tool: 'tools: real time', test: 'hidden tests run', penalty: 'failed submission: +30 min' },
    left: hours => `${hours.toFixed(1)} h left`, rate: 'pass rate',
    noSubmit: 'no submission yet', passed: '✓ task passed', passedNote: hours => `run ends at once · ${hours} h of 6 h used`,
    score: 'Model score = share of passed runs over 46 tasks × 5 rounds (mean@5)',
    steps: ['The goal', 'Develop', 'Submit', 'Iterate', 'Hit the goal'],
    narration: [
      'The agent gets a goal: build a Python library from a long spec, starting from an empty skeleton. Whether it is done is decided by the project’s own unit tests, which stay hidden.',
      'The agent writes code and tests it locally. Everything comes out of one 6-hour countdown. A model call costs its output tokens divided by the provider’s average token speed, so API hiccups do not count; tools cost their real time.',
      'When ready, it runs repo-feedback. The hidden tests run on a commit of the repo and return only a pass rate, never which tests failed. A failed submission costs 30 minutes plus the test time.',
      'From a single number, the agent works out what is wrong from the spec, its code and its own tests, and submits again. If it stops early, it is told to keep going. Since 30 min is 1/12 of the budget, a run has at most 12 failed submissions.',
      'At pass rate 1.0 the run ends immediately and the task counts as passed. If the budget runs out first, it fails. A model’s score is its share of passed runs.',
    ],
    prev: 'Back', next: 'Next', restart: 'Start over', stage: 'Step',
    help: 'How to read this', helpLines: ['Step with Next, the step tabs or the ← → keys.', 'The timeline and the pass rates are an illustrative run; the budget, penalty and task sizes are the benchmark’s.', 'The budget bar and the submission chart share one time axis.'],
  },
  zh: {
    tags: ['① 目标', '② 时间预算 · 6 h', '③ 提交 · repo-feedback', '④ 结果'],
    spec: '规格', specTree: 'subsystem → component → class / function → method',
    specSize: '每题中位数：11 个 subsystem · 42 个 component · 201 个 API',
    repo: '仓库', repoText: '只有骨架：保留构建配置，依赖已装好，没有实现，不能联网',
    tests: '隐藏测试', testsText: '来自上游项目 · 46 题共 7,712 条 · agent 始终看不到',
    legend: { api: '模型调用：输出 token ÷ token 速度', tool: '工具：按真实耗时', test: '跑隐藏测试', penalty: '提交未通过：罚 30 分钟' },
    left: hours => `剩余 ${hours.toFixed(1)} h`, rate: '通过率',
    noSubmit: '还没有提交', passed: '✓ 本题通过', passedNote: hours => `运行立即结束 · 用了 6 h 中的 ${hours} h`,
    score: '模型得分 = 46 题 × 5 轮中通过的比例（mean@5）',
    steps: ['目标', '开发', '提交', '迭代', '达成目标'],
    narration: [
      'Agent 拿到一个目标：照着一份很长的规格，从空骨架实现一个 Python 库。做没做完，由上游项目自带的单元测试判定，这些测试对 agent 隐藏。',
      'Agent 写代码、在本地自测。所有耗时都从同一个 6 小时倒计时里扣。模型调用按输出 token 除以供应商的平均 token 速度折算，API 排队、断线不算；工具调用按真实耗时算。',
      '觉得差不多了，就运行 repo-feedback。隐藏测试在当前提交上跑一遍，只返回通过率，不告诉哪条测试失败。未通过的提交罚 30 分钟，另加测试的运行时间。',
      'Agent 只拿到一个数，要自己结合规格、代码和自测定位问题，再提交。中途自己停下，会被要求继续。30 分钟是预算的 1/12，所以一次运行最多 12 次未通过的提交。',
      '通过率达到 1.0，运行立即结束，本题算通过；预算先用完，就算失败。模型的得分是通过的运行所占的比例。',
    ],
    prev: '上一步', next: '下一步', restart: '从头看', stage: '步骤',
    help: '怎么看这张图', helpLines: ['点“下一步”、步骤标签或按 ← → 键逐步看。', '时间线和通过率是示意的一次运行；预算、罚时和题目规模是评测的真实设置。', '预算条和提交图共用同一条时间轴。'],
  },
}

/** A five-step walkthrough of one Goal2Repo run: the goal, the time budget, scalar feedback and the end condition. */
export class GoalLoopDemo extends StepDemo {
  static copy = copy
  static focus = [[0], [1], [1, 2], [1, 2], [2, 3]]
  static shown = [0, 1, 2, 4]

  board(t) {
    const ticks = Array.from({ length: BUDGET + 1 }, (_, h) => `<span style="left:${pct(h)}">${h} h</span>`).join('')
    return `<div class="step-row gl-board">
      <section class="step-block gl-goal" data-block="0">
        <span class="step-tag">${t.tags[0]}</span>
        <p><span class="step-key">${t.spec}</span> <code>${escapeHtml(t.specTree)}</code> <span class="step-sub">${t.specSize}</span></p>
        <p><span class="step-key">${t.repo}</span> ${escapeHtml(t.repoText)}</p>
        <p><span class="step-key">${t.tests}</span> ${escapeHtml(t.testsText)}</p>
      </section>
      <section class="step-block gl-bar-block" data-block="1">
        <span class="step-tag">${t.tags[1]}</span><span class="gl-left" data-left></span>
        <div class="gl-bar">${SEGMENTS.map((seg, i) => `<span class="gl-seg" data-kind="${seg.kind}" data-seg="${i}" style="left:${pct(seg.from)};width:${pct(seg.to - seg.from)}"></span>`).join('')}</div>
        <div class="gl-ticks">${ticks}</div>
        <p class="gl-legend">${Object.entries(t.legend).map(([kind, label]) => `<span data-kind="${kind}">${escapeHtml(label)}</span>`).join('')}</p>
      </section>
      <section class="step-block gl-plot-block" data-block="2">
        <span class="step-tag">${t.tags[2]}</span>
        <div class="gl-plot" role="img" aria-label="${escapeHtml(t.rate)}">
          <span class="gl-axis">${t.rate}</span>
          <span class="gl-gridline" style="bottom:100%"><i>1.0</i></span><span class="gl-gridline" style="bottom:50%"><i>0.5</i></span>
          ${SUBMISSIONS.map((sub, i) => `<span class="gl-point${sub.rate === 1 ? ' is-pass' : ''}" data-sub="${i}" style="left:${pct(sub.t)};bottom:${sub.rate * 100}%"><b>${sub.rate.toFixed(2)}</b></span>`).join('')}
        </div>
        <pre class="step-code gl-out" data-out></pre>
      </section>
      <section class="step-block gl-result" data-block="3">
        <span class="step-tag">${t.tags[3]}</span>
        <p><strong>${t.passed}</strong> <span class="step-sub">${t.passedNote(SUBMISSIONS.at(-1).t)}</span></p>
        <p class="step-sub">${t.score}</p>
      </section>
    </div>`
  }

  apply(t, s) {
    this.querySelectorAll('[data-seg]').forEach(seg => seg.classList.toggle('is-on', SEGMENTS[Number(seg.dataset.seg)].at <= s))
    const used = Math.max(0, ...SEGMENTS.filter(seg => seg.at <= s).map(seg => seg.to))
    this.querySelector('[data-left]').textContent = s >= 1 ? t.left(BUDGET - used) : ''
    const visible = SUBMISSIONS.filter(sub => sub.at <= s)
    this.querySelectorAll('[data-sub]').forEach(point => {
      const sub = SUBMISSIONS[Number(point.dataset.sub)]
      point.classList.toggle('is-on', sub.at <= s)
      point.classList.toggle('is-latest', sub === visible.at(-1))
    })
    const latest = visible.at(-1)
    this.querySelector('[data-out]').textContent = latest ? `$ repo-feedback\n{"pass_rate": ${latest.rate.toFixed(2)}}` : `$ repo-feedback\n# ${t.noSubmit}`
  }
}

customElements.define('goal-loop-demo', GoalLoopDemo)

import { escapeHtml } from '../../site/chrome.js'
import { StepDemo } from './stepper.js'

// Test cases against test scenarios plus a check, on the astropy rule of the example above. Scenarios are generated
// here by the format rules shown on the board, and every verdict is computed from the rule, not written in.
const KINDS = ['int', 'float', 'bool', 'str', 'bytes', 'list', 'Cosmology', 'None']
const ALLOWED = new Set(['None', 'str', 'Cosmology'])
// The violating implementation lets int and float through; bool is a subclass of int, so it goes through too.
const LET_THROUGH = new Set(['int', 'float', 'bool'])
const SHOWN = 10
const RUNS = 6
// A chip longer than this is cut with an ellipsis, so one long nested list cannot stretch the board.
const CHIP = 34
const BATCH = 1000

const pick = list => list[Math.floor(Math.random() * list.length)]
const between = (low, high) => low + Math.floor(Math.random() * (high - low + 1))

function pyFloat(x) {
  if (Number.isNaN(x)) return "float('nan')"
  if (!Number.isFinite(x)) return x > 0 ? "float('inf')" : "-float('inf')"
  if (Object.is(x, -0)) return '-0.0'
  // Python's repr switches to exponent form outside [1e-4, 1e16) and writes at least two exponent digits.
  const size = Math.abs(x)
  const text = size >= 1e16 || size < 1e-4 ? x.toExponential().replace(/e([+-])(\d)$/, 'e$10$2') : String(x)
  return /[.e]/.test(text) ? text : `${text}.0`
}

function pyStr() {
  const chars = 'abcxyzQRS019 #%&*-_~é中'
  return `'${Array.from({ length: between(0, 6) }, () => pick(chars)).join('')}'`
}

function pyBytes() {
  const bytes = Array.from({ length: between(0, 3) }, () => between(0, 255))
  return `b'${bytes.map(b => b >= 0x20 && b < 0x7f && b !== 0x27 && b !== 0x5c ? String.fromCharCode(b) : `\\x${b.toString(16).padStart(2, '0')}`).join('')}'`
}

/** One random value by the format rules: the kind is drawn first, then a value of that kind. */
function randomValue(depth = 0) {
  const kind = pick(KINDS)
  switch (kind) {
    case 'int': {
      const digits = between(1, 19)
      const text = String(between(1, 9)) + Array.from({ length: digits - 1 }, () => between(0, 9)).join('')
      return { kind, text: Math.random() < 0.1 ? '0' : (Math.random() < 0.5 ? '-' : '') + text }
    }
    case 'float':
      return { kind, text: Math.random() < 0.25 ? pyFloat(pick([Infinity, -Infinity, NaN, -0])) : pyFloat(Number(((Math.random() * 2 - 1) * 10 ** (Math.random() < 0.2 ? between(-300, 300) : between(-2, 6))).toPrecision(4))) }
    case 'bool': return { kind, text: pick(['True', 'False']) }
    case 'str': return { kind, text: pyStr() }
    case 'bytes': return { kind, text: pyBytes() }
    case 'list':
      if (depth >= 2) return { kind: 'None', text: 'None' }
      return { kind, text: `[${Array.from({ length: between(0, 3) }, () => randomValue(depth + 1).text).join(', ')}]` }
    case 'Cosmology':
      return { kind, text: `FlatLambdaCDM(H0=${(50 + Math.random() * 40).toFixed(1)}, Om0=${(0.05 + Math.random() * 0.45).toFixed(2)})` }
    default: return { kind, text: 'None' }
  }
}

const mustRaise = value => !ALLOWED.has(value.kind)

/** The inputs shown on the board: random, redrawn until at least one of them exposes the violation. */
function sample() {
  for (;;) {
    const values = Array.from({ length: SHOWN }, () => randomValue())
    if (values.some(value => LET_THROUGH.has(value.kind))) return values
  }
}

const copy = {
  en: {
    tags: ['① Test cases', '② Test scenarios · random_value()', '③ Check · check(value)', '④ Run on the violation'],
    expected: 'input → expected result, written by hand',
    cases: [['validate(TypeError)', 'raises TypeError'], ['validate(Planck18)', 'returns Planck18']],
    newCase: ['validate(1)', '? write one more'],
    caseNote: 'one more input = one more test, with its answer written by hand',
    rules: [['int', 'any 64-bit integer'], ['float', 'any float, inf and nan included'], ['bool', 'True / False'], ['str', 'random length, random characters'], ['bytes', 'random length, random bytes'], ['list', 'nested; its elements are random values too'], ['Cosmology', 'FlatLambdaCDM with random H0, Om0'], ['None', '']],
    reroll: '↻ Generate again', scenarioNote: 'inputs only, no expected results',
    legendMust: 'must raise TypeError', legendFree: 'spec says nothing',
    checkComments: ['# spec says nothing', '# spec: raise TypeError'],
    checkNote: 'one check for every input, generated now or later',
    returns: 'returns', raises: 'raises TypeError', caught: '✗ violation caught', passed: '✓ passes',
    batch: (n, must, caught) => `${n} more random inputs: ${must} must raise, and the check catches the violation on ${caught}.`,
    original: 'The 2 original tests: caught 0 times.',
    none: 'No input in this sample must raise; generate again.',
    steps: ['Test cases', 'Scenarios', 'Check', 'Run'],
    narration: [
      'A hand-written test case ties an input to its expected result. The two original astropy tests are written this way. To test one more input, such as 1, someone has to write one more test, answer included.',
      'Test scenarios only produce inputs, with no expected results. A generator builds random values by format: any integer, any float including inf and nan, random strings and bytes, nested lists, Cosmology instances with random parameters. Each “Generate again” gives new ones.',
      'The check takes any input and derives from the spec what must happen. Not None, a string or a Cosmology instance: it must raise TypeError. Otherwise the spec says nothing, so the check asserts nothing. New inputs need no new answers.',
      'Run the same scenarios and check on the violating implementation from the example above. Integers, floats and booleans should raise TypeError but come back unchanged, and the check reports the violation. The original tests never caught it.',
    ],
    prev: 'Back', next: 'Next', restart: 'Start over', stage: 'Step',
    help: 'How to read this',
    helpLines: ['Step with Next, the step tabs or the ← → keys; step 2 can generate new inputs.', 'The generator and the check are illustrative, written from the spec above. In the paper, the scenarios an agent writes are listed values. The 10 inputs shown always include one that exposes the violation; the count over 1000 inputs is fully random.', 'The violating implementation is the change in the astropy example above.'],
  },
  zh: {
    tags: ['① 测试用例', '② test scenario · random_value()', '③ check · check(value)', '④ 跑 violating implementation'],
    expected: '输入 → 手写的期望结果',
    cases: [['validate(TypeError)', '抛出 TypeError'], ['validate(Planck18)', '返回 Planck18']],
    newCase: ['validate(1)', '? 再手写一条'],
    caseNote: '多测一个输入，就要多写一条测试，连同手写的答案',
    rules: [['int', '任意 64 位整数'], ['float', '任意浮点数，含 inf、nan'], ['bool', 'True / False'], ['str', '随机长度、随机字符'], ['bytes', '随机长度、随机字节'], ['list', '可以嵌套，元素也随机生成'], ['Cosmology', 'FlatLambdaCDM，H0、Om0 随机'], ['None', '']],
    reroll: '↻ 再生成', scenarioNote: '只有输入，不带期望结果',
    legendMust: '必须抛出 TypeError', legendFree: 'spec 没要求',
    checkComments: ['# spec 没要求：不断言', '# spec 要求：抛出 TypeError'],
    checkNote: '同一个 check 判所有输入，现在生成的和以后生成的都行',
    returns: '返回', raises: '抛出 TypeError', caught: '✗ 抓到违规', passed: '✓ 通过',
    batch: (n, must, caught) => `再随机生成 ${n} 个输入：其中 ${must} 个必须抛错，check 抓到违规 ${caught} 次。`,
    original: '原有的 2 条测试：抓到 0 次。',
    none: '这一批里没有必须抛错的输入，再生成一次试试。',
    steps: ['测试用例', 'test scenario', 'check', '运行'],
    narration: [
      '手写的测试用例把输入和期望结果绑在一起。astropy 原有的两条测试就是这样写的。要多测一个输入，比如 1，就得再手写一条测试，连同它的期望结果。',
      'test scenario 只负责生成输入，不写期望结果。生成器按格式随机构造值：任意整数、浮点数（含 inf、nan）、随机字符串和 bytes、嵌套列表、用随机参数构造的 Cosmology 实例。每点一次“再生成”，结果都不一样。',
      'check 接收任意一个输入，按 spec 推出该发生什么：不是 None、字符串或 Cosmology 实例，就必须抛出 TypeError；否则 spec 没有要求，check 不做断言。新生成的输入不用补答案。',
      '用同一套 scenario 和 check 去跑上面示例里的 violating implementation。整数、浮点数和布尔值本该抛出 TypeError，却被原样返回，check 报出违规。原有的测试一次也没抓到。',
    ],
    prev: '上一步', next: '下一步', restart: '从头看', stage: '步骤',
    help: '怎么看这张图',
    helpLines: ['点“下一步”、步骤标签或按 ← → 键逐步看；第 2 步可以点“再生成”。', '生成器和 check 是按上文 spec 写的示意；论文中 agent 写的 test scenario 是列出的具体值。图中展示的 10 个输入里至少有一个会暴露违规；下方 1000 个输入的统计完全随机。', 'violating implementation 就是上面 astropy 示例里的那个改动。'],
  },
}

/** Four steps from hand-written test cases to generated test scenarios judged by one check. */
export class ScenarioCheckDemo extends StepDemo {
  static copy = copy
  static focus = [[0], [1], [1, 2], [2, 3]]
  static shown = [0, 1, 2, 3]

  connectedCallback() {
    this.values ??= sample()
    super.connectedCallback()
    this.addEventListener('click', event => {
      if (!event.target.closest('[data-reroll]')) return
      this.values = sample()
      this.render()
    }, { signal: this.controller.signal })
  }

  board(t) {
    const chip = value => `<code class="sc-chip" data-kind="${mustRaise(value) ? 'must' : 'free'}" title="${escapeHtml(value.text)}">${escapeHtml(value.text.length > CHIP ? `${value.text.slice(0, CHIP - 1)}…` : value.text)}</code>`
    const testCase = ([call, result], extra = '') => `<li${extra}><code>${escapeHtml(call)}</code><span>→ ${escapeHtml(result)}</span></li>`
    // Wrapped to fit a quarter of the figure's width.
    const check = [
      'def check(value):',
      '    if value is None or \\',
      '       isinstance(value, (str, Cosmology)):',
      `        ${t.checkComments[0]}`,
      '        return',
      `    ${t.checkComments[1]}`,
      '    with pytest.raises(TypeError):',
      '        validate(value)',
    ]
    return `<div class="step-row sc-board">
      <section class="step-block" data-block="0">
        <span class="step-tag">${t.tags[0]}</span>
        <p class="step-key">${t.expected}</p>
        <ul class="sc-cases">${t.cases.map(c => testCase(c)).join('')}${testCase(t.newCase, ' class="sc-new"')}</ul>
        <p class="step-sub step-note">${t.caseNote}</p>
      </section>
      <section class="step-block" data-block="1">
        <span class="step-tag">${t.tags[1]}</span>
        <dl class="sc-rules">${t.rules.map(([kind, rule]) => `<div><dt>${kind}</dt><dd>${escapeHtml(rule)}</dd></div>`).join('')}</dl>
        <div class="sc-generated">
          <div class="sc-chips">${this.values.map(chip).join('')}</div>
          <button type="button" class="sc-reroll" data-reroll>${t.reroll}</button>
        </div>
        <p class="step-sub step-note">${t.scenarioNote}</p>
        <p class="sc-legend" data-legend><span data-kind="must">${t.legendMust}</span><span data-kind="free">${t.legendFree}</span></p>
      </section>
      <section class="step-block" data-block="2">
        <span class="step-tag">${t.tags[2]}</span>
        <pre class="step-code"><code>${check.map(escapeHtml).join('\n')}</code></pre>
        <p class="step-sub step-note">${t.checkNote}</p>
      </section>
      <section class="step-block" data-block="3">
        <span class="step-tag">${t.tags[3]}</span>
        <div class="sc-runs">${this.runs(t)}</div>
        <p class="sc-summary"><b>${escapeHtml(this.batch(t))}</b><span>${escapeHtml(t.original)}</span></p>
      </section>
    </div>`
  }

  /** The first generated inputs that must raise, run on the violating implementation. */
  runs(t) {
    const must = this.values.filter(mustRaise).slice(0, RUNS)
    if (!must.length) return `<p class="step-sub">${escapeHtml(t.none)}</p>`
    return must.map(value => {
      const through = LET_THROUGH.has(value.kind)
      return `<div class="sc-run${through ? ' is-caught' : ''}">
          <code class="sc-call">validate(${escapeHtml(value.text)})</code>
          <span class="sc-out">→ ${through ? `${t.returns} <code>${escapeHtml(value.text)}</code>` : t.raises}</span><b class="sc-mark">${through ? t.caught : t.passed}</b>
        </div>`
    }).join('')
  }

  batch(t) {
    const values = Array.from({ length: BATCH }, () => randomValue())
    const must = values.filter(mustRaise)
    return t.batch(BATCH, must.length, must.filter(value => LET_THROUGH.has(value.kind)).length)
  }

  apply(t, s) {
    // Once the check exists, each scenario is coloured by the branch the check takes on it.
    this.querySelector('.sc-chips').classList.toggle('is-sorted', s >= 2)
    this.querySelector('[data-legend]').classList.toggle('is-visible', s >= 2)
  }
}

customElements.define('scenario-check-demo', ScenarioCheckDemo)

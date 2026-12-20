import { labels } from '../labels'
import { useStepScope } from '@lincyaw/host'
import './figure.css'

const ORDER = ['targets', 'coverage', 'verify'] as const
type StepId = (typeof ORDER)[number]

function ArrowHead({ x, y, deg, cls }: { x: number; y: number; deg: number; cls: string }) {
  return (
    <polygon
      className={cls}
      points="0,0 -9,-4.5 -9,4.5"
      transform={`translate(${x} ${y}) rotate(${deg})`}
    />
  )
}

export const createFigure = (lang: 'en' | 'zh') => function EvalFramework({
  title,
}: {
  title?: string
}) {
  const t = labels(lang)
  const raw = useStepScope().state as StepId | undefined
  const isStepped = Boolean(raw && ORDER.includes(raw))
  const state: StepId = isStepped ? (raw as StepId) : 'verify'
  const shown = ORDER.indexOf(state)

  // In slide step-through mode, highlight the active pillar and dim unreached pillars;
  // in static reading mode (raw === undefined), show all three pillars crisply balanced.
  const pillarClass = (idx: number) => {
    if (!isStepped) return 'ef-pillar ef-pillar--full'
    if (idx === shown) return 'ef-pillar ef-pillar--focus'
    if (idx < shown) return 'ef-pillar ef-pillar--past'
    return 'ef-pillar ef-pillar--off'
  }

  return (
    <svg
      data-figure="eval-framework"
      className="ef-fig"
      viewBox="0 0 1000 338"
      role="img"
      aria-label={title ?? t('AI 评测的三个核心支柱：被测对象、覆盖空间与验证 Verifier', 'Three pillars of AI evaluation — what to test, which scenarios to cover, and how to test the verifier')}
    >
      <defs>
        <pattern
          id="ef-hatch-risk"
          width="8"
          height="8"
          patternUnits="userSpaceOnUse"
          patternTransform="rotate(45)"
        >
          <rect width="8" height="8" className="ef-hatch-bg" />
          <line x1="0" y1="0" x2="0" y2="8" className="ef-hatch-line" />
        </pattern>
      </defs>

      {/* Outer pixel-editorial shell with hard offset shadow */}
      <rect className="ef-shell-shadow" x="10" y="10" width="982" height="320" />
      <rect className="ef-shell" x="4" y="4" width="982" height="320" />

      {/* Top step bar strip */}
      <g className="ef-bar">
        <rect className="ef-bar-kicker" x="18" y="16" width="166" height="28" />
        <text className="ef-bar-kicker-txt" x="101" y="31">
          {t('AI 评测三支柱框架', 'AI evaluation')}
        </text>

        {([t('1 被测对象', '1 What to test'), t('2 覆盖空间', '2 Scenario coverage'), t('3 验证 Verifier', '3 Test the verifier')] as const).map((lbl, i) => {
          const x = 194 + i * 260
          const tabCls = !isStepped
            ? 'ef-tab ef-tab--done'
            : i === shown
              ? 'ef-tab ef-tab--active'
              : i < shown
                ? 'ef-tab ef-tab--done'
                : 'ef-tab ef-tab--off'
          return (
            <g key={lbl} className={tabCls}>
              <rect className="ef-tab-bg" x={x} y="16" width="252" height="28" />
              <rect className="ef-tab-top" x={x} y="16" width="252" height="3.5" />
              <text className="ef-tab-txt" x={x + 12} y="31">
                {lbl}
              </text>
            </g>
          )
        })}
      </g>

      {/* ==================== ① 被测对象 ==================== */}
      <g className={pillarClass(0)}>
        <rect className="ef-p-shadow" x="23" y="61" width="224" height="248" />
        <rect className="ef-p-box" x="18" y="56" width="224" height="248" />
        <rect className="ef-tag-bg" x="18" y="56" width="110" height="24" />
        <text className="ef-tag-txt" x="26" y="69">
          {t('① 被测对象', '① Targets')}
        </text>

        <g className="ef-p-body">
          {/* 模型 */}
          <rect className="ef-card-sh" x="37" y="99" width="190" height="46" />
          <rect className="ef-card" x="34" y="96" width="190" height="46" />
          <text className="ef-key" x="46" y="112">
            MODEL
          </text>
          <text className="ef-lbl-l" x="46" y="130">
            {t('模型', 'Model')}
          </text>
          <rect className="ef-chip-ok" x="158" y="109" width="56" height="20" />
          <text className="ef-chip-txt-ok" x="186" y="120">
            {t('能力边界', 'Capability')}
          </text>

          {/* Agent */}
          <rect className="ef-card-sh" x="37" y="159" width="190" height="46" />
          <rect className="ef-card" x="34" y="156" width="190" height="46" />
          <text className="ef-key" x="46" y="172">
            AGENT
          </text>
          <text className="ef-lbl-l" x="46" y="190">
            Agent
          </text>
          <rect className="ef-chip-ok" x="158" y="169" width="56" height="20" />
          <text className="ef-chip-txt-ok" x="186" y="180">
            {t('任务终态', 'Outcome')}
          </text>

          {/* vs connector */}
          <line className="ef-conn--dash" x1="129" y1="204" x2="129" y2="236" />
          <rect className="ef-vs-bg" x="113" y="211" width="32" height="17" />
          <text className="ef-vs-txt" x="129" y="220">
            VS
          </text>

          {/* 原有系统 */}
          <rect className="ef-card--dash" x="34" y="238" width="190" height="46" />
          <text className="ef-key" x="46" y="254">
            BASELINE
          </text>
          <text className="ef-lbl-l" x="46" y="272">
            {t('原有系统', 'Baseline')}
          </text>
          <rect className="ef-chip-muted" x="158" y="251" width="56" height="20" />
          <text className="ef-chip-txt-m" x="186" y="262">
            {t('对比收益', 'Gains')}
          </text>
        </g>
      </g>

      {/* Connector 1 -> 2 */}
      <g className={!isStepped || shown >= 1 ? 'ef-arrow ef-arrow--on' : 'ef-arrow ef-arrow--off'}>
        <line className="ef-conn" x1="246" y1="180" x2="269" y2="180" />
        <ArrowHead x={275} y={180} deg={0} cls="ef-head" />
      </g>

      {/* ==================== ② 覆盖空间 ==================== */}
      <g className={pillarClass(1)}>
        <rect className="ef-p-shadow" x="285" y="61" width="326" height="248" />
        <rect className="ef-p-box" x="280" y="56" width="326" height="248" />
        <rect className="ef-tag-bg" x="280" y="56" width="110" height="24" />
        <text className="ef-tag-txt" x="288" y="69">
          {t('② 覆盖空间', '② Coverage')}
        </text>

        <g className="ef-p-body">
          {/* Outer modeling space grid frame */}
          <rect className="ef-space-bg" x="296" y="92" width="294" height="170" />
          <g className="ef-grid">
            <line x1="345" y1="92" x2="345" y2="262" />
            <line x1="394" y1="92" x2="394" y2="262" />
            <line x1="443" y1="92" x2="443" y2="262" />
            <line x1="492" y1="92" x2="492" y2="262" />
            <line x1="541" y1="92" x2="541" y2="262" />
            <line x1="296" y1="134" x2="590" y2="134" />
            <line x1="296" y1="177" x2="590" y2="177" />
            <line x1="296" y1="220" x2="590" y2="220" />
          </g>
          <text className="ef-key" x="302" y="106">
            {t('MODELING SPACE · 建模空间（可达全集）', 'MODELED SPACE · All reachable scenarios')}
          </text>

          {/* 线上分布 (dashed teal rectangle) */}
          <rect className="ef-online" x="308" y="122" width="154" height="122" />
          <text className="ef-lbl-ok" x="385" y="176">
            {t('线上分布', 'Traffic')}
          </text>
          <text className="ef-micro" x="385" y="196">
            {t('常见高频区', 'Common')}
          </text>

          {/* 实际测试集 (solid ink rectangle extending into hatched boundary strip) */}
          <rect className="ef-risk-strip" x="492" y="122" width="84" height="122" fill="url(#ef-hatch-risk)" />
          <rect className="ef-testset" x="418" y="122" width="158" height="122" />
          <rect className="ef-testset-lbl-bg" x="444" y="138" width="106" height="22" />
          <text className="ef-lbl-sm" x="497" y="150">
            {t('实际测试集', 'Test suite')}
          </text>
          <rect className="ef-risk-lbl-bg" x="497" y="214" width="74" height="22" />
          <text className="ef-risk-txt" x="534" y="226">
            {t('低频高风险', 'Rare risks')}
          </text>

          {/* Bottom legend strip */}
          <rect className="ef-sw-ok" x="296" y="276" width="14" height="10" />
          <text className="ef-leg-txt" x="316" y="282">
            {t('线上失效率', 'Failure rate')}
          </text>
          <rect className="ef-sw-risk" x="406" y="276" width="14" height="10" fill="url(#ef-hatch-risk)" />
          <text className="ef-leg-txt" x="426" y="282">
            {t('边界覆盖情况', 'Coverage')}
          </text>
          <text className="ef-neq" x="560" y="282">
            {t('分开汇报', 'Report each')}
          </text>
        </g>
      </g>

      {/* Connector 2 -> 3 */}
      <g className={!isStepped || shown >= 2 ? 'ef-arrow ef-arrow--on' : 'ef-arrow ef-arrow--off'}>
        <line className="ef-conn" x1="610" y1="180" x2="633" y2="180" />
        <ArrowHead x={639} y={180} deg={0} cls="ef-head" />
      </g>

      {/* ==================== ③ 验证 Verifier ==================== */}
      <g className={pillarClass(2)}>
        <rect className="ef-p-shadow" x="649" y="61" width="328" height="248" />
        <rect className="ef-p-box" x="644" y="56" width="328" height="248" />
        <rect className="ef-tag-bg" x="644" y="56" width="136" height="24" />
        <text className="ef-tag-txt" x="652" y="69">
          {t('③ 验证 Verifier', '③ Verifier')}
        </text>

        <g className="ef-p-body">
          {/* Upper rail: 检验被测对象 */}
          <text className="ef-lane-sys" x="660" y="102">
            {t('正向 · 检验被测对象', 'Test the system')}
          </text>

          <rect className="ef-node" x="660" y="114" width="84" height="40" />
          <text className="ef-lbl-sm" x="702" y="135">
            {t('输入变化', 'Vary input')}
          </text>

          <line className="ef-conn--sys" x1="744" y1="134" x2="764" y2="134" />
          <ArrowHead x={770} y={134} deg={0} cls="ef-head--sys" />

          <rect className="ef-card-sh" x="775" y="113" width="86" height="46" />
          <rect className="ef-box-sys" x="772" y="110" width="86" height="46" />
          <text className="ef-lbl" x="815" y="134">
            {t('被测对象', 'System')}
          </text>

          <line className="ef-conn--sys" x1="858" y1="134" x2="878" y2="134" />
          <ArrowHead x={884} y={134} deg={0} cls="ef-head--sys" />

          <rect className="ef-node--ok" x="886" y="114" width="72" height="40" />
          <text className="ef-lbl-ok-sm" x="922" y="135">
            {t('真实状态', 'State')}
          </text>

          {/* Feed-down orthogonal connector */}
          <path className="ef-conn--dash" d="M 922 154 L 922 184 L 815 184 L 815 212" />
          <ArrowHead x={815} y={217} deg={90} cls="ef-head" />

          {/* Lower rail: 验证 Verifier */}
          <text className="ef-lane-grd" x="660" y="210">
            {t('反向 · 验证 Verifier', 'Test the verifier')}
          </text>

          {/* 等价 / 失实 box with subtle hatch right half */}
          <rect className="ef-node" x="660" y="224" width="84" height="40" />
          <rect x="702" y="225" width="41" height="38" fill="url(#ef-hatch-risk)" />
          <rect className="ef-node-outline" x="660" y="224" width="84" height="40" />
          <rect className="ef-node-pill" x="664" y="233" width="76" height="22" />
          <text className="ef-lbl-sm" x="702" y="245">
            {t('合法 / 缺陷', 'Good / bad')}
          </text>

          <line className="ef-conn--grd" x1="744" y1="244" x2="764" y2="244" />
          <ArrowHead x={770} y={244} deg={0} cls="ef-head--grd" />

          <rect className="ef-card-sh-bad" x="775" y="223" width="86" height="46" />
          <rect className="ef-box-grd" x="772" y="220" width="86" height="46" />
          <text className="ef-lbl" x="815" y="244">
            Verifier
          </text>

          <line className="ef-conn--grd" x1="858" y1="244" x2="878" y2="244" />
          <ArrowHead x={884} y={244} deg={0} cls="ef-head--grd" />

          <rect className="ef-node--bad" x="886" y="224" width="72" height="40" />
          <text className="ef-check-txt" x="922" y="245">
            {t('✓ / ✗ 校验', '✓ / ✗')}
          </text>

          <text className="ef-leg-txt" x="660" y="284">
            {t('同时核查误报（FP）与漏判（FN）', 'Check false positives and false negatives')}
          </text>
        </g>
      </g>
    </svg>
  )
}

export default createFigure('zh')

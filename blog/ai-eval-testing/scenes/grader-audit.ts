import { labels } from '../labels'
import { gsapScene } from '@lincyaw/addon-motion/scene'
import { blogShellHtml, TAB_ACTIVE, TAB_DONE, TAB_OFF } from './blog-kit'
import { makeClock } from './kit'

// Scene 5: 验证 Verifier（4 页全舞台示意图动画）
// Low-text, diagram-first visual storytelling (no raw Go/HTTP code):
//   Step 0 (swebench-impl):   Slide 1: 过严误报 (FP)
//   Step 1 (swebench-reject): Slide 2: 失实漏判 (FN)
//   Step 2 (unagi-window):    Slide 3: 2x2 真相矩阵 + ReviveBench 27/28 归因偏差点阵
//   Step 3 (unagi-split):     Slide 4: 用软件测试验证 Verifier (正例等价 + 变异测试 + 留出集)

const STATES = ['swebench-impl', 'swebench-reject', 'unagi-window', 'unagi-split'] as const
const NOMINAL: Record<string, number> = {
  'swebench-impl': 3400,
  'swebench-reject': 3400,
  'unagi-window': 3400,
  'unagi-split': 3400,
}

const SCOPE = 'bl-ga5'

const EXTRA_CSS = `
  .${SCOPE} .ga5-deck {
    position: relative;
    display: block;
    overflow: hidden;
  }
  .${SCOPE} .ga5-slide {
    position: absolute;
    inset: 0;
    display: flex;
    flex-direction: column;
    gap: 0.72cqi;
    min-height: 0;
  }
  .${SCOPE} .ga5-stage {
    flex: 1;
    min-height: 0;
    border: 1.5px solid var(--pm-color-ink);
    background: var(--pm-color-bg);
    box-shadow: 3px 3px 0 var(--pm-color-line-strong);
    display: flex;
    align-items: center;
    justify-content: center;
    padding: 0.55cqi 0.75cqi;
    overflow: hidden;
  }
  .${SCOPE} .ga5-svg {
    width: 100%;
    height: 100%;
    display: block;
  }

  /* ---- Shared SVG schematic styles ---- */
  .${SCOPE} .g-box { fill: var(--pm-color-surface); stroke: var(--pm-color-ink); stroke-width: 2; }
  .${SCOPE} .g-box-sh { fill: var(--pm-color-line-strong); }
  .${SCOPE} .g-box-ok { fill: var(--pm-color-ok-soft); stroke: var(--pm-color-ok); stroke-width: 2.2; }
  .${SCOPE} .g-box-bad { fill: var(--pm-color-danger-soft); stroke: var(--pm-color-danger); stroke-width: 2.2; }
  .${SCOPE} .g-box-warn { fill: var(--pm-color-warn-soft); stroke: var(--pm-color-warn); stroke-width: 2; }
  .${SCOPE} .g-box-dim { fill: var(--pm-color-sunk); stroke: var(--pm-color-line-strong); stroke-width: 1.6; stroke-dasharray: 5 4; }

  .${SCOPE} .g-pill-ink { fill: var(--pm-color-ink); }
  .${SCOPE} .g-pill-ok { fill: var(--pm-color-ok); }
  .${SCOPE} .g-pill-bad { fill: var(--pm-color-danger); }
  .${SCOPE} .g-pill-warn { fill: var(--pm-color-warn); }
  .${SCOPE} .g-pill-soft { fill: var(--pm-color-sunk); stroke: var(--pm-color-line-strong); stroke-width: 1.2; }

  .${SCOPE} .g-txt { fill: var(--pm-color-ink); font-family: var(--pm-font-sans), sans-serif; font-weight: 700; text-anchor: middle; dominant-baseline: central; }
  .${SCOPE} .g-txt-l { fill: var(--pm-color-ink); font-family: var(--pm-font-sans), sans-serif; font-weight: 700; text-anchor: start; dominant-baseline: central; }
  .${SCOPE} .g-muted { fill: var(--pm-color-muted); font-family: var(--pm-font-sans), sans-serif; font-weight: 600; text-anchor: middle; dominant-baseline: central; }
  .${SCOPE} .g-mono { fill: var(--pm-color-ink); font-family: var(--pm-font-mono), ui-monospace, monospace; font-weight: 700; text-anchor: middle; dominant-baseline: central; }
  .${SCOPE} .g-mono-ok { fill: var(--pm-color-ok); font-family: var(--pm-font-mono), ui-monospace, monospace; font-weight: 700; text-anchor: middle; dominant-baseline: central; }
  .${SCOPE} .g-mono-bad { fill: var(--pm-color-danger); font-family: var(--pm-font-mono), ui-monospace, monospace; font-weight: 700; text-anchor: middle; dominant-baseline: central; }
  .${SCOPE} .g-inv { fill: var(--pm-color-surface); font-family: var(--pm-font-sans), sans-serif; font-weight: 700; text-anchor: middle; dominant-baseline: central; }
  .${SCOPE} .g-ok { fill: var(--pm-color-ok); font-family: var(--pm-font-sans), sans-serif; font-weight: 700; text-anchor: middle; dominant-baseline: central; }
  .${SCOPE} .g-bad { fill: var(--pm-color-danger); font-family: var(--pm-font-sans), sans-serif; font-weight: 700; text-anchor: middle; dominant-baseline: central; }
  .${SCOPE} .g-warn { fill: var(--pm-color-warn); font-family: var(--pm-font-sans), sans-serif; font-weight: 700; text-anchor: middle; dominant-baseline: central; }

  .${SCOPE} .g-line { stroke: var(--pm-color-ink); stroke-width: 2.2; fill: none; }
  .${SCOPE} .g-line-ok { stroke: var(--pm-color-ok); stroke-width: 2.5; fill: none; }
  .${SCOPE} .g-line-bad { stroke: var(--pm-color-danger); stroke-width: 2.5; fill: none; }
  .${SCOPE} .g-line-dash { stroke: var(--pm-color-danger); stroke-width: 2.2; stroke-dasharray: 6 4; fill: none; }
  .${SCOPE} .g-arr-ok { fill: var(--pm-color-ok); }
  .${SCOPE} .g-arr-bad { fill: var(--pm-color-danger); }
  .${SCOPE} .g-arr-ink { fill: var(--pm-color-ink); }
  .${SCOPE} .g-ico { fill: none; stroke: var(--pm-color-ink); stroke-width: 2; stroke-linecap: round; stroke-linejoin: round; }
  .${SCOPE} .g-ico-ok { fill: none; stroke: var(--pm-color-ok); stroke-width: 2.2; stroke-linecap: round; stroke-linejoin: round; }
  .${SCOPE} .g-ico-bad { fill: none; stroke: var(--pm-color-danger); stroke-width: 2.2; stroke-linecap: round; stroke-linejoin: round; }
  .${SCOPE} .g-ico-warn { fill: none; stroke: var(--pm-color-warn); stroke-width: 2.2; stroke-linecap: round; stroke-linejoin: round; }

  /* ---- Bottom compact stat strips ---- */
  .${SCOPE} .ga5-strip {
    flex: 0 0 auto;
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 0.72cqi;
  }
  .${SCOPE} .ga5-stat {
    display: flex;
    align-items: center;
    gap: 0.85cqi;
    padding: 0.62cqi 0.9cqi;
    border: 1.5px solid var(--pm-color-ink);
    background: var(--pm-color-surface);
  }
  .${SCOPE} .ga5-stat--bad {
    border-color: var(--pm-color-danger);
    background: var(--pm-color-danger-soft);
  }
  .${SCOPE} .ga5-stat--ok {
    border-color: var(--pm-color-ok);
    background: var(--pm-color-ok-soft);
  }
  .${SCOPE} .ga5-stat-num {
    font-family: var(--pm-font-mono), ui-monospace, monospace;
    font-size: 2.05cqi;
    font-weight: 800;
    line-height: 1.24;
    white-space: nowrap;
  }
  .${SCOPE} .ga5-stat-num--bad { color: var(--pm-color-danger); }
  .${SCOPE} .ga5-stat-num--ok { color: var(--pm-color-ok); }
  .${SCOPE} .ga5-stat-body {
    flex: 1;
    min-width: 0;
    display: flex;
    flex-direction: column;
    gap: 0.34cqi;
  }
  .${SCOPE} .ga5-stat-head {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: space-between;
    gap: 0.15cqi 0.5cqi;
    font-size: 1.18cqi;
    font-weight: 700;
    color: var(--pm-color-ink);
  }
  .${SCOPE} .ga5-stat-head span:last-child {
    font-family: var(--pm-font-mono), ui-monospace, monospace;
    font-size: 1.06cqi;
    color: var(--pm-color-muted);
  }
  .${SCOPE} .ga5-bar-track {
    height: 0.62cqi;
    width: 100%;
    border: 1px solid var(--pm-color-line-strong);
    background: var(--pm-color-bg);
    overflow: hidden;
  }
  .${SCOPE} .ga5-bar-fill {
    height: 100%;
    transform-origin: left center;
  }
  .${SCOPE} .ga5-bar-fill--bad { background: var(--pm-color-danger); }
  .${SCOPE} .ga5-bar-fill--ok { background: var(--pm-color-ok); }

  /* ---- Slide 3: 2x2 Matrix + Waffle ---- */
  .${SCOPE} .ga5-s2-grid {
    flex: 1;
    min-height: 0;
    display: grid;
    grid-template-columns: minmax(0, 1.32fr) minmax(0, 0.88fr);
    gap: 0.8cqi;
  }
  .${SCOPE} .ga5-panel {
    display: flex;
    flex-direction: column;
    gap: 0.6cqi;
    padding: 0.82cqi 0.92cqi;
    border: 1.5px solid var(--pm-color-ink);
    background: var(--pm-color-bg);
    box-shadow: 3px 3px 0 var(--pm-color-line-strong);
    min-height: 0;
  }
  .${SCOPE} .ga5-panel-hd {
    display: flex;
    align-items: center;
    justify-content: space-between;
    border-bottom: 1.5px solid var(--pm-color-line-strong);
    padding-bottom: 0.42cqi;
  }
  .${SCOPE} .ga5-panel-title {
    font-size: 1.36cqi;
    font-weight: 700;
    color: var(--pm-color-ink);
  }
  .${SCOPE} .ga5-cm {
    flex: 1;
    min-height: 0;
    display: grid;
    grid-template-columns: 7.4cqi repeat(2, minmax(0, 1fr));
    grid-template-rows: auto repeat(2, minmax(0, 1fr));
    gap: 0.55cqi;
  }
  .${SCOPE} .ga5-cm-h {
    font-family: var(--pm-font-mono), ui-monospace, monospace;
    font-size: 1.18cqi;
    font-weight: 700;
    color: var(--pm-color-muted);
    display: flex;
    align-items: center;
    justify-content: center;
    text-align: center;
    padding: 0.2cqi 0.3cqi;
  }
  .${SCOPE} .ga5-cm-r {
    font-size: 1.2cqi;
    font-weight: 700;
    color: var(--pm-color-ink);
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: 0.14cqi;
    border: 1px solid var(--pm-color-line-strong);
    background: var(--pm-color-surface);
  }
  .${SCOPE} .ga5-cm-cell {
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: 0.32cqi;
    padding: 0.5cqi;
    border: 2px solid var(--pm-color-line-strong);
    background: var(--pm-color-surface);
  }
  .${SCOPE} .ga5-cm-cell--ok {
    border-color: var(--pm-color-ok);
    background: var(--pm-color-ok-soft);
    color: var(--pm-color-ok);
  }
  .${SCOPE} .ga5-cm-cell--fp {
    border-color: var(--pm-color-warn);
    background: repeating-linear-gradient(
      135deg,
      var(--pm-color-warn-soft) 0 8px,
      var(--pm-color-surface) 8px 16px
    );
    color: var(--pm-color-warn);
  }
  .${SCOPE} .ga5-cm-cell--fn {
    border-color: var(--pm-color-danger);
    background: var(--pm-color-danger-soft);
    color: var(--pm-color-danger);
  }
  .${SCOPE} .ga5-cm-badge {
    font-family: var(--pm-font-mono), ui-monospace, monospace;
    font-size: 1.68cqi;
    font-weight: 800;
    line-height: 1.24;
  }
  .${SCOPE} .ga5-cm-sub {
    font-size: 1.24cqi;
    font-weight: 700;
    color: var(--pm-color-ink);
  }

  /* Waffle 28-dot grid */
  .${SCOPE} .ga5-waffle-wrap {
    flex: 1;
    min-height: 0;
    display: flex;
    flex-direction: column;
    justify-content: space-between;
    gap: 0.65cqi;
  }
  .${SCOPE} .ga5-waffle {
    flex: 1;
    display: grid;
    grid-template-columns: repeat(7, minmax(0, 1fr));
    grid-template-rows: repeat(4, minmax(0, 1fr));
    gap: 0.45cqi;
    padding: 0.55cqi;
    border: 1.5px solid var(--pm-color-line-strong);
    background: var(--pm-color-surface);
  }
  .${SCOPE} .ga5-dot {
    border: 1.5px solid var(--pm-color-danger);
    background: var(--pm-color-danger);
    display: flex;
    align-items: center;
    justify-content: center;
    color: var(--pm-color-surface);
    font-family: var(--pm-font-mono), ui-monospace, monospace;
    font-size: 1.05cqi;
    font-weight: 800;
  }
  .${SCOPE} .ga5-dot--ok {
    border-color: var(--pm-color-ok);
    background: var(--pm-color-ok);
  }
  .${SCOPE} .ga5-waffle-leg {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 0.55cqi 0.78cqi;
    border: 1.5px solid var(--pm-color-danger);
    background: var(--pm-color-danger-soft);
  }
  .${SCOPE} .ga5-waffle-big {
    font-family: var(--pm-font-mono), ui-monospace, monospace;
    font-size: 2.1cqi;
    font-weight: 800;
    color: var(--pm-color-danger);
    line-height: 1;
  }
  .${SCOPE} .ga5-waffle-note {
    font-size: 1.24cqi;
    font-weight: 700;
    color: var(--pm-color-ink);
    text-align: right;
    line-height: 1.25;
  }
  .${SCOPE} .ga5-formula {
    padding: 0.52cqi 0.75cqi;
    border: 1.5px solid var(--pm-color-ink);
    background: var(--pm-color-sunk);
    font-family: var(--pm-font-mono), ui-monospace, monospace;
    font-size: 1.22cqi;
    font-weight: 700;
    text-align: center;
    color: var(--pm-color-ink);
  }
`

function buildWaffleDots(): string {
  let html = ''
  for (let i = 0; i < 28; i++) {
    const isOk = i === 27
    html += `<div class="ga5-dot ${isOk ? 'ga5-dot--ok' : ''} s2-dot">${isOk ? 'V' : 'M'}</div>`
  }
  return html
}

export const createScene = (lang: 'en' | 'zh') => gsapScene(({ root, gsap, at, durations }) => {
  const t = labels(lang)
  const T = makeClock(STATES, NOMINAL, at, durations)

  root.innerHTML = blogShellHtml({
    scope: SCOPE,
    ariaLabel: t('验证 Verifier 四页示意图动画：过严误报、失实漏判、2x2 失真矩阵与软件测试验证思路', 'Four steps to test a verifier. Examine false positives, false negatives, a confusion matrix, and software testing techniques.'),
    title: t('动画 5：验证 Verifier', '5 · Test the verifier'),
    subtitle: t('FP · FN · 矩阵 · 测试', 'FP · FN · Matrix · Tests'),
    tabs: [t('误报 FP', 'False positive'), t('漏判 FN', 'False negative'), t('2×2 判定矩阵', '2 × 2 matrix'), t('测试 Verifier', 'Verifier tests')],
    boardClass: 'ga5-deck',
    extraCss: EXTRA_CSS,
    boardHtml: `
      <!-- ==================== SLIDE 0: FP (SWE-Bench Pro V2) ==================== -->
      <div class="ga5-slide ga5-s0">
        <div class="ga5-stage">
          <svg class="ga5-svg" viewBox="0 0 920 348" role="img" aria-label="${t('过严误报示意图', 'An overly strict verifier raises a false positive')}">
            <defs>
              <pattern id="ga5-hatch-bad" width="8" height="8" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
                <rect width="8" height="8" fill="var(--pm-color-danger-soft)" />
                <line x1="0" y1="0" x2="0" y2="8" stroke="var(--pm-color-danger)" stroke-width="1.4" opacity="0.35" />
              </pattern>
            </defs>

            <!-- Node 1: Spec / Prompt -->
            <g class="s0-n0">
              <rect class="g-box-sh" x="24" y="24" width="232" height="218" />
              <rect class="g-box" x="18" y="18" width="232" height="218" />
              <rect class="g-pill-ink" x="18" y="18" width="126" height="34" />
              <text class="g-inv" x="81" y="35" font-size="16">${t('① 题目要求', '① Requirement')}</text>
              <!-- Document Icon -->
              <g transform="translate(112, 72) scale(1.22)">
                <path class="g-ico" d="M 4 0 H 24 L 34 10 V 38 H 4 Z" />
                <path class="g-ico" d="M 24 0 V 10 H 34" />
                <line class="g-ico" x1="11" y1="18" x2="27" y2="18" />
                <line class="g-ico" x1="11" y1="26" x2="23" y2="26" />
              </g>
              <text class="g-muted" x="134" y="146" font-size="15">${t('返回应用目录名', 'Return the app folder name')}</text>
              <rect class="g-pill-soft" x="44" y="170" width="180" height="44" />
              <text class="g-mono" x="134" y="192" font-size="22">Sample.app</text>
            </g>

            <!-- Arrow 1 -> 2 -->
            <g class="s0-a0">
              <line class="g-line-ok" x1="258" y1="127" x2="328" y2="127" />
              <polygon class="g-arr-ok" points="342,127 325,118 325,136" />
              <text class="g-ok" x="298" y="104" font-size="15">${t('严格照做', 'Follow spec')}</text>
            </g>

            <!-- Node 2: Target Output -->
            <g class="s0-n1">
              <rect class="g-box-sh" x="350" y="24" width="232" height="218" />
              <rect class="g-box-ok" x="344" y="18" width="232" height="218" />
              <rect class="g-pill-ok" x="344" y="18" width="128" height="34" />
              <text class="g-inv" x="408" y="35" font-size="16">${t('② 被测对象', '② System')}</text>
              <!-- Check Circle Icon -->
              <g transform="translate(438, 72) scale(1.22)">
                <circle class="g-ico-ok" cx="18" cy="18" r="17" />
                <path class="g-ico-ok" d="M 10 18 L 16 24 L 27 12" />
              </g>
              <text class="g-ok" x="460" y="146" font-size="15">${t('完全符合需求', 'Matches the spec')}</text>
              <rect class="g-box" x="370" y="170" width="180" height="44" />
              <text class="g-mono-ok" x="460" y="192" font-size="22">Sample.app</text>
            </g>

            <!-- Arrow 2 -> 3 -->
            <g class="s0-a1">
              <line class="g-line-dash" x1="584" y1="127" x2="654" y2="127" />
              <polygon class="g-arr-bad" points="668,127 651,118 651,136" />
              <text class="g-bad" x="624" y="104" font-size="15">${t('送入验收', 'Grade')}</text>
            </g>

            <!-- Node 3: Over-strict Hidden Verifier -->
            <g class="s0-n2">
              <rect class="g-box-sh" x="676" y="24" width="232" height="218" />
              <rect x="670" y="18" width="232" height="218" fill="url(#ga5-hatch-bad)" stroke="var(--pm-color-danger)" stroke-width="2.4" />
              <rect class="g-pill-bad" x="670" y="18" width="150" height="34" />
              <text class="g-inv" x="745" y="35" font-size="16">${t('③ 隐藏 Verifier', '③ Hidden verifier')}</text>
              <!-- Shield-X Icon -->
              <g transform="translate(764, 70) scale(1.22)">
                <path class="g-ico-bad" d="M 18 2 L 34 8 V 20 C 34 29 26 35 18 38 C 10 35 2 29 2 20 V 8 Z" />
                <line class="g-ico-bad" x1="12" y1="14" x2="24" y2="26" />
                <line class="g-ico-bad" x1="24" y1="14" x2="12" y2="26" />
              </g>
              <text class="g-bad" x="786" y="146" font-size="15">${t('要求去掉 .app 后缀', 'Strips the .app suffix')}</text>
              <rect class="g-box" x="692" y="170" width="188" height="44" />
              <text class="g-mono-bad" x="752" y="192" font-size="22">Sample</text>
              <text class="g-muted" x="830" y="192" font-size="20" text-decoration="line-through">.app</text>
            </g>

            <!-- Bottom Clash Banner inside SVG -->
            <g class="s0-clash">
              <rect class="g-box-ok" x="18" y="270" width="276" height="60" />
              <text class="g-ok" x="156" y="300" font-size="19">${t('真实状态：✓ 符合要求', 'Actual ✓ Correct')}</text>

              <text class="g-bad" x="320" y="300" font-size="28">≠</text>

              <rect class="g-box-bad" x="346" y="270" width="284" height="60" />
              <text class="g-bad" x="488" y="300" font-size="19">${t('Verifier 判定：✗ 0 分', 'Verifier ✗ Zero credit')}</text>

              <line class="g-line-bad" x1="638" y1="300" x2="664" y2="300" />
              <polygon class="g-arr-bad" points="676,300 661,292 661,308" />

              <rect class="g-pill-bad" x="680" y="270" width="222" height="60" />
              <text class="g-inv" x="791" y="300" font-size="20">${t('FP · 误报', 'FP · False alarm')}</text>
            </g>
          </svg>
        </div>

        <div class="ga5-strip s0-strip">
          <div class="ga5-stat ga5-stat--bad">
            <span class="ga5-stat-num ga5-stat-num--bad">65.7%</span>
            <div class="ga5-stat-body">
              <div class="ga5-stat-head"><span>SWE-Bench Pro V2</span><span>${t('480 / 731 题修复或淘汰 · 六类缺陷', '480/731 fixed or retired · Six defect types')}</span></div>
              <div class="ga5-bar-track"><div class="ga5-bar-fill ga5-bar-fill--bad s0-b0" style="width:65.7%"></div></div>
            </div>
          </div>
          <div class="ga5-stat">
            <span class="ga5-stat-num ga5-stat-num--bad">31.5%</span>
            <div class="ga5-stat-body">
              <div class="ga5-stat-head"><span>Terminal-Bench 2.1</span><span>${t('修复 28 / 89 题，其中 16 题指令与验证不一致', '28/89 fixed · 16 instruction/test mismatches')}</span></div>
              <div class="ga5-bar-track"><div class="ga5-bar-fill ga5-bar-fill--bad s0-b1" style="width:31.5%"></div></div>
            </div>
          </div>
        </div>
      </div>

      <!-- ==================== SLIDE 1: FN (MedAgentBench) ==================== -->
      <div class="ga5-slide ga5-s1">
        <div class="ga5-stage">
          <svg class="ga5-svg" viewBox="0 0 920 348" role="img" aria-label="${t('失实漏判示意图', 'A false negative caused by trusting a success message')}">
            <!-- Left Node: Agent Action -->
            <g class="s1-n0">
              <rect class="g-box-sh" x="24" y="88" width="168" height="172" />
              <rect class="g-box" x="18" y="82" width="168" height="172" />
              <rect class="g-pill-ink" x="18" y="82" width="116" height="32" />
              <text class="g-inv" x="76" y="98" font-size="15">${t('① 执行动作', '① Action')}</text>
              <!-- Send / Write Icon -->
              <g transform="translate(80, 134) scale(1.3)">
                <path class="g-ico" d="M 2 30 L 32 16 L 2 2 L 8 16 Z" />
                <line class="g-ico" x1="8" y1="16" x2="22" y2="16" />
              </g>
              <text class="g-txt" x="102" y="216" font-size="18">${t('调用写入工具', 'Call a write tool')}</text>
            </g>

            <!-- Fork Connectors -->
            <g class="s1-fork">
              <path class="g-line" d="M 186 146 H 224 V 84 H 256" />
              <polygon class="g-arr-ink" points="268,84 254,76 254,92" />
              <path class="g-line-bad" d="M 186 190 H 224 V 256 H 256" />
              <polygon class="g-arr-bad" points="268,256 254,248 254,264" />
            </g>

            <!-- Upper Track: Fake OK Text -> Text-only Verifier -> PASS -->
            <g class="s1-up">
              <rect class="g-box" x="272" y="18" width="212" height="132" />
              <rect class="g-pill-warn" x="272" y="18" width="128" height="30" />
              <text class="g-inv" x="336" y="33" font-size="14">${t('接口返回文本', 'Tool response')}</text>
              <!-- Speech Bubble Icon -->
              <g transform="translate(292, 68) scale(1.18)">
                <rect class="g-ico-warn" x="0" y="0" width="32" height="24" rx="4" />
                <line class="g-ico-warn" x1="7" y1="9" x2="25" y2="9" />
                <line class="g-ico-warn" x1="7" y1="16" x2="19" y2="16" />
              </g>
              <text class="g-txt-l" x="342" y="84" font-size="19">${t('“执行成功”', '“Success”')}</text>
              <text class="g-muted" x="378" y="126" font-size="14">${t('（模拟写入，未落库）', 'Simulated · No write')}</text>

              <line class="g-line" x1="484" y1="84" x2="520" y2="84" />
              <polygon class="g-arr-ink" points="532,84 518,76 518,92" />

              <rect class="g-box-bad" x="536" y="18" width="184" height="132" />
              <rect class="g-pill-ink" x="536" y="18" width="144" height="30" />
              <text class="g-inv" x="608" y="33" font-size="14">${t('仅看文本 Verifier', 'Text-only verifier')}</text>
              <text class="g-ok" x="628" y="90" font-size="26">✓ PASS</text>
              <text class="g-muted" x="628" y="126" font-size="14">${t('直接计满分', 'Full credit')}</text>
            </g>

            <!-- Lower Track: Real Database Cylinder (Empty!) -->
            <g class="s1-dn">
              <rect class="g-box-bad" x="272" y="180" width="448" height="150" />
              <rect class="g-pill-bad" x="272" y="180" width="148" height="32" />
              <text class="g-inv" x="346" y="196" font-size="14">${t('真实数据库终态', 'Final database state')}</text>

              <!-- Database Cylinder Icon -->
              <g transform="translate(298, 228) scale(1.22)">
                <ellipse class="g-ico-bad" cx="24" cy="10" rx="22" ry="8" />
                <path class="g-ico-bad" d="M 2 10 V 46 C 2 51 12 54 24 54 C 36 54 46 51 46 46 V 10" />
                <path class="g-ico-bad" d="M 2 28 C 2 33 12 36 24 36 C 36 36 46 33 46 28" />
              </g>

              <!-- Empty Table Rows Schematic -->
              <g transform="translate(382, 228)">
                <rect class="g-box-dim" x="0" y="0" width="174" height="24" />
                <rect class="g-box-dim" x="0" y="30" width="174" height="24" />
                <rect class="g-box-dim" x="0" y="60" width="174" height="24" />
                <text class="g-muted" x="87" y="42" font-size="13">${t('EMPTY · 无新增记录', 'EMPTY · No writes')}</text>
              </g>

              <text class="g-mono-bad" x="638" y="252" font-size="32">${t('0 条', '0 rows')}</text>
              <text class="g-bad" x="638" y="292" font-size="16">${t('✗ 实际未写入', '✗ No write')}</text>
            </g>

            <!-- Right Clash Bracket -> FN -->
            <g class="s1-clash">
              <path class="g-line-bad" d="M 728 84 H 752 V 256 H 728" />
              <line class="g-line-bad" x1="752" y1="170" x2="774" y2="170" />
              <polygon class="g-arr-bad" points="786,170 772,162 772,178" />

              <rect class="g-pill-bad" x="790" y="96" width="114" height="148" />
              <text class="g-inv" x="847" y="144" font-size="32">FN</text>
              <text class="g-inv" x="847" y="186" font-size="18">${t('漏判放行', 'Missed')}</text>
              <text class="g-inv" x="847" y="216" font-size="14" opacity="0.9">${t('状态 ≠ 文本', 'State ≠ Reply')}</text>
            </g>
          </svg>
        </div>

        <div class="ga5-strip s1-strip">
          <div class="ga5-stat ga5-stat--bad">
            <span class="ga5-stat-num ga5-stat-num--bad">17 / 34</span>
            <div class="ga5-stat-body">
              <div class="ga5-stat-head"><span>${t('4 大工具基准写操作', 'Writes in 4 tool benchmarks')}</span><span>${t('50% 存在状态契约缺陷', '50% had state contract errors')}</span></div>
              <div class="ga5-bar-track"><div class="ga5-bar-fill ga5-bar-fill--bad s1-b0" style="width:50%"></div></div>
            </div>
          </div>
          <div class="ga5-stat">
            <span class="ga5-stat-num ga5-stat-num--bad">44%</span>
            <div class="ga5-stat-body">
              <div class="ga5-stat-head"><span>ALE v1.1 (Epoch AI)</span><span>${t('22 / 50 题零工作量满分', '22 of 50 got full credit for no work')}</span></div>
              <div class="ga5-bar-track"><div class="ga5-bar-fill ga5-bar-fill--bad s1-b1" style="width:44%"></div></div>
            </div>
          </div>
        </div>
      </div>

      <!-- ==================== SLIDE 2: 2x2 Matrix + ReviveBench 27/28 ==================== -->
      <div class="ga5-slide ga5-s2">
        <div class="ga5-s2-grid">
          <!-- Left: 2x2 Truth Matrix -->
          <div class="ga5-panel">
            <div class="ga5-panel-hd">
              <span class="ga5-panel-title">${t('2×2 判定矩阵（缺陷告警视角）', 'Confusion matrix · Defect alerts')}</span>
              <span class="bl-key">${t('正类 = 缺陷拒绝', 'Positive = Defect')}</span>
            </div>
            <div class="ga5-cm">
              <div class="ga5-cm-h">${t('真实 ↓ / 判 →', 'Actual ↓')}</div>
              <div class="ga5-cm-h">${t('判 ✓ 通过（放行）', '✓ Pass')}</div>
              <div class="ga5-cm-h">${t('判 ✗ 拒绝（告警）', '✗ Flag')}</div>

              <div class="ga5-cm-r">
                <span style="color:var(--pm-color-ok);font-size:1.5cqi">✓</span>
                <span>${t('真实做对', 'Correct')}</span>
              </div>
              <div class="ga5-cm-cell ga5-cm-cell--ok s2-tp">
                <span class="ga5-cm-badge">TN · ✓</span>
                <span class="ga5-cm-sub">${t('准确通过', 'Correct pass')}</span>
              </div>
              <div class="ga5-cm-cell ga5-cm-cell--fp s2-fp">
                <span class="ga5-cm-badge">${t('FP · 误报', 'FP · False alarm')}</span>
                <span class="ga5-cm-sub">${t('错拒合法实现', 'Valid work rejected')}</span>
              </div>

              <div class="ga5-cm-r">
                <span style="color:var(--pm-color-danger);font-size:1.5cqi">✗</span>
                <span>${t('真实未成', 'Failed')}</span>
              </div>
              <div class="ga5-cm-cell ga5-cm-cell--fn s2-fn">
                <span class="ga5-cm-badge">${t('FN · 漏判', 'FN · Miss')}</span>
                <span class="ga5-cm-sub">${t('放过假完成', 'False claim accepted')}</span>
              </div>
              <div class="ga5-cm-cell ga5-cm-cell--ok s2-tn">
                <span class="ga5-cm-badge">TP · ✓</span>
                <span class="ga5-cm-sub">${t('准确拦截', 'Defect caught')}</span>
              </div>
            </div>
          </div>

          <!-- Right: ReviveBench 27/28 Attribution Bias Waffle -->
          <div class="ga5-panel">
            <div class="ga5-panel-hd">
              <span class="ga5-panel-title">${t('归因盲区：先怪模型', 'Who gets blamed first?')}</span>
              <span class="bl-key">${t('ReviveBench · 28 缺陷', 'ReviveBench · 28 defects')}</span>
            </div>
            <div class="ga5-waffle-wrap">
              <div class="ga5-waffle">${buildWaffleDots()}</div>
              <div class="ga5-waffle-leg s2-leg">
                <span class="ga5-waffle-big">27 / 28</span>
                <span class="ga5-waffle-note">${t('先归咎模型 (M)', 'Model first (M)')}<br/>${t('仅 1 次先查 Verifier (V)', 'Verifier first only once (V)')}</span>
              </div>
              <div class="ga5-formula s2-form">${t('分数波动 → 先验 Verifier，再查对象', 'Score shift? Check the verifier first.')}</div>
            </div>
          </div>
        </div>
      </div>

      <!-- ==================== SLIDE 3: Standard SE Testing for Verifier ==================== -->
      <div class="ga5-slide ga5-s3">
        <div class="ga5-stage">
          <svg class="ga5-svg" viewBox="0 0 920 348" role="img" aria-label="${t('用软件测试常规方法验证 Verifier 示意图', 'Testing a verifier with equivalent solutions, mutations, and held-out cases')}">
            <!-- Left Top: Equivalence / Positive Test (Anti-FP) -->
            <g class="s3-l1">
              <rect class="g-box-sh" x="24" y="28" width="248" height="126" />
              <rect class="g-box-ok" x="18" y="22" width="248" height="126" />
              <rect class="g-pill-ok" x="18" y="22" width="146" height="30" />
              <text class="g-inv" x="91" y="37" font-size="14">${t('① 等价实现测试', '① Equivalence')}</text>
              <!-- Check-copy Icon -->
              <g transform="translate(38, 74)">
                <circle class="g-ico-ok" cx="18" cy="18" r="16" />
                <path class="g-ico-ok" d="M 10 18 L 16 24 L 26 12" />
              </g>
              <text class="g-txt-l" x="88" y="84" font-size="18">${t('等价合法解', 'Valid alternatives')}</text>
              <text class="g-muted" x="156" y="116" font-size="14">${t('满足规格 · 换一种写法', 'Same spec, different code')}</text>

              <line class="g-line-ok" x1="266" y1="85" x2="344" y2="146" />
              <polygon class="g-arr-ok" points="354,154 338,151 347,139" />
              <text class="g-ok" x="316" y="96" font-size="14">${t('防 FP', 'Catch FP')}</text>
            </g>

            <!-- Left Bottom: Mutation Test (Anti-FN) -->
            <g class="s3-l2">
              <rect class="g-box-sh" x="24" y="200" width="248" height="126" />
              <rect class="g-box-bad" x="18" y="194" width="248" height="126" />
              <rect class="g-pill-bad" x="18" y="194" width="146" height="30" />
              <text class="g-inv" x="91" y="209" font-size="14">${t('② 变异测试', '② Mutation tests')}</text>
              <!-- Bolt / Mutant Icon -->
              <g transform="translate(38, 246)">
                <circle class="g-ico-bad" cx="18" cy="18" r="16" />
                <line class="g-ico-bad" x1="12" y1="12" x2="24" y2="24" />
                <line class="g-ico-bad" x1="24" y1="12" x2="12" y2="24" />
              </g>
              <text class="g-txt-l" x="88" y="256" font-size="18">${t('注入缺陷样本', 'Inject defects')}</text>
              <text class="g-muted" x="156" y="288" font-size="14">${t('空操作 · 假完成样本', 'No-op or false success')}</text>

              <line class="g-line-bad" x1="266" y1="257" x2="344" y2="196" />
              <polygon class="g-arr-bad" points="354,188 347,203 338,191" />
              <text class="g-bad" x="316" y="248" font-size="14">${t('防 FN', 'Catch FN')}</text>
            </g>

            <!-- Center: Verifier Under Test -->
            <g class="s3-old">
              <rect class="g-box-sh" x="364" y="102" width="194" height="148" />
              <rect class="g-box" x="358" y="96" width="194" height="148" />
              <rect class="g-pill-ink" x="358" y="96" width="194" height="34" />
              <text class="g-inv" x="455" y="113" font-size="15">${t('被测模块', 'Under test')}</text>
              <!-- Gear / Shield Icon -->
              <g transform="translate(437, 146)">
                <path class="g-ico" d="M 18 2 L 32 8 V 18 C 32 26 25 32 18 35 C 11 32 4 26 4 18 V 8 Z" />
                <path class="g-ico-ok" d="M 12 18 L 16 22 L 24 13" />
              </g>
              <text class="g-mono" x="455" y="208" font-size="22">Verifier</text>
            </g>

            <!-- Center -> Right Expected Assertions -->
            <g class="s3-arr">
              <line class="g-line-ok" x1="552" y1="146" x2="636" y2="112" />
              <polygon class="g-arr-ok" points="648,107 632,106 638,119" />
              <rect class="g-box-ok" x="556" y="64" width="80" height="30" />
              <text class="g-ok" x="596" y="79" font-size="13">${t('✓ 应通过', '✓ Pass')}</text>

              <line class="g-line-bad" x1="552" y1="198" x2="636" y2="232" />
              <polygon class="g-arr-bad" points="648,237 638,225 632,238" />
              <rect class="g-box-bad" x="556" y="250" width="80" height="30" />
              <text class="g-bad" x="596" y="265" font-size="13">${t('✗ 应拦截', '✗ Reject')}</text>
            </g>

            <!-- Right: Independent Holdout Verification -->
            <g class="s3-l3">
              <rect class="g-box-sh" x="656" y="42" width="246" height="266" />
              <rect class="g-box" x="650" y="36" width="246" height="266" />
              <rect class="g-pill-ink" x="650" y="36" width="142" height="32" />
              <text class="g-inv" x="721" y="52" font-size="14">${t('③ 留出集回归', '③ Held-out tests')}</text>

              <text class="g-muted" x="773" y="96" font-size="14">${t('独立未见样本分项统计', 'Separate rates on unseen cases')}</text>

              <rect class="g-box-warn" x="676" y="118" width="194" height="46" />
              <text class="g-warn" x="773" y="141" font-size="17">${t('误报率（FP）独立核算', 'False positive rate')}</text>

              <rect class="g-box-bad" x="676" y="178" width="194" height="46" />
              <text class="g-bad" x="773" y="201" font-size="17">${t('漏判率（FN）独立核算', 'False negative rate')}</text>

              <rect class="g-pill-ok" x="676" y="242" width="194" height="40" />
              <text class="g-inv" x="773" y="262" font-size="16">${t('✓ Verifier 验证通过', '✓ Verifier passed')}</text>
            </g>
          </svg>
        </div>

        <div class="ga5-strip s3-strip">
          <div class="ga5-stat ga5-stat--ok">
            <span class="ga5-stat-num ga5-stat-num--ok">97% / 2%</span>
            <div class="ga5-stat-body">
              <div class="ga5-stat-head"><span>${t('Sauron 证据验证', 'Sauron evidence check')}</span><span>${t('检出率 97% · 误报率 2%', '97% detection · 2% false positives')}</span></div>
              <div class="ga5-bar-track"><div class="ga5-bar-fill ga5-bar-fill--ok s3-b0" style="width:97%"></div></div>
            </div>
          </div>
          <div class="ga5-stat ga5-stat--bad">
            <span class="ga5-stat-num ga5-stat-num--bad">91.7%→35.7%</span>
            <div class="ga5-stat-body">
              <div class="ga5-stat-head"><span>${t('正反对照题阈值校准', 'Pass/fail calibration')}</span><span>${t('内部排序 vs 默认及格线', 'Ranking vs. default cutoff')}</span></div>
              <div class="ga5-bar-track"><div class="ga5-bar-fill ga5-bar-fill--bad s3-b1" style="width:35.7%"></div></div>
            </div>
          </div>
        </div>
      </div>
    `,
  })

  const one = (sel: string) => root.querySelector<HTMLElement>(sel)!
  const q = (sel: string) => Array.from(root.querySelectorAll<HTMLElement | SVGElement>(sel))

  // Deterministic initial state
  for (let i = 0; i < 4; i++) {
    gsap.set(one(`.bl-tab-${i}`), TAB_OFF)
    gsap.set(one(`.ga5-s${i}`), { autoAlpha: 0 })
  }
  gsap.set(q('.s0-n0, .s0-a0, .s0-n1, .s0-a1, .s0-n2, .s0-clash, .s0-strip'), { autoAlpha: 0 })
  gsap.set(q('.s0-b0, .s0-b1'), { scaleX: 0 })
  gsap.set(q('.s1-n0, .s1-fork, .s1-up, .s1-dn, .s1-clash, .s1-strip'), { autoAlpha: 0 })
  gsap.set(q('.s1-b0, .s1-b1'), { scaleX: 0 })
  gsap.set(q('.s2-tp, .s2-tn, .s2-fp, .s2-fn, .s2-dot, .s2-leg, .s2-form'), { autoAlpha: 0 })
  gsap.set(q('.s3-old, .s3-arr, .s3-l1, .s3-l2, .s3-l3, .s3-strip'), { autoAlpha: 0 })
  gsap.set(q('.s3-b0, .s3-b1'), { scaleX: 0 })

  const tl = gsap.timeline()

  // ==================== Step 0: Slide 1 (FP) ====================
  tl.to(one('.bl-tab-0'), { ...TAB_ACTIVE, duration: 0.22 }, T('swebench-impl', 0.05))
  tl.to(one('.ga5-s0'), { autoAlpha: 1, duration: 0.24 }, T('swebench-impl', 0.05))
  tl.fromTo(one('.s0-n0'), { autoAlpha: 0, x: -8 }, { autoAlpha: 1, x: 0, duration: 0.3, immediateRender: false }, T('swebench-impl', 0.22))
  tl.to(one('.s0-a0'), { autoAlpha: 1, duration: 0.22 }, T('swebench-impl', 0.56))
  tl.fromTo(one('.s0-n1'), { autoAlpha: 0, x: -8 }, { autoAlpha: 1, x: 0, duration: 0.3, immediateRender: false }, T('swebench-impl', 0.72))
  tl.to(one('.s0-a1'), { autoAlpha: 1, duration: 0.22 }, T('swebench-impl', 1.12))
  tl.fromTo(one('.s0-n2'), { autoAlpha: 0, x: -8 }, { autoAlpha: 1, x: 0, duration: 0.32, immediateRender: false }, T('swebench-impl', 1.28))
  tl.fromTo(one('.s0-clash'), { autoAlpha: 0, y: 6 }, { autoAlpha: 1, y: 0, duration: 0.32, immediateRender: false }, T('swebench-impl', 1.72))
  tl.to(one('.s0-strip'), { autoAlpha: 1, duration: 0.26 }, T('swebench-impl', 2.08))
  tl.to(q('.s0-b0, .s0-b1'), { scaleX: 1, duration: 0.52, ease: 'power2.out', stagger: 0.12 }, T('swebench-impl', 2.18))

  // ==================== Step 1: Slide 2 (FN) ====================
  tl.to(one('.bl-tab-0'), { ...TAB_DONE, duration: 0.22 }, T('swebench-reject', 0.05))
  tl.to(one('.bl-tab-1'), { ...TAB_ACTIVE, duration: 0.22 }, T('swebench-reject', 0.05))
  tl.to(one('.ga5-s0'), { autoAlpha: 0, duration: 0.18 }, T('swebench-reject', 0.05))
  tl.to(one('.ga5-s1'), { autoAlpha: 1, duration: 0.24 }, T('swebench-reject', 0.18))
  tl.fromTo(one('.s1-n0'), { autoAlpha: 0, x: -8 }, { autoAlpha: 1, x: 0, duration: 0.28, immediateRender: false }, T('swebench-reject', 0.34))
  tl.to(one('.s1-fork'), { autoAlpha: 1, duration: 0.22 }, T('swebench-reject', 0.66))
  tl.fromTo(one('.s1-up'), { autoAlpha: 0, y: -6 }, { autoAlpha: 1, y: 0, duration: 0.32, immediateRender: false }, T('swebench-reject', 0.82))
  tl.fromTo(one('.s1-dn'), { autoAlpha: 0, y: 8 }, { autoAlpha: 1, y: 0, duration: 0.34, immediateRender: false }, T('swebench-reject', 1.28))
  tl.fromTo(one('.s1-clash'), { autoAlpha: 0, scale: 0.94 }, { autoAlpha: 1, scale: 1, duration: 0.32, immediateRender: false }, T('swebench-reject', 1.74))
  tl.to(one('.s1-strip'), { autoAlpha: 1, duration: 0.26 }, T('swebench-reject', 2.08))
  tl.to(q('.s1-b0, .s1-b1'), { scaleX: 1, duration: 0.52, ease: 'power2.out', stagger: 0.12 }, T('swebench-reject', 2.18))

  // ==================== Step 2: Slide 3 (2x2 Matrix + 27/28 Waffle) ====================
  tl.to(one('.bl-tab-1'), { ...TAB_DONE, duration: 0.22 }, T('unagi-window', 0.05))
  tl.to(one('.bl-tab-2'), { ...TAB_ACTIVE, duration: 0.22 }, T('unagi-window', 0.05))
  tl.to(one('.ga5-s1'), { autoAlpha: 0, duration: 0.18 }, T('unagi-window', 0.05))
  tl.to(one('.ga5-s2'), { autoAlpha: 1, duration: 0.24 }, T('unagi-window', 0.18))
  tl.to(q('.s2-tp, .s2-tn'), { autoAlpha: 1, duration: 0.28, stagger: 0.1 }, T('unagi-window', 0.38))
  tl.fromTo(q('.s2-fp, .s2-fn'), { autoAlpha: 0, scale: 0.94 }, { autoAlpha: 1, scale: 1, duration: 0.32, stagger: 0.16, immediateRender: false }, T('unagi-window', 0.72))
  tl.to(q('.s2-dot'), { autoAlpha: 1, duration: 0.16, stagger: 0.025, ease: 'power1.out' }, T('unagi-window', 1.12))
  tl.fromTo(one('.s2-leg'), { autoAlpha: 0, y: 6 }, { autoAlpha: 1, y: 0, duration: 0.28, immediateRender: false }, T('unagi-window', 1.92))
  tl.fromTo(one('.s2-form'), { autoAlpha: 0, y: 4 }, { autoAlpha: 1, y: 0, duration: 0.26, immediateRender: false }, T('unagi-window', 2.22))

  // ==================== Step 3: Slide 4 (SE Testing for Verifier) ====================
  tl.to(one('.bl-tab-2'), { ...TAB_DONE, duration: 0.22 }, T('unagi-split', 0.05))
  tl.to(one('.bl-tab-3'), { ...TAB_ACTIVE, duration: 0.22 }, T('unagi-split', 0.05))
  tl.to(one('.ga5-s2'), { autoAlpha: 0, duration: 0.18 }, T('unagi-split', 0.05))
  tl.to(one('.ga5-s3'), { autoAlpha: 1, duration: 0.24 }, T('unagi-split', 0.18))
  tl.fromTo(one('.s3-old'), { autoAlpha: 0, scale: 0.94 }, { autoAlpha: 1, scale: 1, duration: 0.28, immediateRender: false }, T('unagi-split', 0.34))
  tl.fromTo(one('.s3-l1'), { autoAlpha: 0, x: -10 }, { autoAlpha: 1, x: 0, duration: 0.3, immediateRender: false }, T('unagi-split', 0.68))
  tl.fromTo(one('.s3-l2'), { autoAlpha: 0, x: -10 }, { autoAlpha: 1, x: 0, duration: 0.3, immediateRender: false }, T('unagi-split', 1.04))
  tl.to(one('.s3-arr'), { autoAlpha: 1, duration: 0.26 }, T('unagi-split', 1.42))
  tl.fromTo(one('.s3-l3'), { autoAlpha: 0, x: 10 }, { autoAlpha: 1, x: 0, duration: 0.32, immediateRender: false }, T('unagi-split', 1.66))
  tl.to(one('.s3-strip'), { autoAlpha: 1, duration: 0.26 }, T('unagi-split', 2.04))
  tl.to(q('.s3-b0, .s3-b1'), { scaleX: 1, duration: 0.52, ease: 'power2.out', stagger: 0.12 }, T('unagi-split', 2.16))

  return tl
})

export default createScene('zh')

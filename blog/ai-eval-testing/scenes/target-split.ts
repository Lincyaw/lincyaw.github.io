import { labels } from '../labels'
import { gsapScene } from '@lincyaw/addon-motion/scene'
import { blogShellHtml, initStepper, stepTransition } from './blog-kit'
import { makeClock } from './kit'

// Scene 2: 解耦被测对象 — 2026-10 真实数据集案例（NTU Terminal-Bench 4, arXiv:2610.00917）
// Dense pixel-editorial 2×2 asymmetric board built on shared blog-kit.
//
// States (kept stable for index.pmd bindings):
//   three-pillars     - ① 数据集与 2×2 对照矩阵（Terminal-Bench 4, 63 题）
//   csv-alt-ok        - ② 固定 OpenHands 测模型：Claude Opus 5 (57.1%) vs GPT-6 Astra (49.2%) (+7.9 pp)
//   csv-trace-fail    - ③ 切换框架为 PI：Claude 骤降 -27.0 pp，GPT-6 反升 +11.1 pp（净反转 38.1 pp）
//   baseline-tradeoff - ④ 未解耦混测导致同对模型跨框架排序完全反转

const STATES = ['three-pillars', 'csv-alt-ok', 'csv-trace-fail', 'baseline-tradeoff'] as const
const NOMINAL: Record<string, number> = {
  'three-pillars': 3000,
  'csv-alt-ok': 3600,
  'csv-trace-fail': 3600,
  'baseline-tradeoff': 3400,
}

const SCOPE = 'bl-ts2'

const EXTRA_CSS = `
  .${SCOPE} .ts2-board {
    grid-template-columns: minmax(0, 1.06fr) minmax(0, 1.34fr);
    grid-template-rows: minmax(0, 1fr) minmax(0, 1.04fr);
    gap: 0.78cqi;
  }

  /* ---- Block 1: Dataset meta + 2x2 factorial preview ---- */
  .${SCOPE} .ts2-head-meta {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 0.5cqi;
    padding: 0.42cqi 0.68cqi;
    border: 1px solid var(--pm-color-line-strong);
    background: var(--pm-color-bg);
  }
  .${SCOPE} .ts2-ds-name {
    font-size: 1.34cqi;
    font-weight: 700;
    color: var(--pm-color-ink);
  }
  .${SCOPE} .ts2-ds-src {
    font-family: var(--pm-font-mono), ui-monospace, monospace;
    font-size: 1.04cqi;
    color: var(--pm-color-muted);
    white-space: nowrap;
  }
  .${SCOPE} .ts2-grid2 {
    flex: 1;
    display: grid;
    grid-template-columns: 11.4cqi repeat(2, minmax(0, 1fr));
    grid-template-rows: auto minmax(0, 1fr) minmax(0, 1fr);
    gap: 0.42cqi;
    min-height: 0;
  }
  .${SCOPE} .ts2-g-h {
    font-family: var(--pm-font-mono), ui-monospace, monospace;
    font-size: 1.04cqi;
    font-weight: 700;
    color: var(--pm-color-muted);
    text-align: center;
    padding: 0.22cqi 0.3cqi;
    border: 1px solid var(--pm-color-line-strong);
    background: var(--pm-color-sunk);
    white-space: nowrap;
  }
  .${SCOPE} .ts2-g-r {
    display: flex;
    align-items: center;
    padding: 0 0.55cqi;
    font-family: var(--pm-font-mono), ui-monospace, monospace;
    font-size: 1.14cqi;
    font-weight: 700;
    color: var(--pm-color-ink);
    border: 1px solid var(--pm-color-line-strong);
    background: var(--pm-color-bg);
    white-space: nowrap;
  }
  .${SCOPE} .ts2-g-c {
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: 0.1cqi;
    border: 1.5px solid var(--pm-color-ink);
    background: var(--pm-color-bg);
    font-family: var(--pm-font-mono), ui-monospace, monospace;
    font-size: 1.24cqi;
    font-weight: 700;
    color: var(--pm-color-ink);
  }
  .${SCOPE} .ts2-g-c--dash {
    border-style: dashed;
    border-color: var(--pm-color-muted);
    color: var(--pm-color-muted);
  }
  .${SCOPE} .ts2-g-sub {
    font-size: 0.9cqi;
    font-weight: 500;
    color: var(--pm-color-muted);
  }

  /* ---- Blocks 2 & 3: Percentage Bars ---- */
  .${SCOPE} .ts2-bars-wrap {
    flex: 1;
    display: flex;
    flex-direction: column;
    justify-content: center;
    gap: 0.72cqi;
    min-height: 0;
  }
  .${SCOPE} .ts2-row {
    display: grid;
    grid-template-columns: 12.6cqi minmax(0, 1fr) 8.2cqi;
    align-items: center;
    gap: 0.72cqi;
  }
  .${SCOPE} .ts2-row__label {
    font-family: var(--pm-font-mono), ui-monospace, monospace;
    font-size: 1.24cqi;
    font-weight: 700;
    line-height: 1.2;
    color: var(--pm-color-ink);
    white-space: nowrap;
  }
  .${SCOPE} .ts2-row__sub {
    display: block;
    font-size: 1.0cqi;
    font-weight: 500;
    line-height: 1.22;
    color: var(--pm-color-muted);
  }
  .${SCOPE} .ts2-track {
    height: 3.15cqi;
  }
  .${SCOPE} .ts2-grid50 {
    position: absolute;
    top: 0;
    bottom: 0;
    left: 50%;
    border-left: 1.5px dashed var(--pm-color-line-strong);
    pointer-events: none;
  }
  .${SCOPE} .ts2-num {
    font-family: var(--pm-font-mono), ui-monospace, monospace;
    font-size: 1.54cqi;
    font-weight: 700;
    text-align: right;
    color: var(--pm-color-ink);
    white-space: nowrap;
  }
  .${SCOPE} .ts2-num--ok { color: var(--pm-color-ok); }
  .${SCOPE} .ts2-num--bad { color: var(--pm-color-danger); }
  .${SCOPE} .ts2-axis {
    display: grid;
    grid-template-columns: 12.6cqi minmax(0, 1fr) 8.2cqi;
    gap: 0.72cqi;
    margin-top: -0.35cqi;
  }
  .${SCOPE} .ts2-ticks {
    position: relative;
    height: 1.2cqi;
    font-family: var(--pm-font-mono), ui-monospace, monospace;
    font-size: 1.0cqi;
    line-height: 1;
    color: var(--pm-color-muted);
  }
  .${SCOPE} .ts2-ticks span { position: absolute; top: 0; }
  .${SCOPE} .ts2-ticks span:nth-child(1) { left: 0; }
  .${SCOPE} .ts2-ticks span:nth-child(2) { left: 50%; transform: translateX(-50%); }
  .${SCOPE} .ts2-ticks span:nth-child(3) { right: 0; }

  /* ---- Block 4: Reversal Verdict Matrix ---- */
  .${SCOPE} .ts2-mrow {
    grid-template-columns: 8.6cqi minmax(0, 1fr) 7.4cqi;
  }
  .${SCOPE} .ts2-combo {
    font-family: var(--pm-font-mono), ui-monospace, monospace;
    font-size: 1.18cqi;
    font-weight: 700;
    color: var(--pm-color-ink);
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }
  .${SCOPE} .ts2-delta {
    font-family: var(--pm-font-mono), ui-monospace, monospace;
    font-size: 1.38cqi;
    font-weight: 700;
    text-align: right;
    white-space: nowrap;
  }
  .${SCOPE} .ts2-delta--ok { color: var(--pm-color-ok); }
  .${SCOPE} .ts2-delta--bad { color: var(--pm-color-danger); }
`

export const createScene = (lang: 'en' | 'zh') => gsapScene(({ root, gsap, at, durations }) => {
  const t = labels(lang)
  const T = makeClock(STATES, NOMINAL, at, durations)

  root.innerHTML = blogShellHtml({
    scope: SCOPE,
    ariaLabel: t('Terminal-Bench 4 模型与框架交互实验动画（2026-10, arXiv:2610.00917）：切换 Agent 框架导致 Claude Opus 5 与 GPT-6 Astra 净反转 38.1 个百分点', 'A Terminal-Bench 4 experiment in October 2026 (arXiv:2610.00917) shows a 38.1 percentage point swing between Claude Opus 5 and GPT‑6 Astra after switching harnesses.'),
    title: t('动画 2：解耦被测对象', '2 · Model or harness?'),
    subtitle: 'Terminal-Bench 4 · 2026-10',
    tabs: [t('实验矩阵', 'Test matrix'), t('固定 OpenHands', 'Fix OpenHands'), t('切换为 PI', 'Switch to PI'), t('榜单排序反转', 'Rank reversal')],
    boardClass: 'ts2-board',
    extraCss: EXTRA_CSS,
    boardHtml: `
      <!-- ① Dataset & 2x2 Matrix -->
      <section class="bl-block bl-b0">
        <span class="bl-tag bl-tag-0">${t('① 2026-10 实测 · 2×2 对照矩阵', '① Oct 2026 · 2 × 2 experiment')}</span>
        <div class="bl-body bl-body-0">
          <div class="ts2-head-meta">
            <span class="ts2-ds-name">${t('Terminal-Bench 4 (63 题)', 'Terminal-Bench 4 (63 tasks)')}</span>
            <span class="ts2-ds-src">arXiv:2610.00917</span>
          </div>
          <div class="ts2-grid2">
            <span class="ts2-g-h">${t('模型 / Harness', 'Model / Harness')}</span>
            <span class="ts2-g-h">OpenHands</span>
            <span class="ts2-g-h">PI v0.84</span>

            <span class="ts2-g-r">Claude Opus 5</span>
            <div class="ts2-g-c"><span>${t('模型 1 × H1', 'Model 1 × H1')}</span><span class="ts2-g-sub">${t('OpenHands 适配', 'OpenHands')}</span></div>
            <div class="ts2-g-c ts2-g-c--dash"><span>${t('模型 1 × H2', 'Model 1 × H2')}</span><span class="ts2-g-sub">${t('PI 适配', 'PI')}</span></div>

            <span class="ts2-g-r">GPT-6 Astra</span>
            <div class="ts2-g-c"><span>${t('模型 2 × H1', 'Model 2 × H1')}</span><span class="ts2-g-sub">${t('OpenHands 适配', 'OpenHands')}</span></div>
            <div class="ts2-g-c ts2-g-c--dash"><span>${t('模型 2 × H2', 'Model 2 × H2')}</span><span class="ts2-g-sub">${t('PI 适配', 'PI')}</span></div>
          </div>
        </div>
      </section>

      <!-- ② Fixed OpenHands -> Claude leads by +7.9 pp -->
      <section class="bl-block bl-b1">
        <span class="bl-tag bl-tag-1">${t('② 固定 OpenHands · 比较模型', '② Compare models on OpenHands')}</span>
        <div class="bl-body bl-body-1">
          <div class="ts2-bars-wrap">
            <div class="ts2-row">
              <span class="ts2-row__label">Claude Opus 5<span class="ts2-row__sub">+ OpenHands (36/63)</span></span>
              <div class="bl-track ts2-track">
                <span class="ts2-grid50"></span>
                <span class="bl-fill bl-fill--ok ts2-bar-m1" style="width:71.4%"></span>
              </div>
              <span class="ts2-num ts2-num--ok ts2-n1">57.1%</span>
            </div>
            <div class="ts2-row">
              <span class="ts2-row__label">GPT-6 Astra<span class="ts2-row__sub">+ OpenHands (31/63)</span></span>
              <div class="bl-track ts2-track">
                <span class="ts2-grid50"></span>
                <span class="bl-fill bl-fill--ink ts2-bar-m2" style="width:61.5%"></span>
              </div>
              <span class="ts2-num ts2-n2">49.2%</span>
            </div>
            <div class="ts2-axis">
              <span></span>
              <div class="ts2-ticks"><span>0%</span><span>40%</span><span>80%</span></div>
              <span></span>
            </div>
          </div>
          <div class="bl-foot">
            <div class="bl-legend">
              <span><i class="bl-swatch bl-swatch--ok"></i>Claude Opus 5</span>
              <span><i class="bl-swatch bl-swatch--ink"></i>GPT-6 Astra</span>
            </div>
            <span class="bl-badge ts2-d1">Claude +7.9 pp</span>
          </div>
        </div>
      </section>

      <!-- ③ Switch Harness -> PI: Divergent Swing (-27.0 pp vs +11.1 pp) -->
      <section class="bl-block bl-b2">
        <span class="bl-tag bl-tag-2">${t('③ 换用 PI · 同模型表现走向两极', '③ Switching to PI splits the results')}</span>
        <div class="bl-body bl-body-2">
          <div class="ts2-bars-wrap">
            <div class="ts2-row">
              <span class="ts2-row__label">Claude Opus 5<span class="ts2-row__sub ts2-n3">57.1% → 30.2%</span></span>
              <div class="bl-track ts2-track">
                <span class="ts2-grid50"></span>
                <span class="bl-fill bl-fill--ink ts2-bar-a1" style="width:37.7%"></span>
                <span class="bl-fill bl-fill--hatch ts2-drop-a1" style="left:37.7%;width:33.7%"></span>
              </div>
              <span class="ts2-num ts2-num--bad ts2-n3">-27.0 pp</span>
            </div>
            <div class="ts2-row">
              <span class="ts2-row__label">GPT-6 Astra<span class="ts2-row__sub ts2-n4">49.2% → 60.3%</span></span>
              <div class="bl-track ts2-track">
                <span class="ts2-grid50"></span>
                <span class="bl-fill bl-fill--ink ts2-bar-a2" style="width:61.5%"></span>
                <span class="bl-fill bl-fill--ok ts2-gain-a2" style="left:61.5%;width:13.9%"></span>
              </div>
              <span class="ts2-num ts2-num--ok ts2-n4">+11.1 pp</span>
            </div>
            <div class="ts2-axis">
              <span></span>
              <div class="ts2-ticks"><span>0%</span><span>40%</span><span>80%</span></div>
              <span></span>
            </div>
          </div>
          <div class="bl-foot">
            <div class="bl-legend">
              <span><i class="bl-swatch bl-swatch--hatch"></i>${t('换 Harness 掉分', 'Score fell')}</span>
              <span><i class="bl-swatch bl-swatch--ok"></i>${t('换 Harness 涨分', 'Score rose')}</span>
            </div>
            <span class="bl-badge bl-badge--bad ts2-d2">${t('净反转 38.1 pp', '38.1 pp swing')}</span>
          </div>
        </div>
      </section>

      <!-- ④ Un-decoupled Single Score -> Rank Reversal -->
      <section class="bl-block bl-b3">
        <span class="bl-tag bl-tag-3">${t('④ 混在一起排榜 · 结论彻底反转', '④ The ranking reverses')}</span>
        <div class="bl-body bl-body-3">
          <div class="bl-matrix">
            <div class="bl-mrow bl-mrow--head ts2-mrow">
              <span>Harness</span>
              <span>${t('同一对模型排序', 'Same two models')}</span>
              <span style="text-align:right">${t('分差', 'Gap')}</span>
            </div>
            <div class="bl-mrow bl-mrow--ok ts2-mrow ts2-r0">
              <span class="bl-key">OpenHands</span>
              <span class="ts2-combo">Opus 5 (57.1%) &gt; GPT-6 (49.2%)</span>
              <span class="ts2-delta ts2-delta--ok">+7.9 pp</span>
            </div>
            <div class="bl-mrow bl-mrow--bad ts2-mrow ts2-r1">
              <span class="bl-key" style="color:var(--pm-color-danger)">PI v0.84</span>
              <span class="ts2-combo">GPT-6 (60.3%) &gt; Opus 5 (30.2%)</span>
              <span class="ts2-delta ts2-delta--bad">-30.2 pp</span>
            </div>
          </div>
          <div class="bl-verdict bl-verdict--bad ts2-v3">
            <span>${t('✗ 模型与 Harness 强耦合 · 单分说不清原因', '✗ One score hides the harness effect')}</span>
            <code>Δ = 38.1 pp</code>
          </div>
        </div>
      </section>
    `,
  })

  const one = (sel: string) => root.querySelector<HTMLElement>(sel)!
  const q = (sel: string) => Array.from(root.querySelectorAll<HTMLElement>(sel))

  initStepper(root, gsap, 4)
  gsap.set(q('.ts2-bar-m1, .ts2-bar-m2, .ts2-bar-a1, .ts2-bar-a2, .ts2-drop-a1, .ts2-gain-a2'), { scaleX: 0 })
  gsap.set(q('.ts2-n1, .ts2-n2, .ts2-n3, .ts2-n4, .ts2-d1, .ts2-d2, .ts2-r0, .ts2-r1, .ts2-v3'), { autoAlpha: 0 })

  const tl = gsap.timeline()

  // Step 0: ① Dataset & 2x2 Matrix
  stepTransition(tl, root, T('three-pillars', 0.1), 0, { activeBlocks: [0] })

  // Step 1: ② Fixed OpenHands -> Claude leads by +7.9 pp
  stepTransition(tl, root, T('csv-alt-ok', 0.1), 1, { prevTab: 0, prevBlocks: [0], activeBlocks: [1] })
  tl.to(q('.ts2-bar-m1, .ts2-bar-m2'), { scaleX: 1, duration: 0.62, stagger: 0.22, ease: 'power2.out' }, T('csv-alt-ok', 0.45))
  tl.to(q('.ts2-n1, .ts2-n2'), { autoAlpha: 1, duration: 0.28, stagger: 0.22 }, T('csv-alt-ok', 0.72))
  tl.fromTo(one('.ts2-d1'), { autoAlpha: 0, y: -4 }, { autoAlpha: 1, y: 0, duration: 0.34, ease: 'power2.out', immediateRender: false }, T('csv-alt-ok', 1.32))

  // Step 2: ③ Switch to PI -> Divergent swing (-27.0 pp vs +11.1 pp)
  stepTransition(tl, root, T('csv-trace-fail', 0.1), 2, { prevTab: 1, prevBlocks: [1], activeBlocks: [2] })
  tl.to(q('.ts2-bar-a1, .ts2-bar-a2'), { scaleX: 1, duration: 0.46, stagger: 0.18, ease: 'power2.out' }, T('csv-trace-fail', 0.42))
  tl.to(q('.ts2-drop-a1, .ts2-gain-a2'), { scaleX: 1, duration: 0.58, stagger: 0.2, ease: 'power2.out' }, T('csv-trace-fail', 0.92))
  tl.to(q('.ts2-n3, .ts2-n4'), { autoAlpha: 1, duration: 0.28, stagger: 0.2 }, T('csv-trace-fail', 1.18))
  tl.fromTo(one('.ts2-d2'), { autoAlpha: 0, y: -4 }, { autoAlpha: 1, y: 0, duration: 0.34, ease: 'power2.out', immediateRender: false }, T('csv-trace-fail', 1.75))

  // Step 3: ④ Rank reversal matrix
  stepTransition(tl, root, T('baseline-tradeoff', 0.1), 3, { prevTab: 2, prevBlocks: [2], activeBlocks: [3], tone: 'bad' })
  tl.fromTo(q('.ts2-r0, .ts2-r1'), { autoAlpha: 0, x: -8 }, { autoAlpha: 1, x: 0, duration: 0.35, stagger: 0.24, ease: 'power2.out', immediateRender: false }, T('baseline-tradeoff', 0.42))
  tl.fromTo(one('.ts2-v3'), { autoAlpha: 0, y: 5 }, { autoAlpha: 1, y: 0, duration: 0.38, ease: 'power2.out', immediateRender: false }, T('baseline-tradeoff', 1.15))

  return tl
})

export default createScene('zh')

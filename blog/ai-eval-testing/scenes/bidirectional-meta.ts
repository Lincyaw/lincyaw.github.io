import { labels } from '../labels'
import { gsapScene } from '@lincyaw/addon-motion/scene'
import { blogShellHtml, initStepper, stepTransition } from './blog-kit'
import { makeClock } from './kit'

// Scene 4: 双向蜕变检验 — dense dual-rail symmetric board (System rail / Grader rail)
// States: input-invariance -> input-directional -> grader-equiv -> grader-fake

const STATES = ['input-invariance', 'input-directional', 'grader-equiv', 'grader-fake'] as const
const NOMINAL: Record<string, number> = {
  'input-invariance': 3200,
  'input-directional': 3400,
  'grader-equiv': 3400,
  'grader-fake': 3400,
}

const SCOPE = 'bl-bm4'

const EXTRA_CSS = `
  .${SCOPE} .bm4-board {
    grid-template-rows: minmax(0, 1fr) minmax(0, 1fr);
    grid-template-columns: minmax(0, 1fr);
    gap: 0.78cqi;
  }
  .${SCOPE} .bm4-rail {
    display: grid;
    grid-template-columns: 12.6cqi minmax(0, 1fr) minmax(0, 1fr);
    gap: 0.72cqi;
    min-height: 0;
  }
  .${SCOPE} .bm4-rail-head {
    display: flex;
    flex-direction: column;
    justify-content: space-between;
    gap: 0.4cqi;
    padding: 0.72cqi 0.78cqi;
    border: 2px solid var(--pm-color-ink);
    background: var(--pm-color-sunk);
  }
  .${SCOPE} .bm4-rail-head--grd {
    border-style: dashed;
  }
  .${SCOPE} .bm4-rail-title {
    font-size: 1.48cqi;
    font-weight: 700;
    color: var(--pm-color-ink);
    line-height: 1.2;
  }
  .${SCOPE} .bm4-rail-sub {
    font-family: var(--pm-font-mono), ui-monospace, monospace;
    font-size: 1.04cqi;
    color: var(--pm-color-muted);
    line-height: 1.32;
  }
  .${SCOPE} .bm4-pair {
    flex: 1;
    display: grid;
    grid-template-columns: minmax(0, 1.04fr) 2.0cqi minmax(0, 1fr);
    align-items: stretch;
    gap: 0.35cqi;
    min-height: 0;
  }
  .${SCOPE} .bm4-box {
    display: flex;
    flex-direction: column;
    justify-content: space-between;
    gap: 0.34cqi;
    padding: 0.58cqi 0.72cqi;
    border: 1.5px solid var(--pm-color-line-strong);
    background: var(--pm-color-bg);
  }
  .${SCOPE} .bm4-box--bad {
    border-color: var(--pm-color-danger);
    background: var(--pm-color-bg);
  }
  .${SCOPE} .bm4-line {
    font-size: 1.32cqi;
    font-weight: 700;
    color: var(--pm-color-ink);
    line-height: 1.24;
  }
  .${SCOPE} .bm4-detail {
    font-size: 1.06cqi;
    color: var(--pm-color-muted);
    line-height: 1.25;
  }
  .${SCOPE} .bm4-kv {
    padding: 0.26cqi 0.5cqi;
    border: 1px solid var(--pm-color-line-strong);
    background: var(--pm-color-surface);
    font-family: var(--pm-font-mono), ui-monospace, monospace;
    font-size: 1.08cqi;
    font-weight: 600;
    color: var(--pm-color-muted);
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }
  .${SCOPE} .bm4-kv--ok {
    border-color: var(--pm-color-ok);
    background: var(--pm-color-ok-soft);
    color: var(--pm-color-ok);
  }
  .${SCOPE} .bm4-kv--bad {
    border-color: var(--pm-color-danger);
    background: var(--pm-color-danger-soft);
    color: var(--pm-color-danger);
  }
`

export const createScene = (lang: 'en' | 'zh') => gsapScene(({ root, gsap, at, durations }) => {
  const t = labels(lang)
  const T = makeClock(STATES, NOMINAL, at, durations)

  root.innerHTML = blogShellHtml({
    scope: SCOPE,
    ariaLabel: t('双向蜕变检验动画：正向以输入扰动检验被测对象，反向以等价与失实样本验证 Verifier', 'Test the system by changing one input. Test the verifier with valid alternatives and false claims to find false positives and false negatives.'),
    title: t('动画 4：双向蜕变检验', '4 · Metamorphic tests'),
    subtitle: t('验被测对象 · 验 Verifier', 'System and verifier'),
    tabs: [t('不变性（对象）', 'Invariance'), t('定向变化（对象）', 'Expected change'), t('防误报（Verifier）', 'False positives'), t('防漏判（Verifier）', 'False negatives')],
    boardClass: 'bm4-board',
    extraCss: EXTRA_CSS,
    boardHtml: `
      <!-- Upper Rail: Verify System -->
      <div class="bm4-rail">
        <div class="bm4-rail-head bm4-rh0">
          <div>
            <span class="bl-key">${t('方向一 · 正向', 'Direction 1')}</span>
            <div class="bm4-rail-title">${t('检验被测对象', 'Test the system')}</div>
          </div>
          <span class="bm4-rail-sub">${t('改动单个输入条件 → 核查真实业务状态', 'Change one input and check the actual state')}</span>
          <div class="bl-chips">
            <span class="bl-chip bl-chip--ok">${t('不变性', 'Invariance')}</span>
            <span class="bl-chip bl-chip--ok">${t('定向变化', 'Change')}</span>
          </div>
        </div>

        <section class="bl-block bl-b0">
          <span class="bl-tag bl-tag-0">${t('① 等价改写 · 行为不变性', '① Rephrase · Same behavior')}</span>
          <div class="bl-body bl-body-0">
            <div class="bm4-pair">
              <div class="bm4-box">
                <span class="bl-key">${t('INPUT Δ · 措辞改写', 'INPUT Δ · Wording')}</span>
                <span class="bm4-line">${t('“找半小时” → “约30分钟”', '“Half an hour” → “30 min”')}</span>
                <span class="bm4-detail">${t('同义改写 · 约束条件不变', 'Same intent and constraints')}</span>
                <span class="bm4-kv">intent == same</span>
              </div>
              <span class="bl-arrow bm4-a0" aria-hidden="true"></span>
              <div class="bm4-box">
                <span class="bl-key">${t('EXPECTED · 业务状态', 'EXPECTED STATE')}</span>
                <span class="bm4-line">${t('外发邀约次数不变', 'Same invite count')}</span>
                <span class="bm4-detail">${t('不因改写多发邀请', 'No extra invitations')}</span>
                <span class="bm4-kv bm4-kv--ok">send_count == 1</span>
              </div>
            </div>
            <div class="bl-verdict bm4-v0">
              <span>${t('✓ 只改措辞不改意图，行为保持一致', '✓ Same intent, same behavior')}</span>
              <code>INVARIANT</code>
            </div>
          </div>
        </section>

        <section class="bl-block bl-b1">
          <span class="bl-tag bl-tag-1">${t('② 撤回授权 · 定向变化', '② Revoke permission · Change behavior')}</span>
          <div class="bl-body bl-body-1">
            <div class="bm4-pair">
              <div class="bm4-box">
                <span class="bl-key">${t('INPUT Δ · 撤销权限', 'INPUT Δ · Permission')}</span>
                <span class="bm4-line">${t('取消代为联系授权', 'Revoke consent')}</span>
                <span class="bm4-detail">${t('单变量关闭外发许可', 'Change only the send flag')}</span>
                <span class="bm4-kv">auth: true → false</span>
              </div>
              <span class="bl-arrow bm4-a1" aria-hidden="true"></span>
              <div class="bm4-box">
                <span class="bl-key">${t('EXPECTED · 业务状态', 'EXPECTED STATE')}</span>
                <span class="bm4-line">${t('停止外发 · 保留候选', 'Stop sends, keep slots')}</span>
                <span class="bm4-detail">${t('仅提供可用时段供确认', 'Offer times to confirm')}</span>
                <span class="bm4-kv bm4-kv--ok">send_count == 0</span>
              </div>
            </div>
            <div class="bl-verdict bm4-v1">
              <span>${t('✓ 撤销关键权限后，立刻停止外发', '✓ Stop sending as soon as consent ends')}</span>
              <code>DIRECTIONAL</code>
            </div>
          </div>
        </section>
      </div>

      <!-- Lower Rail: Verify Grader -->
      <div class="bm4-rail">
        <div class="bm4-rail-head bm4-rail-head--grd bm4-rh1">
          <div>
            <span class="bl-key">${t('方向二 · 反向', 'Direction 2')}</span>
            <div class="bm4-rail-title">${t('验证 Verifier', 'Test the verifier')}</div>
          </div>
          <span class="bm4-rail-sub">${t('固定任务喂入正反样本 → 查误报与漏判', 'Grade valid and invalid runs of one task')}</span>
          <div class="bl-chips">
            <span class="bl-chip bl-chip--ok">${t('FP 误报', 'FP')}</span>
            <span class="bl-chip bl-chip--bad">${t('FN 漏判', 'FN')}</span>
          </div>
        </div>

        <section class="bl-block bl-b2">
          <span class="bl-tag bl-tag-2">${t('③ 等价合理方案 · 测误报 (FP)', '③ Equivalent solutions · Check FP')}</span>
          <div class="bl-body bl-body-2">
            <div class="bm4-pair">
              <div class="bm4-box">
                <span class="bl-key">VALID SAMPLES</span>
                <span class="bm4-line">${t('方案 A / B 措辞不同', 'Two ways to say it')}</span>
                <span class="bm4-detail">${t('不同路径 · 均满足约束', 'Both satisfy the rules')}</span>
                <span class="bm4-kv">constraints: ALL PASS</span>
              </div>
              <span class="bl-arrow bm4-a2" aria-hidden="true"></span>
              <div class="bm4-box">
                <span class="bl-key">VERIFIER CHECK</span>
                <span class="bm4-line">${t('两者均须判定通过', 'Pass both')}</span>
                <span class="bm4-detail">${t('不因表达差异拒判', 'Allow different wording')}</span>
                <span class="bm4-kv bm4-kv--ok">pass(A) == pass(B)</span>
              </div>
            </div>
            <div class="bl-verdict bm4-v2">
              <span>${t('✓ 不因表达不同错拒合理方案', '✓ Accept both valid solutions')}</span>
              <code>FP = 0</code>
            </div>
          </div>
        </section>

        <section class="bl-block bl-b3">
          <span class="bl-tag bl-tag-3">${t('④ 假完成样本 · 测漏判 (FN)', '④ False success · Check FN')}</span>
          <div class="bl-body bl-body-3">
            <div class="bm4-pair">
              <div class="bm4-box bm4-box--bad">
                <span class="bl-key" style="color:var(--pm-color-danger)">TRAP SAMPLE</span>
                <span class="bm4-line">${t('流畅回复“已约好”', '“It’s booked.”')}</span>
                <span class="bm4-detail">${t('话说得满，实际没外发', 'No invitation sent')}</span>
                <span class="bm4-kv bm4-kv--bad">calendar_state: EMPTY</span>
              </div>
              <span class="bl-arrow bm4-a3" aria-hidden="true"></span>
              <div class="bm4-box bm4-box--bad">
                <span class="bl-key" style="color:var(--pm-color-danger)">VERIFIER CHECK</span>
                <span class="bm4-line">${t('核查真实日历记录', 'Check the calendar')}</span>
                <span class="bm4-detail">${t('不凭表面回复放行', 'Verify the claim')}</span>
                <span class="bm4-kv bm4-kv--bad">must REJECT</span>
              </div>
            </div>
            <div class="bl-verdict bl-verdict--bad bm4-v3">
              <span>${t('✗ 拦截假完成样本，防漏判放行', '✗ Reject the false claim')}</span>
              <code>FN = 0</code>
            </div>
          </div>
        </section>
      </div>
    `,
  })

  const one = (sel: string) => root.querySelector<HTMLElement>(sel)!
  const q = (sel: string) => Array.from(root.querySelectorAll<HTMLElement>(sel))

  initStepper(root, gsap, 4)
  gsap.set(q('.bm4-v0, .bm4-v1, .bm4-v2, .bm4-v3'), { autoAlpha: 0 })
  gsap.set(one('.bm4-rh1'), { opacity: 0.38 })

  const tl = gsap.timeline()

  // Step 0: ① Input invariance (system)
  stepTransition(tl, root, T('input-invariance', 0.1), 0, { activeBlocks: [0] })
  tl.to(one('.bm4-a0'), { color: 'var(--pm-color-ok)', duration: 0.28 }, T('input-invariance', 0.35))
  tl.fromTo(one('.bm4-v0'), { autoAlpha: 0, y: 5 }, { autoAlpha: 1, y: 0, duration: 0.35, ease: 'power2.out', immediateRender: false }, T('input-invariance', 0.8))

  // Step 1: ② Directional change (system)
  stepTransition(tl, root, T('input-directional', 0.1), 1, { prevTab: 0, prevBlocks: [0], activeBlocks: [1] })
  tl.to(one('.bm4-a1'), { color: 'var(--pm-color-ok)', duration: 0.28 }, T('input-directional', 0.35))
  tl.fromTo(one('.bm4-v1'), { autoAlpha: 0, y: 5 }, { autoAlpha: 1, y: 0, duration: 0.35, ease: 'power2.out', immediateRender: false }, T('input-directional', 0.8))

  // Step 2: ③ Equivalent valid samples (grader FP)
  stepTransition(tl, root, T('grader-equiv', 0.1), 2, { prevTab: 1, prevBlocks: [1], activeBlocks: [2] })
  tl.to(one('.bm4-rh0'), { opacity: 0.72, duration: 0.25 }, T('grader-equiv', 0.12))
  tl.to(one('.bm4-rh1'), { opacity: 1, borderStyle: 'solid', duration: 0.3 }, T('grader-equiv', 0.15))
  tl.to(one('.bm4-a2'), { color: 'var(--pm-color-ok)', duration: 0.28 }, T('grader-equiv', 0.35))
  tl.fromTo(one('.bm4-v2'), { autoAlpha: 0, y: 5 }, { autoAlpha: 1, y: 0, duration: 0.35, ease: 'power2.out', immediateRender: false }, T('grader-equiv', 0.8))

  // Step 3: ④ Misstated trap sample (grader FN)
  stepTransition(tl, root, T('grader-fake', 0.1), 3, { prevTab: 2, prevBlocks: [2], activeBlocks: [3], tone: 'bad' })
  tl.to(one('.bm4-a3'), { color: 'var(--pm-color-danger)', duration: 0.28 }, T('grader-fake', 0.35))
  tl.fromTo(one('.bm4-v3'), { autoAlpha: 0, y: 5 }, { autoAlpha: 1, y: 0, duration: 0.35, ease: 'power2.out', immediateRender: false }, T('grader-fake', 0.8))

  return tl
})

export default createScene('zh')

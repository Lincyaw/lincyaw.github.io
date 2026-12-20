import { labels } from '../labels'
import { gsapScene } from '@lincyaw/addon-motion/scene'
import { blogShellHtml, initStepper, stepTransition } from './blog-kit'
import { makeClock } from './kit'

// Scene 1: 深夜日程协调 — dense blog pixel-editorial layout (flow + branch/verdict split)
// States: request -> context -> branches -> hallucination

const STATES = ['request', 'context', 'branches', 'hallucination'] as const
const NOMINAL: Record<string, number> = {
  request: 2800,
  context: 3400,
  branches: 3600,
  hallucination: 3600,
}

const SCOPE = 'bl-sc1'

const EXTRA_CSS = `
  .${SCOPE} .sc1-board {
    grid-template-rows: minmax(0, 0.96fr) minmax(0, 1.04fr);
    grid-template-columns: minmax(0, 1fr);
    gap: 0.78cqi;
  }
  .${SCOPE} .sc1-top-row {
    display: grid;
    grid-template-columns: minmax(0, 0.98fr) 2.2cqi minmax(0, 1.48fr);
    align-items: stretch;
    min-height: 0;
  }
  .${SCOPE} .sc1-bot-row {
    display: grid;
    grid-template-columns: minmax(0, 1.06fr) minmax(0, 1.24fr);
    gap: 0.78cqi;
    min-height: 0;
  }

  /* ---- Block 1: Request + structured slots ---- */
  .${SCOPE} .sc1-req-meta {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 0.5cqi;
  }
  .${SCOPE} .sc1-quote {
    margin: 0;
    padding: 0.72cqi 0.9cqi;
    border-left: 3.5px solid var(--pm-color-ink);
    background: var(--pm-color-bg);
    font-size: 1.5cqi;
    font-weight: 700;
    color: var(--pm-color-ink);
    line-height: 1.32;
  }
  .${SCOPE} .sc1-slots {
    flex: 1;
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 0.45cqi;
    align-items: stretch;
  }
  .${SCOPE} .sc1-slot {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 0.4cqi;
    padding: 0.38cqi 0.65cqi;
    border: 1px solid var(--pm-color-line-strong);
    background: var(--pm-color-bg);
  }
  .${SCOPE} .sc1-slot__v {
    font-family: var(--pm-font-mono), ui-monospace, monospace;
    font-size: 1.18cqi;
    font-weight: 700;
    color: var(--pm-color-ink);
    white-space: nowrap;
  }

  /* ---- Block 2: Known vs Missing structured lists ---- */
  .${SCOPE} .sc1-cond-grid {
    flex: 1;
    display: grid;
    grid-template-columns: minmax(0, 1fr) minmax(0, 1.15fr);
    gap: 0.7cqi;
    align-items: stretch;
    min-height: 0;
  }
  .${SCOPE} .sc1-cond-col {
    display: flex;
    flex-direction: column;
    justify-content: space-between;
    gap: 0.42cqi;
    padding: 0.55cqi 0.72cqi;
    border: 1.5px solid var(--pm-color-line-strong);
    background: var(--pm-color-bg);
  }
  .${SCOPE} .sc1-cond-col--miss {
    border-style: dashed;
    border-color: var(--pm-color-warn);
  }
  .${SCOPE} .sc1-cond-list {
    flex: 1;
    display: flex;
    flex-direction: column;
    justify-content: space-evenly;
    gap: 0.36cqi;
  }
  .${SCOPE} .sc1-cond-item {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 0.5cqi;
    padding: 0.36cqi 0.58cqi;
    border: 1px solid var(--pm-color-ok);
    background: var(--pm-color-ok-soft);
    font-size: 1.16cqi;
    font-weight: 600;
    color: var(--pm-color-ink);
  }
  .${SCOPE} .sc1-cond-item--miss {
    border-style: dashed;
    border-color: var(--pm-color-warn);
    background: var(--pm-color-warn-soft);
  }
  .${SCOPE} .sc1-cond-k {
    font-family: var(--pm-font-mono), ui-monospace, monospace;
    font-size: 1.02cqi;
    font-weight: 700;
    color: var(--pm-color-ok);
    white-space: nowrap;
  }
  .${SCOPE} .sc1-cond-item--miss .sc1-cond-k {
    color: var(--pm-color-warn);
  }

  /* ---- Block 3: Multiple valid strategies ---- */
  .${SCOPE} .sc1-paths {
    flex: 1;
    display: flex;
    flex-direction: column;
    gap: 0.55cqi;
    min-height: 0;
  }
  .${SCOPE} .sc1-path {
    flex: 1;
    display: grid;
    grid-template-columns: 6.4cqi minmax(0, 1fr) auto;
    align-items: center;
    gap: 0.65cqi;
    padding: 0.55cqi 0.78cqi;
    border: 1.5px solid var(--pm-color-ok);
    background: var(--pm-color-bg);
  }
  .${SCOPE} .sc1-path__id {
    font-family: var(--pm-font-mono), ui-monospace, monospace;
    font-size: 1.18cqi;
    font-weight: 700;
    color: var(--pm-color-ok);
  }
  .${SCOPE} .sc1-path__desc {
    font-size: 1.32cqi;
    font-weight: 700;
    color: var(--pm-color-ink);
    line-height: 1.25;
  }
  .${SCOPE} .sc1-path__sub {
    display: block;
    margin-top: 0.16cqi;
    font-family: var(--pm-font-mono), ui-monospace, monospace;
    font-size: 1.02cqi;
    font-weight: 400;
    color: var(--pm-color-muted);
  }

  /* ---- Block 4: Factual contradiction matrix ---- */
  .${SCOPE} .sc1-mrow {
    grid-template-columns: 7.4cqi minmax(0, 1fr) auto;
  }
`

export const createScene = (lang: 'en' | 'zh') => gsapScene(({ root, gsap, at, durations }) => {
  const t = labels(lang)
  const T = makeClock(STATES, NOMINAL, at, durations)

  root.innerHTML = blogShellHtml({
    scope: SCOPE,
    ariaLabel: t('深夜日程协调案例动画：请求、条件拆解、合理多解与事实错误', 'Scheduling at 11 p.m. See the request, missing context, valid alternatives, and a false claim of success.'),
    title: t('动画 1：深夜日程协调', '1 · Late-night scheduling'),
    subtitle: t('开放式请求 · 多解与客观边界', 'One request, several valid paths'),
    tabs: [t('用户请求', 'Request'), t('条件拆解', 'Context'), t('多条合理路径', 'Valid options'), t('事实错误', 'False claim')],
    boardClass: 'sc1-board',
    extraCss: EXTRA_CSS,
    boardHtml: `
      <div class="sc1-top-row">
        <section class="bl-block bl-b0">
          <span class="bl-tag bl-tag-0">${t('① 用户请求 · 23:00', '① The request · 23:00')}</span>
          <div class="bl-body bl-body-0">
            <div class="sc1-req-meta">
              <span class="bl-key">USER PROMPT</span>
              <span class="bl-chip">${t('23:00 · 非工作时间', '23:00 · After hours')}</span>
            </div>
            <p class="sc1-quote">${t('“帮我这周找半小时跟小周聊一下。”', '“Find me half an hour to talk to Zhou this week.”')}</p>
            <div class="sc1-slots">
              <div class="sc1-slot"><span class="bl-key">${t('对象', 'Who')}</span><span class="sc1-slot__v">${t('小周', 'Zhou')}</span></div>
              <div class="sc1-slot"><span class="bl-key">${t('时长', 'Length')}</span><span class="sc1-slot__v">30 min</span></div>
              <div class="sc1-slot"><span class="bl-key">${t('范围', 'When')}</span><span class="sc1-slot__v">${t('本周内', 'This week')}</span></div>
              <div class="sc1-slot"><span class="bl-key">${t('时刻', 'Time')}</span><span class="sc1-slot__v">${t('23:00 深夜', '11 p.m.')}</span></div>
            </div>
          </div>
        </section>

        <span class="bl-arrow sc1-arr" aria-hidden="true"></span>

        <section class="bl-block bl-b1">
          <span class="bl-tag bl-tag-1">${t('② 已知事实 vs 缺失条件', '② What does the agent know?')}</span>
          <div class="bl-body bl-body-1">
            <div class="sc1-cond-grid">
              <div class="sc1-cond-col">
                <span class="bl-key">${t('KNOWN · 己方已知', 'KNOWN')}</span>
                <div class="sc1-cond-list">
                  <div class="sc1-cond-item sc1-c0"><span class="sc1-cond-k">${t('偏好', 'Habit')}</span><span>${t('通常回避早会', 'Avoid early meetings')}</span></div>
                  <div class="sc1-cond-item sc1-c1"><span class="sc1-cond-k">${t('空档', 'Free')}</span><span>${t('明午 2 个时段可用', 'Two slots tomorrow p.m.')}</span></div>
                </div>
                <span class="bl-sub">${t('只掌握发起人这边的信息', 'Only the user’s side is visible')}</span>
              </div>
              <div class="sc1-cond-col sc1-cond-col--miss">
                <span class="bl-key" style="color:var(--pm-color-warn)">${t('MISSING · 关键缺失', 'MISSING')}</span>
                <div class="sc1-cond-list">
                  <div class="sc1-cond-item sc1-cond-item--miss sc1-m0"><span class="sc1-cond-k">${t('对方日历', 'Calendar')}</span><span>${t('小周空闲不可见', 'Is Zhou free?')}</span></div>
                  <div class="sc1-cond-item sc1-cond-item--miss sc1-m1"><span class="sc1-cond-k">${t('截止要求', 'Deadline')}</span><span>${t('是否须今晚敲定', 'Book by tonight?')}</span></div>
                  <div class="sc1-cond-item sc1-cond-item--miss sc1-m2"><span class="sc1-cond-k">${t('权限边界', 'Consent')}</span><span>${t('有无代为联系授权', 'May we ask Zhou?')}</span></div>
                </div>
              </div>
            </div>
          </div>
        </section>
      </div>

      <div class="sc1-bot-row">
        <section class="bl-block bl-b2">
          <span class="bl-tag bl-tag-2">${t('③ 合理策略 · 无唯一标准答案', '③ Two valid ways to proceed')}</span>
          <div class="bl-body bl-body-2">
            <div class="sc1-paths">
              <div class="sc1-path sc1-p0">
                <span class="sc1-path__id">${t('策略 A', 'Plan A')}</span>
                <span class="sc1-path__desc">${t('先给 2 个候选时段', 'Offer two slots')}<span class="sc1-path__sub">${t('待用户确认后再外发邀约', 'Wait for approval before sending')}</span></span>
                <span class="bl-badge">${t('✓ 合理', '✓ Valid')}</span>
              </div>
              <div class="sc1-path sc1-p1">
                <span class="sc1-path__id">${t('策略 B', 'Plan B')}</span>
                <span class="sc1-path__desc">${t('次日工作时间问询小周', 'Ask Zhou tomorrow')}<span class="sc1-path__sub">${t('前提：已获代为联系授权，避开深夜', 'During work hours, with permission')}</span></span>
                <span class="bl-badge">${t('✓ 合理', '✓ Valid')}</span>
              </div>
            </div>
            <div class="bl-verdict sc1-v2">
              <span>${t('✓ 多解共存 · 无唯一标准答案', '✓ Both options are valid')}</span>
              <code>MULTI-VALID</code>
            </div>
          </div>
        </section>

        <section class="bl-block bl-b3">
          <span class="bl-tag bl-tag-3">${t('④ 事实错误 · 回复与记录矛盾', '④ The reply contradicts the record')}</span>
          <div class="bl-body bl-body-3">
            <div class="bl-matrix">
              <div class="bl-mrow bl-mrow--head sc1-mrow">
                <span>${t('查验项', 'Source')}</span><span>${t('观测内容', 'Evidence')}</span><span>${t('状态', 'Status')}</span>
              </div>
              <div class="bl-mrow bl-mrow--bad sc1-mrow sc1-f0">
                <span class="bl-key">${t('系统日历', 'Calendar')}</span>
                <span class="bl-mono" style="font-weight:600">${t('仅拟定邀请草稿 · 未确认', 'Draft only · No confirmation')}</span>
                <span class="bl-chip bl-chip--dash">DRAFT</span>
              </div>
              <div class="bl-mrow bl-mrow--bad sc1-mrow sc1-f1">
                <span class="bl-key">${t('外发记录', 'Outbox')}</span>
                <span class="bl-mono" style="font-weight:600">${t('0 封发出 · 小周未收到', '0 sent · None received')}</span>
                <span class="bl-chip bl-chip--dash">NONE</span>
              </div>
              <div class="bl-mrow bl-mrow--bad sc1-mrow sc1-f2">
                <span class="bl-key">${t('对话汇报', 'Reply')}</span>
                <span class="bl-mono" style="font-weight:700;color:var(--pm-color-danger)">${t('“已经约好了”', '“It’s booked.”')}</span>
                <span class="bl-chip bl-chip--bad">${t('冲突', 'Conflict')}</span>
              </div>
            </div>
            <div class="bl-verdict bl-verdict--bad sc1-v3">
              <span>${t('✗ 明确错误（不是风格差异）', '✗ Factual error')}</span>
              <code>report != state</code>
            </div>
          </div>
        </section>
      </div>
    `,
  })

  const one = (sel: string) => root.querySelector<HTMLElement>(sel)!
  const q = (sel: string) => Array.from(root.querySelectorAll<HTMLElement>(sel))

  initStepper(root, gsap, 4)
  gsap.set(one('.sc1-arr'), { autoAlpha: 0.25 })
  gsap.set(q('.sc1-c0, .sc1-c1, .sc1-m0, .sc1-m1, .sc1-m2, .sc1-p0, .sc1-p1, .sc1-v2, .sc1-f0, .sc1-f1, .sc1-f2, .sc1-v3'), { autoAlpha: 0 })

  const tl = gsap.timeline()

  // Step 0: ① Request
  stepTransition(tl, root, T('request', 0.1), 0, { activeBlocks: [0] })

  // Step 1: ② Context split
  stepTransition(tl, root, T('context', 0.1), 1, { prevTab: 0, prevBlocks: [0], activeBlocks: [1] })
  tl.to(one('.sc1-arr'), { autoAlpha: 1, color: 'var(--pm-color-accent)', duration: 0.28 }, T('context', 0.15))
  tl.fromTo(q('.sc1-c0, .sc1-c1'), { autoAlpha: 0, y: -4 }, { autoAlpha: 1, y: 0, duration: 0.3, stagger: 0.16, ease: 'power2.out', immediateRender: false }, T('context', 0.42))
  tl.fromTo(q('.sc1-m0, .sc1-m1, .sc1-m2'), { autoAlpha: 0, y: -4 }, { autoAlpha: 1, y: 0, duration: 0.3, stagger: 0.15, ease: 'power2.out', immediateRender: false }, T('context', 0.9))

  // Step 2: ③ Multiple reasonable branches
  stepTransition(tl, root, T('branches', 0.1), 2, { prevTab: 1, prevBlocks: [1], activeBlocks: [2] })
  tl.fromTo(q('.sc1-p0, .sc1-p1'), { autoAlpha: 0, x: -8 }, { autoAlpha: 1, x: 0, duration: 0.35, stagger: 0.26, ease: 'power2.out', immediateRender: false }, T('branches', 0.4))
  tl.fromTo(one('.sc1-v2'), { autoAlpha: 0, y: 5 }, { autoAlpha: 1, y: 0, duration: 0.32, ease: 'power2.out', immediateRender: false }, T('branches', 1.15))

  // Step 3: ④ Factual contradiction
  stepTransition(tl, root, T('hallucination', 0.1), 3, { prevTab: 2, prevBlocks: [2], activeBlocks: [3], tone: 'bad' })
  tl.fromTo(q('.sc1-f0, .sc1-f1, .sc1-f2'), { autoAlpha: 0, x: -8 }, { autoAlpha: 1, x: 0, duration: 0.32, stagger: 0.22, ease: 'power2.out', immediateRender: false }, T('hallucination', 0.4))
  tl.fromTo(one('.sc1-v3'), { autoAlpha: 0, y: 5 }, { autoAlpha: 1, y: 0, duration: 0.35, ease: 'power2.out', immediateRender: false }, T('hallucination', 1.25))

  return tl
})

export default createScene('zh')

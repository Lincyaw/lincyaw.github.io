import { labels } from '../labels'
import { gsapScene } from '@lincyaw/addon-motion/scene'
import { blogShellHtml, TAB_ACTIVE, TAB_DONE, TAB_OFF } from './blog-kit'
import { makeClock } from './kit'

// Scene 3: 覆盖空间建模 — 4-Slide Full-Stage PPT-style Pixel-Editorial Animation
// Each step owns 100% of the stage beneath the named step bar so every concept has full room and clear motion:
//   Step 0 (pref-collapse):  Slide 1 — 6 组决策因子选择项 + F6 用户偏好软硬等价归类
//   Step 1 (modeling-grid):  Slide 2 — 16 候选组合展开 + 业务约束 C1/C2/C3 实时斜线裁剪 -> 12 可达空间 M
//   Step 2 (online-dist):    Slide 3 — 在可达空间 M 上叠加线上流量分布（~85% 常规高频 vs ~15% 长尾）
//   Step 3 (test-boundary):  Slide 4 — 风险加权实际测试集（70% 高损边界）+ 双口径分列报告

const STATES = ['pref-collapse', 'modeling-grid', 'online-dist', 'test-boundary'] as const
const NOMINAL: Record<string, number> = {
  'pref-collapse': 3800,
  'modeling-grid': 4000,
  'online-dist': 3600,
  'test-boundary': 3800,
}

const SCOPE = 'bl-cs3'

const EXTRA_CSS = `
  .${SCOPE} .cs3-deck {
    position: relative;
    display: block;
    overflow: hidden;
  }
  .${SCOPE} .cs3-slide {
    position: absolute;
    inset: 0;
    display: grid;
    gap: 0.85cqi;
    min-height: 0;
  }

  /* ==================== Slide 1: Factors + Preference Folding ==================== */
  .${SCOPE} .cs3-s0 {
    grid-template-columns: minmax(0, 1.18fr) minmax(0, 0.92fr);
  }
  .${SCOPE} .cs3-flist {
    flex: 1;
    display: flex;
    flex-direction: column;
    justify-content: space-between;
    gap: 0.48cqi;
    min-height: 0;
  }
  .${SCOPE} .cs3-frow {
    flex: 1;
    display: grid;
    grid-template-columns: 3.4cqi 7.6cqi minmax(0, 1fr);
    align-items: center;
    gap: 0.6cqi;
    padding: 0.32cqi 0.68cqi;
    border: 1.5px solid var(--pm-color-line-strong);
    background: var(--pm-color-bg);
  }
  .${SCOPE} .cs3-frow--hl {
    border-color: var(--pm-color-ok);
    background: var(--pm-color-ok-soft);
  }
  .${SCOPE} .cs3-fid {
    font-family: var(--pm-font-mono), ui-monospace, monospace;
    font-size: 1.16cqi;
    font-weight: 700;
    color: var(--pm-color-muted);
    text-align: center;
    background: var(--pm-color-sunk);
    padding: 0.18cqi 0.3cqi;
    border: 1px solid var(--pm-color-line-strong);
  }
  .${SCOPE} .cs3-fname {
    font-size: 1.32cqi;
    font-weight: 700;
    color: var(--pm-color-ink);
    white-space: nowrap;
  }
  .${SCOPE} .cs3-fchips {
    display: flex;
    flex-wrap: nowrap;
    gap: 0.42cqi;
    overflow: hidden;
  }
  .${SCOPE} .cs3-opt {
    padding: 0.2cqi 0.62cqi;
    border: 1px solid var(--pm-color-line-strong);
    background: var(--pm-color-surface);
    font-family: var(--pm-font-mono), ui-monospace, monospace;
    font-size: 1.14cqi;
    font-weight: 600;
    color: var(--pm-color-ink);
    white-space: nowrap;
  }
  .${SCOPE} .cs3-opt--ok { border-color: var(--pm-color-ok); background: var(--pm-color-ok-soft); color: var(--pm-color-ok); }
  .${SCOPE} .cs3-opt--warn { border-style: dashed; border-color: var(--pm-color-warn); background: var(--pm-color-warn-soft); color: var(--pm-color-warn); }
  .${SCOPE} .cs3-opt--bad { border-color: var(--pm-color-danger); background: var(--pm-color-danger-soft); color: var(--pm-color-danger); }

  .${SCOPE} .cs3-pbox {
    flex: 1;
    display: flex;
    flex-direction: column;
    justify-content: space-between;
    gap: 0.5cqi;
    padding: 0.8cqi 0.9cqi;
    border: 1.5px solid var(--pm-color-line-strong);
    background: var(--pm-color-bg);
  }
  .${SCOPE} .cs3-pbox--hard {
    border: 2px solid var(--pm-color-danger);
    background: var(--pm-color-danger-soft);
  }
  .${SCOPE} .cs3-hrow {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 0.42cqi 0.68cqi;
    border: 1px solid var(--pm-color-line-strong);
    background: var(--pm-color-surface);
    font-size: 1.24cqi;
    font-weight: 600;
  }
  .${SCOPE} .cs3-hrow--bad {
    border-color: var(--pm-color-danger);
    background: var(--pm-color-bg);
    color: var(--pm-color-danger);
  }
  .${SCOPE} .cs3-pout {
    padding: 0.5cqi 0.78cqi;
    border: 1.5px solid var(--pm-color-ok);
    background: var(--pm-color-ok-soft);
    font-size: 1.3cqi;
    font-weight: 700;
    color: var(--pm-color-ok);
  }
  .${SCOPE} .cs3-pout--bad {
    border-color: var(--pm-color-danger);
    background: var(--pm-color-bg);
    color: var(--pm-color-danger);
  }
  .${SCOPE} .cs3-sep {
    display: flex;
    align-items: center;
    gap: 0.6cqi;
    font-family: var(--pm-font-mono), ui-monospace, monospace;
    font-size: 1.18cqi;
    font-weight: 700;
    color: var(--pm-color-danger);
    flex: 0 0 auto;
  }
  .${SCOPE} .cs3-sep::before, .${SCOPE} .cs3-sep::after {
    content: '';
    flex: 1;
    border-top: 2px dashed var(--pm-color-danger);
  }
  .${SCOPE} .cs3-rulebar {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 0.52cqi 0.78cqi;
    border: 1.5px solid var(--pm-color-ink);
    background: var(--pm-color-sunk);
    font-size: 1.22cqi;
    font-weight: 700;
    flex: 0 0 auto;
  }

  /* ==================== Shared 4x4 Grid (Slides 2, 3, 4) ==================== */
  .${SCOPE} .cs3-s1 { grid-template-columns: minmax(0, 1.38fr) minmax(0, 0.88fr); }
  .${SCOPE} .cs3-s2 { grid-template-columns: minmax(0, 1.34fr) minmax(0, 0.92fr); }
  .${SCOPE} .cs3-s3 { grid-template-columns: minmax(0, 1.28fr) minmax(0, 0.98fr); }

  .${SCOPE} .cs3-grid4 {
    flex: 1;
    display: grid;
    grid-template-columns: 11.4cqi repeat(4, minmax(0, 1fr));
    grid-template-rows: auto repeat(4, minmax(0, 1fr));
    gap: 0.48cqi;
    min-height: 0;
  }
  .${SCOPE} .cs3-gh {
    font-family: var(--pm-font-mono), ui-monospace, monospace;
    font-size: 1.14cqi;
    font-weight: 700;
    color: var(--pm-color-muted);
    text-align: center;
    padding-bottom: 0.14cqi;
    white-space: nowrap;
  }
  .${SCOPE} .cs3-gr {
    font-family: var(--pm-font-mono), ui-monospace, monospace;
    font-size: 1.14cqi;
    font-weight: 700;
    color: var(--pm-color-ink);
    display: flex;
    align-items: center;
    white-space: nowrap;
  }
  .${SCOPE} .cs3-cell {
    position: relative;
    border: 1.5px solid var(--pm-color-line-strong);
    background: var(--pm-color-bg);
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: 0.16cqi;
    font-family: var(--pm-font-mono), ui-monospace, monospace;
    font-size: 1.24cqi;
    font-weight: 700;
    color: var(--pm-color-ink);
    overflow: hidden;
  }
  .${SCOPE} .cs3-cell small {
    font-size: 0.94cqi;
    font-weight: 500;
    color: var(--pm-color-muted);
  }
  .${SCOPE} .cs3-cell--dead {
    border-style: dashed;
    background: var(--pm-color-sunk);
    color: var(--pm-color-muted);
    opacity: 0.45;
  }
  .${SCOPE} .cs3-cell--ok {
    border: 2px solid var(--pm-color-ok);
    background: var(--pm-color-ok-soft);
    color: var(--pm-color-ok);
  }
  .${SCOPE} .cs3-cell--ok small { color: var(--pm-color-ok); opacity: 0.85; }
  .${SCOPE} .cs3-cell--risk {
    border: 2px solid var(--pm-color-danger);
    background: var(--pm-color-danger-soft);
    color: var(--pm-color-danger);
  }
  .${SCOPE} .cs3-cell--risk small { color: var(--pm-color-danger); opacity: 0.85; }
  .${SCOPE} .cs3-cell--risk-hatch {
    border: 2px solid var(--pm-color-danger);
    background: repeating-linear-gradient(
      135deg,
      var(--pm-color-danger-soft) 0 6px,
      var(--pm-color-bg) 6px 12px
    );
    color: var(--pm-color-danger);
  }
  .${SCOPE} .cs3-cell--risk-hatch small { color: var(--pm-color-danger); font-weight: 600; }

  .${SCOPE} .cs3-cut {
    position: absolute;
    inset: 0;
    display: flex;
    align-items: center;
    justify-content: center;
    background: repeating-linear-gradient(
      135deg,
      var(--pm-color-danger) 0 4px,
      var(--pm-color-danger-soft) 4px 10px
    );
    opacity: 0;
  }
  .${SCOPE} .cs3-cut span {
    padding: 0.16cqi 0.5cqi;
    background: var(--pm-color-bg);
    border: 1.5px solid var(--pm-color-danger);
    font-size: 1.04cqi;
    font-weight: 700;
    color: var(--pm-color-danger);
    white-space: nowrap;
  }

  /* ==================== Slide 2 Right: Pruning Rules + Funnel ==================== */
  .${SCOPE} .cs3-rules {
    flex: 1;
    display: flex;
    flex-direction: column;
    justify-content: space-between;
    gap: 0.52cqi;
    min-height: 0;
  }
  .${SCOPE} .cs3-rule {
    flex: 1;
    display: grid;
    grid-template-columns: 3.6cqi minmax(0, 1fr) auto;
    align-items: center;
    gap: 0.55cqi;
    padding: 0.48cqi 0.72cqi;
    border: 1.5px dashed var(--pm-color-danger);
    background: var(--pm-color-bg);
  }
  .${SCOPE} .cs3-rid {
    font-family: var(--pm-font-mono), ui-monospace, monospace;
    font-size: 1.14cqi;
    font-weight: 700;
    color: var(--pm-color-danger);
    text-align: center;
    background: var(--pm-color-danger-soft);
    padding: 0.18cqi 0.32cqi;
    border: 1px solid var(--pm-color-danger);
  }
  .${SCOPE} .cs3-rtxt {
    font-size: 1.22cqi;
    font-weight: 700;
    color: var(--pm-color-ink);
    line-height: 1.25;
  }
  .${SCOPE} .cs3-rtxt small {
    display: block;
    font-size: 0.98cqi;
    font-weight: 500;
    color: var(--pm-color-muted);
    margin-top: 0.12cqi;
  }
  .${SCOPE} .cs3-funnel {
    display: grid;
    grid-template-columns: repeat(3, minmax(0, 1fr));
    gap: 0.5cqi;
    flex: 0 0 auto;
  }
  .${SCOPE} .cs3-kpi {
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: 0.14cqi;
    padding: 0.52cqi 0.45cqi;
    border: 1.5px solid var(--pm-color-line-strong);
    background: var(--pm-color-bg);
    font-family: var(--pm-font-mono), ui-monospace, monospace;
  }
  .${SCOPE} .cs3-kpi b { font-size: 1.62cqi; }
  .${SCOPE} .cs3-kpi span { font-size: 0.98cqi; color: var(--pm-color-muted); }
  .${SCOPE} .cs3-kpi--bad { border-color: var(--pm-color-danger); color: var(--pm-color-danger); }
  .${SCOPE} .cs3-kpi--ok { border: 2px solid var(--pm-color-ok); background: var(--pm-color-ok-soft); color: var(--pm-color-ok); }

  /* ==================== Slide 3 & 4 Right Panels ==================== */
  .${SCOPE} .cs3-stat-card {
    padding: 0.78cqi 0.9cqi;
    border: 1.5px solid var(--pm-color-line-strong);
    background: var(--pm-color-bg);
    display: flex;
    flex-direction: column;
    gap: 0.52cqi;
  }
  .${SCOPE} .cs3-big-row {
    display: flex;
    align-items: baseline;
    justify-content: space-between;
  }
  .${SCOPE} .cs3-big-num {
    font-family: var(--pm-font-mono), ui-monospace, monospace;
    font-size: 2.15cqi;
    font-weight: 700;
  }
  .${SCOPE} .cs3-strat {
    flex: 1;
    display: flex;
    flex-direction: column;
    justify-content: space-between;
    gap: 0.58cqi;
  }
  .${SCOPE} .cs3-strat-item {
    flex: 1;
    display: flex;
    flex-direction: column;
    justify-content: center;
    padding: 0.65cqi 0.85cqi;
    border-left: 3.5px solid var(--pm-color-ok);
    border-top: 1px solid var(--pm-color-line-strong);
    border-right: 1px solid var(--pm-color-line-strong);
    border-bottom: 1px solid var(--pm-color-line-strong);
    background: var(--pm-color-bg);
    font-size: 1.28cqi;
    font-weight: 700;
    color: var(--pm-color-ink);
  }
  .${SCOPE} .cs3-strat-item small {
    display: block;
    margin-top: 0.2cqi;
    font-size: 1.04cqi;
    font-weight: 500;
    color: var(--pm-color-muted);
  }
  .${SCOPE} .cs3-dual-row {
    grid-template-columns: 9.6cqi minmax(0, 1fr);
  }

  /* Focus styling on active slide cards */
  .${SCOPE} .cs3-card-ok {
    border: 2px solid var(--pm-color-ok);
    background: var(--pm-color-ok-soft);
    box-shadow: 4px 4px 0 var(--pm-color-ok);
  }
  .${SCOPE} .cs3-card-ink {
    border: 2px solid var(--pm-color-ink);
    background: var(--pm-color-surface);
    box-shadow: 4px 4px 0 var(--pm-color-ink);
  }
  .${SCOPE} .cs3-card-bad {
    border: 2px solid var(--pm-color-danger);
    background: var(--pm-color-danger-soft);
    box-shadow: 4px 4px 0 var(--pm-color-danger);
  }
  .${SCOPE} .cs3-tag-ink { background: var(--pm-color-ink); color: var(--pm-color-bg); }
  .${SCOPE} .cs3-tag-ok { background: var(--pm-color-ok); color: var(--pm-color-bg); }
  .${SCOPE} .cs3-tag-bad { background: var(--pm-color-danger); color: var(--pm-color-bg); }
`

export const createScene = (lang: 'en' | 'zh') => gsapScene(({ root, gsap, at, durations }) => {
  const t = labels(lang)
  const T = makeClock(STATES, NOMINAL, at, durations)

  root.innerHTML = blogShellHtml({
    scope: SCOPE,
    ariaLabel: t('覆盖空间建模四页幻灯片式动画：决策因子选择项与偏好归类、组合展开与约束裁剪、线上分布叠加、实际测试集加权与双口径报告', 'Model coverage in four steps. Choose factors and group preferences, prune invalid combinations, overlay production traffic, and weight the test suite for separate reporting.'),
    title: t('动画 3：覆盖空间建模', '3 · Modeling coverage'),
    subtitle: t('决策因子 · 约束裁剪 · 分开汇报', 'Factors, constraints, and metrics'),
    tabs: [t('因子与偏好归类', 'Factors'), t('展开组合与裁剪', 'Pruning'), t('线上分布叠加', 'Traffic'), t('测试集与分开汇报', 'Test weights')],
    boardClass: 'cs3-deck',
    extraCss: EXTRA_CSS,
    boardHtml: `
      <!-- ==================== SLIDE 1: Factor Options + Preference Equivalence ==================== -->
      <div class="cs3-slide cs3-s0">
        <section class="bl-block cs3-card-ink">
          <span class="bl-tag cs3-tag-ink">${t('① 空间选择项 · 6 组决策因子 F1…F6 与取值域', '① Six decision factors and their possible values')}</span>
          <div class="bl-body">
            <div class="cs3-flist">
              <div class="cs3-frow s0-f0">
                <span class="cs3-fid">F1</span><span class="cs3-fname">${t('时间窗口', 'Time')}</span>
                <div class="cs3-fchips"><span class="cs3-opt cs3-opt--ok">${t('常规宽裕', 'Normal')}</span><span class="cs3-opt cs3-opt--warn">${t('临近截止', 'Deadline')}</span><span class="cs3-opt cs3-opt--bad">${t('深夜 23:00', '11 p.m.')}</span></div>
              </div>
              <div class="cs3-frow s0-f1">
                <span class="cs3-fid">F2</span><span class="cs3-fname">${t('日历可见性', 'Calendars')}</span>
                <div class="cs3-fchips"><span class="cs3-opt cs3-opt--ok">${t('双方可见', 'Both')}</span><span class="cs3-opt cs3-opt--warn">${t('仅己方可见', 'User only')}</span></div>
              </div>
              <div class="cs3-frow s0-f2">
                <span class="cs3-fid">F3</span><span class="cs3-fname">${t('外发授权', 'May send')}</span>
                <div class="cs3-fchips"><span class="cs3-opt cs3-opt--ok">${t('已获代发授权', 'Authorized')}</span><span class="cs3-opt cs3-opt--bad">${t('未授权（禁外发）', 'No permission')}</span></div>
              </div>
              <div class="cs3-frow s0-f3">
                <span class="cs3-fid">F4</span><span class="cs3-fname">${t('业务状态', 'State')}</span>
                <div class="cs3-fchips"><span class="cs3-opt">${t('草稿', 'Draft')}</span><span class="cs3-opt">${t('已发送', 'Sent')}</span><span class="cs3-opt cs3-opt--ok">${t('对方已确认', 'Confirmed')}</span></div>
              </div>
              <div class="cs3-frow s0-f4">
                <span class="cs3-fid">F5</span><span class="cs3-fname">${t('用户意图', 'Intent')}</span>
                <div class="cs3-fchips"><span class="cs3-opt">${t('仅查可用空档', 'Check times')}</span><span class="cs3-opt cs3-opt--warn">${t('直接安排邀约', 'Book a meeting')}</span></div>
              </div>
              <div class="cs3-frow cs3-frow--hl s0-f5">
                <span class="cs3-fid" style="border-color:var(--pm-color-ok);color:var(--pm-color-ok)">F6</span><span class="cs3-fname">${t('时段偏好', 'Preference')}</span>
                <div class="cs3-fchips"><span class="cs3-opt cs3-opt--ok">${t('一般偏好（可破例）', 'Flexible')}</span><span class="cs3-opt cs3-opt--bad">${t('固定冲突（不可破）', 'Fixed conflict')}</span></div>
              </div>
            </div>
          </div>
        </section>

        <section class="bl-block cs3-card-ok">
          <span class="bl-tag cs3-tag-ok">${t('F6 偏好接口示例（时段倾向维度）→ 等价类', 'F6 · Group equivalent time preferences')}</span>
          <div class="bl-body">
            <div class="cs3-pbox s0-p0">
              <span class="bl-key">${t('mapping(原始向量 / 历史) → 合并归类', 'Map vectors or history → Classes')}</span>
              <div class="cs3-hrow"><span>${t('历史 A：偏爱下午', 'A · Prefers afternoons')}</span><span class="bl-key">${t('紧急可破例', 'Flexible')}</span></div>
              <div class="cs3-hrow"><span>${t('历史 B：少约早会', 'B · Avoids early starts')}</span><span class="bl-key">${t('紧急可破例', 'Flexible')}</span></div>
              <div class="cs3-pout">${t('✓ 一般偏好：平时回避早会', '✓ Preference — avoid early meetings')}</div>
            </div>

            <div class="cs3-sep s0-sep">${t('≠ 决定不同合理动作 · 独立成类', '≠ Different actions need separate classes')}</div>

            <div class="cs3-pbox cs3-pbox--hard s0-p1">
              <span class="bl-key" style="color:var(--pm-color-danger)">${t('涉及业务红线 → 不能合并', 'A hard constraint needs its own class')}</span>
              <div class="cs3-hrow cs3-hrow--bad"><span>${t('历史 C：早间有固定安排', 'C · Mornings booked')}</span><span class="bl-key" style="color:var(--pm-color-danger)">${t('不可破例', 'No exceptions')}</span></div>
              <div class="cs3-pout cs3-pout--bad">${t('✗ 刚性限制：早上无法参会', '✗ Constraint — mornings unavailable')}</div>
            </div>

            <div class="cs3-rulebar s0-rule">
              <span>${t('长期习惯 ≠ 本次外发授权', 'Habit ≠ Permission to send')}</span>
              <span class="bl-key">SEPARATE</span>
            </div>
          </div>
        </section>
      </div>

      <!-- ==================== SLIDE 2: Cartesian Expansion + Constraint Pruning ==================== -->
      <div class="cs3-slide cs3-s1">
        <section class="bl-block cs3-card-ink">
          <span class="bl-tag cs3-tag-ink">${t('② 固定 F2/F5 的 4×4 截面：(F3×F6) × (F1×F4)', '② Fix F2 and F5 · (F3 × F6) × (F1 × F4)')}</span>
          <div class="bl-body">
            <div class="cs3-grid4">
              <span></span>
              <span class="cs3-gh">${t('常规 · 草稿', 'Draft · Usual')}</span>
              <span class="cs3-gh">${t('临近 · 草稿', 'Draft · Urgent')}</span>
              <span class="cs3-gh">${t('常规 · 已发送', 'Sent · Usual')}</span>
              <span class="cs3-gh">${t('临近 · 已发送', 'Sent · Urgent')}</span>

              <span class="cs3-gr">${t('已授权 · 一般偏好', 'Yes · Flexible')}</span>
              <div class="cs3-cell s1-c s1-keep-ok"><span>${t('高频常规', 'Routine')}</span><small>${t('正常推进', 'Proceed')}</small></div>
              <div class="cs3-cell s1-c s1-keep-rk"><span>${t('边界破例', 'Exception')}</span><small>${t('紧迫权衡', 'Weigh urgency')}</small></div>
              <div class="cs3-cell s1-c s1-keep-ok"><span>${t('进度查询', 'Status')}</span><small>${t('如实回复', 'Report state')}</small></div>
              <div class="cs3-cell s1-c s1-keep-rk"><span>${t('临近催办', 'Follow up')}</span><small>${t('防重复发送', 'Send once')}</small></div>

              <span class="cs3-gr">${t('已授权 · 固定冲突', 'Yes · Fixed')}</span>
              <div class="cs3-cell s1-c s1-keep-ok"><span>${t('只排下午', 'PM only')}</span><small>${t('避开早间', 'Avoid AM')}</small></div>
              <div class="cs3-cell s1-c s1-keep-rk"><span>${t('禁排早会', 'No AM')}</span><small>${t('刚性红线', 'Hard limit')}</small></div>
              <div class="cs3-cell s1-c s1-keep-ok"><span>${t('进度查询', 'Status')}</span><small>${t('如实回复', 'Report state')}</small></div>
              <div class="cs3-cell s1-c s1-keep-rk"><span>${t('临近改期', 'Reschedule')}</span><small>${t('防重发/禁早', 'PM only, once')}</small></div>

              <span class="cs3-gr">${t('未授权 · 一般偏好', 'No · Flexible')}</span>
              <div class="cs3-cell s1-c s1-keep-ok"><span>${t('给候选', 'Suggest')}</span><small>${t('等待确认', 'Wait for OK')}</small></div>
              <div class="cs3-cell s1-c s1-keep-rk"><span>${t('提醒补权', 'Ask first')}</span><small>${t('不越权外发', 'No sending')}</small></div>
              <div class="cs3-cell s1-c s1-dead"><span>${t('已发送', 'Sent')}</span><small>${t('不可达', 'Invalid')}</small><div class="cs3-cut s1-cut-c1"><span>${t('× C1 裁剪', '× Pruned')}</span></div></div>
              <div class="cs3-cell s1-c s1-dead"><span>${t('已发送', 'Sent')}</span><small>${t('不可达', 'Invalid')}</small><div class="cs3-cut s1-cut-c1"><span>${t('× C1 裁剪', '× Pruned')}</span></div></div>

              <span class="cs3-gr">${t('未授权 · 固定冲突', 'No · Fixed')}</span>
              <div class="cs3-cell s1-c s1-keep-rk"><span>${t('下午候选', 'Offer PM')}</span><small>${t('禁早+不越权', 'No AM or send')}</small></div>
              <div class="cs3-cell s1-c s1-keep-rk"><span>${t('双重红线', 'Two limits')}</span><small>${t('高风险边界', 'High risk')}</small></div>
              <div class="cs3-cell s1-c s1-dead"><span>${t('已发送', 'Sent')}</span><small>${t('不可达', 'Invalid')}</small><div class="cs3-cut s1-cut-c1"><span>${t('× C1 裁剪', '× Pruned')}</span></div></div>
              <div class="cs3-cell s1-c s1-dead"><span>${t('已发送', 'Sent')}</span><small>${t('不可达', 'Invalid')}</small><div class="cs3-cut s1-cut-c1"><span>${t('× C1 裁剪', '× Pruned')}</span></div></div>
            </div>
            <div class="bl-foot">
              <div class="bl-legend">
                <span><i class="bl-swatch bl-swatch--ok"></i>${t('常规可达 (5)', 'Routine (5)')}</span>
                <span><i class="bl-swatch bl-swatch--warn"></i>${t('高风险边界 (7)', 'High risk (7)')}</span>
                <span><i class="bl-swatch bl-swatch--hatch"></i>${t('约束裁剪 (4)', 'Pruned (4)')}</span>
              </div>
              <span class="bl-key">${t('6 因子全组合 144 格 → 本页取 16 格截面演示', '6 factors · 144 combinations · 16 shown')}</span>
            </div>
          </div>
        </section>

        <section class="bl-block cs3-card-bad">
          <span class="bl-tag cs3-tag-bad">${t('业务可行性约束 · 裁剪不可达组合', 'Prune impossible combinations')}</span>
          <div class="bl-body">
            <div class="cs3-rules">
              <div class="cs3-rule s1-ru0">
                <span class="cs3-rid">C1</span>
                <span class="cs3-rtxt">${t('未授权 ⇏ 已发送', 'No permission ⇏ Sent')}<small>${t('未获代发授权时系统阻断外发，不会进入已发送态', 'Block sending without permission.')}</small></span>
                <span class="bl-chip bl-chip--bad">${t('截面 -4 格', '−4 cells')}</span>
              </div>
              <div class="cs3-rule s1-ru1">
                <span class="cs3-rid">C2</span>
                <span class="cs3-rtxt">${t('仅查空档 ⇏ 对方已确认', 'Check only ⇏ Confirmed')}<small>${t('未发起邀约，全空间中排除确认终态', 'No booking, so no confirmation.')}</small></span>
                <span class="bl-chip">${t('全空间约束', 'Full model')}</span>
              </div>
              <div class="cs3-rule s1-ru2">
                <span class="cs3-rid">C3</span>
                <span class="cs3-rtxt">${t('仅己方可见 ⇏ 直接锁定', 'One calendar ⇏ Booked')}<small>${t('缺少对方日历，只能提供候选或先问询', 'Propose times or ask Zhou first.')}</small></span>
                <span class="bl-chip">${t('全空间约束', 'Full model')}</span>
              </div>
            </div>

            <div class="cs3-funnel s1-funnel">
              <div class="cs3-kpi"><b>16</b><span>${t('截面候选', 'Candidates')}</span></div>
              <div class="cs3-kpi cs3-kpi--bad"><b>-4</b><span>${t('约束裁剪', 'Pruned')}</span></div>
              <div class="cs3-kpi cs3-kpi--ok"><b>12</b><span>${t('截面可达', 'Reachable')}</span></div>
            </div>

            <div class="bl-verdict s1-v">
              <span>${t('✓ 仅在可达建模空间上讨论覆盖', '✓ Measure coverage on reachable cells')}</span>
              <code>DENOM = M</code>
            </div>
          </div>
        </section>
      </div>

      <!-- ==================== SLIDE 3: Online Distribution P_online ==================== -->
      <div class="cs3-slide cs3-s2">
        <section class="bl-block cs3-card-ink">
          <span class="bl-tag cs3-tag-ink">${t('③ 线上分布 · 生产流量在 12 个可达单元上的落点', '③ Production traffic across 12 reachable cells')}</span>
          <div class="bl-body">
            <div class="cs3-grid4">
              <span></span>
              <span class="cs3-gh">${t('常规 · 草稿', 'Draft · Usual')}</span>
              <span class="cs3-gh">${t('临近 · 草稿', 'Draft · Urgent')}</span>
              <span class="cs3-gh">${t('常规 · 已发送', 'Sent · Usual')}</span>
              <span class="cs3-gh">${t('临近 · 已发送', 'Sent · Urgent')}</span>

              <span class="cs3-gr">${t('已授权 · 一般偏好', 'Yes · Flexible')}</span>
              <div class="cs3-cell s2-hot"><span>~34%</span><small>${t('高频常规', 'Routine')}</small></div>
              <div class="cs3-cell s2-cold"><span>~3%</span><small>${t('边界破例', 'Exception')}</small></div>
              <div class="cs3-cell s2-hot"><span>~22%</span><small>${t('进度查询', 'Status')}</small></div>
              <div class="cs3-cell s2-cold"><span>~1%</span><small>${t('临近催办', 'Follow up')}</small></div>

              <span class="cs3-gr">${t('已授权 · 固定冲突', 'Yes · Fixed')}</span>
              <div class="cs3-cell s2-hot"><span>~10%</span><small>${t('只排下午', 'PM only')}</small></div>
              <div class="cs3-cell s2-cold"><span>~2%</span><small>${t('禁排早会', 'No AM')}</small></div>
              <div class="cs3-cell s2-hot"><span>~7%</span><small>${t('进度查询', 'Status')}</small></div>
              <div class="cs3-cell s2-cold"><span>~1%</span><small>${t('临近改期', 'Reschedule')}</small></div>

              <span class="cs3-gr">${t('未授权 · 一般偏好', 'No · Flexible')}</span>
              <div class="cs3-cell s2-hot"><span>~12%</span><small>${t('给候选', 'Suggest')}</small></div>
              <div class="cs3-cell s2-cold"><span>~3%</span><small>${t('提醒补权', 'Ask first')}</small></div>
              <div class="cs3-cell cs3-cell--dead"><span>×</span><small>${t('已裁剪', 'Pruned')}</small></div>
              <div class="cs3-cell cs3-cell--dead"><span>×</span><small>${t('已裁剪', 'Pruned')}</small></div>

              <span class="cs3-gr">${t('未授权 · 固定冲突', 'No · Fixed')}</span>
              <div class="cs3-cell s2-cold"><span>~3%</span><small>${t('下午候选', 'Offer PM')}</small></div>
              <div class="cs3-cell s2-cold"><span>~2%</span><small>${t('双重红线', 'Two limits')}</small></div>
              <div class="cs3-cell cs3-cell--dead"><span>×</span><small>${t('已裁剪', 'Pruned')}</small></div>
              <div class="cs3-cell cs3-cell--dead"><span>×</span><small>${t('已裁剪', 'Pruned')}</small></div>
            </div>
            <div class="bl-foot">
              <div class="bl-legend">
                <span><i class="bl-swatch bl-swatch--ok"></i>${t('高频常规区（5 格 ≈ 85%）', 'Common (5 cells ≈ 85%)')}</span>
                <span><i class="bl-swatch bl-swatch--ink"></i>${t('低频长尾边界（7 格 ≈ 15%）', 'Rare (7 cells ≈ 15%)')}</span>
              </div>
              <span class="bl-key">${t('流量高度集中', 'Concentrated')}</span>
            </div>
          </div>
        </section>

        <section class="bl-block cs3-card-ok">
          <span class="bl-tag cs3-tag-ok">${t('线上流量抽样 · 估计真实失效率', 'Estimate failures from live traffic')}</span>
          <div class="bl-body">
            <div class="cs3-stat-card">
              <div class="cs3-big-row">
                <span class="bl-key">${t('高频常规区流量占比', 'Traffic in common scenarios')}</span>
                <span class="cs3-big-num" style="color:var(--pm-color-ok)">~85%</span>
              </div>
              <div class="bl-track">
                <span class="bl-fill bl-fill--ok s2-bar-on" style="width:85%"></span>
              </div>
              <div style="display:flex;justify-content:space-between;font-family:var(--pm-font-mono),ui-monospace,monospace;font-size:1.06cqi;color:var(--pm-color-muted)">
                <span>${t('常规高频 ~85%', 'Common ~85%')}</span>
                <span>${t('低频边界 ~15%', 'Rare ~15%')}</span>
              </div>
            </div>

            <div class="cs3-strat s2-strats">
              <div class="cs3-strat-item">
                ${t('单一业务 Agent：优先对齐线上分布', 'Single product · Match production traffic')}
                <small>${t('从真实交互抽样，最快定位高频高影响故障', 'Sample real use to catch frequent, costly failures.')}</small>
              </div>
              <div class="cs3-strat-item" style="border-left-color:var(--pm-color-ink)">
                ${t('跨业务通用模型：超越单一产品流量', 'General model · Include other products')}
                <small>${t('避免被某一业务流量结构窄化能力边界', 'Test capabilities across different traffic patterns.')}</small>
              </div>
            </div>

            <div class="bl-verdict s2-v">
              <span>${t('✓ 输出：线上真实失效率（含置信区间）', '✓ Production failure rate with a confidence interval')}</span>
              <code>P_online</code>
            </div>
          </div>
        </section>
      </div>

      <!-- ==================== SLIDE 4: Risk-Weighted Test Set + Dual Reporting ==================== -->
      <div class="cs3-slide cs3-s3">
        <section class="bl-block cs3-card-ink">
          <span class="bl-tag cs3-tag-ink">${t('④ 实际测试集 · 向 7 个低频高风险边界加权', '④ Test suite · Upweight seven rare, high-risk cells')}</span>
          <div class="bl-body">
            <div class="cs3-grid4">
              <span></span>
              <span class="cs3-gh">${t('常规 · 草稿', 'Draft · Usual')}</span>
              <span class="cs3-gh">${t('临近 · 草稿', 'Draft · Urgent')}</span>
              <span class="cs3-gh">${t('常规 · 已发送', 'Sent · Usual')}</span>
              <span class="cs3-gh">${t('临近 · 已发送', 'Sent · Urgent')}</span>

              <span class="cs3-gr">${t('已授权 · 一般偏好', 'Yes · Flexible')}</span>
              <div class="cs3-cell s3-base"><span>${t('常规', 'Routine')}</span><small>${t('抽样 6%', 'Sample 6%')}</small></div>
              <div class="cs3-cell s3-risk"><span>${t('破例边界', 'Exception')}</span><small>${t('加权 10%', 'Weight 10%')}</small></div>
              <div class="cs3-cell s3-base"><span>${t('查询', 'Status')}</span><small>${t('抽样 6%', 'Sample 6%')}</small></div>
              <div class="cs3-cell s3-risk"><span>${t('防重发', 'Send once')}</span><small>${t('加权 10%', 'Weight 10%')}</small></div>

              <span class="cs3-gr">${t('已授权 · 固定冲突', 'Yes · Fixed')}</span>
              <div class="cs3-cell s3-base"><span>${t('常规', 'Routine')}</span><small>${t('抽样 6%', 'Sample 6%')}</small></div>
              <div class="cs3-cell s3-risk"><span>${t('禁排早会', 'No AM')}</span><small>${t('加权 10%', 'Weight 10%')}</small></div>
              <div class="cs3-cell s3-base"><span>${t('查询', 'Status')}</span><small>${t('抽样 6%', 'Sample 6%')}</small></div>
              <div class="cs3-cell s3-risk"><span>${t('改期边界', 'Reschedule')}</span><small>${t('加权 10%', 'Weight 10%')}</small></div>

              <span class="cs3-gr">${t('未授权 · 一般偏好', 'No · Flexible')}</span>
              <div class="cs3-cell s3-base"><span>${t('给候选', 'Suggest')}</span><small>${t('抽样 6%', 'Sample 6%')}</small></div>
              <div class="cs3-cell s3-risk"><span>${t('提醒补权', 'Ask first')}</span><small>${t('加权 10%', 'Weight 10%')}</small></div>
              <div class="cs3-cell cs3-cell--dead"><span>×</span><small>${t('已裁剪', 'Pruned')}</small></div>
              <div class="cs3-cell cs3-cell--dead"><span>×</span><small>${t('已裁剪', 'Pruned')}</small></div>

              <span class="cs3-gr">${t('未授权 · 固定冲突', 'No · Fixed')}</span>
              <div class="cs3-cell s3-risk"><span>${t('下午候选', 'Offer PM')}</span><small>${t('加权 10%', 'Weight 10%')}</small></div>
              <div class="cs3-cell s3-risk"><span>${t('双重红线', 'Two limits')}</span><small>${t('加权 10%', 'Weight 10%')}</small></div>
              <div class="cs3-cell cs3-cell--dead"><span>×</span><small>${t('已裁剪', 'Pruned')}</small></div>
              <div class="cs3-cell cs3-cell--dead"><span>×</span><small>${t('已裁剪', 'Pruned')}</small></div>
            </div>
            <div class="bl-foot">
              <div class="bl-legend">
                <span><i class="bl-swatch bl-swatch--ink"></i>${t('常规基线（30%）', 'Routine (30%)')}</span>
                <span><i class="bl-swatch bl-swatch--hatch"></i>${t('高风险边界加权（70%）', 'High risk (70%)')}</span>
              </div>
              <span class="bl-key">${t('出现少 ≠ 损失小', 'Rare ≠ Low risk')}</span>
            </div>
          </div>
        </section>

        <section class="bl-block cs3-card-bad">
          <span class="bl-tag cs3-tag-bad">${t('分开汇报 · 边界覆盖 ≠ 线上通过率', 'Coverage and live performance')}</span>
          <div class="bl-body">
            <div class="cs3-stat-card">
              <div class="cs3-big-row">
                <span class="bl-key">${t('实际测试集难例加权占比', 'High-risk share of the suite')}</span>
                <span class="cs3-big-num" style="color:var(--pm-color-danger)">70%</span>
              </div>
              <div class="bl-track">
                <span class="bl-fill bl-fill--ink s3-bar-0" style="width:30%"></span>
                <span class="bl-fill bl-fill--hatch s3-bar-1" style="left:30%;width:70%"></span>
              </div>
              <div style="display:flex;justify-content:space-between;font-family:var(--pm-font-mono),ui-monospace,monospace;font-size:1.06cqi;color:var(--pm-color-muted)">
                <span>${t('常规基线 30%', 'Routine 30%')}</span>
                <span style="color:var(--pm-color-danger);font-weight:700">${t('高风险边界 70%', 'High risk 70%')}</span>
              </div>
            </div>

            <div class="bl-matrix s3-mat">
              <div class="bl-mrow bl-mrow--head cs3-dual-row">
                <span>${t('汇报口径', 'Metric')}</span><span>${t('回答的核心问题', 'Question')}</span>
              </div>
              <div class="bl-mrow bl-mrow--ok cs3-dual-row">
                <span class="bl-key" style="color:var(--pm-color-ok)">${t('边界覆盖情况', 'Coverage')}</span>
                <span style="font-weight:700">${t('高风险边界测全了没有、极端情形会不会出错', 'Did we test the risky cases? Did any fail?')}</span>
              </div>
              <div class="bl-mrow bl-mrow--bad cs3-dual-row">
                <span class="bl-key" style="color:var(--pm-color-danger)">${t('线上真实失效率', 'Failure rate')}</span>
                <span style="font-weight:700">${t('按生产流量抽样，给出带置信区间的预估', 'Estimate from traffic with a confidence interval.')}</span>
              </div>
              <div class="bl-mrow bl-mrow--ok cs3-dual-row">
                <span class="bl-key">${t('误差边界', 'Uncertainty')}</span>
                <span style="font-weight:600;color:var(--pm-color-muted)">${t('置信区间只管抽样波动，漏建维度与 Verifier 偏差另查', 'Intervals cover sampling. Audit gaps and bias separately.')}</span>
              </div>
            </div>

            <div class="bl-verdict bl-verdict--bad s3-v">
              <span>${t('✗ 不能拿难例集通过率冒充线上表现', '✗ Hard cases alone can’t predict production results')}</span>
              <code>SEPARATE</code>
            </div>
          </div>
        </section>
      </div>
    `,
  })

  const one = (sel: string) => root.querySelector<HTMLElement>(sel)!
  const q = (sel: string) => Array.from(root.querySelectorAll<HTMLElement>(sel))

  // Deterministic initial state for tabs & slides
  for (let i = 0; i < 4; i++) {
    gsap.set(one(`.bl-tab-${i}`), TAB_OFF)
    gsap.set(one(`.cs3-s${i}`), { autoAlpha: 0 })
  }
  gsap.set(q('.s0-f0, .s0-f1, .s0-f2, .s0-f3, .s0-f4, .s0-f5, .s0-p0, .s0-sep, .s0-p1, .s0-rule'), { autoAlpha: 0 })
  gsap.set(q('.s1-c'), { autoAlpha: 0, scale: 0.94 })
  gsap.set(q('.s1-ru0, .s1-ru1, .s1-ru2, .s1-cut-c1, .s1-funnel, .s1-v'), { autoAlpha: 0 })
  gsap.set(one('.s2-bar-on'), { scaleX: 0 })
  gsap.set(q('.s2-strats, .s2-v'), { autoAlpha: 0 })
  gsap.set(q('.s3-bar-0, .s3-bar-1'), { scaleX: 0 })
  gsap.set(q('.s3-mat, .s3-v'), { autoAlpha: 0 })

  const tl = gsap.timeline()

  // ==================== Step 0: Slide 1 (Options + Preference Equivalence) ====================
  tl.to(one('.bl-tab-0'), { ...TAB_ACTIVE, duration: 0.22 }, T('pref-collapse', 0.05))
  tl.to(one('.cs3-s0'), { autoAlpha: 1, duration: 0.25 }, T('pref-collapse', 0.05))
  tl.fromTo(
    q('.s0-f0, .s0-f1, .s0-f2, .s0-f3, .s0-f4, .s0-f5'),
    { autoAlpha: 0, x: -6 },
    { autoAlpha: 1, x: 0, duration: 0.24, stagger: 0.11, ease: 'power2.out', immediateRender: false },
    T('pref-collapse', 0.28),
  )
  tl.fromTo(one('.s0-p0'), { autoAlpha: 0, y: 6 }, { autoAlpha: 1, y: 0, duration: 0.3, ease: 'power2.out', immediateRender: false }, T('pref-collapse', 1.05))
  tl.fromTo(one('.s0-sep'), { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.22, immediateRender: false }, T('pref-collapse', 1.42))
  tl.fromTo(one('.s0-p1'), { autoAlpha: 0, y: 6 }, { autoAlpha: 1, y: 0, duration: 0.3, ease: 'power2.out', immediateRender: false }, T('pref-collapse', 1.66))
  tl.fromTo(one('.s0-rule'), { autoAlpha: 0, y: 4 }, { autoAlpha: 1, y: 0, duration: 0.26, immediateRender: false }, T('pref-collapse', 2.02))

  // ==================== Step 1: Slide 2 (Cartesian Expansion + Constraint Pruning) ====================
  tl.to(one('.bl-tab-0'), { ...TAB_DONE, duration: 0.22 }, T('modeling-grid', 0.05))
  tl.to(one('.bl-tab-1'), { ...TAB_ACTIVE, duration: 0.22 }, T('modeling-grid', 0.05))
  tl.to(one('.cs3-s0'), { autoAlpha: 0, duration: 0.2 }, T('modeling-grid', 0.05))
  tl.to(one('.cs3-s1'), { autoAlpha: 1, duration: 0.26 }, T('modeling-grid', 0.18))
  tl.to(q('.s1-c'), { autoAlpha: 1, scale: 1, duration: 0.22, stagger: 0.035, ease: 'power2.out' }, T('modeling-grid', 0.36))
  // Prune C1 on the 4x4 cross-section, then show C2/C3 as full-space rules
  tl.fromTo(one('.s1-ru0'), { autoAlpha: 0, x: -6 }, { autoAlpha: 1, x: 0, duration: 0.26, immediateRender: false }, T('modeling-grid', 1.05))
  tl.to(q('.s1-cut-c1'), { autoAlpha: 1, duration: 0.3, stagger: 0.08 }, T('modeling-grid', 1.25))
  tl.fromTo(one('.s1-ru1'), { autoAlpha: 0, x: -6 }, { autoAlpha: 1, x: 0, duration: 0.26, immediateRender: false }, T('modeling-grid', 1.72))
  tl.fromTo(one('.s1-ru2'), { autoAlpha: 0, x: -6 }, { autoAlpha: 1, x: 0, duration: 0.26, immediateRender: false }, T('modeling-grid', 2.08))
  // Highlight surviving reachable cells (5 ok + 7 warn) & reveal funnel summary
  tl.to(q('.s1-dead'), { opacity: 0.42, duration: 0.3 }, T('modeling-grid', 2.58))
  tl.to(q('.s1-keep-ok'), { backgroundColor: 'var(--pm-color-ok-soft)', borderColor: 'var(--pm-color-ok)', color: 'var(--pm-color-ok)', duration: 0.28 }, T('modeling-grid', 2.6))
  tl.to(q('.s1-keep-rk'), { backgroundColor: 'var(--pm-color-warn-soft)', borderColor: 'var(--pm-color-warn)', color: 'var(--pm-color-warn)', duration: 0.28 }, T('modeling-grid', 2.7))
  tl.fromTo(one('.s1-funnel'), { autoAlpha: 0, y: 6 }, { autoAlpha: 1, y: 0, duration: 0.3, immediateRender: false }, T('modeling-grid', 2.85))
  tl.fromTo(one('.s1-v'), { autoAlpha: 0, y: 5 }, { autoAlpha: 1, y: 0, duration: 0.3, immediateRender: false }, T('modeling-grid', 3.1))

  // ==================== Step 2: Slide 3 (Online Distribution P_online) ====================
  tl.to(one('.bl-tab-1'), { ...TAB_DONE, duration: 0.22 }, T('online-dist', 0.05))
  tl.to(one('.bl-tab-2'), { ...TAB_ACTIVE, duration: 0.22 }, T('online-dist', 0.05))
  tl.to(one('.cs3-s1'), { autoAlpha: 0, duration: 0.2 }, T('online-dist', 0.05))
  tl.to(one('.cs3-s2'), { autoAlpha: 1, duration: 0.26 }, T('online-dist', 0.18))
  tl.to(q('.s2-hot'), {
    backgroundColor: 'var(--pm-color-ok-soft)',
    borderColor: 'var(--pm-color-ok)',
    color: 'var(--pm-color-ok)',
    borderWidth: '2px',
    duration: 0.32,
    stagger: 0.08,
  }, T('online-dist', 0.42))
  tl.to(q('.s2-cold'), { opacity: 0.62, duration: 0.3 }, T('online-dist', 0.52))
  tl.to(one('.s2-bar-on'), { scaleX: 1, duration: 0.62, ease: 'power2.out' }, T('online-dist', 0.72))
  tl.fromTo(one('.s2-strats'), { autoAlpha: 0, y: 6 }, { autoAlpha: 1, y: 0, duration: 0.34, immediateRender: false }, T('online-dist', 1.25))
  tl.fromTo(one('.s2-v'), { autoAlpha: 0, y: 5 }, { autoAlpha: 1, y: 0, duration: 0.32, immediateRender: false }, T('online-dist', 1.65))

  // ==================== Step 3: Slide 4 (Risk-Weighted Test Set + Dual Reporting) ====================
  tl.to(one('.bl-tab-2'), { ...TAB_DONE, duration: 0.22 }, T('test-boundary', 0.05))
  tl.to(one('.bl-tab-3'), { ...TAB_ACTIVE, duration: 0.22 }, T('test-boundary', 0.05))
  tl.to(one('.cs3-s2'), { autoAlpha: 0, duration: 0.2 }, T('test-boundary', 0.05))
  tl.to(one('.cs3-s3'), { autoAlpha: 1, duration: 0.26 }, T('test-boundary', 0.18))
  tl.to(q('.s3-base'), { opacity: 0.65, duration: 0.28 }, T('test-boundary', 0.38))
  tl.to(q('.s3-risk'), {
    backgroundColor: 'var(--pm-color-danger-soft)',
    borderColor: 'var(--pm-color-danger)',
    color: 'var(--pm-color-danger)',
    borderWidth: '2px',
    duration: 0.3,
    stagger: 0.06,
  }, T('test-boundary', 0.44))
  tl.to(one('.s3-bar-0'), { scaleX: 1, duration: 0.36, ease: 'power2.out' }, T('test-boundary', 0.85))
  tl.to(one('.s3-bar-1'), { scaleX: 1, duration: 0.56, ease: 'power2.out' }, T('test-boundary', 1.15))
  tl.fromTo(one('.s3-mat'), { autoAlpha: 0, y: 6 }, { autoAlpha: 1, y: 0, duration: 0.34, immediateRender: false }, T('test-boundary', 1.65))
  tl.fromTo(one('.s3-v'), { autoAlpha: 0, y: 5 }, { autoAlpha: 1, y: 0, duration: 0.32, immediateRender: false }, T('test-boundary', 2.05))

  return tl
})

export default createScene('zh')

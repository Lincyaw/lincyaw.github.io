// Shared pixel-editorial step-through kit aligned with lincyaw.github.io/blog
// (stepper.css + specguard-demo.css + scenario-check-demo.css + goal-loop-demo.css).
// Sized for dense editorial legibility across both 1280px slides and 720px reading columns.
// All colors strictly use Presmium design tokens (--pm-color-*), supporting light & dark modes.
// Every selector is scoped by `scope` so multiple scenes coexist cleanly on the reading page.

export interface BlogShellOptions {
  scope: string
  ariaLabel: string
  title: string
  subtitle: string
  tabs: string[]
  boardClass?: string
  boardHtml: string
  extraCss?: string
}

export function blogBaseCss(scope: string): string {
  const S = `.${scope}`
  return `
  ${S} {
    container: bl / inline-size;
    width: 100%;
    height: 100%;
    box-sizing: border-box;
    padding: 0.45cqi 0.8cqi 0.85cqi 0.45cqi;
    display: flex;
    align-items: stretch;
    justify-content: stretch;
    background: var(--pm-color-bg);
    color: var(--pm-color-ink);
    line-height: 1.24;
    font-family: var(--pm-font-sans), system-ui, -apple-system, 'PingFang SC', 'Noto Sans SC', sans-serif;
  }
  ${S} * { box-sizing: border-box; margin: 0; padding: 0; }

  ${S} .bl-shell {
    width: 100%;
    height: 100%;
    display: flex;
    flex-direction: column;
    gap: 0.72cqi;
    padding: 0.78cqi 0.92cqi 0.88cqi;
    background: var(--pm-color-surface);
    border: 2px solid var(--pm-color-ink);
    box-shadow: 4px 4px 0 var(--pm-color-ink);
  }

  /* ---- Top named step bar ---- */
  ${S} .bl-top {
    display: flex;
    align-items: stretch;
    gap: 0.65cqi;
    flex: 0 0 auto;
  }
  ${S} .bl-kicker {
    display: flex;
    flex-direction: column;
    justify-content: center;
    padding: 0.35cqi 0.85cqi;
    border: 1.5px solid var(--pm-color-ink);
    background: var(--pm-color-sunk);
    white-space: nowrap;
  }
  ${S} .bl-kicker__title {
    font-size: 1.48cqi;
    font-weight: 700;
    line-height: 1.18;
    color: var(--pm-color-ink);
  }
  ${S} .bl-kicker__sub {
    font-family: var(--pm-font-mono), ui-monospace, monospace;
    font-size: 1.04cqi;
    color: var(--pm-color-muted);
    line-height: 1.22;
  }
  ${S} .bl-steps {
    flex: 1;
    display: grid;
    grid-template-columns: repeat(4, minmax(0, 1fr));
    gap: 0.42cqi;
  }
  ${S} .bl-tab {
    display: flex;
    align-items: center;
    gap: 0.5cqi;
    padding: 0.55cqi 0.82cqi;
    border: 1px solid var(--pm-color-line-strong);
    border-top-width: 3px;
    background: var(--pm-color-surface);
    color: var(--pm-color-muted);
    font-size: 1.32cqi;
    font-weight: 600;
    line-height: 1.18;
    white-space: nowrap;
    overflow: hidden;
  }
  ${S} .bl-tab__n {
    font-family: var(--pm-font-mono), ui-monospace, monospace;
    font-size: 1.22cqi;
    font-weight: 700;
  }

  /* ---- Board & blocks ---- */
  ${S} .bl-board {
    flex: 1;
    min-height: 0;
    display: grid;
    gap: 0.78cqi;
  }
  ${S} .bl-block {
    position: relative;
    display: flex;
    flex-direction: column;
    padding: 2.95cqi 1.0cqi 0.82cqi;
    border: 1px dashed var(--pm-color-line-strong);
    background: var(--pm-color-surface);
    box-shadow: 0 0 0 transparent;
    overflow: hidden;
    min-width: 0;
    min-height: 0;
  }
  ${S} .bl-tag {
    position: absolute;
    top: -1px;
    left: -1px;
    padding: 0.28cqi 0.85cqi;
    background: var(--pm-color-line);
    color: var(--pm-color-ink);
    font-family: var(--pm-font-mono), ui-monospace, monospace;
    font-size: 1.22cqi;
    font-weight: 700;
    line-height: 1.32;
    white-space: nowrap;
  }
  ${S} .bl-body {
    flex: 1;
    display: flex;
    flex-direction: column;
    justify-content: space-between;
    gap: 0.62cqi;
    min-height: 0;
  }

  /* ---- Typography & chips ---- */
  ${S} .bl-key {
    font-family: var(--pm-font-mono), ui-monospace, monospace;
    font-size: 1.08cqi;
    font-weight: 700;
    letter-spacing: 0.03em;
    text-transform: uppercase;
    color: var(--pm-color-muted);
    white-space: nowrap;
  }
  ${S} .bl-val {
    font-size: 1.42cqi;
    font-weight: 600;
    color: var(--pm-color-ink);
  }
  ${S} .bl-mono {
    font-family: var(--pm-font-mono), ui-monospace, monospace;
  }
  ${S} .bl-sub {
    font-size: 1.12cqi;
    color: var(--pm-color-muted);
  }
  ${S} .bl-chips {
    display: flex;
    flex-wrap: wrap;
    gap: 0.42cqi;
  }
  ${S} .bl-chip {
    display: inline-flex;
    align-items: center;
    padding: 0.24cqi 0.65cqi;
    border: 1px solid var(--pm-color-ink);
    background: var(--pm-color-bg);
    font-family: var(--pm-font-mono), ui-monospace, monospace;
    font-size: 1.18cqi;
    font-weight: 600;
    color: var(--pm-color-ink);
    white-space: nowrap;
  }
  ${S} .bl-chip--ok {
    border-color: var(--pm-color-ok);
    background: var(--pm-color-ok-soft);
    color: var(--pm-color-ok);
  }
  ${S} .bl-chip--bad {
    border-color: var(--pm-color-danger);
    background: var(--pm-color-danger-soft);
    color: var(--pm-color-danger);
  }
  ${S} .bl-chip--warn {
    border-style: dashed;
    border-color: var(--pm-color-warn);
    background: var(--pm-color-warn-soft);
    color: var(--pm-color-warn);
  }
  ${S} .bl-chip--dash {
    border-style: dashed;
    border-color: var(--pm-color-muted);
    color: var(--pm-color-muted);
    background: var(--pm-color-surface);
  }

  /* ---- Badges & verdict bars ---- */
  ${S} .bl-badge {
    display: inline-block;
    padding: 0.24cqi 0.72cqi;
    font-family: var(--pm-font-mono), ui-monospace, monospace;
    font-size: 1.2cqi;
    font-weight: 700;
    border: 1.5px solid var(--pm-color-ok);
    background: var(--pm-color-bg);
    color: var(--pm-color-ok);
    white-space: nowrap;
  }
  ${S} .bl-badge--bad {
    border-color: var(--pm-color-danger);
    color: var(--pm-color-danger);
  }
  ${S} .bl-badge--warn {
    border-color: var(--pm-color-warn);
    color: var(--pm-color-warn);
  }

  ${S} .bl-verdict {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 0.7cqi;
    padding: 0.56cqi 0.85cqi;
    border: 2px solid var(--pm-color-ok);
    background: var(--pm-color-bg);
    color: var(--pm-color-ok);
    font-size: 1.28cqi;
    font-weight: 700;
    flex: 0 0 auto;
  }
  ${S} .bl-verdict--bad {
    border-color: var(--pm-color-danger);
    color: var(--pm-color-danger);
  }
  ${S} .bl-verdict code {
    font-family: var(--pm-font-mono), ui-monospace, monospace;
    font-size: 1.22cqi;
    color: inherit;
    background: transparent;
  }

  /* ---- CSS Grid Matrix (immune to .pm-document table CSS) ---- */
  ${S} .bl-matrix {
    width: 100%;
    flex: 1;
    display: flex;
    flex-direction: column;
    justify-content: space-between;
    border-top: 1.5px solid var(--pm-color-line-strong);
    min-height: 0;
  }
  ${S} .bl-mrow {
    flex: 1;
    display: grid;
    align-items: center;
    gap: 0.55cqi;
    padding: 0.45cqi 0.7cqi;
    border-bottom: 1px solid var(--pm-color-line-strong);
    font-size: 1.24cqi;
  }
  ${S} .bl-mrow--head {
    flex: 0 0 auto;
    padding-top: 0.34cqi;
    padding-bottom: 0.34cqi;
    font-family: var(--pm-font-mono), ui-monospace, monospace;
    font-size: 1.02cqi;
    font-weight: 700;
    text-transform: uppercase;
    color: var(--pm-color-muted);
    background: var(--pm-color-surface);
  }
  ${S} .bl-mrow--ok { background: var(--pm-color-bg); }
  ${S} .bl-mrow--bad { background: var(--pm-color-bg); }

  /* ---- Bars & 45-deg error hatch ---- */
  ${S} .bl-track {
    position: relative;
    height: 2.75cqi;
    border: 1.5px solid var(--pm-color-ink);
    background: var(--pm-color-bg);
    overflow: hidden;
  }
  ${S} .bl-fill {
    position: absolute;
    top: 0;
    bottom: 0;
    left: 0;
    transform-origin: left center;
  }
  ${S} .bl-fill--ok { background: var(--pm-color-ok); }
  ${S} .bl-fill--ink { background: var(--pm-color-muted); }
  ${S} .bl-fill--warn { background: var(--pm-color-warn); }
  ${S} .bl-fill--hatch {
    background: repeating-linear-gradient(
      135deg,
      var(--pm-color-danger) 0 4px,
      var(--pm-color-danger-soft) 4px 8px
    );
    border-left: 1.5px solid var(--pm-color-danger);
    border-right: 1.5px solid var(--pm-color-danger);
  }
  ${S} .bl-swatch {
    display: inline-block;
    width: 1.3cqi;
    height: 0.98cqi;
    border: 1px solid var(--pm-color-ink);
  }
  ${S} .bl-swatch--ok { background: var(--pm-color-ok); border-color: var(--pm-color-ok); }
  ${S} .bl-swatch--ink { background: var(--pm-color-muted); border-color: var(--pm-color-muted); }
  ${S} .bl-swatch--warn { background: var(--pm-color-warn); border-color: var(--pm-color-warn); }
  ${S} .bl-swatch--hatch {
    background: repeating-linear-gradient(
      135deg,
      var(--pm-color-danger) 0 3px,
      var(--pm-color-danger-soft) 3px 6px
    );
    border-color: var(--pm-color-danger);
  }

  /* ---- Code & diff boxes ---- */
  ${S} .bl-code {
    flex: 1;
    display: flex;
    flex-direction: column;
    justify-content: center;
    gap: 0.28cqi;
    padding: 0.65cqi 0.85cqi;
    border: 1px solid var(--pm-color-line-strong);
    background: var(--pm-color-bg);
    font-family: var(--pm-font-mono), ui-monospace, monospace;
    font-size: 1.16cqi;
    line-height: 1.38;
    color: var(--pm-color-ink);
    white-space: pre;
    overflow: hidden;
  }
  ${S} .bl-code-line { display: block; overflow: hidden; text-overflow: ellipsis; }
  ${S} .bl-code-line--ok { color: var(--pm-color-ok); font-weight: 700; }
  ${S} .bl-code-line--bad {
    background: var(--pm-color-danger-soft);
    color: var(--pm-color-danger);
    font-weight: 700;
    margin: 0 -0.85cqi;
    padding: 0.16cqi 0.85cqi;
    border-left: 3px solid var(--pm-color-danger);
  }
  ${S} .bl-code-line--muted { color: var(--pm-color-muted); }

  ${S} .bl-foot {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 0.7cqi;
    padding-top: 0.48cqi;
    border-top: 1px dashed var(--pm-color-line-strong);
    flex: 0 0 auto;
  }
  ${S} .bl-legend {
    display: flex;
    flex-wrap: wrap;
    gap: 1.0cqi;
    font-size: 1.12cqi;
    color: var(--pm-color-muted);
  }
  ${S} .bl-legend span { display: inline-flex; align-items: center; gap: 0.38cqi; }

  /* ---- Flow arrows (mirrors specguard-demo .sg-arrow) ---- */
  ${S} .bl-arrow {
    align-self: center;
    justify-self: center;
    width: 100%;
    height: 2.5px;
    color: var(--pm-color-line-strong);
    background: currentColor;
    position: relative;
  }
  ${S} .bl-arrow::after {
    content: '';
    position: absolute;
    right: 0;
    top: -5.5px;
    border: 6.5px solid transparent;
    border-left: 9px solid currentColor;
    border-right: 0;
  }
`
}

export function blogShellHtml(opts: BlogShellOptions): string {
  const tabsHtml = opts.tabs
    .map((label, i) => `<div class="bl-tab bl-tab-${i}"><span class="bl-tab__n">${i + 1}</span><span>${label}</span></div>`)
    .join('')
  return `<style>${blogBaseCss(opts.scope)}${opts.extraCss ?? ''}</style>
  <div class="${opts.scope}" role="img" aria-label="${opts.ariaLabel}">
    <div class="bl-shell">
      <div class="bl-top">
        <div class="bl-kicker">
          <span class="bl-kicker__title">${opts.title}</span>
          <span class="bl-kicker__sub">${opts.subtitle}</span>
        </div>
        <div class="bl-steps">${tabsHtml}</div>
      </div>
      <div class="bl-board ${opts.boardClass ?? ''}">${opts.boardHtml}</div>
    </div>
  </div>`
}

export const TAB_OFF = {
  backgroundColor: 'var(--pm-color-surface)',
  color: 'var(--pm-color-muted)',
  borderLeftColor: 'var(--pm-color-line-strong)',
  borderRightColor: 'var(--pm-color-line-strong)',
  borderBottomColor: 'var(--pm-color-line-strong)',
  borderTopColor: 'var(--pm-color-line-strong)',
}

export const TAB_ACTIVE = {
  backgroundColor: 'var(--pm-color-ink)',
  color: 'var(--pm-color-bg)',
  borderLeftColor: 'var(--pm-color-ink)',
  borderRightColor: 'var(--pm-color-ink)',
  borderBottomColor: 'var(--pm-color-ink)',
  borderTopColor: 'var(--pm-color-accent)',
}

export const TAB_DONE = {
  backgroundColor: 'var(--pm-color-surface)',
  color: 'var(--pm-color-ink)',
  borderLeftColor: 'var(--pm-color-line-strong)',
  borderRightColor: 'var(--pm-color-line-strong)',
  borderBottomColor: 'var(--pm-color-line-strong)',
  borderTopColor: 'var(--pm-color-ok)',
}

export const BLK_OFF = {
  opacity: 0.28,
  borderStyle: 'dashed',
  borderWidth: '1px',
  borderColor: 'var(--pm-color-line-strong)',
  backgroundColor: 'var(--pm-color-surface)',
  boxShadow: '0 0 0 transparent',
}

export const BLK_FOCUS_OK = {
  opacity: 1,
  borderStyle: 'solid',
  borderWidth: '2px',
  borderColor: 'var(--pm-color-ok)',
  backgroundColor: 'var(--pm-color-ok-soft)',
  boxShadow: '4px 4px 0 var(--pm-color-ok)',
}

export const BLK_FOCUS_BAD = {
  opacity: 1,
  borderStyle: 'solid',
  borderWidth: '2px',
  borderColor: 'var(--pm-color-danger)',
  backgroundColor: 'var(--pm-color-danger-soft)',
  boxShadow: '4px 4px 0 var(--pm-color-danger)',
}

export const BLK_PAST = {
  opacity: 0.78,
  borderStyle: 'solid',
  borderWidth: '1px',
  borderColor: 'var(--pm-color-line-strong)',
  backgroundColor: 'var(--pm-color-surface)',
  boxShadow: '0 0 0 transparent',
}

export const TAG_PLAIN = { backgroundColor: 'var(--pm-color-line)', color: 'var(--pm-color-ink)' }
export const TAG_OK = { backgroundColor: 'var(--pm-color-ok)', color: 'var(--pm-color-bg)' }
export const TAG_BAD = { backgroundColor: 'var(--pm-color-danger)', color: 'var(--pm-color-bg)' }

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function initStepper(root: HTMLElement, gsap: any, tabCount: number, blockCount = tabCount) {
  const one = (sel: string) => root.querySelector<HTMLElement>(sel)!
  for (let i = 0; i < tabCount; i++) {
    gsap.set(one(`.bl-tab-${i}`), TAB_OFF)
  }
  for (let i = 0; i < blockCount; i++) {
    gsap.set(one(`.bl-b${i}`), BLK_OFF)
    gsap.set(one(`.bl-tag-${i}`), TAG_PLAIN)
    // Show subtle structural blueprint for unreached blocks instead of empty white voids;
    // dynamic results (bars, deltas, verdicts) remain hidden until their own step activates.
    gsap.set(one(`.bl-body-${i}`), { autoAlpha: 0.72 })
  }
}

export function stepTransition(
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  tl: any,
  root: HTMLElement,
  atTime: number,
  stepIdx: number,
  opts: {
    prevTab?: number
    prevBlocks?: number[]
    activeBlocks: number[]
    tone?: 'ok' | 'bad'
  },
) {
  const one = (sel: string) => root.querySelector<HTMLElement>(sel)!
  const focusStyle = opts.tone === 'bad' ? BLK_FOCUS_BAD : BLK_FOCUS_OK
  const tagStyle = opts.tone === 'bad' ? TAG_BAD : TAG_OK

  if (opts.prevTab !== undefined) {
    tl.to(one(`.bl-tab-${opts.prevTab}`), { ...TAB_DONE, duration: 0.25 }, atTime)
  }
  tl.to(one(`.bl-tab-${stepIdx}`), { ...TAB_ACTIVE, duration: 0.25 }, atTime)

  for (const b of opts.prevBlocks ?? []) {
    tl.to(one(`.bl-b${b}`), { ...BLK_PAST, duration: 0.28 }, atTime + 0.04)
    tl.to(one(`.bl-tag-${b}`), { ...TAG_PLAIN, duration: 0.22 }, atTime + 0.04)
  }
  for (const b of opts.activeBlocks) {
    tl.to(one(`.bl-b${b}`), { ...focusStyle, duration: 0.34, ease: 'power2.out' }, atTime + 0.08)
    tl.to(one(`.bl-tag-${b}`), { ...tagStyle, duration: 0.24 }, atTime + 0.08)
    tl.to(one(`.bl-body-${b}`), { autoAlpha: 1, duration: 0.24 }, atTime + 0.14)
  }
}

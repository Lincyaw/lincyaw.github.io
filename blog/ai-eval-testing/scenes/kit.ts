// Shared SVG/GSAP helpers and crisp 24-unit stroke icons for the AI Evaluation Presmium document.
// All colors come strictly from Presmium design tokens (--pm-color-*) and color().
// Never emit fixed SVG ids or url(#...) so multiple scenes coexist cleanly on the reading page.

export type Attrs = Record<string, string | number | undefined>

export const attrs = (a: Attrs = {}) =>
  Object.entries(a)
    .filter(([, v]) => v !== undefined)
    .map(([k, v]) => `${k}="${v}"`)
    .join(' ')

export const textWidth = (t: string, size: number) =>
  Array.from(t).reduce((w, c) => w + (/[\u2e80-\u9fff\uff00-\uffef]/.test(c) ? 1 : 0.58), 0) * size

/** Polygon arrowhead (no SVG marker id), tip at (x, y), pointing along deg (0 = right, 90 = down). */
export const arrowHead = (x: number, y: number, deg: number, cls = 'ev-head', a: Attrs = {}) =>
  `<polygon class="${cls}" points="0,0 -11,-5.5 -11,5.5" transform="translate(${x} ${y}) rotate(${deg})" ${attrs(a)}/>`

/** Rounded pill badge centered on (cx, cy). */
export function pill(cx: number, cy: number, text: string, cls = '', a: Attrs = {}, size = 17, h = 34) {
  const w = Math.max(88, Math.ceil(textWidth(text, size) + 28))
  return `<g class="ev-pill ${cls}" ${attrs(a)}>
    <rect x="${cx - w / 2}" y="${cy - h / 2}" width="${w}" height="${h}" rx="${h / 2}"/>
    <text x="${cx}" y="${cy + 1}" font-size="${size}">${text}</text>
  </g>`
}

/** Check circle icon centered at (cx, cy). */
export const checkIcon = (cx: number, cy: number, r = 18, cls = 'ev-ok-ic', a: Attrs = {}) =>
  `<g class="${cls}" ${attrs(a)}>
    <circle cx="${cx}" cy="${cy}" r="${r}"/>
    <path d="M ${cx - r * 0.44} ${cy + r * 0.04} l ${r * 0.32} ${r * 0.32} l ${r * 0.58} ${-r * 0.62}"/>
  </g>`

/** Cross circle icon centered at (cx, cy). */
export const crossIcon = (cx: number, cy: number, r = 18, cls = 'ev-bad-ic', a: Attrs = {}) =>
  `<g class="${cls}" ${attrs(a)}>
    <circle cx="${cx}" cy="${cy}" r="${r}"/>
    <path d="M ${cx - r * 0.36} ${cy - r * 0.36} l ${r * 0.72} ${r * 0.72} M ${cx + r * 0.36} ${cy - r * 0.36} l ${-r * 0.72} ${r * 0.72}"/>
  </g>`

export type IconName =
  | 'user' | 'clock' | 'moon' | 'sun' | 'calendar' | 'calendarOff'
  | 'lock' | 'unlock' | 'mail' | 'draft' | 'chat' | 'ban'
  | 'model' | 'agent' | 'legacy' | 'tool' | 'file' | 'scale'
  | 'code' | 'test' | 'alert' | 'globe' | 'target' | 'split'

const ICON_PATHS: Record<IconName, string> = {
  user: '<circle cx="12" cy="8" r="3.8"/><path d="M4.5 20.5c.8-4.2 3.8-6.4 7.5-6.4s6.7 2.2 7.5 6.4"/>',
  clock: '<circle cx="12" cy="12" r="8.5"/><path d="M12 7v5.2l3.4 2"/>',
  moon: '<path d="M19.5 14.5A7.5 7.5 0 0 1 9.5 4.5a7.5 7.5 0 1 0 10 10Z"/>',
  sun: '<circle cx="12" cy="12" r="4"/><path d="M12 3v2M12 19v2M3 12h2M19 12h2M5.6 5.6l1.5 1.5M16.9 16.9l1.5 1.5M18.4 5.6l-1.5 1.5M7.1 16.9l-1.5 1.5"/>',
  calendar: '<rect x="3.5" y="5" width="17" height="15.5" rx="2.4"/><path d="M8 3v4M16 3v4M3.5 9.8h17"/><rect x="7.5" y="13" width="3" height="2.6" rx=".6"/><rect x="13.5" y="13" width="3" height="2.6" rx=".6"/>',
  calendarOff: '<rect x="3.5" y="5" width="17" height="15.5" rx="2.4"/><path d="M8 3v4M16 3v4M3.5 9.8h17M4 20 20 4"/>',
  lock: '<rect x="5" y="10.5" width="14" height="10" rx="2.4"/><path d="M8.5 10.5V7.5a3.5 3.5 0 0 1 7 0v3"/><circle cx="12" cy="15.5" r="1.2" fill="currentColor" stroke="none"/>',
  unlock: '<rect x="5" y="10.5" width="14" height="10" rx="2.4"/><path d="M8.5 10.5V7.5a3.5 3.5 0 0 1 6.6-1.6"/><circle cx="12" cy="15.5" r="1.2" fill="currentColor" stroke="none"/>',
  mail: '<rect x="3.5" y="5.5" width="17" height="13" rx="2.2"/><path d="m4.5 7 7.5 5.8L19.5 7"/>',
  draft: '<path d="M6 3.5h8.5l4 4V20.5H6Z"/><path d="M14.5 3.5v4h4M8.8 12h6.4M8.8 15.8h4.2"/>',
  chat: '<path d="M4 5.5h16a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H9.5L5 21v-3.5H4a2 2 0 0 1-2-2v-8a2 2 0 0 1 2-2Z"/><path d="M7.5 10.2h9M7.5 13.6h5.5"/>',
  ban: '<circle cx="12" cy="12" r="8.5"/><path d="M6 6 18 18"/>',
  model: '<path d="M12 3.5 20.5 8 12 12.5 3.5 8Z"/><path d="M3.5 12 12 16.5 20.5 12"/><path d="M3.5 16 12 20.5 20.5 16"/>',
  agent: '<rect x="4.5" y="7.5" width="15" height="11.5" rx="3"/><path d="M12 7.5V4.2"/><circle cx="12" cy="3.6" r="1"/><circle cx="9.2" cy="12.8" r="1.2" fill="currentColor" stroke="none"/><circle cx="14.8" cy="12.8" r="1.2" fill="currentColor" stroke="none"/><path d="M9.5 16h5"/>',
  legacy: '<path d="M3 20h18"/><rect x="5" y="11" width="4" height="9" rx="1"/><rect x="10.5" y="7" width="4" height="13" rx="1"/><rect x="16" y="13" width="3.5" height="7" rx="1"/>',
  tool: '<path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.4-3.4a6 6 0 0 1-7.9 7.9l-6.6 6.6a2.1 2.1 0 0 1-3-3l6.6-6.6a6 6 0 0 1 7.9-7.9l-3.4 3.4Z"/>',
  file: '<path d="M6 3.5h8.5l4 4V20.5H6Z"/><path d="M14.5 3.5v4h4M8.5 11.5h7M8.5 14.8h7M8.5 18h4.5"/>',
  scale: '<path d="M12 4v16M7 20h10M5 8h14"/><path d="m5 8-2.5 5.5h5L5 8ZM19 8l-2.5 5.5h5L19 8Z"/>',
  code: '<path d="m8 7-5 5 5 5M16 7l5 5-5 5M13.5 5l-3 14"/>',
  test: '<path d="m4 6.5 1.6 1.6L8.5 5M4 12.5l1.6 1.6 2.9-3.1M4 18.5l1.6 1.6 2.9-3.1M11.5 7h8.5M11.5 13h8.5M11.5 19h8.5"/>',
  alert: '<path d="M12 3.8 21 19.5H3Z"/><path d="M12 9.5v4.5"/><circle cx="12" cy="16.8" r="1" fill="currentColor" stroke="none"/>',
  globe: '<circle cx="12" cy="12" r="8.5"/><path d="M3.5 12h17M12 3.5c2.8 2.6 2.8 14.4 0 17M12 3.5c-2.8 2.6-2.8 14.4 0 17"/>',
  target: '<circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="4.6"/><circle cx="12" cy="12" r="1.4" fill="currentColor" stroke="none"/>',
  split: '<path d="M12 4v6l-5 4v6M12 10l5 4v6"/><path d="m4.5 17.5 2.5 2.5 2.5-2.5M14.5 17.5 17 20l2.5-2.5"/>',
}

/** Crisp 24-unit stroke icon centered at (cx, cy). Color inherits from CSS `color`. */
export function icon(name: IconName, cx: number, cy: number, size: number, cls = '', a: Attrs = {}) {
  const s = size / 24
  return `<g class="ev-ic ${cls}" ${attrs(a)} transform="translate(${cx - size / 2} ${cy - size / 2}) scale(${s})">${ICON_PATHS[name]}</g>`
}

/** Step-relative clock helper: converts nominal seconds within a named state into GSAP timeline seconds. */
export function makeClock(
  states: readonly string[],
  nominalMs: Record<string, number>,
  at: (k: number) => number,
  durations: number[],
) {
  return (state: string, sec: number) => {
    const k = states.indexOf(state)
    const dur = durations[k] ?? nominalMs[state]
    return at(k) / 1000 + sec * (dur / nominalMs[state])
  }
}

export const BASE_CSS = `
  .ev-svg {
    width: 100%;
    height: 100%;
    display: block;
    overflow: visible;
    font-family: var(--pm-font-sans), 'Noto Sans CJK SC', 'PingFang SC', 'Hiragino Sans GB', sans-serif;
  }
  .ev-svg text {
    dominant-baseline: middle;
    text-anchor: middle;
    fill: var(--pm-color-ink);
  }
  .ev-svg .ev-left { text-anchor: start; }
  .ev-svg .ev-right { text-anchor: end; }
  .ev-svg .ev-mono {
    font-family: var(--pm-font-mono), ui-monospace, SFMono-Regular, monospace;
  }
  .ev-svg .ev-title {
    font-size: 30px;
    font-weight: 700;
    fill: var(--pm-color-ink);
    text-anchor: start;
  }
  .ev-card {
    fill: var(--pm-color-surface);
    stroke: var(--pm-color-line-strong);
    stroke-width: 1.8;
  }
  .ev-ic {
    fill: none;
    stroke: currentColor;
    stroke-width: 1.8;
    stroke-linecap: round;
    stroke-linejoin: round;
    color: var(--pm-color-ink);
  }
  .ev-ic--ok { color: var(--pm-color-ok); }
  .ev-ic--warn { color: var(--pm-color-warn); }
  .ev-ic--danger { color: var(--pm-color-danger); }
  .ev-ic--muted { color: var(--pm-color-muted); }
  .ev-ic--accent { color: var(--pm-color-accent); }
  .ev-ic--cat1 { color: var(--pm-color-category-1); }
  .ev-ic--cat2 { color: var(--pm-color-category-2); }
  .ev-ic--cat4 { color: var(--pm-color-category-4); }

  .ev-head { fill: var(--pm-color-muted); }
  .ev-head--ok { fill: var(--pm-color-ok); }
  .ev-head--danger { fill: var(--pm-color-danger); }
  .ev-head--cat1 { fill: var(--pm-color-category-1); }
  .ev-head--cat4 { fill: var(--pm-color-category-4); }

  .ev-pill rect {
    fill: var(--pm-color-surface);
    stroke: var(--pm-color-line-strong);
    stroke-width: 1.5;
  }
  .ev-pill text { font-weight: 600; fill: var(--pm-color-ink); }
  .ev-pill--ok rect { fill: var(--pm-color-ok-soft); stroke: var(--pm-color-ok); }
  .ev-pill--ok text { fill: var(--pm-color-ok); }
  .ev-pill--danger rect { fill: var(--pm-color-danger-soft); stroke: var(--pm-color-danger); }
  .ev-pill--danger text { fill: var(--pm-color-danger); }
  .ev-pill--warn rect { fill: var(--pm-color-warn-soft); stroke: var(--pm-color-warn); }
  .ev-pill--warn text { fill: var(--pm-color-warn); }
  .ev-pill--accent rect { fill: var(--pm-color-accent-soft); stroke: var(--pm-color-accent); }
  .ev-pill--accent text { fill: var(--pm-color-accent); }
  .ev-pill--cat1 rect { fill: var(--pm-color-category-1-soft); stroke: var(--pm-color-category-1); }
  .ev-pill--cat1 text { fill: var(--pm-color-ink); }
  .ev-pill--cat4 rect { fill: var(--pm-color-category-4-soft); stroke: var(--pm-color-category-4); }
  .ev-pill--cat4 text { fill: var(--pm-color-ink); }

  .ev-ok-ic circle { fill: var(--pm-color-ok-soft); stroke: var(--pm-color-ok); stroke-width: 2; }
  .ev-ok-ic path { fill: none; stroke: var(--pm-color-ok); stroke-width: 2.8; stroke-linecap: round; stroke-linejoin: round; }
  .ev-bad-ic circle { fill: var(--pm-color-danger-soft); stroke: var(--pm-color-danger); stroke-width: 2; }
  .ev-bad-ic path { fill: none; stroke: var(--pm-color-danger); stroke-width: 2.8; stroke-linecap: round; }
`

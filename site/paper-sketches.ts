// Small ink drawings for the map readout and the publication list. All coordinates
// are local to the same 296 × 162 margin, including the handwritten captions.
const label = (x: number, y: number, text: string, tilt = 0) =>
  `<text x="${x}" y="${y}" transform="rotate(${tilt} ${x} ${y})">${text}</text>`

const node = (x: number, y: number, name: string) => `<g transform="translate(${x} ${y})">
  <path class="wash" d="M1-17C12-17 18-10 17 1S8 18-2 17-18 10-17-2-8-17 3-17"/>
  <path d="M-13-11Q-6-20 6-16"/>
  ${label(0, 7, name)}
</g>`

const arrow = (x: number, y: number, angle = 0) => `<path transform="translate(${x} ${y}) rotate(${angle})" d="M0 0Q18-1 35 0M29-4L36 0 29 4"/>`

const table = (x: number, tilt: number) => `<g transform="translate(${x} 68) rotate(${tilt})">
  <path class="wash" d="M0 0Q34-1 76 0V12H0Z"/>
  <path d="M0 1Q44-1 76 0L77 52Q38 51 0 53Q1 25 0-1M1 25Q34 26 76 25M0 39L76 38M28 0 28 51"/>
  <path d="M8 19H19M37 19L64 18M7 32H19M36 32H54"/>
</g>`

const drawings: Record<string, string> = {
  specguardbench: `
    <path stroke-dasharray="6 6" d="M115 18C230 6 284 33 282 69S218 124 117 120S-30 29 115 18Z"/>
    ${label(190, 41, 'Spec', -4)}
    <path class="wash" d="M98 35C180 31 176 105 101 104S17 38 98 35Z"/>
    ${label(99, 64, 'Check', -3)}
    <path d="M89 81L96 88 111 72M204 62L221 79M220 61L204 79"/>
    <path d="M219 52C194 44 184 78 203 88S247 65 217 52L212 52"/>
    <path d="M177 142Q221 141 216 94L211 103M216 94L223 103"/>
    ${label(122, 149, 'Still valid!', -4)}`,

  openrca2: `
    ${label(33, 38, 'Actual', -3)}${label(32, 102, 'Agent', -3)}
    ${node(93, 31, 'A')}${arrow(116, 31)}${node(176, 30, 'B')}${arrow(199, 30)}${node(259, 31, 'C')}
    ${node(93, 95, 'A')}${node(259, 95, 'C')}
    <path stroke-dasharray="4 5" d="M177 77C195 76 202 111 177 113S152 79 177 77ZM116 95Q138 96 152 95M200 95Q216 94 235 95"/>
    ${label(176, 103, '?')}
    <path d="M229 91L236 95 229 99M149 140Q171 139 174 119L167 126M174 119L177 128"/>
    ${label(87, 148, 'missing step', -4)}`,

  graphweave: `
    ${label(50, 39, 'Query A', -3)}${label(50, 124, 'Query B', 2)}
    <path d="M92 34Q126 36 142 68L132 64M142 68L143 57M92 115Q123 114 142 85L131 89M142 85L143 96"/>
    <path class="wash" d="M152 55L270 53 269 97 151 99Z"/>
    ${label(210, 83, 'Same plan', -2)}
    <path d="M171 111Q214 106 256 109M186 114L231 111"/>`,

  'rca-trajectories': `
    ${label(43, 35, 'Start', -4)}${label(143, 35, 'Cause', -2)}
    ${node(42, 70, 'A')}${node(143, 70, 'B')}${node(249, 105, 'C')}
    <path d="M66 66Q96 48 120 65L111 65M120 65L116 57"/>
    <path stroke-dasharray="4 5" d="M165 67Q207 59 228 95"/>
    <path d="M218 91L228 95 227 85M238 95L261 116M261 95L237 116"/>
    ${label(146, 145, 'walked past it', -3)}
    <path d="M194 119Q204 107 199 79L194 87M199 79L205 86"/>`,

  gleaner: `
    ${label(36, 40, 'Trace', -3)}${label(36, 101, 'Logs', -3)}
    <path class="wash" d="M78 22L176 20 175 31 78 33ZM116 40L269 39 268 50 116 52Z"/>
    <path d="M79 81L215 80M79 93L143 92M79 105L188 104M198 105H272"/>
    ${label(184, 98, 'error', -4)}
    <path d="M205 74C156 59 131 109 180 114S244 73 202 73M127 139Q157 138 169 119L160 121M169 119L169 129"/>
    ${label(72, 146, 'keep this', -4)}`,

  fse26: `
    ${label(66, 34, 'Cause', -4)}${label(230, 35, 'Symptom', 2)}
    ${node(65, 69, 'A')}${arrow(88, 69)}${node(148, 69, 'B')}${arrow(171, 69)}${node(231, 69, 'C')}
    <path d="M257 57L269 50M259 68L277 67M257 79L271 86M203 103Q144 157 76 97L82 111M76 97L91 100"/>
    ${label(146, 151, 'trace it back', -2)}`,

  dynacausal: `
    ${label(32, 43, 'Then', -4)}${label(32, 127, 'Now', -2)}
    ${node(93, 36, 'A')}${arrow(116, 36)}${node(176, 36, 'B')}${arrow(199, 36)}${node(259, 36, 'C')}
    ${node(93, 120, 'A')}${node(176, 120, 'B')}${node(259, 120, 'C')}
    <path d="M109 104Q174 39 243 104L232 101M243 104L240 93"/>
    <path stroke-dasharray="3 5" d="M116 120H153"/>`,

  survey: `
    ${label(47, 45, 'Cause', -3)}${label(244, 45, 'Symptom', 2)}
    ${node(47, 78, 'A')}${node(244, 78, 'Z')}
    <path stroke-dasharray="5 5" d="M70 78C96 75 84 37 124 38S145 111 186 110Q207 109 221 78"/>
    <path d="M212 82L221 78 222 88"/>
    ${label(145, 145, 'What happened in between?', -3)}`,

  triangle: `
    ${label(52, 44, 'Team A', -3)}${label(52, 87, 'Team B', -3)}${label(52, 130, 'Team C', -3)}
    <path d="M96 37Q156 40 201 70L190 71M201 70L196 60M96 81L200 80 191 75M200 80L191 85M96 122Q148 120 201 91L190 89M201 91L195 101"/>
    ${node(227, 80, 'B')}${label(226, 129, 'Owner', -4)}
    ${label(145, 68, 'votes', 1)}`,

  grev: `
    ${label(59, 30, 'Q₁')}${label(233, 30, 'Q₂')}
    <path d="M135 14Q147 13 160 14M135 20H161M135 26Q145 25 160 26M59 41Q60 49 59 57M55 52L59 59 64 51M233 41Q232 49 233 58M229 52L233 59 238 52"/>
    ${table(21, -1)}${table(195, 2)}
    <path d="M28 113H40M59 112L81 112M133 89Q149 89 163 88M132 100L163 99M157 78L138 110"/>
    <path stroke-dasharray="4 4" d="M190 107Q222 101 273 107C305 122 243 127 208 121Q171 117 193 107"/>
    ${label(144, 151, 'different results', -2)}
    <path d="M223 144Q237 143 241 128M235 132L242 127 244 135"/>`,

  rpcover: `
    ${label(40, 59, 'Java', -3)}${label(254, 59, 'Go', 3)}
    <path class="wash" d="M104 14L169 13 192 35 191 88 105 89ZM169 13L168 36 192 35"/>
    ${label(148, 65, '.proto', -2)}
    ${arrow(60, 52)}${arrow(237, 52, 180)}
    <path stroke-dasharray="4 5" d="M40 75Q144 164 253 74"/>
    <path d="M244 74L253 74 251 83"/>
    ${label(148, 148, 'one RPC', -2)}`,
}

export function paperSketch(id: string): string {
  const drawing = drawings[id]
  return drawing ? `<svg class="px-sketch" viewBox="0 0 296 162" aria-hidden="true">${drawing}</svg>` : ''
}

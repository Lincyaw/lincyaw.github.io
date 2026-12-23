import type { PROJECTS } from './profile.ts'

type ProjectName = typeof PROJECTS[number]['name']

const sandbox = (x: number, y: number) => `<g transform="translate(${x} ${y})">
  <path class="wash" d="M0 6L12 0 24 6V20L12 26 0 20Z"/>
  <path d="M0 6L12 12 24 6M12 12V26"/>
</g>`

const terminal = (x: number, y: number) => `<g transform="translate(${x} ${y})">
  <path class="wash" d="M0 0H38V30H0Z"/>
  <path d="M0 7H38M8 14L13 18 8 22M18 22H28"/>
</g>`

// These inline drawings inherit their strokes and washes from the site's theme.
const diagrams: Record<ProjectName, string> = {
  'agent-env': `
    <path stroke-dasharray="4 4" d="M9 9H88V87H9Z"/>
    ${sandbox(19, 18)}${sandbox(54, 18)}${sandbox(19, 52)}
    <path d="M66 65H113L107 59M113 65L107 71"/>
    <g transform="translate(124 47) scale(1.35)">${sandbox(0, 0)}</g>
    <path d="M131 27L139 35 155 17"/>`,

  agentmesh: `
    <path d="M49 30L71 22 65 30M71 22H61M109 23L131 30 121 31M131 30L124 22M49 68H131L124 62M131 68L124 74M131 78H49L56 72M49 78L56 84"/>
    ${terminal(8, 33)}${terminal(71, 8)}${terminal(134, 33)}
    <path class="solid" d="M81 48H99V59H92L86 64V59H81Z"/>`,

  ig: `
    <path stroke-dasharray="4 4" d="M58 10V86M122 10V86"/>
    <path class="wash" d="M8 30H43V58H8ZM139 23H170V48H139ZM139 52H170V77H139Z"/>
    <path d="M26 58V67M16 67H36M148 35H151M158 35H162M148 64H151M158 64H162"/>
    <path d="M43 39H139M43 54H139M79 46H101L96 42M101 46L96 50"/>
    <circle cx="58" cy="46.5" r="7.5" class="solid"/>
    <circle cx="122" cy="46.5" r="7.5" class="solid"/>`,

  presmium: `
    <path class="wash" d="M10 24H38L52 38V72H10Z"/>
    <path d="M38 24V38H52M20 47H41M20 55H35M20 63H41M52 48H124M79 48V24H91M79 48V72H91M124 48V24H137M124 48V72H137"/>
    <path class="wash" d="M91 12H119V36H91ZM137 12H167V31H137ZM91 60H118V85H91ZM137 61H167V83H137Z"/>
    <path d="M91 19H119M152 31V38M145 38H159M97 60V85M103 68H111M103 75H109"/>
    <path class="solid" d="M148 67L157 72 148 77Z"/>`,

  logwatch: `
    <path d="M8 22H29M36 22H54M8 35H20M27 35H49M8 48H29M36 48H54M8 61H20M27 61H49M8 74H29M36 74H54"/>
    <path class="solid" d="M65 61H73V74H65ZM81 50H89V74H81ZM97 24H105V74H97ZM113 46H121V74H113Z"/>
    <path stroke-dasharray="4 5" d="M62 37H133"/>
    <path class="wash" d="M137 62L141 54V45A13 13 0 0 1 167 45V54L171 62Z"/>
    <path d="M149 67Q154 75 159 67M154 24V16M140 28L135 22M168 28L173 22"/>`,
}

export const projectDiagram = (name: ProjectName) =>
  `<svg class="px-project__diagram" viewBox="0 0 180 96" aria-hidden="true">${diagrams[name]}</svg>`

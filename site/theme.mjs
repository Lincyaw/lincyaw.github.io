import { mkdirSync, readFileSync, writeFileSync, existsSync } from 'node:fs'
import { fileURLToPath } from 'node:url'

// Static pages need the same tokens without depending on Presmium's private dev asset routes.
const root = new URL('../', import.meta.url)
const theme = JSON.parse(readFileSync(new URL('theme/theme.json', root), 'utf8'))
const rules = values => Object.entries(values).map(([key, value]) => `  --pm-${key}: ${value};`).join('\n')
const css = `/* Generated from theme/theme.json and theme/pixel.css by site/theme.mjs. */\n[data-pm-site-theme-name='pixel'] {\n${rules(theme.tokens)}\n}\n:root.dark [data-pm-site-theme-name='pixel'] {\n${rules(theme.dark)}\n}\n${readFileSync(new URL('theme/pixel.css', root), 'utf8')}`
const output = new URL('public/site/theme.css', root)
mkdirSync(fileURLToPath(new URL('public/site/', root)), { recursive: true })
if (!existsSync(output) || readFileSync(output, 'utf8') !== css) writeFileSync(output, css)

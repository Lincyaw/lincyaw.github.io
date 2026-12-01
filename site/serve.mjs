import { spawn } from 'node:child_process'

/*
 * `pnpm serve`: the Presmium preview and the blog watcher together, so a saved MDX file shows up in the open page at
 * once. When a Presmium service is already running for this workspace, `presmium serve` points at it and exits (with
 * status 2); the watcher keeps running for that service. Ctrl-C stops everything.
 */
const blog = spawn('node', ['site/blog.mjs', '--watch'], { stdio: 'inherit' })
const presmium = spawn('presmium', ['serve', ...process.argv.slice(2)], { stdio: 'inherit', shell: process.platform === 'win32' })
const stop = code => {
  for (const child of [blog, presmium]) if (child.exitCode === null) child.kill('SIGTERM')
  process.exitCode = code ?? 0
}
blog.on('exit', code => stop(code))
presmium.on('exit', () => {
  if (blog.exitCode === null) console.log('blog: still watching for the preview above; press Ctrl-C to stop')
})
for (const signal of ['SIGINT', 'SIGTERM']) process.on(signal, () => stop(0))

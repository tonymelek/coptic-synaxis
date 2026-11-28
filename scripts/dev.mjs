import { spawn } from 'node:child_process'
import { fileURLToPath } from 'node:url'
import path from 'node:path'

const rootDir = fileURLToPath(new URL('..', import.meta.url))

function run(cmd, args, opts = {}) {
  const child = spawn(cmd, args, {
    cwd: rootDir,
    stdio: 'inherit',
    shell: process.platform === 'win32',
    ...opts,
  })
  child.on('exit', (code, signal) => {
    if (signal) process.kill(process.pid, signal)
    else process.exit(code ?? 0)
  })
  return child
}

const astro = run('pnpm', ['--dir', 'site', 'run', 'build:watch'])
const vite = run('pnpm', ['exec', 'vite'])

function shutdown() {
  astro.kill('SIGTERM')
  vite.kill('SIGTERM')
}

process.on('SIGINT', shutdown)
process.on('SIGTERM', shutdown)
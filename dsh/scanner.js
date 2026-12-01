// Vibefortress for DeepSeek Harness: starts the local scanner as an MCP server of this app.
// The scanner is the signed npm package "vibefortress", installed beside this plugin. It runs on the
// app's own runtime, so no Node installation is needed. Local scanner only: nothing is uploaded.
import { createRequire } from 'node:module'

export const SERVER = 'vibefortress-local'
export const MISSING = 'Vibefortress: the scanner package is missing. Install this plugin from its repository address or a packed archive, not from a linked folder.'

export function scannerEntry() {
  let cli
  try {
    cli = createRequire(import.meta.url).resolve('vibefortress/dist/cli.js')
  } catch {
    throw new Error(MISSING)
  }
  // process.execPath is the desktop app's own binary (it needs ELECTRON_RUN_AS_NODE) or a plain Node (where that variable does nothing).
  return { transport: 'stdio', command: process.execPath, args: [cli, 'mcp'], env: { ELECTRON_RUN_AS_NODE: '1' } }
}

export const name = 'vibefortress-scanner'
export const inject = ['mcpManager']
export function apply(ctx) {
  ctx.mcpManager.register(SERVER, scannerEntry())
  ctx.on('mcp-manager/status', (server, status) => {
    if (server !== SERVER || !status || status.state !== 'failed') return
    const why = status.lastError ? ` (${String(status.lastError).split('\n')[0].slice(0, 200)})` : ''
    ctx.logger.warn(`Vibefortress: the local scanner did not start${why}. Switch the plugin off and on again, or reinstall it.`)
  })
}

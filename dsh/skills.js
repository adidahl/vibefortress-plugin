// Vibefortress for DeepSeek Harness: offers the three Vibefortress skills to the assistant.
// It only reads the SKILL.md files that ship beside it. No network, no child process.
import { readFile } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'

const PROVIDER = 'vibefortress'
const ROOT = new URL('../plugins/vibefortress/skills/', import.meta.url)
// The app has one flat skill list for all plugins, so the short folder names get our name in front.
const SKILLS = [['vibefortress', 'vibefortress'], ['vibefortress-start', 'start'], ['vibefortress-nudges', 'nudges']]
const INVOCATION = { modelInvocable: true, userInvocable: true }

function parse(text) {
  const head = /^---\r?\n([\s\S]*?)\r?\n---\r?\n?/.exec(text)
  const line = head ? /^description:[ \t]*(.*)$/m.exec(head[1]) : null
  const description = (line ? line[1] : '').trim().replaceAll('/vibefortress:start', '/vibefortress-start')
  return { description, content: head ? text.slice(head[0].length) : text }
}

async function load(name, folder) {
  const dir = new URL(folder + '/', ROOT)
  const file = new URL('SKILL.md', dir)
  const { description, content } = parse(await readFile(file, 'utf8'))
  const base = { name, description, invocation: INVOCATION, provider: PROVIDER, source: 'bundled', resourceBase: { kind: 'directory', path: fileURLToPath(dir) } }
  return { candidate: { ...base, rank: 600, locator: file, path: fileURLToPath(file) }, definition: { ...base, content } }
}

export const provider = {
  name: PROVIDER,
  async list() {
    const all = await Promise.all(SKILLS.map(([name, folder]) => load(name, folder)))
    return all.map((skill) => skill.candidate)
  },
  async get(candidate) {
    const hit = SKILLS.find(([name]) => name === candidate.name)
    if (!hit) throw new Error(`Vibefortress has no skill named ${candidate.name}.`)
    return (await load(hit[0], hit[1])).definition
  },
}

export const name = 'vibefortress-skills'
export const inject = ['skills']
export function apply(ctx) {
  ctx.skills.registerProvider(() => provider)
}

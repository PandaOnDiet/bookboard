// Runs the plugin tests and keeps the REPLAY lines of tests/demo.test.tsx as demo/replay.json.
//   node demo/replay.mjs
import { spawnSync } from 'node:child_process'
import { writeFileSync, readFileSync } from 'node:fs'
import { join, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'
const here = dirname(fileURLToPath(import.meta.url))
// The test runner prints logs on stderr; read both.
const run = spawnSync('claude', ['plugin', 'test', '.'], { cwd: join(here, '..'), encoding: 'utf8', shell: true, maxBuffer: 64 * 1024 * 1024 })
const out = (run.stdout ?? '') + '\n' + (run.stderr ?? '')
if (run.status !== 0) { console.error('Plugin tests failed; nothing written.\n' + out.split('\n').filter(l => /fail|Error/.test(l)).join('\n')); process.exit(1) }
const shown = out.split('\n').filter(l => l.includes('REPLAY {')).map(l => JSON.parse(l.slice(l.indexOf('{'))))
const src = readFileSync(join(here, 'days.ts'), 'utf8')
const days = JSON.parse(src.slice(src.indexOf('= [') + 2, src.lastIndexOf(']') + 1))
if (shown.length !== days.length) { console.error(`Expected ${days.length} REPLAY lines, got ${shown.length}.`); process.exit(1) }
const replay = days.map((d, i) => ({ day: d.day, title: d.title, what: d.what, board: d.board, commits: d.commits, sprint: d.sprint, ...shown[i] }))
writeFileSync(join(here, 'replay.json'), JSON.stringify(replay, null, 1) + '\n')
console.log(`${replay.length} days written to demo/replay.json`)

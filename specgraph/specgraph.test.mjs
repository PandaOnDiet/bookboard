// node --test specgraph/specgraph.test.mjs
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { mkdtempSync, mkdirSync, writeFileSync, readFileSync, existsSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { build, gaps, impact, page, parseFile, writePage, DEFAULTS } from './specgraph.mjs'

// Sample specs in the shapes Vokora uses; all content is made up.
const SPEC = `# Spec

## Rules
- **R1. One room.** Everyone shares it. See D-01.
- **R2. No logins.** Never touch credentials (R1).
- **R3. ~~Licence check~~** (removed: free).
- **R4. Small screens.** The list collapses.
`
const DECISIONS = `# Decisions

## D-01. One shared room. Decided, 2026-10-27
- **R2 detail:** this bullet discusses R2; it does not define it again.

## D-02. Never used. Decided, 2026-10-27
`
const ACCEPTANCE = `# Acceptance

| AC-01 | Tested |
| AC-02 | Tested |

## Rooms
- **AC-01 (R1, R2).** Works when two members read one thread.
- **AC-02 (R9).** Works when a missing rule is named.
`

function repo() {
  const dir = mkdtempSync(join(tmpdir(), 'specgraph-'))
  mkdirSync(join(dir, 'specs'))
  writeFileSync(join(dir, 'specs', 'SPEC.md'), SPEC)
  writeFileSync(join(dir, 'specs', 'DECISIONS.md'), DECISIONS)
  writeFileSync(join(dir, 'specs', 'ACCEPTANCE.md'), ACCEPTANCE)
  const git = (...a) => execFileSync('git', a, { cwd: dir, env: { ...process.env, GIT_AUTHOR_NAME: 'Sample', GIT_AUTHOR_EMAIL: 's@demo.invalid', GIT_COMMITTER_NAME: 'Sample', GIT_COMMITTER_EMAIL: 's@demo.invalid' } })
  git('init', '-q'); git('add', '-A'); git('commit', '-q', '-m', 'R2 login screen\n\nDecision: keep logins out of the app (R2)')
  return dir
}

test('definitions: headings and bold bullets; bullets inside a heading item are mentions', () => {
  const { defs, refs } = parseFile(DECISIONS + SPEC, 'x.md', DEFAULTS.ids)
  assert.deepEqual(defs.map(d => d.id), ['D-01', 'D-02', 'R1', 'R2', 'R3', 'R4'])
  assert.ok(refs.some(r => r.from === 'D-01' && r.to === 'R2'))
  assert.equal(defs.find(d => d.id === 'R3').withdrawn, true)
  assert.equal(defs.find(d => d.id === 'D-01').title, 'One shared room. Decided, 2026-10-27')
})

test('gaps: missing IDs, uncovered rules, unused decisions; withdrawn items are skipped', () => {
  const dir = repo()
  try {
    const g = build(dir)
    const list = gaps(g)
    const of = t => list.filter(x => x.type === t).map(x => x.id)
    assert.deepEqual(of('missing'), ['R9'])
    assert.deepEqual(of('uncovered'), ['R4'])
    assert.deepEqual(of('unused'), ['D-02'])
    assert.deepEqual(of('duplicate'), [])
    // Criterion titles drop the "(R1, R2)" group.
    assert.equal(g.nodes.find(n => n.id === 'AC-01').title, 'Works when two members read one thread.')
  } finally { rmSync(dir, { recursive: true, force: true }) }
})

test('impact: what names an ID, through one more step, and the commits', () => {
  const dir = repo()
  try {
    const g = build(dir)
    const r = impact(g, 'R1')
    assert.deepEqual(r.names, ['D-01'])
    assert.deepEqual(r.namedBy.sort(), ['AC-01', 'R2'])
    assert.deepEqual(r.namedBySecond, ['D-01'])
    assert.deepEqual(impact(g, 'R2').commits.map(c => c.subject), ['R2 login screen'])
  } finally { rmSync(dir, { recursive: true, force: true }) }
})

test('page: the graph is written into the view, and spec text cannot close its script tag', () => {
  const dir = repo()
  try {
    writeFileSync(join(dir, 'specs', 'SPEC.md'), SPEC + '- **R5. Odd title </script><b>x</b>.**\n')
    const html = page(build(dir), DEFAULTS, 'Sample')
    const data = html.slice(html.indexOf('<script id="data" type="application/json">') + 42, html.indexOf('</script>', html.indexOf('id="data"')))
    const g = JSON.parse(data)
    assert.equal(g.project, 'Sample')
    assert.equal(g.nodes.find(n => n.id === 'R5').title, 'Odd title </script><b>x</b>.')
    assert.ok(!data.includes('</'))
    assert.deepEqual(g.gaps.filter(x => x.type === 'uncovered').map(x => x.id), ['R4', 'R5'])
  } finally { rmSync(dir, { recursive: true, force: true }) }
})

test('writePage: a new folder gets a .gitignore of *, and a kept .gitignore is not touched', () => {
  const dir = mkdtempSync(join(tmpdir(), 'specgraph-'))
  try {
    const out = join(dir, 'specgraph-out', 'graph.html')
    writePage(out, '<p>one</p>')
    assert.equal(readFileSync(join(dir, 'specgraph-out', '.gitignore'), 'utf8'), '*\n')
    writeFileSync(join(dir, 'specgraph-out', '.gitignore'), 'kept\n')
    writePage(out, '<p>two</p>')
    assert.equal(readFileSync(out, 'utf8'), '<p>two</p>')
    assert.equal(readFileSync(join(dir, 'specgraph-out', '.gitignore'), 'utf8'), 'kept\n')
    assert.ok(existsSync(out))
  } finally { rmSync(dir, { recursive: true, force: true }) }
})

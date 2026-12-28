#!/usr/bin/env node
// Spec graph: reads a project's spec IDs and its git history into a graph, then answers
// "what touches this ID?" and lists gaps. No LLM: definitions and references are found by pattern.
//
//   node specgraph/specgraph.mjs <project> gaps
//   node specgraph/specgraph.mjs <project> impact <ID>
//   node specgraph/specgraph.mjs <project> json [out.json]
//   node specgraph/specgraph.mjs <project> brief      # counts and gaps as one line of JSON, for Bookboard
//   node specgraph/specgraph.mjs <project> html <out.html>   # the view page (specgraph/view.html) with this graph in it
//   node specgraph/specgraph.mjs <project> serve [port]      # the view page on this PC only; each load reads the specs again
//
// The project may hold .specgraph.json to name its spec folder and ID shapes; else DEFAULTS apply.
// It only reads the project: nothing is written there.
import { execFileSync } from 'node:child_process'
import { createServer } from 'node:http'
import { existsSync, mkdirSync, readFileSync, readdirSync, statSync, writeFileSync } from 'node:fs'
import { basename, dirname, join, relative, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

export const DEFAULTS = {
  specs: 'specs',
  ids: { rule: 'R\\d+', decision: 'D-\\d+', criterion: 'AC-\\d+(?:\\.\\d+)?' },
  // Every item of the first kind should be named by at least one item of the second.
  covers: [['rule', 'criterion']],
  // Items of these kinds should be named somewhere else: an item, a spec file or a commit.
  used: ['decision'],
}

const mdFiles = dir => readdirSync(dir).flatMap(n => {
  const p = join(dir, n)
  return statSync(p).isDirectory() ? mdFiles(p) : /\.md$/i.test(n) ? [p] : []
})

// One file: the IDs it defines and every mention. A heading that opens with an ID defines it; so does a
// bullet that opens with a bold ID, unless it sits inside an item a heading defined (D-16's bullets on
// R54 discuss R54, they do not define it). A mention belongs to the item defined above it, else to the file.
// A struck-through title (~~...~~) marks the item withdrawn.
export function parseFile(text, file, kinds) {
  const any = new RegExp(`\\b(?:${Object.values(kinds).join('|')})\\b`, 'g')
  const kindOf = id => Object.keys(kinds).find(k => new RegExp(`^(?:${kinds[k]})$`).test(id))
  const defs = [], refs = []
  let owner = null, byHeading = false
  const ids = Object.values(kinds).join('|')
  text.split(/\r?\n/).forEach((line, i) => {
    const h = line.match(new RegExp(`^#{1,6}\\s+(${ids})\\b(.*)$`))
    const b = !byHeading && line.match(new RegExp(`^\\s*[-*]\\s+\\*\\*(${ids})\\b(.*)$`))
    const d = h || b
    if (d) {
      owner = d[1]; byHeading = !!h
      const raw = d[2].replace(/^\s*\([^)]*\)/, '').replace(/^[\s.:)(—-]+/, '')
      const title = raw.replace(/\*\*|~~/g, '').replace(/^[\s.:)(—-]+/, '').replace(/\s+/g, ' ').trim()
      defs.push({ id: owner, kind: kindOf(owner), title: title.slice(0, 160), file, line: i + 1, ...(/^(\*\*)?~~/.test(raw.trim()) ? { withdrawn: true } : {}) })
    } else if (/^#{1,6}\s/.test(line)) { owner = null; byHeading = false }
    for (const m of line.matchAll(any)) if (!(d && m.index === line.indexOf(d[1]))) refs.push({ from: owner ?? file, to: m[0], file, line: i + 1 })
  })
  return { defs, refs }
}

// Commits that name an ID, newest first.
export function parseLog(log, kinds) {
  const any = new RegExp(`\\b(?:${Object.values(kinds).join('|')})\\b`, 'g')
  return log.split('\x1e').map(r => r.replace(/^\s+/, '').split('\x1f')).filter(r => r[0])
    .map(([hash, who, date, body = '']) => ({ hash, who, date, subject: body.split('\n')[0], ids: [...new Set(body.match(any) ?? [])] }))
    .filter(c => c.ids.length)
}

export function build(root, cfg = DEFAULTS) {
  const dir = join(root, cfg.specs)
  if (!existsSync(dir)) throw new Error(`No spec folder at ${dir}; set "specs" in .specgraph.json.`)
  const nodes = new Map(), edges = [], dupes = []
  for (const p of mdFiles(dir)) {
    const { defs, refs } = parseFile(readFileSync(p, 'utf8'), relative(root, p).replace(/\\/g, '/'), cfg.ids)
    for (const d of defs) nodes.has(d.id) ? dupes.push({ id: d.id, at: [nodes.get(d.id), d].map(x => `${x.file}:${x.line}`) }) : nodes.set(d.id, d)
    edges.push(...refs.filter(r => r.from !== r.to))
  }
  let commits = []
  try {
    const log = execFileSync('git', ['log', '--no-merges', '--format=%h%x1f%an%x1f%ad%x1f%B%x1e', '--date=short'], { cwd: root, encoding: 'utf8', maxBuffer: 256 * 1024 * 1024, stdio: ['ignore', 'pipe', 'ignore'] })
    commits = parseLog(log, cfg.ids)
  } catch {}
  return { root, nodes: [...nodes.values()], edges, commits, dupes }
}

export function gaps(g, cfg = DEFAULTS) {
  const defined = new Set(g.nodes.map(n => n.id))
  const kindOf = new Map(g.nodes.map(n => [n.id, n.kind]))
  const by = id => g.edges.filter(e => e.to === id)
  const out = []
  const missing = new Map()
  for (const e of g.edges) if (!defined.has(e.to)) missing.set(e.to, [...(missing.get(e.to) ?? []), `${e.file}:${e.line}`])
  for (const [id, at] of missing) out.push({ type: 'missing', id, text: `${id} is named but defined nowhere`, at })
  for (const d of g.dupes) out.push({ type: 'duplicate', id: d.id, text: `${d.id} is defined twice`, at: d.at })
  const live = kind => g.nodes.filter(n => n.kind === kind && !n.withdrawn)
  for (const [kind, by_] of cfg.covers ?? []) for (const n of live(kind))
    if (!by(n.id).some(e => kindOf.get(e.from) === by_)) out.push({ type: 'uncovered', id: n.id, text: `${n.id} (${n.title.slice(0, 60)}) has no ${by_}`, at: [`${n.file}:${n.line}`] })
  for (const kind of cfg.used ?? []) for (const n of live(kind))
    if (!by(n.id).length && !g.commits.some(c => c.ids.includes(n.id))) out.push({ type: 'unused', id: n.id, text: `${n.id} (${n.title.slice(0, 60)}) is named nowhere else, by no item, file or commit`, at: [`${n.file}:${n.line}`] })
  return out
}

// The view page with the graph written into it. Each reference pair is kept once; only commits that name an ID.
export function page(g, cfg = DEFAULTS, project = basename(resolve(g.root))) {
  const seen = new Set()
  const edges = g.edges.filter(e => { const k = e.from + '>' + e.to; return !seen.has(k) && seen.add(k) }).map(({ from, to }) => ({ from, to }))
  const d = new Date(), at = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
  const data = { project, folder: cfg.specs, at, kinds: Object.fromEntries(Object.keys(cfg.ids).map(k => [k, g.nodes.filter(n => n.kind === k).length])),
    covers: cfg.covers ?? [], uncoveredMeans: (cfg.covers ?? []).map(([k, b]) => `${k} with no ${b}`).join(', '),
    nodes: g.nodes, edges, commits: g.commits, gaps: gaps(g, cfg) }
  const tpl = readFileSync(join(dirname(fileURLToPath(import.meta.url)), 'view.html'), 'utf8')
  // < is written as \u003c so no spec text can close the script tag.
  return tpl.replace('/*DATA*/', () => JSON.stringify(data).replace(/</g, '\\u003c'))
}

// What an ID names, what names it (items, then what names those), and the commits that name it.
export function impact(g, id) {
  const node = g.nodes.find(n => n.id === id)
  const items = new Set(g.nodes.map(n => n.id))
  const from = x => [...new Set(g.edges.filter(e => e.to === x && items.has(e.from)).map(e => e.from))]
  const direct = from(id)
  const second = [...new Set(direct.flatMap(from))].filter(x => x !== id && !direct.includes(x))
  return {
    node, names: [...new Set(g.edges.filter(e => e.from === id && e.to !== id).map(e => e.to))],
    namedBy: direct, namedBySecond: second,
    files: [...new Set(g.edges.filter(e => e.to === id && !items.has(e.from)).map(e => e.from))],
    commits: g.commits.filter(c => c.ids.includes(id)),
  }
}

const title = (g, id) => { const n = g.nodes.find(x => x.id === id); return n ? `${id} ${n.title.slice(0, 70)}` : `${id} (not defined)` }

// The page in its own folder, written only when it changed. A new folder gets a .gitignore of "*",
// so the page, rebuilt after each chat turn, does not show as a change in git.
export function writePage(out, html) {
  const dir = dirname(out)
  if (!existsSync(dir)) { mkdirSync(dir, { recursive: true }); writeFileSync(join(dir, '.gitignore'), '*\n') }
  if (!existsSync(out) || readFileSync(out, 'utf8') !== html) writeFileSync(out, html)
}

function main() {
  const [root, cmd = 'gaps', arg] = process.argv.slice(2)
  if (!root) { console.error('Usage: specgraph.mjs <project> gaps | impact <ID> | brief [out.html] | html <out.html> | serve [port] | json [out.json]'); process.exit(2) }
  const file = join(root, '.specgraph.json')
  const cfg = existsSync(file) ? { ...DEFAULTS, ...JSON.parse(readFileSync(file, 'utf8')) } : DEFAULTS
  const g = build(root, cfg)
  if (cmd === 'json') {
    const text = JSON.stringify({ ...g, gaps: gaps(g, cfg) }, null, 1)
    arg ? writeFileSync(arg, text) : console.log(text)
  } else if (cmd === 'serve') {
    const port = Number(arg) || 4321
    // Only this PC can open it (127.0.0.1); every load builds the graph from the specs as they are now.
    createServer((req, res) => {
      if (req.url !== '/' && !req.url.startsWith('/?') && !req.url.startsWith('/#')) { res.writeHead(404).end('Not found'); return }
      try { res.writeHead(200, { 'content-type': 'text/html; charset=utf-8', 'cache-control': 'no-store' }).end(page(build(root, cfg), cfg)) }
      catch (err) { res.writeHead(500, { 'content-type': 'text/plain; charset=utf-8' }).end(String(err.message ?? err)) }
    }).listen(port, '127.0.0.1', () => console.log(`Spec graph of ${resolve(root)}: http://127.0.0.1:${port}/  (Ctrl+C stops it)`))
  } else if (cmd === 'html') {
    if (!arg) { console.error('Name the page to write: html out.html'); process.exit(2) }
    writeFileSync(arg, page(g, cfg))
    console.log(`Wrote ${arg}: ${g.nodes.length} items, ${gaps(g, cfg).length} gaps.`)
  } else if (cmd === 'brief') {
    const list = gaps(g, cfg)
    const kinds = Object.fromEntries(Object.keys(cfg.ids).map(k => [k, g.nodes.filter(n => n.kind === k).length]))
    const by = t => list.filter(x => x.type === t).map(x => x.id)
    const covers = (cfg.covers ?? []).map(([k, b]) => `${k} with no ${b}`)
    console.log(JSON.stringify({ folder: cfg.specs, items: g.nodes.length, kinds, missing: by('missing'), duplicate: by('duplicate'), uncovered: by('uncovered'), uncoveredMeans: covers.join(', '), unused: by('unused') }))
    if (arg) writePage(arg, page(g, cfg))
  } else if (cmd === 'impact') {
    if (!arg) { console.error('Name an ID: impact R12'); process.exit(2) }
    const r = impact(g, arg)
    console.log(r.node ? `${title(g, arg)}\n  defined at ${r.node.file}:${r.node.line}` : `${arg} is not defined in ${cfg.specs}/.`)
    console.log(`  names: ${r.names.join(', ') || 'nothing'}`)
    console.log(`  named by: ${r.namedBy.map(x => title(g, x)).join('; ') || 'no item'}`)
    if (r.namedBySecond.length) console.log(`  and through those: ${r.namedBySecond.join(', ')}`)
    if (r.files.length) console.log(`  also mentioned in: ${r.files.join(', ')}`)
    console.log(`  commits: ${r.commits.length ? '\n' + r.commits.slice(0, 10).map(c => `    ${c.hash} ${c.date} ${c.who}: ${c.subject}`).join('\n') + (r.commits.length > 10 ? `\n    (+${r.commits.length - 10} more)` : '') : 'none'}`)
  } else if (cmd === 'gaps') {
    const list = gaps(g, cfg)
    const count = k => g.nodes.filter(n => n.kind === k).length
    console.log(`${g.nodes.length} items (${Object.keys(cfg.ids).map(k => `${count(k)} ${k}`).join(', ')}), ${g.edges.length} references, ${g.commits.length} commits naming an ID.`)
    for (const type of ['missing', 'duplicate', 'uncovered', 'unused']) {
      const of = list.filter(x => x.type === type)
      if (of.length) console.log(`\n${type} (${of.length}):\n` + of.map(x => `  ${x.text}  [${x.at.slice(0, 2).join(', ')}${x.at.length > 2 ? ', …' : ''}]`).join('\n'))
    }
    if (!list.length) console.log('No gaps found.')
  } else { console.error(`Unknown command ${cmd}.`); process.exit(2) }
}

// Exit 3: no spec folder, so nothing to read (Bookboard then shows nothing).
if (process.argv[1] && import.meta.url.endsWith(process.argv[1].replace(/\\/g, '/').split('/').pop())) {
  try { main() } catch (err) { console.error(String(err.message ?? err)); process.exit(/No spec folder/.test(String(err.message)) ? 3 : 1) }
}

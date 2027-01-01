#!/usr/bin/env node
/**
 * Bilingual README pairing check for this repository.
 *
 * Follows the DSH bilingual documentation contract (docs/i18n/README.md):
 * each English README.md, its Chinese README.zh.md, and a README.i18n.yaml
 * record hold one entry per heading section, with a hash of that section's
 * blocks outside fenced code blocks. Both sides must carry their language
 * switchers, keep the same physical lines and structural signature, and use
 * the source-side locale for links to paired READMEs. Relative link targets
 * to paired documents are normalized to semantic targets before hashing.
 *
 * Usage:
 *   node scripts/verify-translation-pairing.mjs
 *   node scripts/verify-translation-pairing.mjs --write --all
 *   node scripts/verify-translation-pairing.mjs --write README.md packages/ui-billing/README.md
 */

import { createHash } from 'node:crypto'
import { existsSync, globSync, readFileSync, writeFileSync } from 'node:fs'
import { dirname, join, posix, relative, resolve, sep } from 'node:path'
import { fileURLToPath } from 'node:url'

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..')

function normalizeNewlines(text) {
  return text.replace(/\r\n?/g, '\n')
}

function slug(text) {
  return text
    .toLowerCase()
    .replace(/<[^>]*>/g, '')
    .replace(/[`*_~]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '') || 'section'
}

function discoverPairs() {
  return globSync(['README.md', 'packages/*/README.md'], { cwd: ROOT })
    .map(path => path.split(sep).join('/'))
    .sort()
}

function pairPaths(relativeSource) {
  return {
    source: relativeSource,
    zh: relativeSource.replace(/\.md$/, '.zh.md'),
    meta: relativeSource.replace(/\.md$/, '.i18n.yaml'),
  }
}

function canonicalPairArgument(argument) {
  const forward = argument.split(sep).join('/').replace(/^\.\//, '')
  const normalized = forward.endsWith('.zh.md')
    ? forward.replace(/\.zh\.md$/, '.md')
    : forward.endsWith('.i18n.yaml')
      ? forward.replace(/\.i18n\.yaml$/, '.md')
      : forward.endsWith('.md') ? forward : `${forward}.md`
  return relative(ROOT, resolve(ROOT, normalized)).split(sep).join('/')
}

function isExternalUrl(url) {
  return url.startsWith('//')
    || url.startsWith('/')
    || /^[a-zA-Z][a-zA-Z0-9+.-]*:/.test(url)
}

/**
 * Normalize paired-document links inside one prose block to canonical semantic
 * targets, matching the official record computation. Code blocks never reach
 * this function because the section parser skips them.
 */
function normalizeBlockLinks(text, sourcePath, pairedSources) {
  return text.replace(/\]\(([^)\s]+)(\s+"[^"]*")?\)/g, (match, url, title = '') => {
    if (isExternalUrl(url) || url.startsWith('#')) return match
    const hashIndex = url.indexOf('#')
    const suffix = hashIndex === -1 ? '' : url.slice(hashIndex)
    const pathWithQuery = hashIndex === -1 ? url : url.slice(0, hashIndex)
    const queryIndex = pathWithQuery.indexOf('?')
    const query = queryIndex === -1 ? '' : pathWithQuery.slice(queryIndex)
    const rawPath = queryIndex === -1 ? pathWithQuery : pathWithQuery.slice(0, queryIndex)
    let decoded
    try {
      decoded = decodeURIComponent(rawPath)
    } catch {
      return match
    }
    if (decoded === '') return match
    const target = posix.normalize(posix.join(posix.dirname(sourcePath), decoded))
    if (target.startsWith('../') || posix.isAbsolute(target)) return match
    const sourceCandidate = target.endsWith('.zh.md')
      ? target.replace(/\.zh\.md$/, '.md')
      : target.endsWith('.md') ? target : undefined
    if (sourceCandidate === undefined || !pairedSources.has(sourceCandidate)) return match
    if (!existsSync(join(ROOT, target))) return match
    return `](dsh-translation-target:${sourceCandidate}${query}${suffix}${title})`
  })
}

function parseSections(source, sourcePath, pairedSources) {
  const lines = normalizeNewlines(source).split('\n')
  const sections = [{ depth: 0, heading: '', blocks: [] }]
  const headingPattern = /^(#{1,6})[\t ]+(.+?)[\t ]*#*[\t ]*$/
  let index = 0
  let fence = null
  let block = []

  const flush = () => {
    if (block.length > 0) {
      sections.at(-1).blocks.push(normalizeBlockLinks(block.join('\n'), sourcePath, pairedSources))
      block = []
    }
  }

  if (lines[0]?.trim() === '---') {
    const end = lines.findIndex((line, i) => i > 0 && line.trim() === '---')
    if (end !== -1) {
      sections[0].blocks.push(lines.slice(0, end + 1).join('\n'))
      index = end + 1
    }
  }

  for (; index < lines.length; index += 1) {
    const line = lines[index]
    const fenceMatch = /^\s*(```|~~~)/.exec(line)
    if (fence !== null) {
      if (fenceMatch !== null && fenceMatch[1] === fence) fence = null
      continue
    }
    if (fenceMatch !== null) {
      flush()
      fence = fenceMatch[1]
      continue
    }
    const heading = headingPattern.exec(line)
    if (heading !== null) {
      flush()
      sections.push({ depth: heading[1].length, heading: heading[2].trim(), blocks: [] })
      continue
    }
    if (line.trim() === '') {
      flush()
      continue
    }
    block.push(line.trimEnd())
  }
  flush()
  return sections
}

function sectionHash(blocks) {
  return createHash('sha256').update(blocks.join('\n')).digest('hex').slice(0, 16)
}

function recordEntries(enSource, zhSource, label, pairedSources) {
  const paths = pairPaths(label)
  const en = parseSections(enSource, paths.source, pairedSources)
  const zh = parseSections(zhSource, paths.zh, pairedSources)
  if (en.length !== zh.length) {
    throw new Error(`${label}: English (${en.length}) and Chinese (${zh.length}) section counts differ`)
  }
  const stack = []
  const seen = new Map()
  const entries = []
  for (let i = 0; i < en.length; i += 1) {
    if (en[i].depth !== zh[i].depth) {
      throw new Error(`${label}: section ${i} heading depth differs (${en[i].depth} vs ${zh[i].depth})`)
    }
    let key
    if (i === 0) {
      key = '/'
    } else {
      const depth = en[i].depth
      stack.length = depth
      stack[depth - 1] = slug(en[i].heading)
      key = `/${stack.join('/')}`
      const count = (seen.get(key) ?? 0) + 1
      seen.set(key, count)
      if (count > 1) key = `${key}~${count}`
    }
    if (en[i].blocks.length === 0 && zh[i].blocks.length === 0) continue
    entries.push([key, { en: sectionHash(en[i].blocks), zh: sectionHash(zh[i].blocks) }])
  }
  return entries
}

function renderRecord(relativeSource, entries) {
  const lines = [
    `# Bilingual-pair consistency record for ${relativeSource} (docs/i18n/README.md): per heading`,
    '# section, a hash of its English and Chinese blocks outside code blocks and generated regions.',
    '# After editing either side, bring the other along and re-record with:',
    `#   pnpm run verify-translation-pairing --write ${relativeSource}`,
  ]
  for (const [key, hashes] of entries) {
    lines.push(`${key}:`, `  en: ${hashes.en}`, `  zh: ${hashes.zh}`)
  }
  return `${lines.join('\n')}\n`
}

function headingsOf(source) {
  const headings = []
  let fence = null
  for (const line of normalizeNewlines(source).split('\n')) {
    const fenceMatch = /^\s*(```|~~~)/.exec(line)
    if (fence !== null) {
      if (fenceMatch !== null && fenceMatch[1] === fence) fence = null
      continue
    }
    if (fenceMatch !== null) {
      fence = fenceMatch[1]
      continue
    }
    const heading = /^(#{1,6})[\t ]+(.+?)[\t ]*$/.exec(line)
    if (heading !== null) headings.push({ depth: heading[1].length, text: heading[2].trim() })
  }
  return headings
}

function fencesOf(source) {
  const fences = []
  let fence = null
  let info = ''
  let body = []
  for (const line of normalizeNewlines(source).split('\n')) {
    const match = /^\s*(```|~~~)(.*)$/.exec(line)
    if (fence === null) {
      if (match !== null) {
        fence = match[1]
        info = match[2].trim()
        body = []
      }
    } else if (match !== null && match[1] === fence && match[2].trim() === '') {
      fences.push(`${info}\n${body.join('\n')}`)
      fence = null
    } else {
      body.push(line)
    }
  }
  if (fence !== null) fences.push(`UNTERMINATED ${fence}\n${body.join('\n')}`)
  return fences
}

function listShapeOf(source) {
  const unordered = []
  const ordered = []
  let fence = null
  for (const line of normalizeNewlines(source).split('\n')) {
    const fenceMatch = /^\s*(```|~~~)/.exec(line)
    if (fence !== null) {
      if (fenceMatch !== null && fenceMatch[1] === fence) fence = null
      continue
    }
    if (fenceMatch !== null) {
      fence = fenceMatch[1]
      continue
    }
    const bullet = /^(\s*)- /.exec(line)
    if (bullet !== null) unordered.push(bullet[1].length)
    const numbered = /^(\s*)(\d+)[.)] /.exec(line)
    if (numbered !== null) ordered.push(`${numbered[1].length}:${numbered[2]}`)
  }
  return { unordered, ordered }
}

function tableShapeOf(source) {
  const tables = []
  let rows = 0
  let columns = 0
  const flush = () => {
    if (rows > 0) tables.push(`${rows}x${columns}`)
    rows = 0
    columns = 0
  }
  for (const line of normalizeNewlines(source).split('\n')) {
    if (line.trim().startsWith('|')) {
      const cells = line.trim().replace(/^\|/, '').replace(/\|$/, '').split('|').length
      if (rows === 0) columns = cells
      else if (cells !== columns) tables.push(`BAD_ROW_${cells}`)
      rows += 1
    } else {
      flush()
    }
  }
  flush()
  return tables
}

function validatePair(source, zh) {
  const failures = []
  const enText = normalizeNewlines(readFileSync(join(ROOT, source), 'utf8'))
  const zhPath = join(ROOT, zh)
  if (!existsSync(zhPath)) return [`${source}: missing Chinese counterpart ${zh}`]
  const zhText = normalizeNewlines(readFileSync(zhPath, 'utf8'))

  const enLines = enText.split('\n')
  const zhLines = zhText.split('\n')
  if (enLines.length !== zhLines.length) {
    failures.push(`${source}: English (${enLines.length}) and Chinese (${zhLines.length}) line counts differ`)
  }

  const enHeadings = headingsOf(enText)
  const zhHeadings = headingsOf(zhText)
  if (JSON.stringify(enHeadings.map(h => h.depth)) !== JSON.stringify(zhHeadings.map(h => h.depth))) {
    failures.push(`${source}: heading depths do not mirror the Chinese counterpart`)
  }

  const enFences = fencesOf(enText)
  const zhFences = fencesOf(zhText)
  if (JSON.stringify(enFences) !== JSON.stringify(zhFences)) {
    failures.push(`${source}: code fences (info string and body) differ from the Chinese counterpart`)
  }

  if (JSON.stringify(listShapeOf(enText)) !== JSON.stringify(listShapeOf(zhText))) {
    failures.push(`${source}: list kinds, starts, or item counts differ from the Chinese counterpart`)
  }

  if (JSON.stringify(tableShapeOf(enText)) !== JSON.stringify(tableShapeOf(zhText))) {
    failures.push(`${source}: table row or column counts differ from the Chinese counterpart`)
  }

  const enSwitcher = /^English \| \[中文\]\(([^)\s]+)\)$/m.exec(enText)
  const enSwitcherTarget = enSwitcher === null
    ? undefined
    : posix.normalize(posix.join(posix.dirname(source), decodeURIComponent(enSwitcher[1])))
  const zhSwitcher = /^\[English\]\(([^)\s]+)\) \| 中文$/m.exec(zhText)
  const zhSwitcherTarget = zhSwitcher === null
    ? undefined
    : posix.normalize(posix.join(posix.dirname(zh), decodeURIComponent(zhSwitcher[1])))
  if (enSwitcher === null) failures.push(`${source}: missing canonical English language switcher`)
  else if (enSwitcherTarget !== zh) failures.push(`${source}: English language switcher must target ${zh}`)
  if (zhSwitcher === null) failures.push(`${zh}: missing canonical Chinese backlink [English](${posix.basename(source)}) | 中文`)
  else if (zhSwitcherTarget !== source) failures.push(`${zh}: Chinese backlink must target ${source}`)

  // Language switchers must follow the H1 immediately after one blank line.
  for (const [lines, label] of [[enLines, source], [zhLines, zh]]) {
    const h1Index = lines.findIndex(line => /^# /.test(line))
    let switcherIndex = -1
    for (let i = h1Index + 1; i < lines.length; i += 1) {
      if (lines[i].trim() === '') continue
      if (/^English \| \[中文\]\(.*\)$/.test(lines[i]) || /^\[English\]\(.*\) \| 中文$/.test(lines[i])) {
        switcherIndex = i
      }
      break
    }
    if (h1Index === -1 || switcherIndex !== h1Index + 2) {
      failures.push(`${label}: language switcher must follow the H1 immediately after one blank line`)
    }
  }

  // Paired-document relative links must use the source side's locale.
  // The language switcher line is exempt: it intentionally links to its counterpart.
  const pairedSources = new Set(discoverPairs())
  for (const [text, side] of [[enText, 'en'], [zhText, 'zh']]) {
    const sourcePath = side === 'en' ? source : zh
    for (const line of text.split('\n')) {
      if (/^English \| \[中文\]\(.*\)$/.test(line) || /^\[English\]\(.*\) \| 中文$/.test(line)) continue
      for (const match of line.matchAll(/\]\(([^)\s]+)\)/g)) {
        const url = match[1]
        if (isExternalUrl(url) || url.startsWith('#')) continue
        const hashIndex = url.indexOf('#')
        const pathPart = (hashIndex === -1 ? url : url.slice(0, hashIndex)).split('?')[0]
        let decoded
        try {
          decoded = decodeURIComponent(pathPart)
        } catch {
          continue
        }
        const target = posix.normalize(posix.join(posix.dirname(sourcePath), decoded))
        const sourceTarget = target.endsWith('.zh.md')
          ? target.replace(/\.zh\.md$/, '.md')
          : target.endsWith('.md') ? target : undefined
        if (sourceTarget === undefined || !pairedSources.has(sourceTarget)) continue
        const expected = side === 'en' ? sourceTarget : sourceTarget.replace(/\.md$/, '.zh.md')
        if (target !== expected) failures.push(`${sourcePath}: link ${url} targets ${target}; expected ${expected}`)
      }
    }
  }
  return failures
}

const args = process.argv.slice(2)
const writeMode = args[0] === '--write'
const requested = writeMode ? args.slice(1) : args
const allMode = requested[0] === '--all'
const pairArgs = allMode ? requested.slice(1) : requested
if (allMode && pairArgs.length > 0) {
  console.error('verify-translation-pairing: --all cannot be combined with named pairs')
  process.exit(2)
}
if (writeMode && pairArgs.length === 0 && !allMode) {
  console.error("verify-translation-pairing: --write requires named pairs (any of a pair's three files), or --write --all")
  process.exit(2)
}
const pairs = pairArgs.length > 0
  ? pairArgs.map(canonicalPairArgument)
  : discoverPairs()

if (writeMode) {
  let written = 0
  for (const source of pairs) {
    const { zh, meta } = pairPaths(source)
    const sourcePath = join(ROOT, source)
    const zhPath = join(ROOT, zh)
    if (!existsSync(sourcePath) || !existsSync(zhPath)) {
      console.error(`verify-translation-pairing: cannot record ${source}: missing ${source} or ${zh}`)
      process.exit(2)
    }
    const failures = validatePair(source, zh)
    if (failures.length > 0) {
      console.error('verify-translation-pairing: cannot record an inconsistent pair:')
      for (const failure of failures) console.error(`  ${failure}`)
      process.exit(1)
    }
    const record = renderRecord(source, recordEntries(
      readFileSync(sourcePath, 'utf8'),
      readFileSync(zhPath, 'utf8'),
      source,
      new Set(discoverPairs()),
    ))
    const metaPath = join(ROOT, meta)
    if (!existsSync(metaPath) || readFileSync(metaPath, 'utf8') !== record) {
      writeFileSync(metaPath, record)
      console.log(`verify-translation-pairing: recorded ${meta}`)
      written += 1
    }
  }
  console.log(`verify-translation-pairing: ${written} record(s) written.`)
  process.exit(0)
}

const failures = []
const pairedSources = new Set(discoverPairs())
for (const source of pairs) {
  const { zh, meta } = pairPaths(source)
  const sourcePath = join(ROOT, source)
  const zhPath = join(ROOT, zh)
  const metaPath = join(ROOT, meta)
  failures.push(...validatePair(source, zh))
  if (!existsSync(zhPath)) continue
  if (!existsSync(metaPath)) {
    failures.push(`${source}: missing consistency record ${meta}`)
    continue
  }
  try {
    const expected = renderRecord(source, recordEntries(
      readFileSync(sourcePath, 'utf8'),
      readFileSync(zhPath, 'utf8'),
      source,
      pairedSources,
    ))
    if (readFileSync(metaPath, 'utf8') !== expected) {
      failures.push(`${source}: ${meta} is out of sync with the README pair — re-record with pnpm run verify-translation-pairing --write ${source}`)
    }
  } catch (error) {
    failures.push(error instanceof Error ? error.message : String(error))
  }
}

if (failures.length > 0) {
  console.error('verify-translation-pairing: violations found:')
  for (const failure of [...new Set(failures)]) console.error(`  ${failure}`)
  process.exit(1)
}
console.log(`verify-translation-pairing: ${pairs.length} README pair(s) checked, all conform.`)

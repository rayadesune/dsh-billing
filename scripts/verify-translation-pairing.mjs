#!/usr/bin/env node
/**
 * Bilingual README pairing check for this repository.
 *
 * Mirrors the DSH documentation contract: each English README.md, its Chinese
 * README.zh.md, and a README.i18n.yaml record hold one entry per heading
 * section, with a hash of that section's blocks outside fenced code blocks and
 * generated regions. Both sides must share the same heading sequence.
 *
 * Usage:
 *   node scripts/verify-translation-pairing.mjs
 *   node scripts/verify-translation-pairing.mjs --write [README.md ...]
 */

import { createHash } from 'node:crypto'
import { existsSync, globSync, readFileSync, writeFileSync } from 'node:fs'
import { dirname, join, relative, resolve, sep } from 'node:path'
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

function parseSections(source) {
  const lines = normalizeNewlines(source).split('\n')
  const sections = [{ depth: 0, heading: '', blocks: [] }]
  const headingPattern = /^(#{1,6})[\t ]+(.+?)[\t ]*#*[\t ]*$/
  let index = 0
  let fence = null
  let block = []

  const flush = () => {
    if (block.length > 0) {
      sections.at(-1).blocks.push(block.join('\n'))
      block = []
    }
  }

  // YAML frontmatter is file metadata: keep it as the preamble block so a
  // localized description changes the `/` record entry.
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

function recordEntries(enSource, zhSource, label) {
  const en = parseSections(enSource)
  const zh = parseSections(zhSource)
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

function discoverPairs() {
  const found = globSync(['README.md', 'packages/*/README.md'], { cwd: ROOT })
  return found.map(path => path.split(sep).join('/')).sort()
}

function pairPaths(relativeSource) {
  return {
    source: relativeSource,
    zh: relativeSource.replace(/\.md$/, '.zh.md'),
    meta: relativeSource.replace(/\.md$/, '.i18n.yaml'),
  }
}

const args = process.argv.slice(2)
const writeMode = args[0] === '--write'
const requested = writeMode ? args.slice(1) : args
const pairs = requested.length > 0
  ? requested.map(path => relative(ROOT, resolve(process.cwd(), path)).split(sep).join('/'))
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
    const record = renderRecord(source, recordEntries(readFileSync(sourcePath, 'utf8'), readFileSync(zhPath, 'utf8'), source))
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
for (const source of pairs) {
  const { zh, meta } = pairPaths(source)
  const sourcePath = join(ROOT, source)
  const zhPath = join(ROOT, zh)
  const metaPath = join(ROOT, meta)
  if (!existsSync(zhPath)) {
    failures.push(`${source}: missing Chinese counterpart ${zh}`)
    continue
  }
  if (!existsSync(metaPath)) {
    failures.push(`${source}: missing consistency record ${meta}`)
    continue
  }
  try {
    const expected = renderRecord(source, recordEntries(readFileSync(sourcePath, 'utf8'), readFileSync(zhPath, 'utf8'), source))
    if (readFileSync(metaPath, 'utf8') !== expected) {
      failures.push(`${source}: ${meta} is out of sync with the README pair — re-record with pnpm run verify-translation-pairing --write ${source}`)
    }
  } catch (error) {
    failures.push(error instanceof Error ? error.message : String(error))
  }
}

if (failures.length > 0) {
  console.error('verify-translation-pairing: violations found:')
  for (const failure of failures) console.error(`  ${failure}`)
  process.exit(1)
}
console.log(`verify-translation-pairing: ${pairs.length} README pair(s) checked, all conform.`)

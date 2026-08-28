/**
 * Single generation seam for all word-list datasets.
 *
 * Plain-text sources are the source of truth:
 *   src/pages/vocabulary/vocabulary.txt  -> src/pages/vocabulary/vocabulary.ts
 *   src/pages/listening/listening179.json -> src/pages/listening/listening_words.js
 *   src/pages/reading/538keyword.md      -> src/pages/reading/reading538words.js
 *
 * Runs automatically before dev/build/typecheck (see package.json scripts);
 * the generated artifacts are gitignored. Never edit them by hand — edit the
 * sources and re-run `pnpm data`.
 */
import { readFileSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import process from 'node:process'
import { fileURLToPath } from 'node:url'

export const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..')

/** vocabulary.txt -> typed vocabulary data (faithful port of parser.py). */
export function parseVocabulary() {
  const text = readFileSync(join(ROOT, 'src/pages/vocabulary/vocabulary.txt'), 'utf8')
  const contents = text.split('\n').map(line => line.trim()).join('\n')
  const result = {}
  let curId = 0
  let categoryIndex = 0
  for (const category of contents.split('===\n')) {
    categoryIndex += 1
    const categoryParts = category.split('+++\n')
    const label = `${String(categoryIndex).padStart(2, '0')}_${categoryParts[0].trim()}`
    const body = {
      label,
      audio: `${label}.mp3`,
      groupCount: 0,
      wordCount: 0,
      words: [],
    }
    const wordGroups = categoryParts[1].split('---\n')
    body.groupCount = wordGroups.length
    let wordCount = 0
    for (const wordGroup of wordGroups) {
      const group = []
      for (const line of wordGroup.trim().split('\n')) {
        if (!line)
          continue
        wordCount += 1
        curId += 1
        const parts = line.split('|')
        group.push({
          id: curId,
          word: parts[0].split('/'),
          pos: parts.length > 1 ? parts[1] : '-',
          meaning: parts.length > 2 ? parts[2] : '-',
          example: parts.length > 3 ? parts[3] : '-',
          extra: parts.length > 4 ? parts[4] : '-',
        })
      }
      if (group.length > 0)
        body.words.push(group)
    }
    body.wordCount = wordCount
    result[label] = body
  }
  return result
}

/** listening179.json -> listening corpus data (faithful port of parser.py). */
export function parseListening() {
  const raw = JSON.parse(readFileSync(join(ROOT, 'src/pages/listening/listening179.json'), 'utf8'))
  return [{
    title: '听力核心考点词',
    define: '在听力考试中高频出现的词汇',
    require: '必须熟练掌握词义、同义词及在真题中的命题方式',
    description: '这些词汇在雅思听力考试中出现频率最高，是提高听力成绩的关键。需要熟练掌握词义、同义替换及在真题中的命题方式。',
    words: raw.map(item => [
      item.index,
      item.word,
      item.type ? [item.type] : [],
      [item.meaning],
      item.replace,
      '',
    ]),
  }]
}

/** 538keyword.md -> reading keyword data (faithful port of parser.py). */
export function parseReading() {
  const categories = [
    {
      title: '第 1 类考点词',
      define: '当其出现 90% 概率考察',
      require: '滚瓜烂熟',
      description: '核心高频考点词，必须熟练掌握词义、同义词及在真题中的命题方式。这些词汇在考试中出现频率最高，是提高阅读成绩的关键。',
    },
    {
      title: '第 2 类考点词',
      define: '当其出现 60% 概率考察',
      require: '熟记 10 遍以上',
      description: '重要考点词，需要熟练掌握词义、同义词及在真题中的命题方式。这些词汇在考试中出现频率较高，是提升阅读分数的重要保障。',
    },
    {
      title: '第 3 类考点词',
      define: '阅读中被考察过的单词，是阅读的考点词',
      require: '熟记 5 遍以上',
      description: '次重要考点词，需要掌握词义、同义词及在真题中的命题方式。这些词汇在考试中也有出现，掌握它们有助于进一步提高成绩。',
    },
  ]
  const allData = categories.map(category => ({ ...category, words: [] }))
  let index = -1
  let wordNo = 0
  const lines = readFileSync(join(ROOT, 'src/pages/reading/538keyword.md'), 'utf8').split('\n')
  for (const rawLine of lines) {
    const line = rawLine.trim()
    if (!line)
      continue
    if (line.startsWith('|---')) {
      index += 1
      continue
    }
    const parts = line.split('|')
    if (parts.length >= 5 && parts[0]) {
      wordNo += 1
      const p = parts.map(part => part.trim())
      const replaces = p[4].split(/,|，/).map(s => s.trim()).filter(Boolean)
      const remark = p.length === 6 ? p[5] : ''
      const pos = p[2] ? p[2].split('/').map(s => s.trim()).filter(Boolean) : []
      const meanings = p[3] ? p[3].split('/').map(s => s.trim()).filter(Boolean) : []
      allData[index].words.push([wordNo, p[1], pos, meanings, replaces, remark])
    }
  }
  return allData
}

/** Write only when the generated content differs, keeping mtimes stable otherwise. */
function emit(file, buildContent) {
  const target = join(ROOT, file)
  const content = buildContent()
  try {
    if (readFileSync(target, 'utf8') === content)
      return false
  }
  catch {
    // Missing artifact: write it below.
  }
  writeFileSync(target, content)
  return true
}

export function generate() {
  const written = [
    emit('src/pages/vocabulary/vocabulary.ts', () => `import type { VocabularyData } from '~/types/vocabulary'

/**
  * pos = part of speech
  * Generated from vocabulary.txt by scripts/generate-data.mjs — do not edit.
  */

const vocabulary: VocabularyData = ${JSON.stringify(parseVocabulary(), null, 2)}

export default vocabulary
`),
    emit('src/pages/listening/listening_words.js', () => `// Generated from listening179.json by scripts/generate-data.mjs — do not edit.
export default ${JSON.stringify(parseListening(), null, 2)}
`),
    emit('src/pages/reading/reading538words.js', () => `// Generated from 538keyword.md by scripts/generate-data.mjs — do not edit.
export default ${JSON.stringify(parseReading(), null, 2)}
`),
  ]
  return written.filter(Boolean).length
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const changed = generate()
  console.log(changed > 0
    ? `Regenerated ${changed} data file(s)`
    : 'All generated data files up to date')
}

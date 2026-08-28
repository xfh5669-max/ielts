import type { VocabularyCategory, VocabularyItem } from '../src/types/vocabulary'
import { describe, expect, it } from 'vitest'
import { createSpellingSession, isCorrectSpelling, normalizeInput, typingAccuracy, typingWpm } from '../src/composables/practice'

function item(id: number, ...word: string[]): VocabularyItem {
  return { id, word, pos: 'n.', meaning: '', example: '', extra: '-' }
}

function chapter(...items: VocabularyItem[]): VocabularyCategory {
  return { label: '01_test', audio: '', groupCount: 1, wordCount: items.length, words: [items] }
}

describe('isCorrectSpelling', () => {
  it('matches case-insensitively and trims whitespace', () => {
    expect(isCorrectSpelling(['atmosphere'], '  Atmosphere ')).toBe(true)
  })

  it('accepts any variant of a multi-spelling word', () => {
    expect(isCorrectSpelling(['colour', 'color'], 'color')).toBe(true)
  })

  it('rejects wrong spellings', () => {
    expect(isCorrectSpelling(['atmosphere'], 'atmospher')).toBe(false)
  })
})

describe('typing scoring', () => {
  it('accuracy is 100 on empty input', () => {
    expect(typingAccuracy('word', '')).toBe(100)
  })

  it('accuracy counts same-position matches', () => {
    expect(typingAccuracy('abcd', 'abxd')).toBe(75)
  })

  it('wpm counts 5 characters as one word per minute', () => {
    expect(typingWpm(5, 60000)).toBe(1)
    expect(typingWpm(50, 60000)).toBe(10)
  })

  it('wpm is 0 when no time has elapsed', () => {
    expect(typingWpm(10, 0)).toBe(0)
  })

  it('normalizeInput replaces unicode spaces', () => {
    expect(normalizeInput('a\u00A0b\u3000c')).toBe('a b c')
  })
})

describe('createSpellingSession', () => {
  it('keeps practice state out of the data', () => {
    const session = createSpellingSession()
    const data = chapter(item(1, 'colour', 'color'))
    session.submit(data.words[0][0], 'colour')
    expect(data.words[0][0]).toEqual(item(1, 'colour', 'color'))
  })

  it('counts untouched words as missing', () => {
    const session = createSpellingSession()
    expect(session.statsOf(chapter(item(1, 'a'), item(2, 'b')))).toEqual({ missing: 2, correct: 0, error: 0 })
  })

  it('judges submissions and reports stats', () => {
    const session = createSpellingSession()
    const data = chapter(item(1, 'colour', 'color'), item(2, 'atmosphere'))
    session.submit(data.words[0][0], 'color')
    session.submit(data.words[0][1], 'atmosfer')
    expect(session.statsOf(data)).toEqual({ missing: 0, correct: 1, error: 1 })
    expect(session.errorsOf(data)).toEqual([item(2, 'atmosphere')])
  })

  it('clears an entry on empty input', () => {
    const session = createSpellingSession()
    const data = chapter(item(1, 'colour'))
    session.submit(data.words[0][0], 'wrong')
    session.submit(data.words[0][0], '   ')
    expect(session.entryOf(1)).toEqual({ value: '', error: false, revealed: false })
  })

  it('entryOf is read-only and never creates state', () => {
    const session = createSpellingSession()
    expect(session.entryOf(42)).toEqual({ value: '', error: false, revealed: false })
    expect(session.statsOf(chapter(item(42, 'x')))).toEqual({ missing: 1, correct: 0, error: 0 })
  })

  it('toggles revealed per word', () => {
    const session = createSpellingSession()
    session.toggleRevealed(7)
    expect(session.entryOf(7).revealed).toBe(true)
    session.toggleRevealed(7)
    expect(session.entryOf(7).revealed).toBe(false)
  })
})

import type { VocabularyCategory, VocabularyItem } from '~/types/vocabulary'
import { reactive } from 'vue'
import { normalizeQuery } from './search'

/**
 * Practice session module.
 *
 * Pure judging/scoring functions plus per-word practice state, keyed by word
 * id and kept OUT of the generated vocabulary data. Pages cross this one
 * interface; the data files stay content-only.
 */

/** Replace non-breaking and other unicode spaces with regular spaces. */
export function normalizeInput(input: string): string {
  return input.replace(/[\u00A0\u2000-\u200B\u202F\u205F\u3000]/g, ' ')
}

/** A spelling is correct when it matches any variant of the word, case-insensitively. */
export function isCorrectSpelling(words: string[], input: string): boolean {
  const value = normalizeQuery(input)
  return words.some(word => word.toLowerCase().trim() === value)
}

/** Percentage of typed characters that match the target at the same position. */
export function typingAccuracy(target: string, input: string): number {
  if (input.length === 0)
    return 100
  let correct = 0
  for (let i = 0; i < input.length; i++) {
    if (input[i] === target[i])
      correct++
  }
  return Math.round((correct / input.length) * 100)
}

/** Standard WPM where one word counts as 5 characters. */
export function typingWpm(chars: number, elapsedMs: number): number {
  const minutes = elapsedMs / 1000 / 60
  if (minutes <= 0)
    return 0
  return Math.round(chars / 5 / minutes)
}

export interface SpellingEntry {
  value: string
  error: boolean
  revealed: boolean
}

const EMPTY_ENTRY: SpellingEntry = Object.freeze({ value: '', error: false, revealed: false }) as SpellingEntry

export interface SpellingSession {
  /** Read-only view of a word's practice state; never creates entries. */
  entryOf: (id: number) => SpellingEntry
  /** Judge one input against the word; empty input clears the entry. */
  submit: (item: VocabularyItem, input: string) => void
  toggleRevealed: (id: number) => void
  statsOf: (chapter: VocabularyCategory) => { missing: number, correct: number, error: number }
  errorsOf: (chapter: VocabularyCategory) => VocabularyItem[]
}

/** Practice state lives here, not in the generated data. */
export function createSpellingSession(): SpellingSession {
  const entries = reactive<Record<number, SpellingEntry>>({})

  function entryOf(id: number): SpellingEntry {
    return entries[id] ?? EMPTY_ENTRY
  }

  function entry(id: number): SpellingEntry {
    return entries[id] ?? (entries[id] = { value: '', error: false, revealed: false })
  }

  function submit(item: VocabularyItem, input: string): void {
    const state = entry(item.id)
    const value = normalizeQuery(input)
    if (value.length === 0) {
      state.value = ''
      state.error = false
      return
    }
    state.value = value
    state.error = !isCorrectSpelling(item.word, value)
  }

  function toggleRevealed(id: number): void {
    const state = entry(id)
    state.revealed = !state.revealed
  }

  function statsOf(chapter: VocabularyCategory) {
    let missing = 0
    let correct = 0
    let error = 0
    for (const group of chapter.words) {
      for (const item of group) {
        const state = entries[item.id]
        if (state?.value) {
          if (state.error)
            error++
          else
            correct++
        }
        else {
          missing++
        }
      }
    }
    return { missing, correct, error }
  }

  function errorsOf(chapter: VocabularyCategory): VocabularyItem[] {
    const result: VocabularyItem[] = []
    for (const group of chapter.words) {
      for (const item of group) {
        if (entries[item.id]?.error)
          result.push(item)
      }
    }
    return result
  }

  return { entryOf, submit, toggleRevealed, statsOf, errorsOf }
}

/** Pure vocabulary content. Practice state lives in composables/practice.ts, not here. */
export interface VocabularyItem {
  id: number
  word: string[]
  pos: string
  meaning: string
  example: string
  extra: string
}

export interface VocabularyCategory {
  label: string
  audio: string
  groupCount: number
  wordCount: number
  words: VocabularyItem[][]
}

export interface VocabularyData {
  [key: string]: VocabularyCategory
}

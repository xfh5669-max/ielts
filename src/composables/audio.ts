/** Build the public asset path for a vocabulary chapter audio file. */
export function vocabularyChapterSrc(label: string): string {
  return `vocabulary/audio/${label}.mp3`
}

/**
 * The single audio playback module: at most one audio plays at a time.
 *
 * Asset path conventions (vocabulary chapter audio, 179 listening words)
 * live behind this interface, so call sites never construct paths themselves.
 */
class AudioManager {
  private static instance: AudioManager
  private activeAudio: HTMLAudioElement | null = null

  private constructor() {}

  static getInstance(): AudioManager {
    if (!AudioManager.instance)
      AudioManager.instance = new AudioManager()

    return AudioManager.instance
  }

  /** Play a file, stopping whatever is currently playing. Resolves when playback ends. */
  play(src: string): Promise<void> {
    this.stop()

    return new Promise((resolve, reject) => {
      const audio = new Audio(src)
      this.activeAudio = audio

      audio.onended = () => {
        this.activeAudio = null
        resolve()
      }

      audio.onerror = () => {
        this.activeAudio = null
        reject(new Error(`Audio playback failed: ${src}`))
      }

      audio.play().catch(reject)
    })
  }

  stop(): void {
    if (this.activeAudio) {
      this.activeAudio.pause()
      this.activeAudio = null
    }
  }

  /** Fire-and-forget vocabulary word audio; failures are logged, not thrown. */
  playVocabularyWord(chapter: string, word: string): void {
    this.play(`vocabulary/audio/${chapter}/${word}.mp3`)
      .catch(error => console.error('Failed to play audio:', error))
  }

  /** Fire-and-forget listening 179 keyword audio; failures are logged, not thrown. */
  playListeningWord(word: string): void {
    this.play(`179_audios/${word}.mp3`)
      .catch(error => console.error('Failed to play audio:', error))
  }
}

export const audioManager = AudioManager.getInstance()

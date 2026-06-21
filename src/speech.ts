import { useCallback, useEffect, useRef, useState } from 'react'

// Minimalne typowanie Web Speech API (nie ma go w domyślnych typach DOM).
interface SpeechRecognitionAlternative {
  transcript: string
}
interface SpeechRecognitionResult {
  0: SpeechRecognitionAlternative
  isFinal: boolean
  length: number
}
interface SpeechRecognitionResultList {
  length: number
  [index: number]: SpeechRecognitionResult
}
interface SpeechRecognitionEvent extends Event {
  resultIndex: number
  results: SpeechRecognitionResultList
}
interface SpeechRecognitionErrorEvent extends Event {
  error: string
}
interface SpeechRecognitionLike {
  lang: string
  continuous: boolean
  interimResults: boolean
  start(): void
  stop(): void
  abort(): void
  onresult: ((e: SpeechRecognitionEvent) => void) | null
  onerror: ((e: SpeechRecognitionErrorEvent) => void) | null
  onend: (() => void) | null
}
type SpeechRecognitionCtor = new () => SpeechRecognitionLike

function getRecognitionCtor(): SpeechRecognitionCtor | null {
  const w = window as unknown as {
    SpeechRecognition?: SpeechRecognitionCtor
    webkitSpeechRecognition?: SpeechRecognitionCtor
  }
  return w.SpeechRecognition ?? w.webkitSpeechRecognition ?? null
}

export const speechSupported = getRecognitionCtor() !== null

export interface UseSpeech {
  supported: boolean
  listening: boolean
  /** Tekst rozpoznany od ostatniego startu (final + interim). */
  transcript: string
  error: string | null
  /** Rozpocznij nasłuch; opcjonalny tekst początkowy do którego dopisujemy. */
  start: (initial?: string) => void
  stop: () => void
}

/**
 * Hook nasłuchu głosowego (pl-PL) z transkrypcją na żywo.
 * `transcript` aktualizuje się w trakcie mówienia.
 */
export function useSpeech(): UseSpeech {
  const [listening, setListening] = useState(false)
  const [transcript, setTranscript] = useState('')
  const [error, setError] = useState<string | null>(null)

  const recRef = useRef<SpeechRecognitionLike | null>(null)
  const baseRef = useRef('') // tekst sprzed startu, do którego dopisujemy

  const stop = useCallback(() => {
    recRef.current?.stop()
  }, [])

  const start = useCallback((initial = '') => {
    const Ctor = getRecognitionCtor()
    if (!Ctor) {
      setError('Brak wsparcia rozpoznawania mowy w tej przeglądarce.')
      return
    }
    // jeśli już nasłuchuje, zignoruj
    if (recRef.current) return

    setError(null)
    baseRef.current = initial ? initial.trimEnd() + ' ' : ''
    setTranscript(initial)

    const rec = new Ctor()
    rec.lang = 'pl-PL'
    // continuous=false: jedno wypowiedzenie na sesję. Eliminuje androidowy bug,
    // w którym silnik powtarza całą frazę jako kolejne wyniki „final" (dublowanie).
    // Po pauzie nasłuch się kończy; ponowne tapnięcie mikrofonu dopisuje dalej.
    rec.continuous = false
    rec.interimResults = true

    rec.onresult = (e) => {
      // Odbudowujemy CAŁĄ transkrypcję od zera z bieżącej listy wyników.
      // Dzięki temu powtórzone zdarzenie onresult (częste na Androidzie przy
      // continuous=true) nadpisuje tekst zamiast go doklejać — koniec z dublowaniem.
      let full = ''
      for (let i = 0; i < e.results.length; i++) {
        full += e.results[i][0].transcript
      }
      setTranscript((baseRef.current + full).replace(/\s+/g, ' ').trimStart())
    }

    rec.onerror = (e) => {
      if (e.error === 'no-speech') {
        setError('Nie wykryto mowy. Spróbuj ponownie.')
      } else if (e.error === 'not-allowed' || e.error === 'service-not-allowed') {
        setError('Brak dostępu do mikrofonu. Zezwól na mikrofon w ustawieniach.')
      } else if (e.error === 'aborted') {
        // celowe przerwanie — bez komunikatu
      } else {
        setError('Błąd rozpoznawania mowy: ' + e.error)
      }
    }

    rec.onend = () => {
      setListening(false)
      recRef.current = null
    }

    recRef.current = rec
    try {
      rec.start()
      setListening(true)
    } catch {
      recRef.current = null
      setError('Nie udało się uruchomić mikrofonu.')
    }
  }, [])

  // Sprzątanie przy odmontowaniu
  useEffect(() => {
    return () => {
      recRef.current?.abort()
      recRef.current = null
    }
  }, [])

  return { supported: speechSupported, listening, transcript, error, start, stop }
}

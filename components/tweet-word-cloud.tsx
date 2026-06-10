'use client'

import { useMemo } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import type { WordFrequency } from '@/lib/types'

interface TweetWordCloudProps {
  words: WordFrequency[]
  onWordClick?: (word: string) => void
  selectedWord?: string
}

export function TweetWordCloud({ words, onWordClick, selectedWord }: TweetWordCloudProps) {
  // Calcular tamaños de fuente basados en frecuencia
  const cloudData = useMemo(() => {
    if (words.length === 0) return []

    const maxFreq = Math.max(...words.map(w => w.frequency))
    const minFreq = Math.min(...words.map(w => w.frequency))
    const range = maxFreq - minFreq || 1

    return words.map(word => ({
      ...word,
      fontSize: 12 + ((word.frequency - minFreq) / range) * 48,
      opacity: 0.6 + ((word.frequency - minFreq) / range) * 0.4
    }))
  }, [words])

  // Barajar las palabras para una distribución más natural
  const shuffledWords = useMemo(() => {
    return [...cloudData].sort(() => Math.random() - 0.5)
  }, [cloudData])

  const getColorByFrequency = (frequency: number, maxFreq: number) => {
    const ratio = frequency / maxFreq
    if (ratio > 0.7) return 'text-blue-600 dark:text-blue-400'
    if (ratio > 0.4) return 'text-cyan-600 dark:text-cyan-400'
    return 'text-slate-500 dark:text-slate-400'
  }

  if (words.length === 0) {
    return (
      <Card className="col-span-12 lg:col-span-6">
        <CardHeader>
          <CardTitle>Nube de Palabras</CardTitle>
        </CardHeader>
        <CardContent className="h-96 flex items-center justify-center">
          <p className="text-muted-foreground">No hay tweets disponibles</p>
        </CardContent>
      </Card>
    )
  }

  const maxFreq = Math.max(...words.map(w => w.frequency))

  return (
    <Card className="col-span-12 lg:col-span-6">
      <CardHeader>
        <CardTitle className="text-lg">Nube de Palabras</CardTitle>
        <p className="text-xs text-muted-foreground mt-1">
          Haz clic en una palabra para filtrar
        </p>
      </CardHeader>
      <CardContent>
        <div className="h-96 overflow-y-auto flex flex-wrap gap-3 items-center justify-center p-6 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900/50">
          {shuffledWords.map(word => (
            <button
              key={word.word}
              onClick={() => onWordClick?.(word.word)}
              className={`
                transition-all duration-200 whitespace-nowrap
                ${selectedWord === word.word 
                  ? 'text-amber-600 dark:text-amber-400 font-bold scale-110' 
                  : getColorByFrequency(word.frequency, maxFreq)
                }
                hover:text-amber-600 dark:hover:text-amber-400 hover:scale-105
              `}
              style={{
                fontSize: `${word.fontSize}px`,
                opacity: word.opacity
              }}
              title={`Apariciones: ${word.frequency}`}
            >
              {word.word}
            </button>
          ))}
        </div>
        <div className="mt-4 text-xs text-muted-foreground space-y-1">
          <p>📊 Total de palabras únicas: <span className="font-semibold">{words.length}</span></p>
          <p>🔤 Palabra más frecuente: <span className="font-semibold">{words[0]?.word}</span> ({words[0]?.frequency} veces)</p>
        </div>
      </CardContent>
    </Card>
  )
}

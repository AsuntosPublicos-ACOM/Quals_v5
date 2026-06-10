'use client'

import { useState, useEffect, useMemo } from 'react'
import { Loader2 } from 'lucide-react'
import type { Congresista, Sector, TweetFilters } from '@/lib/types'
import { fetchMultipleCongresistaTweets } from '@/lib/twitter-service'
import { filterTweetsByFilters, generateWordFrequencies } from '@/lib/tweet-utils'
import { TweetFiltersPanel } from './tweet-filters'
import { TweetWordCloud } from './tweet-word-cloud'
import { TweetList } from './tweet-list'

interface TweetAnalysisProps {
  congresistas: Congresista[]
  sectores: Sector[]
}

export function TweetAnalysis({ congresistas, sectores }: TweetAnalysisProps) {
  const [tweets, setTweets] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [filters, setFilters] = useState<TweetFilters>({
    fechaDesde: undefined,
    fechaHasta: undefined,
    sectores: [],
    partidos: [],
    legisladores: []
  })
  const [selectedWord, setSelectedWord] = useState<string>()

  // Cargar tweets al montar el componente
  useEffect(() => {
    const loadTweets = async () => {
      try {
        setLoading(true)
        const allTweets = await fetchMultipleCongresistaTweets(congresistas)
        setTweets(allTweets)
      } catch (error) {
        console.error('Error loading tweets:', error)
      } finally {
        setLoading(false)
      }
    }

    loadTweets()
  }, [congresistas])

  // Filtrar tweets según filtros activos
  const filteredTweets = useMemo(() => {
    let filtered = filterTweetsByFilters(tweets, filters)

    // Filtrar por palabra seleccionada si hay una
    if (selectedWord) {
      filtered = filtered.filter(tweet =>
        tweet.texto.toLowerCase().includes(selectedWord.toLowerCase())
      )
    }

    return filtered
  }, [tweets, filters, selectedWord])

  // Generar frecuencias de palabras a partir de tweets filtrados
  const wordFrequencies = useMemo(() => {
    return generateWordFrequencies(filteredTweets)
  }, [filteredTweets])

  // Obtener lista única de partidos
  const partidos = useMemo(() => {
    return Array.from(new Set(congresistas.map(c => c.partido))).sort()
  }, [congresistas])

  // Obtener lista de legisladores con sus IDs
  const legisladores = useMemo(() => {
    return congresistas.map(c => ({ id: c.id, nombre: c.nombre })).sort((a, b) => a.nombre.localeCompare(b.nombre))
  }, [congresistas])

  const handleWordClick = (word: string) => {
    setSelectedWord(selectedWord === word ? undefined : word)
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
        <span className="ml-2 text-muted-foreground">Cargando tweets...</span>
      </div>
    )
  }

  return (
    <div className="space-y-4">
      {/* Resumen de datos */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 text-sm">
        <div className="border rounded-lg p-3 bg-slate-50 dark:bg-slate-900/50">
          <p className="text-muted-foreground text-xs">Total de tweets</p>
          <p className="text-lg font-bold">{tweets.length}</p>
        </div>
        <div className="border rounded-lg p-3 bg-slate-50 dark:bg-slate-900/50">
          <p className="text-muted-foreground text-xs">Tweets filtrados</p>
          <p className="text-lg font-bold">{filteredTweets.length}</p>
        </div>
        <div className="border rounded-lg p-3 bg-slate-50 dark:bg-slate-900/50">
          <p className="text-muted-foreground text-xs">Palabras únicas</p>
          <p className="text-lg font-bold">{wordFrequencies.length}</p>
        </div>
        <div className="border rounded-lg p-3 bg-slate-50 dark:bg-slate-900/50">
          <p className="text-muted-foreground text-xs">Legisladores</p>
          <p className="text-lg font-bold">{congresistas.length}</p>
        </div>
      </div>

      {/* Grid principal: Filtros + Nube + Tweets */}
      <div className="grid grid-cols-12 gap-4">
        {/* Filtros */}
        <TweetFiltersPanel
          filters={filters}
          onFiltersChange={setFilters}
          partidos={partidos}
          legisladores={legisladores}
          sectores={sectores}
        />

        {/* Nube de palabras y lista de tweets */}
        <div className="col-span-12 lg:col-span-9 grid grid-cols-12 gap-4">
          <TweetWordCloud
            words={wordFrequencies}
            onWordClick={handleWordClick}
            selectedWord={selectedWord}
          />
          <TweetList
            tweets={filteredTweets}
            highlightWord={selectedWord}
            emptyMessage={
              selectedWord
                ? `No hay tweets que contengan "${selectedWord}"`
                : 'No hay tweets disponibles con los filtros seleccionados'
            }
          />
        </div>
      </div>
    </div>
  )
}

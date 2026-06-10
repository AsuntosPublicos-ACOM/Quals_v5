'use client'

import { useState } from 'react'
import { X, Calendar } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { MultiSelect } from '@/components/ui/multi-select'
import type { TweetFilters } from '@/lib/types'

interface TweetFiltersProps {
  filters: TweetFilters
  onFiltersChange: (filters: TweetFilters) => void
  partidos: string[]
  legisladores: Array<{ id: string; nombre: string }>
  sectores: Array<{ id: string; name: string }>
}

export function TweetFiltersPanel({
  filters,
  onFiltersChange,
  partidos,
  legisladores,
  sectores
}: TweetFiltersProps) {
  const [fechaDesde, setFechaDesde] = useState(filters.fechaDesde || '')
  const [fechaHasta, setFechaHasta] = useState(filters.fechaHasta || '')

  const handleDateChange = () => {
    onFiltersChange({
      ...filters,
      fechaDesde: fechaDesde || undefined,
      fechaHasta: fechaHasta || undefined
    })
  }

  const handlePartidosChange = (valores: string[]) => {
    onFiltersChange({
      ...filters,
      partidos: valores
    })
  }

  const handleSectoresChange = (valores: string[]) => {
    onFiltersChange({
      ...filters,
      sectores: valores
    })
  }

  const handleLegisladoresChange = (valores: string[]) => {
    onFiltersChange({
      ...filters,
      legisladores: valores
    })
  }

  const handleClearFilters = () => {
    setFechaDesde('')
    setFechaHasta('')
    onFiltersChange({
      fechaDesde: undefined,
      fechaHasta: undefined,
      sectores: [],
      partidos: [],
      legisladores: []
    })
  }

  const hasActiveFilters = filters.fechaDesde || filters.fechaHasta || 
    filters.partidos.length > 0 || filters.sectores.length > 0 || filters.legisladores.length > 0

  return (
    <Card className="col-span-12 lg:col-span-3">
      <CardHeader>
        <CardTitle className="flex items-center justify-between">
          <span>Filtros</span>
          {hasActiveFilters && (
            <Button
              variant="ghost"
              size="sm"
              onClick={handleClearFilters}
              className="h-6 px-2 text-xs"
            >
              <X className="h-4 w-4 mr-1" />
              Limpiar
            </Button>
          )}
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Filtro de Fechas */}
        <div className="space-y-3">
          <label className="text-sm font-semibold flex items-center gap-2">
            <Calendar className="h-4 w-4" />
            Período
          </label>
          <div className="space-y-2">
            <div>
              <label className="text-xs text-muted-foreground">Desde</label>
              <input
                type="date"
                value={fechaDesde}
                onChange={(e) => setFechaDesde(e.target.value)}
                onBlur={handleDateChange}
                className="w-full px-2 py-1 text-sm border rounded-md dark:bg-slate-800 dark:border-slate-600"
              />
            </div>
            <div>
              <label className="text-xs text-muted-foreground">Hasta</label>
              <input
                type="date"
                value={fechaHasta}
                onChange={(e) => setFechaHasta(e.target.value)}
                onBlur={handleDateChange}
                className="w-full px-2 py-1 text-sm border rounded-md dark:bg-slate-800 dark:border-slate-600"
              />
            </div>
          </div>
        </div>

        {/* Filtro de Partidos */}
        <div className="space-y-2">
          <label className="text-sm font-semibold">Partido</label>
          <MultiSelect
            options={partidos.map(p => ({ value: p, label: p }))}
            selected={filters.partidos}
            onSelectionChange={handlePartidosChange}
            placeholder="Seleccionar partidos..."
          />
        </div>

        {/* Filtro de Sectores */}
        <div className="space-y-2">
          <label className="text-sm font-semibold">Sector</label>
          <MultiSelect
            options={sectores.map(s => ({ value: s.id, label: s.name }))}
            selected={filters.sectores}
            onSelectionChange={handleSectoresChange}
            placeholder="Seleccionar sectores..."
          />
        </div>

        {/* Filtro de Legisladores */}
        <div className="space-y-2">
          <label className="text-sm font-semibold">Legislador</label>
          <MultiSelect
            options={legisladores.map(l => ({ value: l.id, label: l.nombre }))}
            selected={filters.legisladores}
            onSelectionChange={handleLegisladoresChange}
            placeholder="Seleccionar legisladores..."
          />
        </div>
      </CardContent>
    </Card>
  )
}

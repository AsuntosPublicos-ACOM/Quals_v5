'use client'

import { useState, useMemo, useEffect } from 'react'
import { ArrowLeft, Search, X, Star, Users, Building2 } from 'lucide-react'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { congresistas, sectores } from '@/lib/data'
import { CongresistDetail } from './congresista-detail'
import { MultiSelect } from '@/components/ui/multi-select'
import { SortableHead } from '@/components/ui/sortable-head'
import { useSortableTable } from '@/hooks/use-sortable-table'
import type { Congresista, TipoLegislador } from '@/lib/types'

interface CongressListProps {
  onBack: () => void
  favoriteCongresistas?: string[]
  onToggleFavoriteCongresista?: (id: string) => void
}

// Colores por partido
const PARTY_COLORS: Record<string, string> = {
  'Fuerza Nacional': 'bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-300',
  'Accion Popular': 'bg-amber-100 dark:bg-amber-900/30 text-amber-700 dark:text-amber-300',
  'Peru Libre': 'bg-rose-100 dark:bg-rose-900/30 text-rose-700 dark:text-rose-300',
  'Alianza para el Progreso': 'bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300',
  'Movimiento Regional': 'bg-cyan-100 dark:bg-cyan-900/30 text-cyan-700 dark:text-cyan-300',
  'Renovacion Popular': 'bg-purple-100 dark:bg-purple-900/30 text-purple-700 dark:text-purple-300',
  'default': 'bg-gray-100 dark:bg-gray-900/30 text-gray-700 dark:text-gray-300'
}

const getPartyColor = (partido: string): string => PARTY_COLORS[partido] || PARTY_COLORS.default

export function CongressList({ onBack, favoriteCongresistas = [], onToggleFavoriteCongresista }: CongressListProps) {
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedPartidos, setSelectedPartidos] = useState<string[]>([])
  const [selectedRegiones, setSelectedRegiones] = useState<string[]>([])
  const [selectedComisiones, setSelectedComisiones] = useState<string[]>([])
  const [selectedSectores, setSelectedSectores] = useState<string[]>([])
  const [selectedCongresista, setSelectedCongresista] = useState<Congresista | null>(null)
  const [legisladorTab, setLegisladorTab] = useState<TipoLegislador>('diputado')

  // Limpiar filtros de comisiones y sectores al cambiar de pestaña
  useEffect(() => {
    setSelectedComisiones([])
    setSelectedSectores([])
  }, [legisladorTab])

  const partidos = useMemo(() => 
    Array.from(new Set(congresistas.map(c => c.partido))).sort(),
    []
  )

  const regions = useMemo(() =>
    Array.from(new Set(congresistas.map(c => c.region))).sort(),
    []
  )

  const comisiones = useMemo(() =>
    Array.from(new Set(congresistas.flatMap(c => c.topComisiones?.flatMap(com => com.comisiones) || []))).sort(),
    []
  )

  const sectoresUnicos = useMemo(() =>
    Array.from(new Set(congresistas.flatMap(c => c.topComisiones?.map(com => com.sectorId) || []))).sort(),
    []
  )

  const filteredCongresistas = useMemo<Congresista[]>(() => {
    return congresistas.filter(c => {
      const matchesTipo = c.tipo === legisladorTab
      const matchesSearch = c.nombre.toLowerCase().includes(searchQuery.toLowerCase())
      const matchesPartido = selectedPartidos.length === 0 || selectedPartidos.includes(c.partido)
      const matchesRegion = selectedRegiones.length === 0 || selectedRegiones.includes(c.region)
      const matchesComisión = selectedComisiones.length === 0 ||
        c.topComisiones?.some(com => com.comisiones.some(co => selectedComisiones.includes(co)))
      const matchesSector = selectedSectores.length === 0 ||
        c.topComisiones?.some(com => selectedSectores.includes(com.sectorId))
      return matchesTipo && matchesSearch && matchesPartido && matchesRegion && matchesComisión && matchesSector
    })
  }, [searchQuery, selectedPartidos, selectedRegiones, selectedComisiones, selectedSectores, legisladorTab])

  const { sort, toggleSort, sortedData: sortedCongresistas } = useSortableTable(filteredCongresistas)

  const hasActiveFilters = searchQuery !== '' || selectedPartidos.length > 0 || selectedRegiones.length > 0 || selectedComisiones.length > 0 || selectedSectores.length > 0

  const clearFilters = () => {
    setSearchQuery('')
    setSelectedPartidos([])
    setSelectedRegiones([])
    setSelectedComisiones([])
    setSelectedSectores([])
  }

  if (selectedCongresista) {
    return (
      <CongresistDetail
        congresista={selectedCongresista}
        onBack={() => setSelectedCongresista(null)}
      />
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <Button variant="ghost" size="icon" onClick={onBack}>
          <ArrowLeft className="h-4 w-4" />
        </Button>
        <h1 className="text-3xl font-bold text-foreground">Legisladores</h1>
      </div>

      {/* Tabs para Diputados y Senadores */}
      <Tabs value={legisladorTab} onValueChange={(v) => setLegisladorTab(v as TipoLegislador)} className="w-full">
        <TabsList className="grid w-full max-w-md grid-cols-2">
          <TabsTrigger value="diputado" className="flex items-center gap-2">
            <Users className="h-4 w-4" />
            Diputados
          </TabsTrigger>
          <TabsTrigger value="senador" className="flex items-center gap-2">
            <Building2 className="h-4 w-4" />
            Senadores
          </TabsTrigger>
        </TabsList>
      </Tabs>

      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Búsqueda y filtros</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center gap-2 border border-input rounded-md px-3 py-2 text-sm bg-background">
            <Search className="h-4 w-4 text-muted-foreground" />
            <input
              placeholder="Buscar por nombre..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="flex-1 bg-transparent outline-none placeholder:text-muted-foreground"
            />
            {searchQuery && (
              <button onClick={() => setSearchQuery('')} className="text-muted-foreground hover:text-foreground">
                <X className="h-4 w-4" />
              </button>
            )}
          </div>

          <div className={`grid gap-3 grid-cols-1 sm:grid-cols-2 ${legisladorTab === 'diputado' ? 'lg:grid-cols-4' : 'lg:grid-cols-2'}`}>
            <div className="space-y-1.5">
              <label className="text-sm font-medium">Bancada</label>
              <MultiSelect
                options={partidos.map(p => ({ value: p, label: p }))}
                selected={selectedPartidos}
                onChange={setSelectedPartidos}
                placeholder="Todas las bancadas"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-sm font-medium">Región</label>
              <MultiSelect
                options={regions.map(r => ({ value: r, label: r }))}
                selected={selectedRegiones}
                onChange={setSelectedRegiones}
                placeholder="Todas las regiones"
              />
            </div>

            {legisladorTab === 'diputado' && (
              <>
                <div className="space-y-1.5">
                  <label className="text-sm font-medium">Comisión</label>
                  <MultiSelect
                    options={comisiones.map(c => ({ value: c, label: c }))}
                    selected={selectedComisiones}
                    onChange={setSelectedComisiones}
                    placeholder="Todas las comisiones"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-sm font-medium">Sector</label>
                  <MultiSelect
                    options={sectoresUnicos.map(id => ({ value: id, label: sectores.find(s => s.id === id)?.name ?? id }))}
                    selected={selectedSectores}
                    onChange={setSelectedSectores}
                    placeholder="Todos los sectores"
                  />
                </div>
              </>
            )}
          </div>

          {hasActiveFilters && (
            <div className="flex justify-end">
              <Button variant="outline" size="sm" onClick={clearFilters}>
                <X className="h-3 w-3 mr-1" />
                Limpiar filtros
              </Button>
            </div>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-lg">
            {legisladorTab === 'diputado' ? 'Diputados' : 'Senadores'} ({filteredCongresistas.length})
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <Table>
                <TableHeader>
                  <TableRow className="bg-muted/50">
                    <TableHead className="w-[36px]" />
                    <TableHead className="w-[50px]" />
                    <SortableHead column="nombre" sort={sort} onSort={toggleSort} className="w-[200px]">Nombre</SortableHead>
                    <SortableHead column="partido" sort={sort} onSort={toggleSort} className="w-[150px]">Bancada</SortableHead>
                    <SortableHead column="region" sort={sort} onSort={toggleSort} className="w-[120px]">Región</SortableHead>
                    {legisladorTab === 'senador' && (
                      <TableHead className="w-[120px]">Redes sociales</TableHead>
                    )}
                    {legisladorTab === 'diputado' && (
                      <>
                        <TableHead className="w-[200px]">Comisiones actuales</TableHead>
                        <SortableHead column="proyectosCount" sort={sort} onSort={toggleSort} className="w-[100px] text-center">PL presentados</SortableHead>
                        <SortableHead column="leyesAprobadas" sort={sort} onSort={toggleSort} className="w-[100px] text-center">N° leyes aprobadas</SortableHead>
                        <TableHead className="w-[200px]">Top 3 sectores</TableHead>
                        <TableHead className="w-[100px]">RRSS</TableHead>
                      </>
                    )}
                  </TableRow>
                </TableHeader>
              <TableBody>
                {sortedCongresistas.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={legisladorTab === 'diputado' ? 10 : 6} className="h-24 text-center text-muted-foreground">
                      No se encontraron congresistas
                    </TableCell>
                  </TableRow>
                ) : (
                  sortedCongresistas.map((congresista) => (
                    <TableRow key={congresista.id} className="hover:bg-muted/50">
                      <TableCell className="pr-0">
                        <button
                          onClick={() => onToggleFavoriteCongresista?.(congresista.id)}
                          className="p-1 rounded hover:bg-muted transition-colors"
                          title={favoriteCongresistas.includes(congresista.id) ? 'Quitar de favoritos' : 'Agregar a favoritos'}
                        >
                          <Star className={`h-3.5 w-3.5 ${favoriteCongresistas.includes(congresista.id) ? 'fill-amber-400 text-amber-400' : 'text-muted-foreground'}`} />
                        </button>
                      </TableCell>
                      <TableCell>
                        <Avatar className="h-8 w-8">
                          <AvatarFallback className="bg-primary/10 text-xs">
                            {congresista.nombre.split(' ').map(n => n[0]).join('').slice(0, 2)}
                          </AvatarFallback>
                        </Avatar>
                      </TableCell>
                      <TableCell>
                        <button
                          onClick={() => setSelectedCongresista(congresista)}
                          className="font-medium text-primary hover:underline cursor-pointer"
                        >
                          {congresista.nombre}
                        </button>
                      </TableCell>
                      <TableCell>
                        <Badge className={`text-[10px] ${getPartyColor(congresista.partido)}`}>
                          {congresista.partido}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-sm text-muted-foreground">
                        {congresista.region}
                      </TableCell>
                      {legisladorTab === 'senador' && (
                        <TableCell>
                          <div className="flex items-center gap-2">
                            {congresista.redesSociales?.x && (
                              <a
                                href={congresista.redesSociales.x}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="text-muted-foreground hover:text-foreground transition-colors"
                                title="X (Twitter)"
                              >
                                <svg className="h-4 w-4" viewBox="0 0 24 24" fill="currentColor">
                                  <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
                                </svg>
                              </a>
                            )}
                            {congresista.redesSociales?.facebook && (
                              <a
                                href={congresista.redesSociales.facebook}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="text-muted-foreground hover:text-foreground transition-colors"
                                title="Facebook"
                              >
                                <svg className="h-4 w-4" viewBox="0 0 24 24" fill="currentColor">
                                  <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z" />
                                </svg>
                              </a>
                            )}
                            {congresista.redesSociales?.tiktok && (
                              <a
                                href={congresista.redesSociales.tiktok}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="text-muted-foreground hover:text-foreground transition-colors"
                                title="TikTok"
                              >
                                <svg className="h-4 w-4" viewBox="0 0 24 24" fill="currentColor">
                                  <path d="M12.525.02c1.31-.02 2.61-.01 3.91-.02.08 1.53.63 3.09 1.75 4.17 1.12 1.11 2.7 1.62 4.24 1.79v4.03c-1.44-.05-2.89-.35-4.2-.97-.57-.26-1.1-.59-1.62-.93-.01 2.92.01 5.84-.02 8.75-.08 1.4-.54 2.79-1.35 3.94-1.31 1.92-3.58 3.17-5.91 3.21-1.43.08-2.86-.31-4.08-1.03-2.02-1.19-3.44-3.37-3.65-5.71-.02-.5-.03-1-.01-1.49.18-1.9 1.12-3.72 2.58-4.96 1.66-1.44 3.98-2.13 6.15-1.72.02 1.48-.04 2.96-.04 4.44-.99-.32-2.15-.23-3.02.37-.63.41-1.11 1.04-1.36 1.75-.21.51-.15 1.07-.14 1.61.24 1.64 1.82 3.02 3.5 2.87 1.12-.01 2.19-.66 2.77-1.61.19-.33.4-.67.41-1.06.1-1.79.06-3.57.07-5.36.01-4.03-.01-8.05.02-12.07z" />
                                </svg>
                              </a>
                            )}
                            {!congresista.redesSociales?.x && !congresista.redesSociales?.facebook && !congresista.redesSociales?.tiktok && (
                              <span className="text-xs text-muted-foreground">-</span>
                            )}
                          </div>
                        </TableCell>
                      )}
                      {legisladorTab === 'diputado' && (
                        <>
                          <TableCell>
                            <div className="flex flex-wrap gap-1">
                              {congresista.topComisiones?.flatMap(c => c.comisiones).slice(0, 3).map((comision, idx) => (
                                <Badge key={idx} variant="outline" className="text-[9px]">
                                  {comision.replace('Comisión de ', '').replace('Comisión ', '')}
                                </Badge>
                              )) || <span className="text-xs text-muted-foreground">-</span>}
                            </div>
                          </TableCell>
                          <TableCell className="text-center font-medium">
                            <button
                              onClick={() => setSelectedCongresista(congresista)}
                              className="text-primary hover:underline cursor-pointer"
                            >
                              {congresista.proyectosCount || 0}
                            </button>
                          </TableCell>
                          <TableCell className="text-center font-medium">
                            <button
                              onClick={() => setSelectedCongresista(congresista)}
                              className="text-primary hover:underline cursor-pointer"
                            >
                              {congresista.leyesAprobadas ?? 0}
                            </button>
                          </TableCell>
                          <TableCell>
                            <div className="flex flex-wrap gap-1">
                              {congresista.topComisiones?.slice(0, 3).map((comision) => {
                                const sectorName = sectores.find(s => s.id === comision.sectorId)?.name
                                return (
                                  <Badge key={comision.sectorId} variant="secondary" className="text-[9px]">
                                    {sectorName}
                                  </Badge>
                                )
                              }) || <span className="text-xs text-muted-foreground">—</span>}
                            </div>
                          </TableCell>
                          <TableCell>
                            <div className="flex items-center gap-2">
                              {congresista.redesSociales?.x && (
                                <a
                                  href={congresista.redesSociales.x}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="text-muted-foreground hover:text-foreground transition-colors"
                                  title="X (Twitter)"
                                >
                                  <svg className="h-4 w-4" viewBox="0 0 24 24" fill="currentColor">
                                    <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
                                  </svg>
                                </a>
                              )}
                              {congresista.redesSociales?.facebook && (
                                <a
                                  href={congresista.redesSociales.facebook}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="text-muted-foreground hover:text-foreground transition-colors"
                                  title="Facebook"
                                >
                                  <svg className="h-4 w-4" viewBox="0 0 24 24" fill="currentColor">
                                    <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z" />
                                  </svg>
                                </a>
                              )}
                              {congresista.redesSociales?.tiktok && (
                                <a
                                  href={congresista.redesSociales.tiktok}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="text-muted-foreground hover:text-foreground transition-colors"
                                  title="TikTok"
                                >
                                  <svg className="h-4 w-4" viewBox="0 0 24 24" fill="currentColor">
                                    <path d="M12.525.02c1.31-.02 2.61-.01 3.91-.02.08 1.53.63 3.09 1.75 4.17 1.12 1.11 2.7 1.62 4.24 1.79v4.03c-1.44-.05-2.89-.35-4.2-.97-.57-.26-1.1-.59-1.62-.93-.01 2.92.01 5.84-.02 8.75-.08 1.4-.54 2.79-1.35 3.94-1.31 1.92-3.58 3.17-5.91 3.21-1.43.08-2.86-.31-4.08-1.03-2.02-1.19-3.44-3.37-3.65-5.71-.02-.5-.03-1-.01-1.49.18-1.9 1.12-3.72 2.58-4.96 1.66-1.44 3.98-2.13 6.15-1.72.02 1.48-.04 2.96-.04 4.44-.99-.32-2.15-.23-3.02.37-.63.41-1.11 1.04-1.36 1.75-.21.51-.15 1.07-.14 1.61.24 1.64 1.82 3.02 3.5 2.87 1.12-.01 2.19-.66 2.77-1.61.19-.33.4-.67.41-1.06.1-1.79.06-3.57.07-5.36.01-4.03-.01-8.05.02-12.07z" />
                                  </svg>
                                </a>
                              )}
                              {!congresista.redesSociales?.x && !congresista.redesSociales?.facebook && !congresista.redesSociales?.tiktok && (
                                <span className="text-xs text-muted-foreground">-</span>
                              )}
                            </div>
                          </TableCell>
                        </>
                      )}
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}

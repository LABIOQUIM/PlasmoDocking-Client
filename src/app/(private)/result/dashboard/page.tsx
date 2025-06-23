'use client'

import React, { useEffect, useMemo, useState } from 'react'
import { useLocale, useTranslations } from 'next-intl'
import { useSearchParams } from 'next/navigation'
import TopCards from '@/components/plasmodocking/dashboard/cards/TopCards'
import BarChart from '@/components/plasmodocking/dashboard/graficos/BarChart'
import TabelaLigantes from '@/components/plasmodocking/dashboard/tabela/TabelaLigantes'
import formatDate from '@/utils/formatDate'
import Alert from '@/components/plasmodocking/Alerts/Alert'
import AtomComponent from '@/components/plasmodocking/atom/Atom'
import Footer from '@/components/plasmodocking/Footer/Footer'
import { useAuthStore } from '@/store/auth-store'
import { useGetProcessProcessProcessIdGet } from '@/api/generate/process/process'

export interface Ligante {
  ligante_name: string
  ligante_energia: string
}

export interface ResultadoFinal {
  macromolecule_id: string
  receptor_name: string
  molecule_name: string
  n_ligands: number
  ligantes: Ligante[]
  energia_original?: string
  ligante_original?: string
  grid_size?: string
  grid_center?: string
}

export interface ProcessItem {
  id: string
  nome: string
  type: string
  created_at: string
  resultado_final: string
}

export default function Dashboard() {
  const { user } = useAuthStore()
  const searchParams = useSearchParams()
  const processId = searchParams.get('id') ?? ''
  const t = useTranslations('Dashboard')
  const locale = useLocale()

  const { isLoading, isError, data } = useGetProcessProcessProcessIdGet(processId)

  const process = useMemo(() => data ?? undefined, [data])

  const resultados = useMemo<ResultadoFinal[]>(() => {
    if (!process) return []
    try {
      const parsed = process.resultado_final
      return Array.isArray(parsed) ? parsed : [parsed]
    } catch (e) {
      console.error('Erro ao fazer parse de resultado_final:', e)
      return []
    }
  }, [process])

  // Estado agora armazena a chave única (receptor_name|molecule_name)
  const [selectedReceptorKey, setSelectedReceptorKey] = useState<string>('')

  // Função para criar chave única
  const createUniqueKey = (item: ResultadoFinal) => {
    return `${item.receptor_name}|${item.molecule_name?.trim() || ''}`
  }

  // Função para extrair receptor_name da chave única
  const extractReceptorName = (uniqueKey: string) => {
    return uniqueKey ? uniqueKey.split('|')[0] : ''
  }

  // Inicializar com o primeiro receptor quando os dados carregarem
  useEffect(() => {
    if (resultados.length && !selectedReceptorKey) {
      const firstKey = createUniqueKey(resultados[0])
      setSelectedReceptorKey(firstKey)
    }
    console.log('Selected receptor key:', selectedReceptorKey)
  }, [resultados, selectedReceptorKey])

  // Encontrar o receptor baseado na chave única
  const receptorData = useMemo<ResultadoFinal | undefined>(() => {
    if (!selectedReceptorKey) return undefined
    
    const [receptorName, moleculeName] = selectedReceptorKey.split('|')
    return resultados.find(r => 
      r.receptor_name === receptorName && 
      (r.molecule_name?.trim() || '') === moleculeName
    )
  }, [resultados, selectedReceptorKey])

  const liganteNames = useMemo(() =>
    receptorData?.ligantes.map(l => l.ligante_name) ?? [], [receptorData]
  )

  const liganteEnergias = useMemo(() =>
    receptorData?.ligantes.map(l => parseFloat(l.ligante_energia)) ?? [], [receptorData]
  )

  const energiaRedocking = useMemo(() =>
    receptorData
      ? parseFloat(receptorData.energia_original ?? receptorData.ligantes?.[0]?.ligante_energia ?? '0')
      : undefined, [receptorData]
  )

  // Handler para mudança de receptor
  const handleReceptorChange = (e: { target: { value: string } }) => {
    const uniqueKey = e.target.value
    setSelectedReceptorKey(uniqueKey)
  }

  if (isLoading) {
    return (
      <div className="flex flex-col justify-center items-center min-h-[40vh]">
        <Alert type="success" message={t('search')} btnClose={false} />
        <AtomComponent />
      </div>
    )
  }

  if (isError || !process) {
    return (
      <div className="flex flex-col justify-center items-center min-h-[40vh]">
        <Alert type="error" message={t('search_error')} btnClose={false} />
      </div>
    )
  }

  return (
    <div className="p-4 bg-gray-100 mt-12">
      <header className="flex flex-wrap justify-between items-center bg-white border p-4 rounded-lg space-y-2 sm:space-y-0">
        <h2 className="font-semibold">{t('user')}: {user?.username}</h2>
        <h2 className="font-semibold">{t('process')}: {process.nome}</h2>
        <h2 className="font-semibold">{t('date')}: {formatDate(process.created_at, locale)}</h2>
        <h2 className="font-semibold">{t('type')}: <em>{process.type}</em></h2>
      </header>

      <TopCards
        recOptions={resultados}
        rec={selectedReceptorKey}
        change={handleReceptorChange}
        receptorData={receptorData}
      />

      <section className="flex flex-col lg:flex-row gap-4 mt-6">
        <BarChart
          key={selectedReceptorKey}
          liganteNames={liganteNames}
          liganteEnergias={liganteEnergias}
          energiaRedocking={energiaRedocking}
        />
        <TabelaLigantes
          user={user?.username}
          name_process={process.nome}
          macromolecula={extractReceptorName(selectedReceptorKey)}
          ligantes={receptorData?.ligantes ?? []}
        />
      </section>

      <Footer />
    </div>
  )
}
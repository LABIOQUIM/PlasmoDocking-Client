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
  n_ligands: number
  ligantes: Ligante[]
  energia_original?: string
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

  const [selectedReceptor, setSelectedReceptor] = useState<string>('')

  useEffect(() => {
    if (resultados.length && !selectedReceptor) {
      setSelectedReceptor(resultados[0].receptor_name)
    }
  }, [resultados, selectedReceptor])

  const receptorData = useMemo<ResultadoFinal | undefined>(() =>
    resultados.find(r => r.receptor_name === selectedReceptor),
    [resultados, selectedReceptor]
  )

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
        rec={selectedReceptor}
        change={(e: { target: { value: React.SetStateAction<string> } }) => setSelectedReceptor(e.target.value)}
        receptorData={receptorData}
      />

      <section className="flex flex-col lg:flex-row gap-4 mt-6">
        <BarChart
          key={selectedReceptor}
          liganteNames={liganteNames}
          liganteEnergias={liganteEnergias}
          energiaRedocking={energiaRedocking}
        />
        <TabelaLigantes
          user={user?.username}
          name_process={process.nome}
          macromolecula={selectedReceptor}
          ligantes={receptorData?.ligantes ?? []}
        />
      </section>

      <Footer />
    </div>
  )
}

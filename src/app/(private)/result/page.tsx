'use client'

import React from 'react'
import Link from 'next/link'
import axios from 'axios'
import { useLocale, useTranslations } from 'next-intl'
import { TrashIcon, DownloadIcon } from '@radix-ui/react-icons'
import {
  AiOutlineCheckCircle,
  AiOutlineCloseCircle,
  AiOutlineClockCircle,
  AiOutlineDeploymentUnit,
} from 'react-icons/ai'

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { Button } from '@/components/ui/button'
import Alert from '@/components/plasmodocking/Alerts/Alert'
import AtomComponent from '@/components/plasmodocking/atom/Atom'
import formatDate from '@/utils/formatDate'
import renderItalic from '@/utils/renderItalic'
import {
  useDeleteProcessProcessProcessIdDelete,
  useListProcessesProcessGet,
} from '@/api/generate/process/process'

export default function Result() {
  const t = useTranslations('Result')
  const locale = useLocale()


  const { data, isLoading, isError, refetch } = useListProcessesProcessGet()
  const { mutateAsync: deleteProcess } = useDeleteProcessProcessProcessIdDelete()
  const processes = data?.data ?? []

  const handleAction = async (action: 'delete' | 'download', id: string) => {
    try {
      if (action === 'delete') {
        await deleteProcess({ processId: id })
        await refetch()
      } else {
        const res = await axios.get(`/api/api_download/${id}`, { responseType: 'blob' })
        if (res.status === 200) {
          const blob = new Blob([res.data], { type: 'application/zip' })
          const url = window.URL.createObjectURL(blob)
          const a = document.createElement('a')
          a.href = url
          a.download = `${id}.zip`
          document.body.appendChild(a)
          a.click()
          window.URL.revokeObjectURL(url)
          a.remove()
        } else {
          console.error('Erro ao baixar o arquivo.')
        }
      }
    } catch (err) {
      console.error(`Erro na ação ${action}:`, err)
    }
  }

  const renderStatusIcon = (status: string) => {
    const iconClass = 'h-6 w-6'
    switch (status) {
      case 'EM_FILA':
        return <AiOutlineClockCircle className={`${iconClass} text-yellow-500`} />
      case 'PROCESSANDO':
        return <AiOutlineDeploymentUnit className={`${iconClass} text-blue-900 animate-spin`} />
      case 'CONCLUIDO':
        return <AiOutlineCheckCircle className={`${iconClass} text-green-600`} />
      case 'ERROR':
        return <AiOutlineCloseCircle className={`${iconClass} text-red-600`} />
      default:
        return null
    }
  }

  const renderStatusText = (status: string) => {
    const map: Record<string, string> = {
      EM_FILA: t('status_queue'),
      PROCESSANDO: t('status_processing'),
      CONCLUIDO: t('status_completed'),
      ERROR: t('status_error'),
    }
    return map[status] ?? status
  }

  const renderEmptyState = (msg: string) => (
    <div className="flex justify-center items-center min-h-[40vh]">
      <Alert type="error" message={msg} btnClose={false} />
    </div>
  )

  if (isLoading) {
    return (
      <div className="flex flex-col justify-center items-center min-h-[40vh]">
        <Alert type="success" message={t('search')} btnClose={false} />
        <AtomComponent />
      </div>
    )
  }

  if (isError) return renderEmptyState(t('search_error'))

  return (
    <div className="bg-white border border-slate-100 rounded-lg mx-4 md:mx-12 lg:mx-20 xl:mx-80 p-4 my-16 min-h-[90vh]">
      <h2 className="text-center text-black py-5 border-b-2 border-indigo-900 font-bold">
        {t('title')}
      </h2>

      <div className="flex flex-col md:flex-row justify-between mt-4 pr-4 border-b-2 border-indigo-900 mb-4">
        <p className="text-sm font-semibold text-gray-900">
          {`${t('process_count')} ${processes.length}`}
        </p>
        <p className="text-sm text-gray-900">{t('status')}</p>
      </div>
        {!processes.length && renderEmptyState(t('no_found_process'))}
      <ul className="grid gap-6">
        {processes
          .sort((a, b) => Number(b.id) - Number(a.id))
          .map((proc, index) => {
            
            const bg = index % 2 === 0 ? 'bg-slate-50' : 'bg-slate-100'

            return (
              <li key={proc.id} className={`rounded-lg px-4 py-3 ${bg}`}>
                <div className="flex flex-col sm:flex-row justify-between gap-4">
                  <div>
                    <p className="text-sm font-semibold text-gray-900">{proc.nome}</p>
                    <p className="text-xs text-gray-500">{formatDate(proc.created_at, locale)}</p>
                    <p
                      className="text-xs text-gray-500"
                      dangerouslySetInnerHTML={{
                        __html: `${renderItalic(t('plasmodium_type', { type: proc.type }))} ${
                          proc.redocking ? t('with_redocking') : t('without_redocking')
                        }`,
                      }}
                    />
                  </div>

               

                  <div className="flex flex-col sm:flex-row items-center gap-3">
                    {(proc.status === 'CONCLUIDO' || proc.status === 'ERROR') && (
                      <div className="flex flex-col items-center gap-2">
                        {proc.status === 'CONCLUIDO' && (
                          <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                              <Button variant="outline">{t('result')}</Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent>
                              <DropdownMenuItem asChild>
                                <Link href={`/result/dashboard?id=${proc.id}`}>
                                  {t('view_dashboard')}
                                </Link>
                              </DropdownMenuItem>
                              <DropdownMenuItem asChild>
                                <Link href={`/result/table?id=${proc.id}`}>{t('view_table')}</Link>
                              </DropdownMenuItem>
                            </DropdownMenuContent>
                          </DropdownMenu>
                        )}

                        <div className="flex gap-2">
                          <Button
                            variant="destructive"
                            size="icon"
                            onClick={() => handleAction('delete', proc.id)}
                          >
                            <TrashIcon className="h-4 w-4" />
                          </Button>
                          <Button
                            variant="outline"
                            size="icon"
                            onClick={() => handleAction('download', proc.id)}
                          >
                            <DownloadIcon className="h-4 w-4" />
                          </Button>
                        </div>
                      </div>
                    )}

                    <div className="flex flex-col items-center">
                      <div className="bg-purple-100 h-[54px] w-[54px] rounded-lg p-3 flex justify-center items-center">
                        {renderStatusIcon(proc.status)}
                      </div>
                      <p className="mt-1 text-xs text-gray-500">{renderStatusText(proc.status)}</p>
                    </div>
                  </div>
                </div>

              </li>
            )
          })}
      </ul>
    </div>
  )
}

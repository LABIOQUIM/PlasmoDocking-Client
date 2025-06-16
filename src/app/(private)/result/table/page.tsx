/* eslint-disable @typescript-eslint/no-explicit-any */
/* eslint-disable @typescript-eslint/no-unused-vars */
'use client'
import React, { useEffect, useMemo, useState } from 'react';
import { useAuthStore } from '@/store/auth-store';
import axios from 'axios';
import Footer from '@/components/plasmodocking/Footer/Footer';
import { useGetProcessProcessProcessIdGet } from '@/api/generate/process/process';
import { ProcessItem, ResultadoFinal } from '../dashboard/page';
import { useSearchParams } from 'next/navigation';

interface ResultadoFinalItem {
  receptor_name: string;
  ligante_original?: string;
  rmsd_redocking?: string;
  energia_original?: string;
  grid_size: string;
  grid_center: string;
  ligantes: Ligante[];
}

interface Ligante {
  ligante_name: string;
  ligante_energia: string;
  run: string;
}

export default function Table() {
  const { user } = useAuthStore();
  const searchParams = useSearchParams()
  const processId = searchParams.get('id') ?? ''
  const { isLoading, isError, data } = useGetProcessProcessProcessIdGet(processId)

  const process = useMemo(() => data ?? undefined, [data])

  const resultadoFinal = useMemo<ResultadoFinal[]>(() => {
    if (!process) return []
    try {
      const parsed = process.resultado_final
      return Array.isArray(parsed) ? parsed : [parsed]
    } catch (e) {
      console.error('Erro ao fazer parse de resultado_final:', e)
      return []
    }
  }, [process])


  return (
    <div className="">
      <div className='px-10 mt-16 bg-white w-auto mx-16  lg:h-[80vh] overflow-y-scroll border p-4 rounded-lg'>
        {resultadoFinal &&
          <div className=''>
            {resultadoFinal.map((item:any, index) => (
              <div key={index}>
                <ul className='border-b-2 border-indigo-900 py-0.5 font-semibold flex flex-col items-center'>
                  {item.rmsd_redocking ?
                    <li key={0} className=''>Receptor: {item.receptor_name} | Ligante: {item.ligante_original} | RMSD Redocking: {item.rmsd_redocking} A | Energia: {item.energia_original} kcal/mol | Gridsize: {item.grid_size} | Gridcenter: {item.grid_center}</li>
                    :
                    <li key={0} className=''>Receptor: {item.receptor_name} | Gridsize: {item.grid_size} | Gridcenter: {item.grid_center}</li>
                  }
                </ul>
                <div className="text-center flex flex-col items-center m-auto mt-5">
                  <table className="w-96 ">
                    <thead className='bg-gray-50 border p-4 rounded-lg'>
                      <tr>
                        <th><b>Ligante</b></th>
                        <th><b>Energia</b></th>
                        <th><b>Run</b></th>
                      </tr>
                    </thead>
                    <tbody>
                      {item.ligantes.map((ligante: { ligante_name: string | number | bigint | boolean | React.ReactElement<any, string | React.JSXElementConstructor<any>> | Iterable<React.ReactNode> | React.ReactPortal | Promise<React.AwaitedReactNode> | null | undefined; ligante_energia: string | number | bigint | boolean | React.ReactElement<any, string | React.JSXElementConstructor<any>> | Iterable<React.ReactNode> | React.ReactPortal | Promise<React.AwaitedReactNode> | null | undefined; run: string | number | bigint | boolean | React.ReactElement<any, string | React.JSXElementConstructor<any>> | Iterable<React.ReactNode> | React.ReactPortal | Promise<React.AwaitedReactNode> | null | undefined; }, innerIndex: React.Key | null | undefined) => (
                        <tr className="bg-white border-b" key={innerIndex}>
                          <td className="px-6 py-2">{ligante.ligante_name}</td>
                          <td className="px-6 py-2">{ligante.ligante_energia}</td>
                          <td className="px-6 py-2">{ligante.run}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
                <br /><br /><br />
              </div>
            ))}
          </div>
        }
      </div>
      <Footer />

    </div>
  );
}
